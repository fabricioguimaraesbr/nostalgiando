import { DESENHOS, RESERVAS, EXTRAS } from './desenhos.js';
import { buscarFaixa, som, liberarSom } from './audio.js';

const $ = (id) => document.getElementById(id);
const CHAVE = 'nostalgiando:v1';
const BANCO = [...DESENHOS, ...RESERVAS];
const TODOS = [...BANCO, ...EXTRAS];
const porNome = new Map(TODOS.map((d) => [d.nome, d]));

const embaralhar = (l) => {
  const a = [...l];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

// 1 certa + 4 erradas: 3 do mesmo estilo e 1 de fora, sem repetir franquia.
function montarOpcoes(certo) {
  const series = new Set([certo.serie].filter(Boolean));
  const erradas = [];
  const pegar = (lista, n) => {
    for (const d of embaralhar(lista)) {
      if (n === 0) break;
      if (d.nome === certo.nome || erradas.includes(d.nome) || series.has(d.serie)) continue;
      if (d.serie) series.add(d.serie);
      erradas.push(d.nome);
      n--;
    }
  };
  pegar(TODOS.filter((d) => d.grupo === certo.grupo), 3);
  pegar(TODOS.filter((d) => d.grupo !== certo.grupo), 4 - erradas.length);
  return embaralhar([certo.nome, ...erradas]);
}
const novaTv = (d) => ({ nome: d.nome, opcoes: montarOpcoes(d), resposta: null });
const novaRodada = () => embaralhar(DESENHOS).map(novaTv);

function ler() {
  try {
    const r = JSON.parse(localStorage.getItem(CHAVE));
    const ok = Array.isArray(r) && r.length === DESENHOS.length &&
      r.every((t) => porNome.get(t.nome)?.faixa && t.opcoes?.length === 5 && t.opcoes.every((o) => porNome.has(o)));
    return ok ? r : null;
  } catch { return null; }
}
const salvar = () => { try { localStorage.setItem(CHAVE, JSON.stringify(rodada)); } catch { /* sem armazenamento */ } };

let rodada = ler() || novaRodada();
let atual = -1;
let pedido = 0;
let querTocar = false;

const acertos = () => rodada.filter((t) => t.resposta === t.nome).length;
const respondidas = () => rodada.filter((t) => t.resposta).length;

function desenharParede() {
  $('parede').replaceChildren(...rodada.map((t, i) => {
    const li = document.createElement('li');
    const b = document.createElement('button');
    const certo = t.resposta === t.nome;
    b.className = 'tv' + (t.resposta ? (certo ? ' certa' : ' errada') : '');
    b.setAttribute('aria-label', t.resposta ? `TV ${i + 1}: ${t.nome}, você ${certo ? 'acertou' : 'errou'}` : `Ligar a TV ${i + 1}`);
    const vidro = document.createElement('span');
    vidro.className = 'vidro';
    const n = document.createElement('span');
    n.className = 'n';
    n.textContent = i + 1;
    vidro.append(n);
    if (t.resposta) {
      const nome = document.createElement('span');
      nome.className = 'nome';
      nome.textContent = t.nome;
      vidro.append(nome);
    }
    b.append(vidro);
    b.onclick = () => abrir(i);
    li.append(b);
    return li;
  }));
  $('acertos').textContent = acertos();
  $('legenda').textContent = respondidas() ? `de ${respondidas()}` : 'acertos';
  const fim = respondidas() === rodada.length;
  $('fim').hidden = !fim;
  if (fim) {
    const a = acertos();
    $('fim-titulo').textContent = `Você acertou ${a} de ${rodada.length}`;
    $('fim-texto').textContent =
      a === 20 ? 'Gabaritou. Você passou a infância inteira na frente da TV.' :
      a >= 15 ? 'Memória de quem não perdia um desenho.' :
      a >= 9 ? 'Boa parte da infância ainda está aí.' :
      'Hora de rever uns desenhos.';
  }
}

function estado(nome, aviso = '') {
  $('tubo').dataset.estado = nome;
  $('aviso').textContent = aviso;
  $('tocar').setAttribute('aria-label', nome === 'tocando' ? 'Pausar' : 'Tocar');
}

function trocarPorReserva(i) {
  const usados = new Set(rodada.map((t) => t.nome));
  const r = RESERVAS.find((d) => !usados.has(d.nome) && !d.fora);
  if (!r) return false;
  rodada[i] = novaTv(r);
  salvar();
  return true;
}

async function tocar() {
  const meu = ++pedido;
  querTocar = true;
  estado('buscando', 'Sintonizando…');
  try {
    let f;
    for (;;) {
      const t = rodada[atual];
      const d = porNome.get(t.nome);
      f = await buscarFaixa(d.faixa);
      if (meu !== pedido) return;
      if (f.previa) break;
      d.fora = true;
      if (t.resposta || !trocarPorReserva(atual)) return estado('erro', 'Esta música saiu do ar.');
      desenharOpcoes();
    }
    creditar(f);
    som.src = f.previa;
    await som.play();
  } catch (e) {
    if (meu !== pedido || e.name === 'AbortError') return;
    if (e.name === 'NotAllowedError') estado('parado');
    else estado('erro', 'Sem sinal. Toque para tentar de novo.');
  }
}
function parar() {
  pedido++;
  querTocar = false;
  som.pause();
}

function creditar(f) {
  const a = document.createElement('a');
  a.href = f.link; a.target = '_blank'; a.rel = 'noopener';
  a.textContent = 'ouvir inteira no Deezer';
  $('credito').replaceChildren(`Gravação de ${f.artista || 'artista não informado'}, `, a, '.');
}

function desenharOpcoes() {
  const t = rodada[atual];
  $('opcoes').replaceChildren(...t.opcoes.map((nome) => {
    const b = document.createElement('button');
    b.textContent = nome;
    if (t.resposta) {
      b.disabled = true;
      if (nome === t.nome) b.className = 'certa';
      else if (nome === t.resposta) b.className = 'errada';
    }
    b.onclick = () => responder(nome);
    return b;
  }));
  $('pergunta').textContent = !t.resposta ? 'De qual desenho é esta abertura?'
    : t.resposta === t.nome ? `Acertou! É ${t.nome}.` : `Não foi dessa vez. É ${t.nome}.`;
  $('revela').hidden = !t.resposta;
  $('youtube').href = 'https://www.youtube.com/results?search_query=' + encodeURIComponent(`abertura brasileira desenho ${t.nome}`);
  $('proxima').textContent = respondidas() === rodada.length ? 'Ver resultado' : 'Próxima TV';
}

function abrir(i) {
  liberarSom();
  parar();
  atual = i;
  $('canal').textContent = 'CANAL ' + String(i + 1).padStart(2, '0');
  $('tempo').textContent = '';
  $('credito').textContent = '';
  $('tela').style.setProperty('--p', 0);
  desenharOpcoes();
  if (!$('tela').open) $('tela').showModal();
  $('tela').scrollTop = 0;
  tocar();
}

function responder(nome) {
  const t = rodada[atual];
  if (t.resposta) return;
  t.resposta = nome;
  salvar();
  desenharOpcoes();
  desenharParede();
  $('proxima').focus({ preventScroll: true });
  $('revela').scrollIntoView({ block: 'nearest' });
}

$('proxima').onclick = () => {
  for (let k = 1; k <= rodada.length; k++) {
    const i = (atual + k) % rodada.length;
    if (!rodada[i].resposta) return abrir(i);
  }
  $('tela').close();
  $('fim').scrollIntoView({ block: 'center' });
};
$('tocar').onclick = () => {
  if (!som.paused && $('tubo').dataset.estado === 'tocando') { querTocar = false; som.pause(); estado('parado'); }
  else if ($('tubo').dataset.estado === 'parado' && som.src.startsWith('http') && !som.error) {
    querTocar = true;
    som.play().catch(tocar);
  } else tocar();
};
$('fechar').onclick = () => $('tela').close();
$('tela').addEventListener('close', parar);
$('tela').addEventListener('click', (e) => { if (e.target === $('tela')) $('tela').close(); });

const ehPrevia = () => som.src.startsWith('http');
som.addEventListener('playing', () => { if (ehPrevia() && querTocar) estado('tocando'); });
som.addEventListener('ended', () => { if (ehPrevia()) estado('parado', 'Toque para ouvir de novo.'); });
som.addEventListener('timeupdate', () => {
  if (!ehPrevia() || !som.duration) return;
  $('tempo').textContent = '0:' + String(Math.max(0, Math.ceil(som.duration - som.currentTime))).padStart(2, '0');
  $('tela').style.setProperty('--p', som.currentTime / som.duration);
});

$('de-novo').onclick = () => { rodada = novaRodada(); salvar(); desenharParede(); scrollTo({ top: 0 }); };
$('partilhar').onclick = async () => {
  const text = `Acertei ${acertos()} de ${rodada.length} aberturas no Nostalgiando!`;
  const url = location.origin;
  try {
    if (navigator.share) await navigator.share({ text, url });
    else { await navigator.clipboard.writeText(`${text} ${url}`); $('partilhar').textContent = 'Resultado copiado'; }
  } catch { /* cancelado */ }
};

const ondas = document.querySelector('.ondas');
for (let i = 0; i < 24; i++) {
  const s = document.createElement('i');
  s.style.setProperty('--d', `${-(i * 0.37 % 1.1).toFixed(2)}s`);
  s.style.setProperty('--h', (0.35 + 0.65 * Math.abs(Math.sin(i * 1.7))).toFixed(2));
  ondas.append(s);
}
salvar();
desenharParede();

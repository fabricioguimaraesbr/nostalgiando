import { DESENHOS, RESERVAS, EXTRAS } from './desenhos.js?v=5';
import { buscarFaixa, som, liberarSom, chiado } from './audio.js?v=5';
import { iniciarVitrine, confete } from './vitrine.js?v=5';

const $ = (id) => document.getElementById(id);
const CHAVE = 'nostalgiando:v2:';
const CHAVE_MODO = 'nostalgiando:modo';
let modo = 50;
try { if (localStorage.getItem(CHAVE_MODO) === '10') modo = 10; } catch { /* sem armazenamento */ }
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
const novaRodada = () => embaralhar(DESENHOS).slice(0, modo).map(novaTv);

function ler() {
  try {
    const r = JSON.parse(localStorage.getItem(CHAVE + modo));
    const ok = Array.isArray(r) && r.length === modo &&
      r.every((t) => porNome.get(t.nome)?.faixa && t.opcoes?.length === 5 && t.opcoes.every((o) => porNome.has(o)));
    if (!ok) return null;
    // Rodadas começadas antes da troca: a TV ainda não respondida passa a tocar A Nossa Turma.
    const i = r.findIndex((t) => t.nome === 'A Turma do Bairro' && !t.resposta);
    if (i >= 0 && !r.some((t) => t.nome === 'A Nossa Turma')) r[i] = novaTv(porNome.get('A Nossa Turma'));
    return r;
  } catch { return null; }
}
const salvar = () => { try { localStorage.setItem(CHAVE + modo, JSON.stringify(rodada)); } catch { /* sem armazenamento */ } };

let rodada = ler() || novaRodada();
let atual = -1;
let pedido = 0;
let querTocar = false;

const acertos = () => rodada.filter((t) => t.resposta === t.nome).length;
const respondidas = () => rodada.filter((t) => t.resposta).length;
let sequencia = 0;

function desenharParede(nova = false) {
  $('parede').classList.toggle('nova', nova);
  $('parede').replaceChildren(...rodada.map((t, i) => {
    const li = document.createElement('li');
    const b = document.createElement('button');
    const certo = t.resposta === t.nome;
    b.style.setProperty('--i', i);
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
  $('sequencia').textContent = sequencia;
  $('faltam').textContent = rodada.length - respondidas();
  $('trilho').style.transform = `scaleX(${respondidas() / rodada.length})`;
  for (const b of document.querySelectorAll('[data-modo]')) b.setAttribute('aria-pressed', String(+b.dataset.modo === modo));
  const fim = respondidas() === rodada.length;
  $('fim').hidden = !fim;
  $('sortear').textContent = fim ? 'Jogar de novo' : respondidas() ? 'Ligar a próxima TV' : 'Ligar uma TV';
  if (fim) {
    const a = acertos();
    $('fim-titulo').textContent = `Você acertou ${a} de ${rodada.length}`;
    $('fim-texto').textContent =
      a === rodada.length ? 'Gabaritou. Você passou a infância inteira na frente da TV.' :
      a >= rodada.length * 0.75 ? 'Memória de quem não perdia um desenho.' :
      a >= rodada.length * 0.45 ? 'Boa parte da infância ainda está aí.' :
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
  const r = embaralhar(BANCO).find((d) => !usados.has(d.nome) && !d.fora);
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
    const prox = rodada.findIndex((t, i) => i !== atual && !t.resposta);
    if (prox >= 0) buscarFaixa(porNome.get(rodada[prox].nome).faixa).catch(() => {});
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
  chiado();
  $('confete').width = 0;
  $('confete').dataset.id = '';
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
  const certo = nome === t.nome;
  sequencia = certo ? sequencia + 1 : 0;
  if (certo) confete($('confete'));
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

function recomecar() { rodada = novaRodada(); sequencia = 0; salvar(); desenharParede(true); scrollTo({ top: 0 }); }
$('de-novo').onclick = recomecar;
$('sortear').onclick = () => {
  const livres = rodada.map((t, i) => (t.resposta ? -1 : i)).filter((i) => i >= 0);
  if (!livres.length) return recomecar();
  abrir(livres[Math.floor(Math.random() * livres.length)]);
};
for (const b of document.querySelectorAll('[data-modo]')) b.onclick = () => {
  modo = +b.dataset.modo;
  try { localStorage.setItem(CHAVE_MODO, modo); } catch { /* sem armazenamento */ }
  sequencia = 0;
  rodada = ler() || novaRodada();
  salvar();
  desenharParede(true);
};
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
desenharParede(true);
iniciarVitrine(embaralhar(DESENHOS).map((d) => d.nome));

// Prévias oficiais de 30 s, pedidas ao Deezer na hora. O endereço expira, então fica pouco tempo em memória.
const VALIDADE = 8 * 60e3;
const cache = new Map();
let seq = 0;

export function buscarFaixa(id) {
  const c = cache.get(id);
  if (c && Date.now() - c.t < VALIDADE) return c.p;
  const p = new Promise((ok, erro) => {
    const cb = `dz${++seq}`;
    const s = document.createElement('script');
    const fim = () => { clearTimeout(t); s.remove(); window[cb] = () => {}; };
    const falha = () => { fim(); erro(new Error('rede')); };
    const t = setTimeout(falha, 10000);
    window[cb] = (d) => {
      fim();
      if (d.error && d.error.code !== 800) return erro(new Error('limite')); // 800 = faixa inexistente
      ok({ previa: d.preview || '', artista: d.artist?.name || '', link: `https://www.deezer.com/track/${id}` });
    };
    s.onerror = falha;
    s.src = `https://api.deezer.com/track/${id}?output=jsonp&callback=${cb}`;
    document.head.append(s);
  });
  cache.set(id, { p, t: Date.now() });
  p.catch(() => cache.delete(id));
  return p;
}

export const som = new Audio();
som.preload = 'auto';

// O iPhone só libera som dentro do toque: toca um silêncio já no clique, antes de a prévia chegar.
const SILENCIO = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=';
let liberado = false;
export function liberarSom() {
  if (liberado) return;
  liberado = true;
  som.src = SILENCIO;
  som.play().catch(() => {});
}

// Chiado curto de troca de canal, sintetizado.
let ctx;
export function chiado() {
  try {
    ctx ||= new (window.AudioContext || window.webkitAudioContext)();
    ctx.resume();
    const n = Math.floor(ctx.sampleRate * 0.22);
    const buf = ctx.createBuffer(1, n, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = ctx.createBufferSource(); const g = ctx.createGain();
    g.gain.value = 0.06; s.buffer = buf; s.connect(g).connect(ctx.destination); s.start();
  } catch { /* sem Web Audio */ }
}

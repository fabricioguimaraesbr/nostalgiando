// Tudo o que se mexe na página principal: a TV grande, o letreiro e as TVs da parede trocando de canal.
const menosMovimento = matchMedia('(prefers-reduced-motion: reduce)');
const CORES = ['#ffffff', '#ffe14a', '#35d3e6', '#2fc14f', '#d63bd0', '#e2323f', '#2a45ee'];
let parado = menosMovimento.matches;
const alvo = { x: 0, y: 0, t: -1e9 };

function chuvisco(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const x = c.getContext('2d');
  const d = x.createImageData(w, h);
  for (let i = 0; i < d.data.length; i += 4) {
    d.data[i] = d.data[i + 1] = d.data[i + 2] = Math.random() * 235;
    d.data[i + 3] = 255;
  }
  x.putImageData(d, 0, 0);
  return c;
}

function iniciarPrograma(cv, ruido) {
  const c = cv.getContext('2d');
  const W = cv.width; const H = cv.height;
  const raios = (t, a, b) => {
    c.fillStyle = a; c.fillRect(0, 0, W, H);
    c.fillStyle = b;
    for (let i = 0; i < 12; i++) {
      const g = t * 0.35 + (i * Math.PI) / 6;
      c.beginPath(); c.moveTo(W / 2, H / 2);
      c.lineTo(W / 2 + 420 * Math.cos(g), H / 2 + 420 * Math.sin(g));
      c.lineTo(W / 2 + 420 * Math.cos(g + 0.26), H / 2 + 420 * Math.sin(g + 0.26));
      c.fill();
    }
  };
  const cenas = [
    // A própria TV tem cara: pisca e acompanha o ponteiro.
    [7, (t, agora) => {
      raios(t, '#ffe14a', '#ffc928');
      let dx = Math.sin(t * 0.9); let dy = Math.sin(t * 1.3) * 0.5;
      if (agora - alvo.t < 2500) {
        const r = cv.getBoundingClientRect();
        const vx = alvo.x - r.left - r.width / 2; const vy = alvo.y - r.top - r.height / 2;
        const m = Math.max(140, Math.hypot(vx, vy));
        dx = vx / m; dy = vy / m;
      }
      const pisca = t % 3.1 < 0.13 ? 0.08 : 1;
      const pulo = Math.abs(Math.sin(t * 3.2)) * 10;
      for (const s of [-1, 1]) {
        c.save(); c.translate(W / 2 + s * 70, 138 - pulo); c.scale(1, pisca);
        c.fillStyle = '#fff'; c.beginPath(); c.ellipse(0, 0, 47, 60, 0, 0, 7); c.fill();
        c.lineWidth = 7; c.strokeStyle = '#10142e'; c.stroke();
        c.fillStyle = '#10142e'; c.beginPath(); c.arc(dx * 20, dy * 28, 22, 0, 7); c.fill();
        c.fillStyle = '#fff'; c.beginPath(); c.arc(dx * 20 - 7, dy * 28 - 8, 7, 0, 7); c.fill();
        c.restore();
      }
      const ab = 26 + Math.sin(t * 6.4) * 12;
      c.fillStyle = '#10142e'; c.beginPath(); c.moveTo(W / 2 - 74, 236 - pulo);
      c.quadraticCurveTo(W / 2, 244 - pulo, W / 2 + 74, 236 - pulo);
      c.quadraticCurveTo(W / 2, 250 + ab * 1.9 - pulo, W / 2 - 74, 236 - pulo); c.fill();
      c.fillStyle = '#e2323f'; c.beginPath(); c.ellipse(W / 2, 248 + ab * 0.55 - pulo, 30, ab * 0.26, 0, 0, 7); c.fill();
    }],
    [0.45, null],
    // Contagem de cinema
    [3, (t) => {
      c.fillStyle = '#e9e4d4'; c.fillRect(0, 0, W, H);
      c.fillStyle = '#cfc8b2'; c.beginPath(); c.moveTo(W / 2, H / 2);
      c.arc(W / 2, H / 2, 400, -Math.PI / 2, -Math.PI / 2 + (t % 1) * Math.PI * 2); c.fill();
      c.strokeStyle = '#10142e'; c.lineWidth = 5;
      for (const r of [118, 136]) { c.beginPath(); c.arc(W / 2, H / 2, r, 0, 7); c.stroke(); }
      c.beginPath(); c.moveTo(0, H / 2); c.lineTo(W, H / 2); c.moveTo(W / 2, 0); c.lineTo(W / 2, H); c.stroke();
      c.fillStyle = '#10142e'; c.font = '170px Titan, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(3 - Math.min(2, Math.floor(t)), W / 2, H / 2 + 8);
    }],
    // Estrelas da manhã de sábado
    [5, (t) => {
      raios(-t, '#d63bd0', '#c22cbc');
      for (let i = 0; i < 9; i++) {
        const x = ((i * 97 + t * (40 + i * 9)) % (W + 80)) - 40;
        const y = 50 + ((i * 71) % 240) + Math.sin(t * 2 + i) * 14;
        c.save(); c.translate(x, y); c.rotate(t + i); c.fillStyle = CORES[i % 4];
        c.beginPath();
        for (let k = 0; k < 10; k++) { const r = k % 2 ? 13 : 30; c.lineTo(r * Math.cos(k * 0.6283), r * Math.sin(k * 0.6283)); }
        c.fill(); c.restore();
      }
      c.save(); c.translate(W / 2, H / 2); c.rotate(-0.07); c.scale(1 + Math.sin(t * 5) * 0.03, 1 + Math.sin(t * 5) * 0.03);
      c.font = '60px Titan, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.lineWidth = 16; c.lineJoin = 'round'; c.strokeStyle = '#10142e'; c.fillStyle = '#ffe14a';
      for (const [s, y] of [['Já vai', -34], ['começar!', 34]]) { c.strokeText(s, 0, y); c.fillText(s, 0, y); }
      c.restore();
    }],
    [0.45, null],
    [3, (t) => {
      CORES.forEach((k, i) => { c.fillStyle = k; c.fillRect((i * W) / 7, 0, W / 7 + 1, H); });
      c.fillStyle = '#10142e'; c.fillRect(0, H * 0.72, W, H);
      c.fillStyle = '#7dff9b'; c.font = '52px VT, monospace'; c.textAlign = 'left'; c.textBaseline = 'middle';
      const d = new Date();
      const dia = d.toLocaleDateString('pt-BR', { weekday: 'long' }).split('-')[0];
      c.fillText(`${dia} ${String(d.getHours()).padStart(2, '0')}${t % 1 < 0.5 ? ':' : ' '}${String(d.getMinutes()).padStart(2, '0')}`, 26, H * 0.87);
    }],
    [0.45, null],
  ];
  let n = 0; let ini = performance.now(); let ultimo = 0; let visivel = true;
  new IntersectionObserver(([e]) => { visivel = e.isIntersecting; }).observe(cv);
  const pintar = (agora) => {
    let t = (agora - ini) / 1000;
    if (t > cenas[n][0]) { n = (n + 1) % cenas.length; ini = agora; t = 0; }
    if (cenas[n][1]) cenas[n][1](t, agora);
    else { c.imageSmoothingEnabled = false; c.drawImage(ruido, Math.random() * -160, Math.random() * -160, 640, 640); }
  };
  const laco = (agora) => {
    if (!parado && visivel && !document.querySelector('dialog[open]') && agora - ultimo > 30) { ultimo = agora; pintar(agora); }
    requestAnimationFrame(laco);
  };
  pintar(ini);
  cv.parentElement.addEventListener('click', () => { n = (n + 1) % cenas.length; ini = performance.now(); pintar(ini); });
  requestAnimationFrame(laco);
}

export function iniciarVitrine(nomes) {
  const raiz = document.documentElement;
  const ruido = chuvisco(160, 160);
  raiz.style.setProperty('--ruido', `url(${ruido.toDataURL()})`);
  addEventListener('pointermove', (e) => { alvo.x = e.clientX; alvo.y = e.clientY; alvo.t = performance.now(); }, { passive: true });
  addEventListener('pointerdown', (e) => { alvo.x = e.clientX; alvo.y = e.clientY; alvo.t = performance.now(); }, { passive: true });
  iniciarPrograma(document.getElementById('programa'), ruido);

  const faixa = document.getElementById('letreiro');
  for (let k = 0; k < 2; k++) for (const nome of nomes) {
    const s = document.createElement('span'); s.textContent = nome; faixa.append(s);
  }

  const botao = document.getElementById('movimento');
  const aplicar = () => {
    raiz.classList.toggle('parado', parado);
    botao.textContent = parado ? 'Ligar animações' : 'Pausar animações';
  };
  botao.onclick = () => { parado = !parado; aplicar(); };
  aplicar();

  // De tempos em tempos, algumas TVs desligadas pegam sinal sozinhas.
  const canais = ['chuvisco', 'barras', 'raios', 'bola', 'estrela'];
  setInterval(() => {
    if (parado || document.hidden || document.querySelector('dialog[open]')) return;
    const tvs = [...document.querySelectorAll('.tv:not(.certa, .errada, [data-canal])')].filter((b) => {
      const r = b.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight;
    });
    const tv = tvs[Math.floor(Math.random() * tvs.length)];
    if (!tv) return;
    tv.dataset.canal = 'chuvisco';
    setTimeout(() => { tv.dataset.canal = canais[Math.floor(Math.random() * canais.length)]; }, 260);
    setTimeout(() => { delete tv.dataset.canal; }, 2600);
  }, 480);
}

export function confete(cv) {
  if (parado) return;
  const c = cv.getContext('2d');
  cv.width = innerWidth; cv.height = innerHeight;
  const p = Array.from({ length: 90 }, () => ({
    x: innerWidth / 2 + (Math.random() - 0.5) * 120, y: innerHeight * 0.35,
    vx: (Math.random() - 0.5) * 15, vy: -Math.random() * 13 - 3,
    g: Math.random() * 6, vg: (Math.random() - 0.5) * 0.4, k: CORES[Math.floor(Math.random() * 6)], l: 7 + Math.random() * 8,
  }));
  const t0 = performance.now(); let antes = t0;
  const id = (cv.dataset.id = String(t0));
  const passo = (t) => {
    if (cv.dataset.id !== id) return;
    const f = Math.min(3, (t - antes) / 16.7); antes = t;
    c.clearRect(0, 0, cv.width, cv.height);
    if (t - t0 > 2200) return;
    c.globalAlpha = Math.min(1, (2200 - (t - t0)) / 500);
    for (const q of p) {
      q.vy += 0.42 * f; q.vx *= 0.985; q.x += q.vx * f; q.y += q.vy * f; q.g += q.vg * f;
      c.save(); c.translate(q.x, q.y); c.rotate(q.g); c.fillStyle = q.k; c.fillRect(-q.l / 2, -q.l / 4, q.l, q.l / 2); c.restore();
    }
    requestAnimationFrame(passo);
  };
  requestAnimationFrame(passo);
}

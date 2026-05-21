// ─── hush — mindfulness scene controller ─────────────────────
const SVG_NS = 'http://www.w3.org/2000/svg';
const body   = document.body;
const stage  = document.getElementById('stage');

// ── reveal sequence ────────────────────────────────────────
const sequence = [
  { cls: 'revealed-sky',      at:   0 },
  { cls: 'revealed-far',      at: 600 },
  { cls: 'revealed-gate',     at: 1200 },
  { cls: 'revealed-tree',     at: 2000 },
  { cls: 'revealed-canopy',   at: 2800 },
  { cls: 'revealed-floor',    at: 3600 },
  { cls: 'revealed-creature', at: 4200 },
  { cls: 'revealed-petals',   at: 4700 },
  { cls: 'revealed-quote',    at: 5200 },
];
const timeouts = [];
function playReveal() {
  // clear any previous run
  timeouts.forEach(clearTimeout); timeouts.length = 0;
  sequence.forEach(s => body.classList.remove(s.cls));
  // double-RAF to ensure classes are removed before re-adding
  requestAnimationFrame(() => requestAnimationFrame(() => {
    sequence.forEach(s => {
      timeouts.push(setTimeout(() => body.classList.add(s.cls), s.at));
    });
    // tutorial whisper after creature appears
    timeouts.push(setTimeout(() => {
      const w = document.getElementById('whisper');
      w.hidden = false;
      w.style.animation = 'none';
      void w.offsetWidth;
      w.style.animation = '';
    }, 4800));
  }));
}
playReveal();

// ── ground petals (one-time scatter) ───────────────────────
(function scatterGroundPetals() {
  const layer = document.querySelector('.ground-petals');
  const palette = ['#f3dff1', '#e6caea', '#d6b8e2', '#f5e8f5'];
  for (let i = 0; i < 90; i++) {
    const x = Math.random() * 1600;
    const y = 820 + Math.random() * 170;
    const r = 2.5 + Math.random() * 4;
    const rot = Math.random() * 360;
    const c = palette[(Math.random() * palette.length) | 0];
    const el = document.createElementNS(SVG_NS, 'ellipse');
    el.setAttribute('cx', x); el.setAttribute('cy', y);
    el.setAttribute('rx', r); el.setAttribute('ry', r * 0.5);
    el.setAttribute('fill', c);
    el.setAttribute('opacity', 0.55 + Math.random() * 0.4);
    el.setAttribute('transform', `rotate(${rot} ${x} ${y})`);
    layer.appendChild(el);
  }
})();

// ── falling petals (continuous) ────────────────────────────
const petalsLayer = document.getElementById('petalsLayer');
const petalPalette = ['#f3dff1', '#e8cdee', '#d6b8e2', '#fbe9f4', '#c9b1de'];

function spawnPetal() {
  if (!body.classList.contains('revealed-petals')) return;
  const x0 = Math.random() * 1700 - 100;
  const drift = 60 + Math.random() * 220;
  const dur = 9000 + Math.random() * 9000;
  const size = 5 + Math.random() * 6;
  const color = petalPalette[(Math.random() * petalPalette.length) | 0];
  const rotStart = Math.random() * 360;
  const rotEnd = rotStart + (180 + Math.random() * 540) * (Math.random() < .5 ? -1 : 1);

  const g = document.createElementNS(SVG_NS, 'g');
  const path = document.createElementNS(SVG_NS, 'path');
  path.setAttribute('d', 'M0 -3 C 2 -2 2 2 0 3 C -2 2 -2 -2 0 -3 Z');
  path.setAttribute('fill', color);
  path.setAttribute('opacity', 0.7 + Math.random() * 0.3);
  path.setAttribute('transform', `scale(${size/3})`);
  g.appendChild(path);

  g.setAttribute('transform', `translate(${x0} -20) rotate(${rotStart})`);
  petalsLayer.appendChild(g);

  const start = performance.now();
  function tick(now) {
    const t = (now - start) / dur;
    if (t >= 1) { g.remove(); return; }
    const eased = t;
    const y = -20 + eased * 1080;
    const sway = Math.sin(t * Math.PI * 3 + x0) * 18;
    const x = x0 + drift * eased + sway;
    const rot = rotStart + (rotEnd - rotStart) * eased;
    g.setAttribute('transform', `translate(${x} ${y}) rotate(${rot})`);
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}
setInterval(spawnPetal, 220);

// ── creature petting ──────────────────────────────────────
const creature = document.getElementById('creature');
const heartsLayer = document.getElementById('hearts');
const face = document.getElementById('creatureFace');
let petCount = 0;
let happyTimer = null;

const blushColors = ['#f1c2d5', '#f0b4c9', '#f2a8c1'];

function pet(evt) {
  if (!body.classList.contains('revealed-creature')) return;
  creature.classList.remove('pet');
  void creature.getBoundingClientRect();
  creature.classList.add('pet');

  // hide tutorial whisper
  const w = document.getElementById('whisper');
  if (w && !w.hidden) w.hidden = true;

  // spawn heart
  const heart = document.createElementNS(SVG_NS, 'text');
  heart.textContent = ['♡','♥','✿','✦'][(Math.random()*4)|0];
  const x = -20 + Math.random() * 40;
  heart.setAttribute('x', x);
  heart.setAttribute('y', -40);
  heart.setAttribute('text-anchor', 'middle');
  heart.setAttribute('opacity', 0);
  heartsLayer.appendChild(heart);

  const start = performance.now();
  const rise = 60 + Math.random() * 40;
  const dur = 1400;
  function tick(now) {
    const t = (now - start) / dur;
    if (t >= 1) { heart.remove(); return; }
    heart.setAttribute('y', -40 - rise * t);
    heart.setAttribute('opacity', Math.sin(t * Math.PI));
    heart.setAttribute('transform', `rotate(${Math.sin(t*8)*12} ${x} ${-40 - rise * t})`);
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  // happy mouth after 3 pets
  petCount++;
  if (petCount >= 3) {
    const mouth = face.querySelector('path');
    mouth.setAttribute('d', 'M-12 12 Q 0 26 12 12');
    clearTimeout(happyTimer);
    happyTimer = setTimeout(() => {
      mouth.setAttribute('d', 'M-10 14 Q 0 22 10 14');
      petCount = 0;
    }, 4500);
  }

  // small ambient chime on pet (subtle)
  playChime();
}
creature.addEventListener('click', pet);
creature.addEventListener('touchstart', e => { e.preventDefault(); pet(e); }, { passive: false });

// parallax: creature looks toward cursor
stage.addEventListener('mousemove', (e) => {
  const rect = stage.getBoundingClientRect();
  const nx = (e.clientX - rect.left) / rect.width - 0.5;   // -0.5..0.5
  const ny = (e.clientY - rect.top)  / rect.height - 0.5;
  const dx = nx * 4, dy = ny * 3;
  face.querySelectorAll('.eye').forEach(eye => {
    eye.setAttribute('transform', `translate(${dx} ${dy})`);
  });
});

// ── breathing overlay ─────────────────────────────────────
const breathOverlay = document.getElementById('breath');
const breathLabel = document.getElementById('breathLabel');
const breathBtn = document.getElementById('breatheBtn');
const breathClose = document.getElementById('breathClose');
let breathTimer = null;

function openBreath() {
  breathOverlay.hidden = false;
  breathBtn.classList.add('active');
  const phases = ['breathe in', 'hold', 'breathe out', 'hold'];
  let i = 0;
  breathLabel.textContent = phases[0];
  breathTimer = setInterval(() => {
    i = (i + 1) % phases.length;
    breathLabel.textContent = phases[i];
  }, 2250);
}
function closeBreath() {
  breathOverlay.hidden = true;
  breathBtn.classList.remove('active');
  clearInterval(breathTimer);
}
breathBtn.addEventListener('click', () => breathOverlay.hidden ? openBreath() : closeBreath());
breathClose.addEventListener('click', closeBreath);

// ── dock buttons ───────────────────────────────────────────
document.getElementById('replayBtn').addEventListener('click', playReveal);

const muteBtn = document.getElementById('muteBtn');
let ambientOn = false;
let ambient = null;
muteBtn.addEventListener('click', () => {
  ambientOn = !ambientOn;
  muteBtn.classList.toggle('active', ambientOn);
  if (ambientOn) startAmbient(); else stopAmbient();
});

const rainBtn = document.getElementById('rainBtn');
let rainOn = false;
rainBtn.addEventListener('click', () => {
  rainOn = !rainOn;
  rainBtn.classList.toggle('active', rainOn);
  document.querySelectorAll('.petals path, #petalsLayer g')
    .forEach(p => {});
  // re-tint petals to feel rainier when on (cheap effect)
  stage.style.filter = rainOn ? 'saturate(.85) brightness(.95) hue-rotate(-8deg)' : '';
});

// ── nav (visual only for concept) ─────────────────────────
document.querySelectorAll('.nav-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  });
});

// ── day label ─────────────────────────────────────────────
const days = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
document.getElementById('dayNum').textContent = days[new Date().getDay()];

// ── keyboard shortcuts ────────────────────────────────────
window.addEventListener('keydown', (e) => {
  if (e.key.toLowerCase() === 'b') breathBtn.click();
  if (e.key.toLowerCase() === 'm') muteBtn.click();
  if (e.key.toLowerCase() === 'r') document.getElementById('replayBtn').click();
  if (e.key === 'Escape' && !breathOverlay.hidden) closeBreath();
});

// ── tiny audio (web audio API; lazy & quiet) ──────────────
let audioCtx = null;
function ensureCtx() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}
function playChime() {
  try {
    const ctx = ensureCtx();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'sine';
    o.frequency.value = 720 + Math.random() * 240;
    g.gain.value = 0;
    o.connect(g).connect(ctx.destination);
    const t0 = ctx.currentTime;
    g.gain.linearRampToValueAtTime(0.06, t0 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.5);
    o.start(t0); o.stop(t0 + 0.55);
  } catch (_) {}
}
let ambientNodes = [];
function startAmbient() {
  try {
    const ctx = ensureCtx();
    // gentle pad: two detuned triangles + lowpass
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 700;
    const gain = ctx.createGain();
    gain.gain.value = 0;
    gain.gain.linearRampToValueAtTime(0.04, ctx.currentTime + 1.5);
    lp.connect(gain).connect(ctx.destination);
    [220, 277.18, 329.63].forEach((f, i) => {
      const o = ctx.createOscillator();
      o.type = 'triangle';
      o.frequency.value = f;
      o.detune.value = (i - 1) * 6;
      o.connect(lp);
      o.start();
      ambientNodes.push(o);
    });
    ambientNodes.push(gain);
  } catch (_) {}
}
function stopAmbient() {
  if (!ambientNodes.length) return;
  const ctx = audioCtx;
  const gain = ambientNodes[ambientNodes.length - 1];
  try {
    gain.gain.cancelScheduledValues(ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.6);
    setTimeout(() => {
      ambientNodes.forEach(n => { try { n.stop && n.stop(); } catch (_) {} });
      ambientNodes = [];
    }, 700);
  } catch (_) {}
}

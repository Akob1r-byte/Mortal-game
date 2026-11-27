'use strict';
const cv = document.getElementById('game'), cx = cv.getContext('2d');
const W = 960, H = 540, GY = 452;
const rnd = (a, b) => a + Math.random() * (b - a);

/* ---------- Elementlar va 15 ta jangchi ---------- */
const EL = {
  fire:   { e: '🔥', n: 'Olov',   c: ['#ff3d00', '#ff9100', '#ffd54f'] },
  ice:    { e: '❄️', n: 'Muz',    c: ['#ffffff', '#81d4fa', '#29b6f6'] },
  elec:   { e: '⚡', n: 'Chaqmoq', c: ['#ffffff', '#fff176', '#b388ff'] },
  poison: { e: '☠️', n: 'Zahar',  c: ['#b2ff59', '#64dd17', '#1b5e20'] },
  wind:   { e: '🌪️', n: 'Shamol', c: ['#e0f7fa', '#80deea', '#4db6ac'] },
  earth:  { e: '🪨', n: 'Tosh',   c: ['#d7ccc8', '#a1887f', '#6d4c41'] },
  dark:   { e: '🌑', n: 'Zulmat', c: ['#e040fb', '#7c4dff', '#311b92'] },
  light:  { e: '☀️', n: 'Nur',    c: ['#ffffff', '#fff59d', '#ffca28'] }
};
const CH = [
  { n: 'Olovxon',   g: 'm', el: 'fire',   c: '#e8430c' },
  { n: 'Alanga',    g: 'f', el: 'fire',   c: '#ff8f1f' },
  { n: 'Muzbek',    g: 'm', el: 'ice',    c: '#4fc3f7' },
  { n: 'Qorqiz',    g: 'f', el: 'ice',    c: '#b3e5fc' },
  { n: 'Chaqmoq',   g: 'm', el: 'elec',   c: '#ffe600' },
  { n: 'Yashin',    g: 'f', el: 'elec',   c: '#c792ff' },
  { n: 'Zaharxon',  g: 'm', el: 'poison', c: '#76ff03' },
  { n: 'Ilonbonu',  g: 'f', el: 'poison', c: '#2fbf71' },
  { n: 'Shamolbek', g: 'm', el: 'wind',   c: '#7fe3cf' },
  { n: "Bo'ron",    g: 'f', el: 'wind',   c: '#4db6ac' },
  { n: 'Toshbobo',  g: 'm', el: 'earth',  c: '#b08a5a' },
  { n: 'Zilzila',   g: 'f', el: 'earth',  c: '#d2693a' },
  { n: 'Soyabek',   g: 'm', el: 'dark',   c: '#7e57c2' },
  { n: 'Tunmalika', g: 'f', el: 'dark',   c: '#d81b60' },
  { n: 'Nurxon',    g: 'm', el: 'light',  c: '#ffca28' }
];

/* ---------- Ovoz ---------- */
let AC;
function sfx(f, d, t = 'square') {
  try {
    AC = AC || new AudioContext();
    const o = AC.createOscillator(), g = AC.createGain(), n = AC.currentTime;
    o.type = t; o.frequency.setValueAtTime(f, n);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, f / 3), n + d);
    g.gain.setValueAtTime(.07, n); g.gain.exponentialRampToValueAtTime(.001, n + d);
    o.connect(g); g.connect(AC.destination); o.start(); o.stop(n + d);
  } catch (e) {}
}

/* ---------- Effektlar: zarrachalar, chaqmoq, olov, muz ---------- */
let PT = [], BO = [], PR = [], shake = 0, flash = 0, flashC = '#fff';
function emit(x, y, el, n, sp = 300, up = 0) {
  const cs = EL[el].c;
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.283, s = Math.random() * sp, l = .4 + Math.random() * .5;
    PT.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - up, l, m: l, c: cs[i % 3],
      s: 2 + Math.random() * 5, g: el === 'fire' ? -260 : el === 'poison' ? 90 : el === 'wind' ? -40 : 600, el });
  }
}
function ring(x, y, c) { PT.push({ ring: 1, x, y, r: 10, l: .3, m: .3, c }); }
function bolt(x1, y1, x2, y2) {
  const p = [[x1, y1]], n = 8;
  for (let i = 1; i < n; i++) { const t = i / n; p.push([x1 + (x2 - x1) * t + rnd(-18, 18), y1 + (y2 - y1) * t + rnd(-18, 18)]); }
  p.push([x2, y2]); BO.push({ p, l: .25, m: .25 });
}
function fx(el, x, y, big) {
  const n = big ? 46 : 20;
  emit(x, y, el, n, big ? 460 : 280, 120);
  ring(x, y, EL[el].c[1]);
  if (el === 'fire') emit(x, y, 'fire', n / 2, 120, 340);
  if (el === 'ice') { emit(x, y, 'ice', n / 2, 420, 60); ring(x, y, '#fff'); }
  if (el === 'elec') {
    for (let i = 0; i < (big ? 5 : 3); i++) bolt(x, y - 60 + rnd(-20, 20), x + rnd(-150, 150), y + rnd(-100, 100));
    flash = big ? .5 : .25; flashC = '#fff9c4';
  }
  if (el === 'earth') emit(x, y + 40, 'earth', 14, 300, 300);
  shake = Math.max(shake, big ? 12 : 6);
  sfx(big ? 110 : 180, .12);
}
function fatalFx(el, x, y) {
  emit(x, y, el, 160, 760, 320); emit(x, y, 'light', 60, 600, 200);
  for (let i = 0; i < 4; i++) ring(x, y, EL[el].c[i % 3]);
  if (el === 'elec') for (let i = 0; i < 12; i++) bolt(x, y, x + rnd(-300, 300), y + rnd(-260, 180));
  if (el === 'fire') emit(x, y + 60, 'fire', 90, 200, 600);
  if (el === 'ice') emit(x, y, 'ice', 90, 650, 100);
}

/* ---------- Jangchilar ---------- */
const D = { punch: { dur: .28, hit: .1, dmg: 6, rng: 80 }, kick: { dur: .4, hit: .15, dmg: 9, rng: 104 }, special: { dur: .5, hit: .2, dmg: 0, rng: 0 } };
const M1 = { l: 'KeyA', r: 'KeyD', u: 'KeyW', d: 'KeyS', p: 'KeyF', k: 'KeyG', s: 'KeyH' };
const M2 = { l: 'ArrowLeft', r: 'ArrowRight', u: 'ArrowUp', d: 'ArrowDown', p: 'KeyJ', k: 'KeyK', s: 'KeyL' };
const K = {};
const rd = M => { const o = {}; for (const a in M) o[a] = K[M[a]] ? 1 : 0; return o; };
const NOKEY = { l: 0, r: 0, u: 0, d: 0, p: 0, k: 0, s: 0 };

let p1, p2, S = { mode: 'menu', tm: 0, time: 60, fin: 0, round: 1, vs: 'cpu', w: null, l: null, aiT: 0 };

function mk(i, side) { const f = { ch: CH[i], side, wins: 0 }; reset(f); return f; }
function reset(f) {
  Object.assign(f, { x: f.side ? 720 : 240, y: GY, vx: 0, vy: 0, face: f.side ? -1 : 1, hp: 100, hpv: 100,
    st: 'idle', t: 0, cd: 0, at: null, froze: 0, fz: '', dot: null });
}
function newRound() {
  reset(p1); reset(p2); PR = []; PT = []; BO = [];
  S.round = p1.wins + p2.wins + 1; S.mode = 'intro'; S.tm = 2.4;
}

function phys(f, dt) {
  f.vy += 2000 * dt; f.y += f.vy * dt;
  if (f.y >= GY) { f.y = GY; f.vy = 0; }
  f.x += f.vx * dt; f.x = Math.max(40, Math.min(W - 40, f.x));
  if (f.st === 'ko' || f.st === 'kneel' || f.st === 'dead') f.vx -= f.vx * Math.min(1, 5 * dt);
}
function startAtk(f, ty) { f.at = Object.assign({ ty, done: false }, D[ty]); f.t = f.at.dur; f.st = ty; }

function upd(f, o, k, dt) {
  f.hpv += (f.hp - f.hpv) * Math.min(1, dt * 3);
  f.cd -= dt;
  if (f.dot && f.dot.t > 0) {
    f.dot.t -= dt; f.dot.k -= dt;
    if (f.dot.k <= 0) { f.dot.k = .5; if (S.mode === 'fight') f.hp = Math.max(0, f.hp - 1.2); }
    emit(f.x + rnd(-15, 15), f.y - rnd(20, 110), f.dot.el, 1, 40, 80);
  }
  if (f.froze > 0) f.froze -= dt;
  if (f.st === 'ko' || f.st === 'kneel' || f.st === 'dead') { phys(f, dt); return; }
  if (f.froze > 0) { f.vx = 0; phys(f, dt); return; }
  const air = f.y < GY;
  if (f.st === 'hurt') {
    f.t -= dt; f.vx -= f.vx * Math.min(1, 6 * dt);
    if (f.t <= 0) f.st = 'idle';
  } else if (f.at) {
    f.t -= dt;
    const el = f.at.dur - f.t;
    if (!f.at.done && el >= f.at.hit) { f.at.done = true; resolve(f, o); }
    if (f.t <= 0) { f.at = null; f.st = 'idle'; }
    if (!air) f.vx *= .8;
  } else {
    f.face = o.x > f.x ? 1 : -1;
    if (k.d && !air) { f.st = 'block'; f.vx = 0; }
    else {
      const mv = (k.r ? 1 : 0) - (k.l ? 1 : 0);
      if (!air) f.vx = mv * 250;
      f.st = air ? 'jump' : (mv ? 'walk' : 'idle');
      if (k.u && !air) f.vy = -780;
      if (k.p) startAtk(f, 'punch');
      else if (k.k) startAtk(f, 'kick');
      else if (k.s && f.cd <= 0) startAtk(f, 'special');
    }
  }
  phys(f, dt);
}

function resolve(f, o) {
  if (S.mode !== 'fight') return;
  const a = f.at;
  if (a.ty === 'special') {
    f.cd = 1.4;
    const x = f.x + f.face * 50, y = f.y - 85;
    PR.push({ x, y, vx: f.face * 560, o: f, el: f.ch.el, l: 2 });
    emit(x, y, f.ch.el, 16, 220); ring(x, y, EL[f.ch.el].c[1]); sfx(320, .18, 'sawtooth');
    return;
  }
  const dx = (o.x - f.x) * f.face;
  if (dx > -10 && dx < a.rng && Math.abs(o.y - f.y) < 90 && o.st !== 'ko' && o.st !== 'kneel') hurt(f, o, a.dmg, false);
  else sfx(90, .05, 'triangle');
}

function hurt(a, v, dmg, pj) {
  if (S.mode !== 'fight') return;
  const el = a.ch.el, front = v.face === (a.x > v.x ? 1 : -1), x = v.x, y = v.y - (pj ? 75 : 88);
  if (el === 'light') dmg *= 1.15;
  if (v.st === 'block' && front && !v.at) {
    v.hp -= dmg * .12; emit(x + v.face * 22, y, 'light', 10, 240); shake = 3; v.vx = -v.face * 60; sfx(160, .06);
    return;
  }
  v.hp -= dmg; v.st = 'hurt'; v.t = .3; v.at = null;
  v.vx = (v.x > a.x ? 1 : -1) * (el === 'wind' ? 520 : 300);
  fx(el, x, y, dmg >= 9 || pj);
  if (el === 'ice') { v.froze = .8; v.fz = 'ice'; }
  else if (el === 'elec') { v.froze = .45; v.fz = 'elec'; }
  else if (el === 'fire' || el === 'poison') v.dot = { el, t: 2.2, k: .5 };
  if (el === 'dark') a.hp = Math.min(100, a.hp + 2);
  v.hp = Math.max(0, v.hp);
}

/* ---------- Kompyuter (AI) ---------- */
function ai(f, o, dt) {
  f.a = f.a || { t: 0, m: 'f' };
  f.a.t -= dt;
  const d = Math.abs(o.x - f.x);
  if (f.a.t <= 0) {
    f.a.t = .12 + Math.random() * .35;
    const r = Math.random(); let m = 'f';
    if (o.at && d < 130 && r < .45) m = 'd';
    else if (d > 300) m = r < .3 && f.cd <= 0 ? 's' : r < .45 ? 'u' : 'f';
    else if (d > 110) m = r < .2 && f.cd <= 0 ? 's' : r < .35 ? 'u' : 'f';
    else m = r < .3 ? 'p' : r < .55 ? 'k' : r < .7 ? 'd' : r < .8 ? 'b' : 'f';
    f.a.m = m;
  }
  const k = Object.assign({}, NOKEY), tw = o.x > f.x ? 'r' : 'l', aw = tw === 'r' ? 'l' : 'r', m = f.a.m;
  if (m === 'f' && d > 85) k[tw] = 1;
  if (m === 'b') k[aw] = 1;
  if (m === 'd') k.d = 1;
  if (m === 'u') { k.u = 1; k[tw] = 1; }
  if (m === 'p') k.p = 1;
  if (m === 'k') k.k = 1;
  if (m === 's') k.s = 1;
  return k;
}

/* ---------- Raund va o'yin oqimi ---------- */
function endRound(w, l) {
  w.wins++; l.hp = 0; l.dot = null; w.dot = null; l.at = null; S.w = w; S.l = l;
  if (w.wins >= 2) {
    // Yakuniy zarba: FINISH HIM!
    S.mode = 'finish'; S.fin = 7; S.aiT = 1.4 + Math.random();
    l.st = 'kneel'; l.froze = 0; l.vx = 0;
    if (w.at || w.st === 'hurt') { w.at = null; w.st = 'idle'; }
    w.vx = 0; shake = 14; flash = .6; flashC = '#ff2a2a'; sfx(70, .6, 'sawtooth');
  } else {
    S.mode = 'roundend'; S.tm = 2.6;
    l.st = 'ko'; l.vy = -420; l.vx = (l.x > w.x ? 1 : -1) * 260; shake = 10; sfx(80, .4, 'sawtooth');
  }
}
function timeUp() {
  if (p1.hp === p2.hp) { S.mode = 'roundend'; S.tm = 2; S.w = null; return; }
  const w = p1.hp > p2.hp ? p1 : p2, l = w === p1 ? p2 : p1;
  w.wins++; l.st = 'ko'; l.vy = -300; S.w = w; S.l = l;
  if (w.wins >= 2) S.mode = 'end'; else { S.mode = 'roundend'; S.tm = 2.6; }
}
function fatality() {
  const w = S.w, l = S.l;
  S.mode = 'fatal'; S.tm = 3.4; l.st = 'dead'; l.hp = 0;
  fatalFx(w.ch.el, l.x, l.y - 70);
  shake = 30; flash = 1; flashC = EL[w.ch.el].c[1]; sfx(55, .9, 'sawtooth');
}

function step(dt) {
  shake = Math.max(0, shake - dt * 30); flash = Math.max(0, flash - dt * 2);
  PT.forEach(p => {
    p.l -= dt;
    if (p.ring) { p.r += dt * 520; return; }
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; p.vx *= .985;
  });
  PT = PT.filter(p => p.l > 0);
  BO.forEach(b => b.l -= dt); BO = BO.filter(b => b.l > 0);
  if (Math.random() < .5) { emit(62, GY - 142, 'fire', 1, 30, 120); emit(898, GY - 142, 'fire', 1, 30, 120); }
  if (S.mode === 'menu') return;

  const m = S.mode;
  if (m === 'fight') {
    S.time -= dt;
    const k1 = rd(M1), k2 = S.vs === 'cpu' ? ai(p2, p1, dt) : rd(M2);
    upd(p1, p2, k1, dt); upd(p2, p1, k2, dt);
  } else {
    upd(p1, p2, NOKEY, dt); upd(p2, p1, NOKEY, dt);
  }
  // Bir-birining ichiga kirib ketmasin
  if (Math.abs(p1.y - p2.y) < 60 && Math.abs(p1.x - p2.x) < 44 && p1.st !== 'ko' && p2.st !== 'ko') {
    const push = (44 - Math.abs(p1.x - p2.x)) / 2, dir = p1.x < p2.x ? -1 : 1;
    p1.x += dir * push; p2.x -= dir * push;
  }
  // Sehrli zarbalar (projektillar)
  PR.forEach(p => {
    p.x += p.vx * dt; p.l -= dt; emit(p.x, p.y, p.el, 2, 70, p.el === 'fire' ? 100 : 0);
    const t = p.o === p1 ? p2 : p1;
    if (m === 'fight' && Math.abs(p.x - t.x) < 34 && Math.abs(p.y - (t.y - 70)) < 78) { p.l = 0; hurt(p.o, t, 12, true); }
    if (p.x < -40 || p.x > W + 40) p.l = 0;
  });
  PR = PR.filter(p => p.l > 0);

  if (m === 'intro') { S.tm -= dt; if (S.tm <= 0) { S.mode = 'fight'; S.time = 60; } }
  else if (m === 'fight') {
    if (p1.hp <= 0) endRound(p2, p1);
    else if (p2.hp <= 0) endRound(p1, p2);
    else if (S.time <= 0) timeUp();
  }
  else if (m === 'roundend') { S.tm -= dt; if (S.tm <= 0) newRound(); }
  else if (m === 'finish') {
    S.fin -= dt; S.aiT -= dt;
    const cpuWin = S.vs === 'cpu' && S.w === p2;
    if (cpuWin ? S.aiT <= 0 : rd(S.w === p1 ? M1 : M2).s) fatality();
    else if (S.fin <= 0) S.mode = 'end';
  }
  else if (m === 'fatal') {
    S.tm -= dt;
    if (S.tm > 1.8 && Math.random() < .6) emit(S.l.x, S.l.y - 70, S.w.ch.el, 4, 400, 200);
    if (S.tm <= 0) S.mode = 'end';
  }
}

/* ---------- Chizish: fon ---------- */
const BG = document.createElement('canvas'); BG.width = W; BG.height = H;
(() => {
  const g = BG.getContext('2d');
  let s = g.createLinearGradient(0, 0, 0, GY);
  s.addColorStop(0, '#12020a'); s.addColorStop(.6, '#4a0d16'); s.addColorStop(1, '#a8321c');
  g.fillStyle = s; g.fillRect(0, 0, W, H);
  g.shadowColor = '#ffb36b'; g.shadowBlur = 60; g.fillStyle = '#ffe9c4';
  g.beginPath(); g.arc(690, 125, 58, 0, 7); g.fill(); g.shadowBlur = 0;
  g.fillStyle = '#1a0610'; g.beginPath(); g.moveTo(0, GY);
  [0, 330, 120, 250, 230, 320, 340, 220, 470, 310, 600, 240, 740, 320, 860, 230, 960, 300].reduce((a, v, i, r) => { if (i % 2 === 0) g.lineTo(v, r[i + 1]); return a; }, 0);
  g.lineTo(W, GY); g.fill();
  g.fillStyle = '#0d0309';
  g.fillRect(410, 290, 140, GY - 290);
  g.beginPath(); g.moveTo(380, 300); g.lineTo(480, 240); g.lineTo(580, 300); g.fill();
  g.beginPath(); g.moveTo(400, 262); g.lineTo(480, 215); g.lineTo(560, 262); g.fill();
  g.fillRect(150, 110, 36, GY - 110); g.fillRect(774, 110, 36, GY - 110);
  g.fillRect(52, GY - 130, 20, 130); g.fillRect(888, GY - 130, 20, 130);
  s = g.createLinearGradient(0, GY, 0, H); s.addColorStop(0, '#34110c'); s.addColorStop(1, '#080203');
  g.fillStyle = s; g.fillRect(0, GY, W, H - GY);
  g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 2;
  for (let i = 0; i < 10; i++) { const y = GY + 6 + i * i * .9; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  g.shadowColor = '#ff5a2a'; g.shadowBlur = 14; g.fillStyle = '#e0502b'; g.fillRect(0, GY - 2, W, 3);
})();

/* ---------- Chizish: jangchi ---------- */
function limb(x, y, a, l, w, col) {
  cx.strokeStyle = col; cx.lineWidth = w; cx.lineCap = 'round';
  cx.beginPath(); cx.moveTo(x, y); cx.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); cx.stroke();
  return [x + Math.cos(a) * l, y + Math.sin(a) * l];
}
function drawF(f, label) {
  if (f.st === 'dead') return;
  const c = f.ch, E = EL[c.el], T = performance.now() / 1000, col = c.c, skin = '#e2b48c', pant = '#15151c';
  cx.save(); cx.translate(f.x, f.y);
  cx.fillStyle = 'rgba(0,0,0,.4)'; cx.beginPath(); cx.ellipse(0, 0, 36, 9, 0, 0, 7); cx.fill();
  if (f.froze > 0 && f.fz === 'elec') cx.translate(rnd(-3, 3), rnd(-2, 2));
  cx.scale(f.face, 1);
  let hip = -62, lean = 0, la = [1.5, 1.65], aa = [-.6, .3], al = 38, ll = 60, pr = 0, glow = false;
  const s = f.st;
  if (s === 'ko') { cx.rotate(-1.5); cx.translate(0, -6); aa = [1.2, 1.7]; }
  else if (s === 'kneel') { hip = -34; la = [.25, Math.PI - .35]; ll = 42; lean = .22; aa = [1.5, 1.6]; }
  else if (s === 'hurt') { lean = -.3; aa = [1.2, 1.8]; }
  else if (s === 'block') { hip = -52; la = [1.1, 2]; aa = [-1.4, -1.2]; al = 34; }
  else if (f.at) {
    pr = Math.sin(Math.min(1, 1 - f.t / f.at.dur) * Math.PI);
    if (f.at.ty === 'punch') { aa = [-.05, .9]; al = 38 + pr * 32; lean = .12 * pr; }
    else if (f.at.ty === 'kick') { la = [1.57 - pr * 1.5, 1.7]; ll = 60 + pr * 14; lean = -.25 * pr; aa = [.9, .4]; }
    else { aa = [-.1, -.05]; al = 44; glow = true; }
  }
  else if (f.y < GY) { la = [1, 2]; aa = [-.3, .2]; }
  else if (s === 'walk') { const w = Math.sin(T * 12); la = [1.57 + w * .5, 1.57 - w * .5]; aa = [-.6 - w * .3, .4 + w * .4]; }
  else hip = -62 + Math.sin(T * 4) * 1.5;
  if (glow || f.cd > 1.2) { cx.shadowColor = E.c[1]; cx.shadowBlur = 24; }

  limb(0, hip, la[1], ll, 13, pant);
  const lf = limb(0, hip, la[0], ll, 13, pant);
  cx.fillStyle = col; cx.beginPath(); cx.arc(lf[0], lf[1], 7.5, 0, 7); cx.fill();
  if (c.g === 'f') { cx.fillStyle = col; cx.beginPath(); cx.moveTo(-13, hip - 6); cx.lineTo(13, hip - 6); cx.lineTo(23, hip + 24); cx.lineTo(-23, hip + 24); cx.fill(); }
  const nk = limb(0, hip, -1.57 + lean, 52, 25, col);
  cx.fillStyle = '#111'; cx.fillRect(-12, hip - 5, 24, 6);
  const sx = nk[0], sy = nk[1] + 8;
  limb(sx, sy, aa[1], al * .9, 10, skin);
  const hx = nk[0] + 3 + lean * 10, hy = nk[1] - 14;
  if (c.g === 'f') { limb(hx - 10, hy - 3, Math.PI - .5 + Math.sin(T * 6) * .3, 36, 9, col); }
  cx.fillStyle = skin; cx.beginPath(); cx.arc(hx, hy, 15, 0, 7); cx.fill();
  cx.fillStyle = c.g === 'f' ? '#141018' : '#0e0e12'; cx.beginPath(); cx.arc(hx, hy, 15.5, Math.PI * 1.02, Math.PI * 2.05); cx.fill();
  if (c.g === 'm') { cx.fillStyle = col; cx.beginPath(); cx.arc(hx, hy, 15, .1, Math.PI - .1); cx.fill(); }
  cx.fillStyle = E.c[1]; cx.shadowColor = E.c[1]; cx.shadowBlur = 8; cx.fillRect(hx + 3, hy - 4, 9, 3.5); cx.shadowBlur = glow || f.cd > 1.2 ? 24 : 0;
  const fh = limb(sx, sy, aa[0], al, 11, skin);
  cx.fillStyle = col; cx.beginPath(); cx.arc(fh[0], fh[1], 7.5, 0, 7); cx.fill();
  if (f.at && f.at.ty === 'special' && pr > 0) {
    const g = cx.createRadialGradient(fh[0] + 10, fh[1], 2, fh[0] + 10, fh[1], 10 + pr * 24);
    g.addColorStop(0, '#fff'); g.addColorStop(.4, E.c[1]); g.addColorStop(1, 'transparent');
    cx.fillStyle = g; cx.beginPath(); cx.arc(fh[0] + 10, fh[1], 10 + pr * 24, 0, 7); cx.fill();
  }
  cx.shadowBlur = 0;
  if (f.froze > 0 && f.fz === 'ice') {
    cx.fillStyle = 'rgba(160,225,255,.55)'; cx.strokeStyle = '#fff'; cx.lineWidth = 2;
    cx.beginPath(); cx.moveTo(-34, 0); cx.lineTo(-26, -132); cx.lineTo(0, -156); cx.lineTo(26, -132); cx.lineTo(34, 0); cx.closePath(); cx.fill(); cx.stroke();
  }
  cx.restore();
  if (label && f.st !== 'ko') {
    cx.fillStyle = col; cx.font = '700 13px Georgia'; cx.textAlign = 'center'; cx.fillText(label, f.x, f.y - 165);
  }
}

function drawPR(p) {
  const E = EL[p.el];
  cx.save(); cx.translate(p.x, p.y); cx.globalCompositeOperation = 'lighter';
  const g = cx.createRadialGradient(0, 0, 2, 0, 0, 32);
  g.addColorStop(0, '#fff'); g.addColorStop(.35, E.c[1]); g.addColorStop(1, 'transparent');
  cx.fillStyle = g; cx.beginPath(); cx.arc(0, 0, 32, 0, 7); cx.fill();
  if (p.el === 'elec') { cx.strokeStyle = '#fff'; cx.lineWidth = 2; for (let i = 0; i < 3; i++) { cx.beginPath(); cx.moveTo(0, 0); for (let j = 1; j < 5; j++) cx.lineTo(rnd(-36, 36), rnd(-36, 36)); cx.stroke(); } }
  if (p.el === 'ice') { cx.rotate(p.x / 40); cx.fillStyle = '#e1f5fe'; cx.beginPath(); cx.moveTo(0, -22); cx.lineTo(12, 0); cx.lineTo(0, 22); cx.lineTo(-12, 0); cx.fill(); }
  cx.restore();
}

/* ---------- Chizish: HUD va matnlar ---------- */
function bigText(t, y, size, color, sub) {
  cx.save(); cx.textAlign = 'center'; cx.font = `900 ${size}px Impact, 'Arial Black', sans-serif`;
  cx.lineJoin = 'round'; cx.lineWidth = 10; cx.strokeStyle = '#000'; cx.strokeText(t, W / 2, y);
  cx.shadowColor = color; cx.shadowBlur = 24; cx.fillStyle = color; cx.fillText(t, W / 2, y);
  cx.shadowBlur = 0;
  if (sub) { cx.font = '700 20px Georgia'; cx.fillStyle = '#f3e6d0'; cx.lineWidth = 5; cx.strokeText(sub, W / 2, y + 40); cx.fillText(sub, W / 2, y + 40); }
  cx.restore();
}
function bar(f, x, w, right) {
  cx.fillStyle = 'rgba(0,0,0,.7)'; cx.fillRect(x - 3, 15, w + 6, 30);
  const p = Math.max(0, f.hp / 100) * w, pv = Math.max(0, f.hpv / 100) * w;
  const fill = (v, c) => { cx.fillStyle = c; cx.fillRect(right ? x + w - v : x, 18, v, 24); };
  fill(pv, '#f2b632'); fill(p, f.hp > 30 ? '#3ddc84' : '#e0201a');
  cx.fillStyle = '#f3e6d0'; cx.font = '700 17px Georgia'; cx.textAlign = right ? 'right' : 'left';
  cx.fillText(`${EL[f.ch.el].e} ${f.ch.n}`, right ? x + w : x, 66);
  for (let i = 0; i < 2; i++) {
    cx.beginPath(); cx.arc(right ? x + w - 8 - i * 20 : x + 8 + i * 20, 80, 7, 0, 7);
    cx.fillStyle = i < f.wins ? '#f2b632' : '#3a2a2a'; cx.fill();
  }
}
function render() {
  cx.save(); cx.textAlign = 'left';
  if (shake > 0) cx.translate(rnd(-shake, shake), rnd(-shake, shake));
  cx.drawImage(BG, 0, 0);
  if (p1) {
    const lab2 = S.vs === 'cpu' ? 'CPU' : 'P2';
    if (p2.st === 'ko') { drawF(p2); drawF(p1, 'P1'); } else { drawF(p1, 'P1'); drawF(p2, lab2); }
    PR.forEach(drawPR);
  }
  cx.globalCompositeOperation = 'lighter';
  PT.forEach(p => {
    cx.globalAlpha = Math.max(0, p.l / p.m);
    if (p.ring) { cx.strokeStyle = p.c; cx.lineWidth = 5; cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, 7); cx.stroke(); return; }
    cx.fillStyle = p.c;
    if (p.el === 'ice') { cx.save(); cx.translate(p.x, p.y); cx.rotate(p.l * 8); cx.fillRect(-p.s / 2, -p.s, p.s, p.s * 2); cx.restore(); }
    else { cx.beginPath(); cx.arc(p.x, p.y, p.s * (p.el === 'fire' ? p.l / p.m + .3 : 1), 0, 7); cx.fill(); }
  });
  cx.globalAlpha = 1;
  BO.forEach(b => {
    cx.globalAlpha = b.l / b.m; cx.lineJoin = 'round';
    [['#b388ff', 9], ['#fff176', 5], ['#fff', 2]].forEach(([c, w]) => {
      cx.strokeStyle = c; cx.lineWidth = w; cx.beginPath(); b.p.forEach((q, i) => i ? cx.lineTo(q[0], q[1]) : cx.moveTo(q[0], q[1])); cx.stroke();
    });
  });
  cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over';
  cx.restore();

  if (flash > 0) { cx.globalAlpha = Math.min(1, flash); cx.fillStyle = flashC; cx.fillRect(0, 0, W, H); cx.globalAlpha = 1; }
  if (!p1 || S.mode === 'menu') return;
  bar(p1, 30, 390, false); bar(p2, 540, 390, true);
  cx.fillStyle = 'rgba(0,0,0,.75)'; cx.fillRect(440, 12, 80, 44);
  cx.fillStyle = '#f2b632'; cx.font = '900 32px Impact, sans-serif'; cx.textAlign = 'center';
  cx.fillText(Math.max(0, Math.ceil(S.time)), 480, 45);

  const pulse = 1 + Math.sin(performance.now() / 110) * .05, m = S.mode;
  if (m === 'intro') S.tm > 1.2 ? bigText('RAUND ' + S.round, 270, 90, '#f2b632') : bigText('JANG!', 270, 120 * pulse, '#ff3b2a');
  else if (m === 'roundend') bigText(S.w ? S.w.ch.n + " g'olib!" : 'Durang', 270, 80, '#f2b632');
  else if (m === 'finish') {
    const cpuWin = S.vs === 'cpu' && S.w === p2;
    bigText('FINISH HIM!', 250, 118 * pulse, '#e01b1b', cpuWin ? '' : `${S.w === p1 ? 'H' : 'L'} tugmasini bos: maxsus zarba bilan yakunla  (${Math.ceil(S.fin)})`);
  }
  else if (m === 'fatal') bigText('FATALITY', 260, 130 * pulse, EL[S.w.ch.el].c[1], S.w.ch.n + ' ' + EL[S.w.ch.el].e);
  else if (m === 'end') bigText(S.w.ch.n + " g'alaba qildi!", 260, 76, '#f2b632', 'Enter tugmasi: menyuga qaytish');
}

/* ---------- Menyu ---------- */
const menu = document.getElementById('menu'), grid = document.getElementById('grid'), pick = document.getElementById('pick');
let vs = 'cpu', stage = 0, sel = [];
CH.forEach((c, i) => {
  const b = document.createElement('button');
  b.className = 'card'; b.style.setProperty('--c', c.c);
  b.innerHTML = `<i>${EL[c.el].e}</i><b>${c.n}</b><small>${c.g === 'f' ? 'Qiz' : 'Yigit'}, ${EL[c.el].n}</small>`;
  b.onclick = () => choose(i); grid.appendChild(b);
});
document.querySelectorAll('#modes button').forEach(b => b.onclick = () => {
  vs = b.dataset.m; stage = 0; sel = [];
  document.querySelectorAll('#modes button').forEach(x => x.classList.toggle('on', x === b));
  pick.textContent = "1-o'yinchi, jangchingni tanla";
});
function choose(i) {
  sel[stage] = i;
  if (vs === 'cpu') { let r; do { r = Math.floor(Math.random() * CH.length); } while (r === i); sel[1] = r; start(); }
  else if (stage === 0) { stage = 1; pick.textContent = "2-o'yinchi, jangchingni tanla"; }
  else start();
}
function start() {
  S.vs = vs; p1 = mk(sel[0], 0); p2 = mk(sel[1], 1);
  menu.style.display = 'none'; newRound(); stage = 0; sel = [];
  pick.textContent = "1-o'yinchi, jangchingni tanla";
}
function toMenu() { S.mode = 'menu'; menu.style.display = 'flex'; }

addEventListener('keydown', e => {
  K[e.code] = 1;
  if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault();
  if (e.code === 'Escape' && S.mode !== 'menu') toMenu();
  if (e.code === 'Enter' && S.mode === 'end') toMenu();
});
addEventListener('keyup', e => { K[e.code] = 0; });

let last = 0;
function loop(ts) {
  const dt = Math.min(.033, (ts - last) / 1000 || 0); last = ts;
  step(dt); render(); requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

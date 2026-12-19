// Field Day: seven track and field events under the lights. Standalone page: ../field_day.html
// Art: games/*.webp (3D renders) with frame data in games/atlas.js. Team names, colors and rivals: games/team.js.
(function () {
'use strict';
const $ = s => document.querySelector(s), AT = window.GM_ATLAS, TM = window.GM_TEAM, TAU = Math.PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, rnd = (a, b) => a + Math.random() * (b - a), ease = t => t * t * (3 - 2 * t);
const CALM = matchMedia('(prefers-reduced-motion: reduce)').matches, TOUCH = matchMedia('(hover:none),(pointer:coarse)').matches;
const FONT = '"Bricolage Grotesque",system-ui,sans-serif';

// ------------------------------------------------------------------ events. m: marks to beat per meet (gold, silver, bronze)
const EV = [
  { k: 'sprint', name: '100 m dash', low: 1, u: 's', act: 'LEAN', icon: 'run3', pts: t => (19 - t) / 8 * 1000, m: [[13.4, 14.6, 16.5], [12.6, 13.3, 14.4], [11.9, 12.5, 13.3], [11.35, 11.8, 12.4], [10.9, 11.2, 11.7]],
    how: [['set0', 'Wait for the gun', 'Then go!'], ['run3', 'Tap {L} {R} in turn', 'Faster taps, faster feet. Holding one also works.'], ['drive0', 'Press {A} at the line', 'A late lean saves time.']] },
  { k: 'hurdles', name: 'Hurdles', low: 1, u: 's', act: 'JUMP', icon: 'hur1', pts: t => (22 - t) / 9.2 * 1000, m: [[14.4, 15.6, 17.5], [13.9, 14.5, 15.6], [13.3, 13.7, 14.4], [12.8, 13.1, 13.6], [12.4, 12.65, 13.1]],
    how: [['run0', 'You run on your own', 'Watch for the next hurdle.'], ['hur1', 'Press {A} to jump', 'Go when you reach the glowing strip.'], ['run5', 'Nail the timing', 'Perfect jumps make you faster.']] },
  { k: 'long', name: 'Long jump', u: 'm', act: 'JUMP', icon: 'lj2', pts: d => (d - 2.5) / 5.6 * 1000, m: [[4.4, 3.8, 3], [5.3, 4.9, 4.2], [6.1, 5.7, 5.1], [6.7, 6.4, 6], [7.05, 6.85, 6.5]],
    how: [['run3', 'Tap {L} {R} to run', 'Speed gives you distance.'], ['lj0', 'Press {A} at the board', 'Close to the white board, not past it.'], ['lj2', 'Press {A} again to reach', 'Just before you land.']] },
  { k: 'shot', name: 'Shot put', u: 'm', act: 'PUSH', icon: 'sp0', pts: d => (d - 5) / 12.4 * 1000, m: [[15.8, 13.5, 10.5], [16.2, 15, 13], [16.5, 15.6, 14.3], [16.8, 16.2, 15.3], [16.9, 16.6, 16.1]],
    how: [['sp0', 'Press {A} for power', 'Stop the bar near the top.'], ['sp1', 'Press {A} for angle', 'About 40 degrees flies farthest.'], ['sp2', 'Three throws', 'Your best one counts.']] },
  { k: 'high', name: 'High jump', u: 'm', act: 'JUMP', icon: 'hj1', pts: h => (h - 1) / 1.25 * 1000, m: [[1.7, 1.5, 1.3], [1.9, 1.8, 1.6], [2, 1.9, 1.75], [2.1, 2, 1.9], [2.2, 2.15, 2.05]],
    how: [['run3', 'You run on your own', 'Watch the glowing spot.'], ['hj0', 'Press {A} on the spot', 'That is your takeoff.'], ['hj1', 'Press {A} over the bar', 'Lift your legs. Three misses and you are done.']] },
  { k: 'jav', name: 'Javelin', u: 'm', act: 'THROW', icon: 'th0', pts: d => (d - 15) / 62 * 1000, m: [[50, 44, 34], [58.5, 54, 47], [64, 61, 56], [68, 66, 62], [70, 68.5, 66]],
    how: [['jav2', 'Tap {L} {R} to run', 'Build speed for power.'], ['th0', 'Hold {A} near the line', 'The angle starts to climb.'], ['th1', 'Let go around 40 degrees', 'Do not cross the white line.']] },
  { k: 'vault', name: 'Pole vault', u: 'm', act: 'PLANT', icon: 'pv1', pts: h => (h - 2) / 3.7 * 1000, m: [[4.2, 3.6, 3], [4.9, 4.5, 3.9], [5.2, 5, 4.4], [5.4, 5.2, 4.8], [5.4, 5.2, 5]],
    how: [['pol2', 'Tap {L} {R} to run', 'Speed bends the pole.'], ['pv0', 'Press {A} at the box', 'Plant on the glowing strip.'], ['pv2', 'Press {A} at the top', 'Push off when the ring closes.']] }
];
const MEETS = TM.meets, SUITS = TM.suits, SKINS = TM.skins, HALF = [.5, .42, .36, .3, .26];      // timing windows tighten meet by meet

// ------------------------------------------------------------------ save data (this device only)
const rd = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, wr = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const SAVE = Object.assign({ best: {}, med: {}, meet: 0, suit: 0, ch: 'a', skin: 1, plays: 0, seen: {}, mute: false, lo: false }, rd(TM.key, {}));
const medalAt = (t, k) => (SAVE.med[t] || {})[k] || 0;      // 3 gold, 2 silver, 1 bronze
const stars = () => MEETS.reduce((s, _, t) => s + EV.reduce((q, e) => q + medalAt(t, e.k), 0), 0);
const medalsIn = t => EV.filter(e => medalAt(t, e.k)).length, NEED = 4, openMeet = t => t === 0 || (t < MEETS.length && medalsIn(t - 1) >= NEED && openMeet(t - 1));
const pts = (e, v) => v == null ? 0 : clamp(Math.round(e.pts(v)), 0, 1000), allround = () => EV.reduce((s, e) => s + pts(e, SAVE.best[e.k]), 0);
const fmt = (e, v) => v == null ? 'no mark' : v.toFixed(e.k === 'jav' ? 1 : 2) + ' ' + e.u;
function nextEvent(t, from) { const s = from == null ? -1 : from; for (const want of [0, 1, 2]) for (let i = 1; i <= EV.length; i++) { const j = (s + i + EV.length) % EV.length; if (medalAt(t, EV[j].k) <= want && j !== from) return j; } return (s + 1) % EV.length; }
function goalText() {
  const t = SAVE.meet, n = medalsIn(t), e = EV[nextEvent(t)], md = medalAt(t, e.k), s = SUITS.find(q => q.need > stars()), su = s ? (s.need - stars()) + ' more medal points unlocks the ' + s.n + ' uniform' : 'Every uniform unlocked', beat = v => (e.low ? 'run under ' : 'beat ') + fmt(e, v);
  if (n < NEED && t < MEETS.length - 1) return { big: (NEED - n) + ' more medal' + (NEED - n > 1 ? 's open' : ' opens') + ' the ' + MEETS[t + 1].n, sub: 'Up next: ' + e.name + ', ' + beat(e.m[t][2 - md]) + ' for ' + ['bronze', 'silver', 'gold'][md], p: n / NEED };
  if (md < 3) return { big: ['Bronze', 'Silver', 'Gold'][md] + ' in the ' + e.name + ': ' + beat(e.m[t][2 - md]), sub: su, p: s ? stars() / s.need : 1 };
  return { big: 'All gold here! Chase a new personal best', sub: su, p: 1 };
}
function save() { if (dry) return; const g = goalText(); SAVE.goal = g.big; SAVE.goalSub = g.sub; SAVE.stars = stars(); SAVE.all = allround(); SAVE.meetName = MEETS[SAVE.meet].n; wr(TM.key, SAVE); if (SAVE.all > rd(TM.best, 0)) wr(TM.best, SAVE.all); }

// ------------------------------------------------------------------ sound (synth only)
let ac, master, crowdG, dry = false, beat = 0, nextNote = 0, nbuf;
function audio() {
  if (ac || SAVE.mute) { if (ac && ac.state === 'suspended') ac.resume(); return; }
  try {
    ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = .9; master.connect(ac.destination);
    nbuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const q = nbuf.getChannelData(0); for (let i = 0; i < q.length; i++) q[i] = Math.random() * 2 - 1;
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), f2 = ac.createBiquadFilter(); s.buffer = nbuf; s.loop = true; f.type = 'bandpass'; f.frequency.value = 750; f.Q.value = .6; f2.type = 'lowpass'; f2.frequency.value = 1600; crowdG = ac.createGain(); crowdG.gain.value = .02; s.connect(f); f.connect(f2); f2.connect(crowdG); crowdG.connect(master); s.start();
  } catch (e) { ac = null; }
}
const on = () => ac && !SAVE.mute && !dry;
function tone(f, d, type, vol, to, at) { if (!on()) return; const t = at || ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.type = type || 'triangle'; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(vol || .08, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g); g.connect(master); o.start(t); o.stop(t + d); }
function noise(d, vol, fq, at, type) { if (!on()) return; const t = at || ac.currentTime, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = nbuf; f.type = type || 'lowpass'; f.frequency.value = fq; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(f); f.connect(g); g.connect(master); s.start(t, Math.random()); s.stop(t + d); }
function sfx(n, v) {
  if (!on()) return; const now = ac.currentTime, run = (a, d, ty, vo, gap) => a.forEach((f, i) => tone(f, d, ty, vo, 0, now + i * gap));
  if (n === 'step') noise(.05, .05 + .05 * (v || 0), 500 + 300 * (v || 0)); else if (n === 'gun') { noise(.35, .5, 2600); tone(180, .2, 'square', .12, 50); }
  else if (n === 'jump') { tone(240, .2, 'triangle', .1, 620); noise(.12, .06, 1800); } else if (n === 'good') run([660, 990], .13, 'triangle', .09, .07);
  else if (n === 'perfect') run([784, 1175, 1568], .16, 'triangle', .09, .05); else if (n === 'clip') { noise(.18, .3, 900); tone(210, .2, 'square', .07, 80); }
  else if (n === 'throw') { noise(.4, .16, 1500, 0, 'bandpass'); tone(300, .35, 'sine', .08, 900); } else if (n === 'land') { noise(.3, .25, 380); tone(90, .2, 'sine', .2, 40); } else if (n === 'sand') noise(.5, .26, 1500);
  else if (n === 'beep') tone(520, .12, 'square', .05); else if (n === 'click') tone(520, .06, 'triangle', .07, 700); else if (n === 'foul') tone(220, .5, 'sawtooth', .08, 110);
  else if (n === 'win') { run([523, 659, 784, 1046, 1318], .34, 'triangle', .09, .1); run([262, 330, 392, 523, 659], .3, 'square', .025, .1); } else if (n === 'medal') run([784, 988, 1175], .2, 'triangle', .08, .09); else if (n === 'clap') for (let i = 0; i < 5; i++) noise(.05, .05, 2400, now + i * .02, 'bandpass');
}
function music() {
  if (!on() || ac.state !== 'running') return; const play = S.scr === 'play', t = ac.currentTime; crowdG.gain.setTargetAtTime(play ? .018 + hype * .13 : .016, t, .15);
  const st = 60 / (play ? 126 + hype * 14 : 104) / 4; if (nextNote < t) nextNote = t + .05;
  while (nextNote < t + .14) { const i = beat % 16, root = 110 * Math.pow(2, [0, -4, 3, -2][Math.floor(beat / 16) % 4] / 12), v = play ? .6 : 1;
    if (i % 8 === 0 || i === 10) tone(110, .13, 'sine', .13 * v, 42, nextNote); if (i % 8 === 4) noise(.09, .06 * v, 2000, nextNote, 'bandpass'); if (i % 2) noise(.025, .016 * v, 7000, nextNote, 'highpass');
    if ([0, 3, 6, 10, 12].includes(i)) tone(root / 2, .16, 'triangle', .085 * v, 0, nextNote); if (!play && [0, 4, 6, 10, 14].includes(i)) tone(root * [2, 3, 4, 3, 2.52][(i >> 1) % 5], .2, 'triangle', .022, 0, nextNote);
    beat++; nextNote += st; }
}

// ------------------------------------------------------------------ images
const IMG = {}, files = { a: 'ath-a', b: 'ath-b', p: 'props', crowd: 'crowd', sky: 'sky', ground: 'ground' };
const load = Promise.all(Object.keys(files).map(k => new Promise((ok, no) => { const i = new Image(); i.onload = () => { IMG[k] = i; ok(); }; i.onerror = no; i.src = 'games/' + files[k] + '.webp'; })));
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }, hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
// repaint the team-color uniform and the skin tone of a rendered sheet
const tints = new Map();
function sheet(ch, col, skin) {
  const id = ch + col + skin; if (tints.has(id)) { const v = tints.get(id); tints.delete(id); tints.set(id, v); return v; }
  const im = IMG[ch], base = SUITS[0].c; let out = im;
  if (col !== base || skin !== 1) try {
    const q = mk(im.width, im.height), x = q.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0);
    const I = x.getImageData(0, 0, q.width, q.height), d = I.data, C = hex(col), B = hex(base), K = hex(SKINS[skin]), k = K.map((v, i) => v / TM.skinBase[i]), rc = col !== base, rs = skin !== 1, blue = TM.tint === 'blue', hi = blue ? 2 : 0, lo = blue ? 0 : 2, span = B[hi] - B[lo];
    for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 8) continue; const r = d[i], g = d[i + 1], b = d[i + 2], h = d[i + hi], l = d[i + lo];
      if (rc && h - l > 26 && h > l * 1.3 && (blue ? b > g * 1.14 : g <= b && r > g * 1.45)) { const a = (h - l) / span, w = Math.max(0, l - B[lo] * a); d[i] = C[0] * a + w; d[i + 1] = C[1] * a + w; d[i + 2] = C[2] * a + w; }
      else if (rs && r > g && g > b && r - b > 34 && g < r * .82 && r > 70) { d[i] = r * k[0]; d[i + 1] = g * k[1]; d[i + 2] = b * k[2]; } }
    x.putImageData(I, 0, 0); out = mk(q.width, q.height); out.getContext('2d').drawImage(q, 0, 0);
  } catch (e) { out = im; }
  if (tints.size > 6) tints.delete(tints.keys().next().value); tints.set(id, out); return out;
}
const SIL = {}; function sil(ch, col) { const id = ch + col; if (SIL[id]) return SIL[id]; const im = IMG[ch], q = mk(im.width >> 1, im.height >> 1), x = q.getContext('2d'); x.drawImage(im, 0, 0, q.width, q.height); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, q.width, q.height); return SIL[id] = q; }
let glow; function buildGlow() { glow = mk(128, 128); const x = glow.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,252,252,1)'); g.addColorStop(.18, 'rgba(255,245,246,.55)'); g.addColorStop(.5, 'rgba(255,194,204,.14)'); g.addColorStop(1, 'rgba(214,55,82,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }

// ------------------------------------------------------------------ ground textures: 64 px per metre across, 40 deep, repeats every 16 m
const TX = 64, TZ = 40, ZN = -8, ZF = 31, TEX = {};
function buildGround() {
  const part = i => { const q = mk(256, 256); q.getContext('2d').drawImage(IMG.ground, i * 256, 0, 256, 256, 0, 0, 256, 256); return q; }, tr = part(0), gr = part(1), sa = part(2);
  const make = (z0, z1, f) => { const q = mk(1024, Math.round((z1 - z0) * TZ)), x = q.getContext('2d'), fill = (p, a, b, sh) => { const y = (z1 - b) * TZ, h = (b - a) * TZ; x.fillStyle = x.createPattern(p, 'repeat'); x.fillRect(0, y, 1024, h); if (sh) { x.fillStyle = sh; x.fillRect(0, y, 1024, h); } }, line = (z, w, col) => { x.fillStyle = col || 'rgba(255,253,253,.92)'; x.fillRect(0, (z1 - z) * TZ - w * TZ / 2, 1024, w * TZ); }; f(x, fill, line); return { c: q, z0, z1 }; };
  const mow = x => { for (let i = 0; i < 4; i++) { x.fillStyle = i % 2 ? 'rgba(10,40,20,.2)' : 'rgba(190,255,170,.05)'; x.fillRect(i * 256, 0, 256, x.canvas.height); } };
  TEX.track = make(ZN, ZF, (x, fill, line) => { fill(gr, ZN, ZF); mow(x); fill(tr, -3.2, 5.95); fill(tr, 19, 27, 'rgba(16,8,9,.25)'); [-2.4, -.8, .8, 2.4, 4, 5.6].forEach(z => line(z, .06)); [20, 21.5, 23, 24.5, 26].forEach(z => line(z, .09)); line(-3.2, .12); line(5.95, .1); });
  TEX.field = make(ZN, ZF, (x, fill, line) => { fill(gr, ZN, ZF); mow(x); fill(tr, 9, 17, 'rgba(16,8,9,.18)'); [9, 10.6, 12.2, 13.8, 15.4, 17].forEach(z => line(z, .08)); });
  TEX.run = make(-.85, .85, (x, fill, line) => { fill(tr, -.85, .85, 'rgba(214,65,89,.1)'); line(-.78, .07); line(.78, .07); });
  TEX.apron = make(-5, 5, (x, fill, line) => { fill(tr, -5, 5, 'rgba(214,65,89,.08)'); line(-4.95, .08); line(4.95, .08); });
  TEX.sand = make(-1.6, 1.6, (x, fill) => { fill(sa, -1.6, 1.6); for (let i = 0; i < 70; i++) { x.fillStyle = i % 2 ? 'rgba(90,60,20,.1)' : 'rgba(255,240,205,.12)'; x.beginPath(); x.ellipse(Math.random() * 1024, Math.random() * 128, 30 + Math.random() * 70, 3 + Math.random() * 5, 0, 0, TAU); x.fill(); } });
}
let LED; function buildLED() { LED = mk(3000, 64); const x = LED.getContext('2d'); x.font = '800 40px ' + FONT; x.textBaseline = 'middle'; let p = 20; x.shadowBlur = 12; TM.led.forEach((t, i) => { x.fillStyle = i % 2 ? '#fffdfd' : '#ffc9d2'; x.shadowColor = '#d62341'; x.fillText(t, p, 34); p += x.measureText(t).width + 32; x.fillStyle = '#ffd24a'; x.shadowColor = '#ffae00'; x.beginPath(); x.arc(p, 32, 7, 0, TAU); x.fill(); p += 32; }); LED.len = Math.min(3000, p); }

// ------------------------------------------------------------------ camera and projection
const cv = $('#gm-cv'), c = cv.getContext('2d', { alpha: false }); let W = 800, H = 500, DPR = 1, PX = 100, GY = 400, ZW = 30, port = false, fx = 2, vig = null;
const D = 12, CH = 3.2, SK = .28, cam = { x: 0, y: 0, z: 1, ax: .5 };
function resize() {
  W = innerWidth; H = innerHeight; port = H > W * 1.05; DPR = fx === 2 ? Math.min(devicePixelRatio || 1, 1.6) : fx ? 1 : .75; cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
  PX = port ? clamp(W / 6.9, 44, 95) : Math.min(W / 12, H / 6); ZW = port ? 21 : 30; GY = H * (port ? .655 : TOUCH ? .77 : .8);
}
const sc = z => PX * cam.z * D / (D + z), X = (x, z) => W * cam.ax + (x - cam.x + z * SK) * sc(z), Y = (h, z) => { const s = sc(z); return GY - CH * (PX * cam.z - s) + (cam.y - h) * s; };
const zAt = y => { const s = (y - GY + CH * PX * cam.z) / (CH + cam.y); return s <= 0 ? 1e9 : D * PX * cam.z / s - D; };
function follow(x, y, z, ax, dt, k) { const q = 1 - Math.exp(-dt * (k || 6)); cam.x = lerp(cam.x, x, q); cam.y = lerp(cam.y, Math.max(0, y), q); cam.z = lerp(cam.z, CALM ? lerp(1, z, .6) : z, q * .7); cam.ax = lerp(cam.ax, ax, q * .6); }
function strips(T, x0, x1, z0, z1) {           // perspective floor, one thin row at a time
  z0 = Math.max(z0 == null ? -99 : z0, T.z0); z1 = Math.min(z1 == null ? 99 : z1, T.z1, ZW); const step = [4, 3, 2][fx], full = x0 == null, yE = full ? H : Math.min(H, Math.ceil(Y(0, z0)));
  for (let y = Math.floor(Math.max(0, Y(0, z1))); y < yE; y += step) {
    const z = clamp(zAt(y + step / 2), z0, z1 - .001), s = sc(z), row = clamp((T.z1 - z) * TZ, 0, T.c.height - 1), w = 1024 * s / TX, off = X(0, z), hh = Math.min(step, yE - y);
    if (full) { let a = off % w; if (a > 0) a -= w; for (; a < W; a += w) c.drawImage(T.c, 0, row, 1024, 1, a, y, w + .6, hh); }
    else { const L = Math.max(-2, X(x0, z)), R = Math.min(W + 2, X(x1, z)); let a = L; while (a < R - .2) { let u = ((a - off) / s * TX) % 1024; if (u < 0) u += 1024; const n = Math.min(1024 - u, (R - a) / s * TX); if (n < .5) { a += .5; continue; } c.drawImage(T.c, u, row, n, 1, a, y, n * s / TX + .6, hh); a += n * s / TX; } }
  }
}
function quad(x0, x1, z0, z1, col) { c.fillStyle = col; c.beginPath(); c.moveTo(X(x0, z0), Y(0, z0)); c.lineTo(X(x1, z0), Y(0, z0)); c.lineTo(X(x1, z1), Y(0, z1)); c.lineTo(X(x0, z1), Y(0, z1)); c.fill(); }
function gtext(t, x, z, size, col) { const s = sc(z), a = X(x, z); if (a < -80 || a > W + 80) return; c.save(); c.translate(a, Y(0, z)); c.transform(1, 0, -SK * 1.1, .42, 0, 0); c.font = '800 ' + size * s + 'px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(t, 0, 0); c.restore(); }

// ------------------------------------------------------------------ world
let time = 0, hype = 0, shakeT = 0, flashes = [];
function world(T) {
  const s = sc(ZW), yb = Y(0, ZW), ch = AT.crowd, top = yb - 7.1 * s, add = v => { c.globalCompositeOperation = v ? 'lighter' : 'source-over'; };
  const sh = Math.max(H * .62, 240), sw = sh * 2, yB = top + 34 + (port ? 10 : 0); c.fillStyle = '#170e10'; c.fillRect(0, 0, W, Math.max(1, yB - sh + 2)); let a = (-cam.x * 1.1) % sw; if (a > 0) a -= sw; for (; a < W; a += sw) c.drawImage(IMG.sky, a, yB - sh, sw + 1, sh);
  const mx = W * .8 - cam.x * .6, my = Math.max(54, top * .42); add(1); c.globalAlpha = .55; c.drawImage(glow, mx - 90, my - 90, 180, 180); add(0); c.globalAlpha = 1; c.fillStyle = '#fffbfc'; c.beginPath(); c.arc(mx, my, 19, 0, TAU); c.fill(); c.fillStyle = 'rgba(215,205,206,.45)'; [[-5, -4, 5], [6, 5, 3.6], [3, -8, 2.5], [-7, 7, 3]].forEach(q => { c.beginPath(); c.arc(mx + q[0], my + q[1], q[2], 0, TAU); c.fill(); });
  // light towers behind the stands
  const tw = AT.p.tower, tz = ZW + 6, ts = sc(tz), hT = clamp((yb - 46) / ts, 9, port ? 19 : 15), kT = hT * ts / tw[3], gap = port ? 15 : 24, i0 = Math.floor((cam.x - W * cam.ax / ts) / gap) - 1, lamps = [];
  for (let i = i0; i < i0 + 8; i++) { const x = X(i * gap + 5, tz), y = Y(0, tz); if (x < -140 || x > W + 140) continue; c.drawImage(IMG.p, tw[0], tw[1], tw[2], tw[3], x - tw[2] * kT / 2, y - tw[3] * kT, tw[2] * kT, tw[3] * kT); lamps.push([x, y - tw[3] * kT + 30 * kT, kT]); }
  // stands: two rendered crowd poses swap faster as the noise grows
  const cw = ch.w / ch.ppu * s, hh = ch.h / ch.ppu * s, cy = yb - ch.oy / ch.ppu * s; let b = X(0, ZW) % cw, n = Math.round((X(0, ZW) - b) / cw); if (b > 0) { b -= cw; n++; }
  for (let i = 0; b < W; b += cw, i++) { const id = ((i - n) % 97 + 97) % 97, p = CALM ? id & 1 : Math.floor(time * (1.6 + hype * 4.6) + id * .37) & 1, by = CALM ? 0 : Math.abs(Math.sin(time * (3 + hype * 6) + id * 1.3)) * hype * .09 * s; c.drawImage(IMG.crowd, 0, p * ch.h, ch.w, ch.h * .8, b, cy - by, cw + .7, hh * .8); c.drawImage(IMG.crowd, 0, p * ch.h + ch.h * .78, ch.w, ch.h * .22, b, cy + hh * .78, cw + .7, hh * .22); }
  // LED ribbon on the front wall
  const lh = .78 * s, ly = yb - 1.1 * s, lw = LED.len * lh / 64; c.fillStyle = '#160d0f'; c.fillRect(0, ly - 2, W, lh + 4); let l = (X(0, ZW) - (CALM ? 0 : time * 26)) % lw; if (l > 0) l -= lw; for (; l < W; l += lw) c.drawImage(LED, 0, 0, LED.len, 64, l, ly, lw, lh);
  add(1);
  if (fx) for (const q of lamps) { const r = 150 * q[2] + 60; c.globalAlpha = .9; c.drawImage(glow, q[0] - r, q[1] - r, r * 2, r * 2); if (fx === 2) { c.globalAlpha = .13; const g = c.createLinearGradient(0, q[1], 0, yb + 60); g.addColorStop(0, '#fff1f4'); g.addColorStop(1, 'rgba(214,65,89,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(q[0] - 20 * q[2], q[1]); c.lineTo(q[0] + 20 * q[2], q[1]); c.lineTo(q[0] + 210, yb + 60); c.lineTo(q[0] - 210, yb + 60); c.fill(); } }
  flashes = flashes.filter(f => { const q = 1 - (time - f.t) / .16; if (q <= 0) return false; c.globalAlpha = q; c.drawImage(glow, X(f.x, ZW) - 20, yb - f.h * s - 20, 40, 40); return true; });
  c.globalAlpha = 1; add(0); strips(T);
  const g = c.createLinearGradient(0, yb, 0, H); g.addColorStop(0, 'rgba(27,16,17,.62)'); g.addColorStop(.12, 'rgba(27,16,17,.28)'); g.addColorStop(.5, 'rgba(39,23,26,.05)'); g.addColorStop(1, 'rgba(20,12,13,.6)'); c.fillStyle = g; c.fillRect(0, yb, W, H - yb);
}
function pools() { if (!fx) return; c.globalCompositeOperation = 'lighter'; c.globalAlpha = .2; for (let i = Math.floor((cam.x - 12) / 12); i < (cam.x + 14) / 12; i++) { const x = X(i * 12, 1), y = Y(0, 1), r = 4.6 * sc(1); c.drawImage(glow, x - r, y - r * .3, r * 2, r * .6); } c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; }
function vignette() { if (!fx) return; if (!vig) { vig = mk(64, 64); const x = vig.getContext('2d'), g = x.createRadialGradient(32, 30, 18, 32, 32, 46); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(16,9,10,.62)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); } c.drawImage(vig, 0, 0, W, H); }

// ------------------------------------------------------------------ athletes and props. athlete: {ch look, im sheet, f frame, x, h height, z lane depth, rot, hip: anchor at the hip}
function shadow(o) {
  const f = AT[o.ch][o.f], s = sc(o.z), k = s / 118, x = X(o.x, o.z), y = Y(0, o.z), hh = o.h || 0; if (x < -200 || x > W + 200) return; c.globalAlpha = clamp(.34 - hh * .06, .08, .34); c.fillStyle = '#0c0607'; c.beginPath(); c.ellipse(x, y, (.42 - Math.min(.2, hh * .05)) * s, .085 * s, 0, 0, TAU); c.fill();
  if (fx === 2 && hh < 2.2) { const m = sil(o.ch, '#0c0607'); for (const d of [-.9, .7]) { c.save(); c.globalAlpha = .17 - hh * .05; c.translate(x - hh * d * .3 * s, y + hh * .12 * s); c.transform(1, 0, d, -.27, 0, 0); c.drawImage(m, f[0] / 2, f[1] / 2, f[2] / 2, f[3] / 2, -f[4] * k, -f[5] * k, f[2] * k, f[3] * k); c.restore(); } }
  c.globalAlpha = 1;
}
function ath(o, im, al) {
  const f = AT[o.ch][o.f], s = sc(o.z), k = s / 118, px = o.hip ? f[10] : f[4], py = o.hip ? f[11] : f[5], half = im ? .5 : 1;
  c.save(); if (al) c.globalAlpha = al; c.translate(X(o.x, o.z), Y(o.h || 0, o.z)); if (o.rot) c.rotate(o.rot); if (o.sq) c.scale(2 - o.sq, o.sq); c.drawImage(im || o.im, f[0] * half, f[1] * half, f[2] * half, f[3] * half, -px * k, -py * k, f[2] * k, f[3] * k); c.restore();
}
function hand(o, i) { const f = AT[o.ch][o.f], k = 1 / 118, dx = (f[6 + i * 2] - (o.hip ? f[10] : f[4])) * k, dy = ((o.hip ? f[11] : f[5]) - f[7 + i * 2]) * k, r = -(o.rot || 0); return [o.x + dx * Math.cos(r) - dy * Math.sin(r), (o.h || 0) + dx * Math.sin(r) + dy * Math.cos(r)]; }
function prop(n, x, h, z, rot) { const f = AT.p[n], k = sc(z) / f[6]; c.save(); c.translate(X(x, z), Y(h, z)); if (rot) c.rotate(rot); c.drawImage(IMG.p, f[0], f[1], f[2], f[3], -f[4] * k, -f[5] * k, f[2] * k, f[3] * k); c.restore(); }
function rod(x, h, ang, len, z, w, cols) { const s = sc(z), L = len * s / 2; w *= s; c.save(); c.translate(X(x, z), Y(h, z)); c.rotate(-ang); const g = c.createLinearGradient(0, -w, 0, w); cols.forEach((k, i) => g.addColorStop(i / (cols.length - 1), k)); c.fillStyle = g; c.beginPath(); c.moveTo(-L, 0); c.lineTo(-L * .7, -w); c.lineTo(L * .7, -w); c.lineTo(L, 0); c.lineTo(L * .7, w); c.lineTo(-L * .7, w); c.fill(); c.fillStyle = '#b21a33'; c.fillRect(-L * .12, -w * 1.4, L * .24, w * 2.8); c.restore(); }
function post(x, h, z, w) { const s = sc(z), a = X(x, z), g = c.createLinearGradient(a - w * s, 0, a + w * s, 0); g.addColorStop(0, '#928c8d'); g.addColorStop(.35, '#fffdfe'); g.addColorStop(1, '#574a4c'); c.fillStyle = '#171213'; c.beginPath(); c.ellipse(a, Y(0, z), .3 * s, .09 * s, 0, 0, TAU); c.fill(); c.fillStyle = g; c.fillRect(a - w * s, Y(h, z), w * s * 2, h * s); }
function bar3(h0, h1, x0, x1, z0, z1) { c.lineCap = 'round'; c.lineWidth = .05 * sc(0); for (const [k, o] of [['#181213', 2], ['#ffd24a', 0]]) { c.strokeStyle = k; c.beginPath(); c.moveTo(X(x0, z0), Y(h0, z0) + o); c.lineTo(X(x1, z1), Y(h1, z1) + o); c.stroke(); } }
function rr(x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function sign(x, z, t) { const s = sc(z), a = X(x, z), y = Y(0, z); if (a < -60 || a > W + 60) return; c.font = '800 ' + .34 * s + 'px ' + FONT; const w = Math.max(.7 * s, c.measureText(t).width + .26 * s); c.fillStyle = 'rgba(8,4,5,.35)'; c.beginPath(); c.ellipse(a, y, w * .6, .07 * s, 0, 0, TAU); c.fill(); const g = c.createLinearGradient(0, y - .56 * s, 0, y); g.addColorStop(0, '#ae1d35'); g.addColorStop(1, '#352124'); c.fillStyle = g; rr(a - w / 2, y - .54 * s, w, .5 * s, .08 * s); c.fill(); c.strokeStyle = 'rgba(255,249,250,.75)'; c.lineWidth = Math.max(1, .025 * s); c.stroke(); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, a, y - .28 * s); }
function zone(x0, x1, z0, z1, hot) { const p = CALM ? .5 : .5 + .5 * Math.sin(time * 9), g = c.createLinearGradient(X(x0, 0), 0, X(x1, 0), 0); g.addColorStop(0, 'rgba(90,255,170,.05)'); g.addColorStop(.7, 'rgba(90,255,170,' + (hot ? .75 : .34 + p * .2) + ')'); g.addColorStop(1, 'rgba(160,255,210,.8)'); quad(x0, x1, z0, z1, g); }
function ring(x, h, r, p, ok) { const s = sc(0), a = X(x, 0), b = Y(h, 0); c.lineWidth = 4; c.strokeStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.arc(a, b, r * s, 0, TAU); c.stroke(); c.lineWidth = 5; c.strokeStyle = ok ? '#63ffb0' : '#ffd24a'; c.beginPath(); c.arc(a, b, r * s * (1 + p * 1.9), 0, TAU); c.stroke(); }

// ------------------------------------------------------------------ particles, pop-up words
let parts = [], pops = [];
const GOLDS = ['#ffd24a', '#fff3c0', '#ffc9d2', '#ffffff', '#d62341'], DUST = ['rgba(245,236,238,.5)', 'rgba(220,186,192,.45)'], OK = '#63ffb0', SOSO = '#ffd7dd', BAD = '#ffb0a0', GOLD = '#ffd24a';
function puff(x, h, z, n, cols, sp, size, o) { if (dry || (CALM && n > 12)) return; if (fx < 2) n = Math.ceil(n * .5); o = o || {}; for (let i = 0; i < n && parts.length < 240; i++) { const a = rnd(0, TAU), q = sp * rnd(.3, 1); parts.push({ x, h, z: z + rnd(-.3, .3), vx: Math.cos(a) * q + (o.vx || 0), vh: Math.abs(Math.sin(a)) * q, t: 0, l: rnd(.4, .9), r: size * rnd(.5, 1.3), c: cols[i % cols.length], g: o.g == null ? 9 : o.g }); } }
function confetti() { if (dry || CALM) return; for (let i = 0; i < (fx === 2 ? 90 : 36); i++) parts.push({ x: cam.x + rnd(-6, 6), h: rnd(4, 8) + cam.y, z: rnd(-1.5, 4), vx: rnd(-1, 1), vh: rnd(-2, 1), t: rnd(-.6, 0), l: rnd(2, 3.4), r: rnd(.05, .09), c: GOLDS[i % 5], g: 1.1, sq: 1, w: rnd(3, 9) }); }
function pop(t, col, size) { if (dry) return; pops.push({ t: 0, s: t, c: col || '#fff', z: size || 1 }); if (pops.length > 2) pops.shift(); }
function shake(n) { if (!CALM && !dry) shakeT = Math.max(shakeT, n); }
function drawParts(dt) {
  for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.t += dt; if (p.t < 0) continue; if (p.t > p.l) { parts.splice(i, 1); continue; } p.vh -= p.g * dt; if (p.sq) p.vh = Math.max(p.vh, -1.8); p.x += p.vx * dt; p.h += p.vh * dt; if (p.h < 0) { p.h = 0; p.vh *= -.2; p.vx *= .6; } const s = sc(p.z), a = X(p.x, p.z), b = Y(p.h, p.z); c.globalAlpha = Math.min(1, (p.l - p.t) / p.l * 1.7); c.fillStyle = p.c; if (p.sq) { const q = Math.cos(p.t * p.w); c.fillRect(a - p.r * s * q, b - p.r * s * .6, p.r * s * 2 * q, p.r * s * 1.2); } else { c.beginPath(); c.arc(a, b, p.r * s, 0, TAU); c.fill(); } } c.globalAlpha = 1;
}
function drawPops(dt) { c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; pops = pops.filter(p => (p.t += dt) < 1.25); pops.forEach((p, i) => { const q = Math.min(1, p.t / .14), k = CALM ? 1 : q < 1 ? .5 + q * .65 : 1.15 - Math.min(.15, p.t - .14), f = Math.min(W * .085, H * .095, 58) * p.z; c.save(); c.globalAlpha = Math.min(1, (1.25 - p.t) * 4); c.translate(W / 2, H * (port ? .29 : .27) - (pops.length - 1 - i) * f * 1.15 - (CALM ? 0 : p.t * 14)); c.scale(k, k); c.font = '800 ' + f + 'px ' + FONT; c.lineWidth = f * .2; c.strokeStyle = 'rgba(27,16,17,.92)'; c.strokeText(p.s, 0, 0); c.fillStyle = p.c; c.fillText(p.s, 0, 0); c.restore(); }); }

// ------------------------------------------------------------------ game state
const S = { scr: 'load', ev: 0, meet: 0, paused: false }; let P, R = [], E, ph, pt, slow = 1, marks, tries, pend, RM, outcome = null;
const say = t => { if (dry) return; const e = $('#gm-tip'); if (t && e.textContent !== t) e.textContent = t; e.classList.toggle('on', !!t); };
const phase = n => { ph = n; pt = 0; }, held = { left: 0, right: 0, act: 0 }, calmSlow = v => { slow = CALM || dry ? 1 : v; };
function hero() { return { ch: SAVE.ch, im: dry ? null : sheet(SAVE.ch, (SUITS[SAVE.suit] || SUITS[0]).c, SAVE.skin), x: 0, h: 0, z: 0, f: 'idle0', rot: 0, v: 0, e: 0, ph: 0, last: null, tr: [] }; }
function runFrame(o, pre) { const n = pre ? 8 : 12; return (pre || 'run') + Math.floor(((o.ph % 1) + 1) % 1 * n) % n; }
function advance(o, dt) { o.x += o.v * dt; const a = o.ph; o.ph += o.v * dt / (2.1 + o.v * .17); if (o === P && Math.floor(a * 2) !== Math.floor(o.ph * 2) && o.v > 1) { sfx('step', o.v / 10); if (o.v > 4) puff(o.x - .25, .04, 0, 2, DUST, 1, .07, { g: 1 }); } }
// running: each alternating tap adds energy, holding one button gives a steady pace
function stride(t) { const alt = P.last !== t; P.last = t; P.e = Math.min(1.9, P.e + .2 * (alt ? 1 : .74)); if (!dry) pulse(t); }
function drive(dt, vmax) { for (const k of ['left', 'right']) if (held[k]) { held[k] += dt; if (held[k] > .3) { P.auto = (P.auto || 0) + dt; if (P.auto > .32) { P.auto = 0; P.e = Math.min(1.9, P.e + .2); } break; } } P.e -= P.e * 1.2 * dt; P.v += (vmax * (P.e > .02 ? 1 - Math.exp(-.35 - 1.7 * P.e) : 0) - P.v) * Math.min(1, 1.7 * dt); advance(P, dt); hype = Math.max(hype, P.v / 10 * .55); }
function startEvent(i, meet) {
  S.ev = i; S.meet = meet; E = EV[i]; S.scr = 'play'; S.paused = false; S.done = false; parts = []; pops = []; flashes = []; hype = .12; slow = 1; marks = []; tries = 0; pend = null; S.prints = []; S.fall = 0; S.kick = 0; held.left = held.right = held.act = 0; P = hero(); cam.y = 0; cam.z = 1;
  RM = E.m[meet].map(m => E.low ? Math.round(m * rnd(.996, 1.004) * 100) / 100 : m);
  R = MEETS[meet].r.map((r, j) => ({ name: r[0], ch: r[1], im: dry ? null : sheet(r[1], r[2], r[3]), mark: RM[j], x: 0, h: 0, z: 1.6 * (j + 1), f: 'idle0', rot: 0, v: 0, ph: Math.random() }));
  LOGIC[E.k].init(); if (!dry) { hud(); showPad(); }
}
const bestOf = () => { const g = marks.filter(v => v != null); return g.length ? (E.low ? Math.min(...g) : Math.max(...g)) : null; };
function finish(mark) {
  const place = 1 + RM.filter(m => mark == null || (E.low ? mark > m : mark < m - 1e-6)).length, med = Math.max(0, 4 - place), t = S.meet;
  outcome = { mark, place, med }; S.done = true; if (dry) return;
  const old = SAVE.best[E.k], oldM = medalAt(t, E.k), st0 = stars(), open0 = openMeet(t + 1), pb = mark != null && (old == null || (E.low ? mark < old : mark > old));
  if (pb) SAVE.best[E.k] = mark; if (med > oldM) (SAVE.med[t] = SAVE.med[t] || {})[E.k] = med; SAVE.plays++; const st1 = stars();
  Object.assign(outcome, { pb, first: old == null, suit: SUITS.findIndex(q => q.need > st0 && q.need <= st1), meet: !open0 && openMeet(t + 1) ? t + 1 : 0 }); save();
  if (med) { sfx('win'); hype = 1; confetti(); } else sfx('medal'); const o = outcome; setTimeout(() => { if (S.scr === 'play' && outcome === o) results(); }, med ? 1100 : 700);
}

// ------------------------------------------------------------------ event rules: init, up(date), press, rel(ease), draw
const END = 100, HUR = Array.from({ length: 10 }, (_, i) => 13.72 + i * 9.14), HEND = 110;
function rivalsRun(dt, end) { if (ph !== 'go' && ph !== 'out') return; R.forEach(r => { r.t = (r.t || 0) + dt; const T = r.mark, vt = end / (T - .8 * (1 - Math.exp(-T / .8))); r.v = r.t > T ? Math.max(0, r.v - 5 * dt) : vt * (1 - Math.exp(-r.t / .8)); advance(r, dt); r.f = r.t < .4 ? 'drive0' : r.v > .6 ? runFrame(r) : r.rank && r.rank < 3 ? 'win0' : 'idle0';
  if (E.k === 'hurdles') { const h = HUR.find(q => q > r.x - 2.2 && q < r.x + 2.1); if (h && r.x < HEND) { const u = (r.x - h + 2.1) / 4.3; r.h = 2.5 * u * (1 - u); r.f = u < .22 ? 'hur0' : u < .72 ? 'hur1' : 'hur2'; } else r.h = 0; } }); }
function raceInit() { P.f = 'set0'; R.forEach(r => { r.f = 'set0'; }); cam.x = 2.2; cam.ax = .5; phase('marks'); S.gun = rnd(2, 2.7); S.early = 0; S.t = 0; S.react = null; S.bonus = 0; }
function raceStart() { if (ph !== 'marks') return false; if (!P.s1) { P.s1 = 1; pop('On your marks', '#fff', .8); } if (pt > 1.15 && !P.s2) { P.s2 = 1; pop('Set', GOLD); sfx('beep'); } if (pt > S.gun) { phase('go'); pop('GO!', OK, 1.4); sfx('gun'); hype = .7; } return true; }
function raceCam(dt) { const near = (E.k === 'sprint' ? END : HEND) - P.x; follow(P.x + (port ? 2.1 : 3.4), 0, near < 12 && near > -3 ? 1.12 : 1 - P.v * .008, .5, dt, 9); }
function raceEnd(dt) { if (ph !== 'out') return; P.h = 0; P.v = Math.max(0, P.v - 5.5 * dt); advance(P, dt); P.f = P.v > 1 ? runFrame(P) : outcome.med ? (Math.floor(pt * 3) & 1 && !CALM ? 'win1' : 'win0') : 'sad0'; }
function cross() { slow = 1; say(''); const t = Math.round((S.t - S.bonus) * 100) / 100; P.mark = t; phase('out'); const l = R.map(r => r.mark).concat(t).sort((a, b) => a - b); R.forEach(r => { r.rank = l.indexOf(r.mark) + 1; }); pop(t.toFixed(2) + ' s', GOLD, 1.2); marks.push(t); finish(t); }
function finishLines(x) { quad(-.04, .06, -2.4, 5.6, 'rgba(255,253,254,.95)'); if (X(x, 0) < W + 300) for (let i = 0; i < 20; i++) for (let j = 0; j < 2; j++) quad(x + j * .22, x + j * .22 + .22, -2.4 + i * .4, -2 + i * .4, (i + j) & 1 ? '#fffdfe' : '#211719'); for (let m = 20; m < 110; m += 20) [0, 1.6, 3.2].forEach(z => gtext(m + '', m + .9, z, .62, 'rgba(255,252,252,.32)')); [0, 1.6, 3.2, 4.8].forEach((z, i) => gtext('' + (4 - i), 1.1, z, 1, 'rgba(255,253,253,.8)')); }
function arch(L, x) { if (X(x, 0) > W + 400) return; L.push([6.2, () => post(x, 3.9, 6.2, .07)]); L.push([-2.9, () => { const a = [X(x, 6.2), Y(3.9, 6.2)], b = [X(x, -2.9), Y(3.9, -2.9)], s0 = sc(6.2), s1 = sc(-2.9); const g = c.createLinearGradient(a[0], 0, b[0], 0); g.addColorStop(0, '#492d32'); g.addColorStop(1, '#b21a33'); c.fillStyle = g; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineTo(b[0], b[1] + .8 * s1); c.lineTo(a[0], a[1] + .8 * s0); c.fill(); c.lineWidth = 2; c.strokeStyle = '#fffafb'; c.stroke(); post(x, 3.9, -2.9, .05); }]); }
// shared flow for events with three tries
function fresh(x) { Object.assign(P, { x, h: 0, rot: 0, hip: 0, v: 0, e: 0, last: null, sq: 0, tr: [] }); slow = 1; S.kick = 0; S.it = null; S.fall = 0; S.judged = 0; }
function after(mark, txt, col) { pend = mark; phase('after'); slow = 1; say(''); if (txt) pop(txt, col || GOLD, 1.15); }
const good3 = m => RM.filter(x => m != null && m >= x - 1e-6).length;
function react(m) { const g = good3(m); if (!S.rx) { S.rx = 1; hype = .45 + g * .2; if (g) { sfx('medal'); sfx('clap'); } } P.f = m == null ? 'sad0' : g ? (pt % .7 < .35 || CALM ? 'win0' : 'win1') : 'idle1'; }
function fieldRivals() { R.forEach((r, i) => { r.z = 2.6 + i * .35; r.f = hype > .62 && !CALM && Math.floor(time * 3 + i) & 1 ? 'win0' : i & 1 ? 'idle0' : 'idle1'; }); }
function flow(l) { S.rx = 0; if (S.done) return; marks.push(pend); tries++; if (!dry) hud(); if (tries >= 3) { P.f = good3(bestOf()) ? 'win0' : 'sad0'; phase('end'); finish(bestOf()); } else l.next(); }
const notYet = () => pop('Not yet, keep running', GOLD, .6), lead = () => port ? 2 : 3.2;
// shared flow for bar events
function judge() { S.judged = 1; S.ok = S.cap >= S.bar - 1e-6; if (!S.ok) { S.fall = .01; sfx('clip'); shake(6); } }
function barDone() { slow = 1; say(''); phase('after'); if (S.ok) { S.clr = S.bar; marks.push(S.bar); pop('CLEARED ' + S.bar.toFixed(2) + ' m', OK); sfx('win'); hype = 1; } else { S.miss++; pop(S.miss < 3 ? 'Missed. ' + (3 - S.miss) + ' left' : 'That is three misses', BAD, .8); hype = .3; } if (!dry) hud(); }
function barNext(l, big, small, cap) { if (S.ok) S.bar = Math.round((S.bar + (S.bar < E.m[S.meet][0] - .01 ? big : small)) * 100) / 100; if (S.miss >= 3 || S.bar > cap) { P.f = good3(S.clr) ? 'win0' : 'sad0'; if (P.hip) { P.hip = 0; P.rot = 0; P.h = S.mat; } phase('end'); finish(S.clr); } else l.next(); }
const fallStep = dt => { S.fall = S.fall ? Math.min(1, S.fall + dt * 2.4) : 0; };

const LOGIC = {
  sprint: { tex: 'track', run: 1, init: raceInit,
    up(dt) { rivalsRun(dt, END); if (raceStart()) { P.e = 0; raceCam(dt); return; }
      if (ph === 'go') { S.t += dt; drive(dt, 10.7); P.f = P.lean || S.t < .5 ? 'drive0' : runFrame(P); say(S.t > 1.2 && P.e < .45 && P.x < 60 ? 'Tap left, right, left, right!' : P.x > END - 9 && !P.lean ? 'Lean at the line!' : ''); if (P.x > END - 25) hype = Math.max(hype, .9); if (P.x > END - 2.6 && R.some(r => Math.abs(r.x - P.x) < 1.6)) calmSlow(.45); if (P.x >= END || S.t > 30) cross(); }
      raceEnd(dt); raceCam(dt); },
    press(t) { if (ph === 'marks') { if (pt > 1.2 && !S.early) { S.early = 1; pop('Wait for the gun!', GOLD, .7); } return; } if (ph !== 'go') return;
      if (t === 'act') { if (P.x > END - 9 && !P.lean) { P.lean = 1; const d = END - P.x; S.bonus = d < 1.9 ? .1 : d < 4 ? .04 : -.05; pop(d < 1.9 ? 'PERFECT LEAN' : d < 4 ? 'Nice lean' : 'Too early', d < 4 ? OK : GOLD, .8); sfx(d < 1.9 ? 'perfect' : 'good'); } return; }
      if (S.react == null) { S.react = S.t; if (S.early && S.meet > 1) pop('Slow start', SOSO, .7); else if (S.t < .28) { P.e = 1; P.v = 3.4; pop('ROCKET START!', OK, .9); sfx('perfect'); puff(0, .1, 0, 12, DUST, 3, .12, { vx: -2 }); } else if (S.t < .6) { P.e = .6; P.v = 2; pop('Good start', SOSO, .8); } } stride(t); },
    draw(L) { finishLines(END); for (let m = 10; m < END; m += 10) L.push([6.6, () => sign(m, 6.6, m + ' m')]); arch(L, END); } },

  hurdles: { tex: 'track',
    init() { raceInit(); S.hur = HUR.map(x => ({ x, down: 0 })); S.combo = 0; S.jump = null; S.trip = 0; S.q = 0; },
    up(dt) { rivalsRun(dt, HEND); S.hur.forEach(h => { if (h.down && h.down < 1) h.down = Math.min(1, h.down + dt * 3.4); }); if (raceStart()) { raceCam(dt); return; }
      if (ph === 'go') { S.t += dt; S.trip = Math.max(0, S.trip - dt); const top = S.trip > 0 ? 3.6 : 8.15 + S.meet * .12 + Math.min(10, S.combo) * .15; P.v += (top - P.v) * Math.min(1, dt * (S.trip > 0 ? 9 : 2)); advance(P, dt); hype = Math.max(hype, .35 + S.combo * .05);
        if (S.jump) { const j = S.jump, u = (P.x - j.x) / 4.4; P.h = Math.max(0, 4 * u * (1 - u)); P.f = u < .2 ? 'hur0' : u < .74 ? 'hur1' : 'hur2'; if (u >= 1) { P.h = 0; S.jump = null; puff(P.x, .05, 0, 5, DUST, 1.6, .1, { g: 2 }); } } else P.f = S.trip > 0 ? 'fall0' : S.t < .4 ? 'drive0' : runFrame(P);
        const n = S.hur.find(h => !h.done); if (n && P.x > n.x - .05) { n.done = 1; if (P.h < .62) { n.down = .01; S.trip = .55; S.combo = 0; P.h = 0; S.jump = null; pop('Clipped it!', BAD, .85); sfx('clip'); shake(9); puff(n.x, .8, 0, 10, ['#fff', '#ffc9d2'], 3, .06); } else if (S.q === 2) S.combo++; }
        const d = n ? n.x - P.x : 9; say(S.meet < 2 && !S.jump && d < 3.4 && d > .8 ? 'JUMP!' : ''); if (P.x >= HEND) cross(); }
      raceEnd(dt); raceCam(dt); },
    press() { if (ph !== 'go' || S.jump || S.trip > .25) return; const n = S.hur.find(h => !h.done), d = n ? n.x - P.x : 99; S.jump = { x: P.x }; S.q = 1; sfx('jump'); if (d < 5) { if (Math.abs(d - 2.2) < HALF[S.meet] + .12) { S.q = 2; pop(S.combo ? 'PERFECT x' + (S.combo + 1) : 'PERFECT', OK, .8); sfx('perfect'); puff(P.x, .1, 0, 8, [OK, '#fff'], 2.4, .07); } else { pop(d > 2.2 ? 'Early' : 'Late', SOSO, .6); S.combo = Math.max(0, S.combo - 1); } } },
    draw(L) { finishLines(HEND); const n = ph === 'go' && S.hur.find(h => !h.done); if (n && S.meet < 3) zone(n.x - 3, n.x - 1.6, -.7, .7, n.x - P.x < 3 && n.x - P.x > 1.5);
      S.hur.forEach(h => { const a = X(h.x, 0); if (a < -120 || a > W + 160) return; for (let j = 3; j >= 0; j--) L.push([1.6 * j + (j ? .05 : .02), () => prop('hurdle', h.x, 0, 1.6 * j, j ? 0 : (h.down || 0) * 1.45)]); }); arch(L, HEND); } },

  long: { tex: 'field', run: 1,
    init() { R.forEach((r, i) => { r.x = 2 + i * 1.5; }); this.next(); },
    next() { fresh(-30); phase('ready'); cam.x = P.x + lead(); },
    up(dt) { fieldRivals(); const help = [.55, .35, .12, .12, .1][S.meet];
      if (ph === 'ready') { P.f = pt % 1 < .5 ? 'idle0' : 'idle1'; say('Tap to start your run'); follow(P.x + lead(), 0, 1, .5, dt); }
      else if (ph === 'run') { drive(dt, 10); P.f = runFrame(P); say(P.x > -9 ? 'JUMP at the board!' : ''); if (P.x > help) { if (S.meet < 2) this.leap(1); else { sfx('foul'); after(null, 'FOUL', BAD); } } follow(P.x + lead(), 0, 1, .5, dt, 9); }
      else if (ph === 'fly') { const u = Math.min(1, pt / S.T); P.x = lerp(S.x0, S.x1, u); P.h = 4 * S.pk * u * (1 - u); P.f = u < .24 ? 'lj0' : S.kick > 0 || u > .86 ? 'lj2' : 'lj1'; calmSlow(.62); hype = .85; say(!S.kick && u > .45 ? 'Press again to reach!' : ''); follow(P.x + 1, P.h * .4, 1.2, .5, dt);
        if (u >= 1) { const d = Math.max(0, Math.round(S.x1 * 100) / 100); P.h = 0; P.f = 'lj3'; sfx('sand'); shake(6); puff(P.x, .1, 0, 34, ['#f0d3a0', '#d9b77d', '#fff0cf'], 4.2, .09, { vx: 1.5 }); S.prints.push(P.x); after(d, d.toFixed(2) + ' m'); } }
      else if (ph === 'after') { follow(P.x + .6, 0, 1.12, .5, dt); if (pt > .7 || pend == null) react(pend); if (pt > 1.9) flow(this); } },
    leap(auto) { S.x0 = P.x; const over = Math.max(0, -P.x), v = P.v, d = .077 * v * v + .28, pf = over < .35 && !auto; S.x1 = Math.max(S.x0 + .6, (auto ? d * .86 : d) - over); S.T = .62 + v * .022; S.pk = .75 + v * .05; S.kick = 0; phase('fly'); sfx(pf ? 'perfect' : 'jump'); puff(P.x, .05, 0, 10, DUST, 2.5, .1, { g: 2 }); pop(auto ? 'Late!' : pf ? 'PERFECT BOARD' : over < 1.1 ? 'Good takeoff' : 'Early takeoff', pf ? OK : SOSO, .75); },
    press(t) { if (ph === 'ready') { phase('run'); stride(t); } else if (ph === 'run') { if (t !== 'act') stride(t); else if (P.x > -9) this.leap(); else notYet(); } else if (ph === 'fly' && !S.kick && pt / S.T > .45) { const q = pt / S.T > .72 ? 1 : .5; S.kick = q; S.x1 += .3 * q; if (q === 1) pop('GREAT REACH', OK, .75); sfx('good'); } },
    draw(L) { strips(TEX.run, -36, 1, -.85, .85); quad(1, 1.14, -1.75, 1.75, '#f5f1f2'); strips(TEX.sand, 1.14, 10.4, -1.6, 1.6); quad(1.1, 10.5, 1.6, 1.74, '#f5f1f2'); quad(1.1, 10.5, -1.74, -1.6, '#e2dede'); quad(10.4, 10.54, -1.75, 1.75, '#f5f1f2'); S.prints.forEach(x => { c.fillStyle = 'rgba(96,66,26,.4)'; c.beginPath(); c.ellipse(X(x, 0), Y(0, 0), .42 * sc(0), .12 * sc(0), 0, 0, TAU); c.fill(); });
      if (ph === 'run' || ph === 'ready') zone(-1.5, 0, -.75, .75, P.x > -1.6); quad(-.2, 0, -.8, .8, '#fbfcff'); quad(0, .09, -.8, .8, '#b21a33'); for (let m = 2; m <= 9; m++) L.push([2, () => sign(m, 2, m + '')]); flags3(L); } },

  shot: { tex: 'field',
    init() { R.forEach((r, i) => { r.x = -2.6 - i * 1.1; }); cam.x = 1.5; this.next(); },
    next() { fresh(0); S.shot = null; phase('power'); }, ax: () => port ? .5 : .42,
    up(dt) { fieldRivals(); const sp = 1.15 + S.meet * .3, tri = u => 1 - Math.abs(1 - u % 2);
      if (ph === 'power') { P.f = 'sp0'; S.pw = tri(pt * sp); P.sq = CALM ? 0 : 1 - .05 * S.pw; say('Press when the bar is near the top'); follow(port ? 1 : 2.4, 0, 1.15, this.ax(), dt); }
      else if (ph === 'angle') { P.f = 'sp1'; P.sq = 0; S.ang = 8 + 62 * tri(pt * sp * .62); say('Press near 40 degrees'); follow(port ? 1 : 2.4, 0, 1.22, this.ax(), dt); }
      else if (ph === 'fly') { const u = Math.min(1, pt / S.T); P.f = 'sp2'; say(''); S.shot = [lerp(.7, S.d, u), lerp(1.9, .06, u) + 4 * S.pk * u * (1 - u)]; hype = .8; follow(Math.max(2, S.shot[0] - .5), Math.max(0, S.shot[1] - 2.4), 1.05, .5, dt, 5); if (u >= 1) { const d = Math.round(S.d * 100) / 100; sfx('land'); shake(7); puff(S.d, .05, 0, 20, ['#3e7a46', '#8a6a42', '#5a4227'], 3, .08); S.prints.push(S.d); after(d, d.toFixed(2) + ' m'); } }
      else if (ph === 'after') { if (pt > .5) react(pend); if (pt > 1.8) flow(this); } },
    press() { if (ph === 'power' && pt > .25) { S.p = S.pw; pop(S.p > .9 ? 'FULL POWER' : S.p > .65 ? 'Strong' : 'Light', S.p > .9 ? OK : SOSO, .75); sfx(S.p > .9 ? 'perfect' : 'good'); phase('angle'); S.ang = 8; } else if (ph === 'angle' && pt > .12) { const q = Math.max(.2, Math.cos((S.ang - 40) * 2.6 * Math.PI / 180)); S.d = Math.max(2, (4 + 13.2 * Math.pow(S.p, 1.7)) * q); S.T = .9 + S.ang / 90 + S.p * .2; S.pk = .4 + S.ang / 90 * 4.4 * (.5 + S.p * .5); phase('fly'); sfx('throw'); pop(q > .985 ? 'PERFECT ANGLE' : S.ang < 40 ? 'A bit flat' : 'A bit high', q > .985 ? OK : SOSO, .75); } },
    draw(L) { const s = sc(0); c.fillStyle = '#d6d1d2'; c.beginPath(); c.ellipse(X(0, 0), Y(0, 0), 1.25 * s, .36 * s, 0, 0, TAU); c.fill(); c.lineWidth = 3; c.strokeStyle = '#fffdfe'; c.stroke(); c.lineWidth = .13 * s; c.beginPath(); c.moveTo(X(1.0, -.7), Y(0, -.7)); c.quadraticCurveTo(X(1.5, 0), Y(0, 0), X(1.0, .7), Y(0, .7)); c.stroke(); sector(20, 2, L); flags3(L);
      S.prints.forEach(d => { c.fillStyle = 'rgba(40,26,10,.55)'; c.beginPath(); c.ellipse(X(d, 0), Y(0, 0), .2 * s, .06 * s, 0, 0, TAU); c.fill(); });
      L.push([-.1, () => { let q = S.shot; const s = sc(0); if (!q) { const h = hand(P, 1); q = [h[0] + .03, h[1] + .1]; } else { c.fillStyle = 'rgba(9,5,5,.35)'; c.beginPath(); c.ellipse(X(q[0], 0), Y(0, 0), .13 * s, .04 * s, 0, 0, TAU); c.fill(); } const a = X(q[0], 0), b = Y(q[1], 0), r = .115 * s, g = c.createRadialGradient(a - r * .35, b - r * .4, r * .1, a, b, r); g.addColorStop(0, '#fff'); g.addColorStop(.35, '#cac5c6'); g.addColorStop(1, '#3a3031'); c.fillStyle = g; c.beginPath(); c.arc(a, b, r, 0, TAU); c.fill(); }]); },
    over() { if (ph === 'power') meter(S.pw); if (ph === 'angle') dial(S.ang); } },

  jav: { tex: 'field', run: 1,
    init() { R.forEach((r, i) => { r.x = -5 - i * 1.4; }); S.sticks = []; this.next(); },
    next() { fresh(-24); phase('ready'); cam.x = P.x + lead(); cam.y = 0; },
    up(dt) { fieldRivals();
      if (ph === 'ready') { P.f = 'jav1'; say('Tap to start your run'); follow(P.x + lead(), 0, 1, .5, dt); }
      else if (ph === 'run') { drive(dt, 10); P.f = runFrame(P, 'jav'); say(P.x > -11 ? 'Hold THROW!' : ''); if (P.x > -1.2 && S.meet < 2) this.aim(); else if (P.x > 0) { sfx('foul'); after(null, 'FOUL', BAD); } follow(P.x + lead(), 0, 1, .5, dt, 9); }
      else if (ph === 'aim') { P.f = 'th0'; P.v = Math.max(0, P.v - 16 * dt); P.x = Math.min(-.15, P.x + P.v * dt); S.ang = Math.min(80, 8 + pt * (46 + S.meet * 13)); say('Let go near 40 degrees'); follow(P.x + lead() * .6, 0, 1.18, .46, dt); if (S.ang >= 80) this.go(); }
      else if (ph === 'fly') { const u = Math.min(1, pt / S.T), sl = 4 * S.pk * (1 - 2 * u) - 1.7, x = lerp(S.x0, S.d, u), h = 2 + 4 * S.pk * u * (1 - u) - 1.7 * u; P.f = pt < .16 ? 'th1' : 'th2'; P.x = Math.min(-.1, P.x + 1.2 * dt); S.it = [x, h, Math.atan2(sl, S.d - S.x0)]; hype = .55 + u * .4; say(''); follow(x + (port ? 0 : 1), Math.max(0, h - 2.6), .74, .45, dt, 7); if (u >= 1) { const d = Math.round(S.d * 10) / 10; S.sticks.push([S.d, S.it[2]]); S.it = null; sfx('land'); shake(5); puff(S.d, .05, 0, 14, ['#4f8d52', '#7a5c38'], 2.6, .08); after(d, d.toFixed(1) + ' m'); } }
      else if (ph === 'after') { react(pend); if (pt > 1.9) flow(this); } },
    aim() { S.held = !!held.act; S.pow = P.v; S.ang = 8; phase('aim'); sfx('good'); },
    go() { const a = S.ang * Math.PI / 180, v0 = 10.5 + 1.72 * S.pow, q = Math.abs(S.ang - 41); S.x0 = P.x + .4; S.d = Math.max(3, v0 * v0 * Math.sin(2 * a) / 9.8 + 1.5 + S.x0); S.T = clamp(2 * v0 * Math.sin(a) / 9.8 * .62, .8, 2.5); S.pk = Math.max(.6, v0 * v0 * Math.sin(a) * Math.sin(a) / 19.6 * .75); phase('fly'); sfx('throw'); pop(q < 4 ? 'PERFECT ANGLE' : q < 11 ? 'Good angle' : S.ang < 41 ? 'Too flat' : 'Too steep', q < 4 ? OK : SOSO, .8); if (q < 4) sfx('perfect'); },
    press(t) { if (ph === 'ready') { phase('run'); stride(t); } else if (ph === 'run') { if (t !== 'act') stride(t); else if (P.x > -14) this.aim(); else notYet(); } else if (ph === 'aim' && t === 'act' && pt > .15) this.go(); },
    rel(t) { if (ph === 'aim' && t === 'act' && pt > .26 && S.held) this.go(); },
    draw(L) { strips(TEX.run, -30, 0, -.85, .85); if (ph === 'run' || ph === 'ready') zone(-7, 0, -.75, .75, P.x > -7); quad(-.1, .1, -1.6, 1.6, '#fbfcff'); sector(90, 10, L); flags3(L); const ST = ['#fff', '#e6e1e2', '#615355']; S.sticks.forEach((q, i) => L.push([.15 * i, () => rod(q[0] - Math.cos(q[1]) * .9, Math.max(.3, -Math.sin(q[1]) * .9), q[1], 2.3, .15 * i, .022, ST)]));
      L.push([-.1, () => { if (S.it) { if (fx && !CALM) for (let i = 1; i < 6; i++) { c.globalAlpha = .2 - i * .03; rod(S.it[0] - Math.cos(S.it[2]) * i * .7, S.it[1] - Math.sin(S.it[2]) * i * .7, S.it[2], 2.3, 0, .02, ['#ffd7dd', '#ffd7dd']); } c.globalAlpha = 1; rod(S.it[0], S.it[1], S.it[2], 2.3, 0, .028, ST); } else if (ph === 'ready' || ph === 'run' || ph === 'aim') { const h = hand(P, 1); rod(h[0], h[1], ph === 'aim' ? S.ang * Math.PI / 180 : .16, 2.3, 0, .026, ST); } }]); },
    over() { if (ph === 'aim') dial(S.ang); } },

  high: { tex: 'field',
    init() { S.bar = Math.round((E.m[S.meet][2] - (S.meet ? 0 : .1)) * 20) / 20; S.miss = 0; S.clr = null; S.mat = .7; R.forEach((r, i) => { r.x = -4.4 - i * 1.3; }); this.next(); cam.x = P.x + 3; },
    next() { fresh(-10.5); phase('run'); S.win = clamp(1.25 - S.meet * .12 - Math.max(0, S.bar - 1.2) * .5, .42, 1.2); S.v = 5.1 + Math.max(0, S.bar - 1.2) * 1.5; },
    up(dt) { fieldRivals(); fallStep(dt);
      if (ph === 'run') { if (pt > .5) { P.v += (S.v - P.v) * Math.min(1, dt * 3); advance(P, dt); P.f = runFrame(P); } else P.f = 'idle1'; const d = -1.15 - P.x; say(d < 1.4 && d > -.5 ? 'JUMP!' : pt < 1.2 ? 'Bar at ' + S.bar.toFixed(2) + ' m' : ''); follow(lerp(P.x + 2.4, -.2, clamp((P.x + 8) / 7, 0, 1)), 0, 1.06, .5, dt); if (d < -.75) { S.cap = Math.min(1, S.bar - .25); this.leap('Late!'); } }
      else if (ph === 'fly') { const u = Math.min(1, pt / S.T), off = (u - .5) * S.T; P.hip = 1; P.x = lerp(S.x0, 1.55, u); P.h = lerp(u < .5 ? .85 : 1.02, S.cap + .16, Math.sin(u * Math.PI)); if (u < .2) { P.f = 'hj0'; P.rot = -u * .6; } else if (u < .74) { P.f = 'hj1'; P.rot = -lerp(.35, 1.9, clamp((u - .2) / .42, 0, 1)); } else { P.f = 'hj2'; P.rot = -lerp(1.5, .95, (u - .74) / .26); } calmSlow(.72); hype = .85; say(!S.kick && Math.abs(off) < .16 ? 'KICK!' : ''); follow(.2, Math.max(0, P.h - 1.9), 1.22, .5, dt); if (u > .7 && !S.judged) judge(); if (u >= 1) { sfx('land'); puff(1.5, .75, 0, 8, DUST, 1.5, .1); P.h = .95; barDone(); } }
      else if (ph === 'after') { P.f = pt < .5 ? 'hj2' : 'sit0'; P.rot = pt < .5 ? -.95 : 0; follow(.4, 0, 1.15, .5, dt); if (pt > 1.3) barNext(this, S.meet > 1 ? .05 : .1, S.meet > 1 ? .05 : .1, 2.3); } },
    leap(txt) { S.x0 = P.x; S.T = .98; phase('fly'); puff(P.x, .05, 0, 8, DUST, 2, .1, { g: 2 }); pop(txt, txt === 'PERFECT' ? OK : SOSO, .75); sfx(txt === 'PERFECT' ? 'perfect' : 'jump'); },
    press() { if (ph === 'run') { if (P.x < -4.2) return; const q = clamp(1 - Math.max(0, Math.abs(-1.15 - P.x) - .12) / S.win, 0, 1); S.cap = q ? 1.22 + .83 * Math.pow(q, .8) : .95; this.leap(q > .86 ? 'PERFECT' : q > .5 ? 'Good jump' : P.x < -1.15 ? 'Early' : 'Late'); } else if (ph === 'fly' && !S.kick && pt > .2) { const o = Math.abs(pt / S.T - .5) * S.T; S.kick = 1; if (o < .19 && !S.judged) { S.cap += o < .08 ? .22 : .14; pop('CLEAN LEGS', OK, .7); sfx('good'); } else pop(pt / S.T < .5 ? 'Kicked early' : 'Kicked late', SOSO, .6); } },
    draw(L) { strips(TEX.apron, -13, 0, -5, 5); if (ph === 'run') zone(-1.15 - Math.min(.7, S.win * .6), -.83, -.5, .5, Math.abs(P.x + 1.15) < .5); bars(L, 'mat', S.bar, 1.9); },
    over() { if (ph === 'run' && P.x > -4.6) ring(-1.15, .12, .3, clamp((-1.15 - P.x) / 3.2, 0, 1), Math.abs(P.x + 1.15) < .4); if (ph === 'fly' && !S.kick && pt / S.T < .66) ring(P.x, P.h, .75, clamp((.5 - pt / S.T) * 1.6, 0, 1), Math.abs(pt / S.T - .5) < .18); } },

  vault: { tex: 'field', run: 1,
    init() { S.bar = E.m[S.meet][2]; S.miss = 0; S.clr = null; S.mat = .87; R.forEach((r, i) => { r.x = -5 - i * 1.3; }); this.next(); },
    next() { fresh(-20); phase('ready'); cam.x = P.x + lead(); cam.y = 0; S.win = clamp(1.7 - S.meet * .2, .8, 1.7); S.gr = null; },
    up(dt) { fieldRivals(); fallStep(dt);
      if (ph === 'ready') { P.f = 'pol1'; say('Bar at ' + S.bar.toFixed(2) + ' m. Tap to run'); follow(P.x + lead(), 0, 1, .5, dt); }
      else if (ph === 'run') { drive(dt, 10); P.f = runFrame(P, 'pol'); say(P.x > -6 ? 'PLANT!' : ''); follow(P.x + lead(), 0, 1, .5, dt, 9); if (P.x > -.15) { S.ok = false; P.v = 0; P.f = 'fall1'; sfx('clip'); shake(6); barDone(); } }
      else if (ph === 'fly') { const u = pt / 1.25; P.hip = 1; calmSlow(.8); hype = .9;
        if (u < 1) { const a = lerp(.42, 1.56, ease(u)), Lh = lerp(2.25, S.cap - .25, u * u * .6 + u * .4), hg = lerp(-.95, .55, ease(clamp((u - .25) / .7, 0, 1))); S.gr = [-Math.cos(a) * Lh * .92, Math.sin(a) * Lh]; S.bend = Math.sin(Math.min(1, u * 1.15) * Math.PI) * .95; P.x = S.gr[0] - .12 * (1 - u); P.h = Math.max(.8, S.gr[1] + hg); P.f = u < .28 ? 'pv0' : 'pv1'; P.rot = u < .28 ? 0 : -2.35 * ease(clamp((u - .28) / .6, 0, 1)); say(!S.kick && Math.abs(u - .92) < .16 ? 'PUSH OFF!' : ''); S.hx = P.x; S.hy = P.h; }
        else { const w = Math.min(1, (pt - 1.25) / .95), top = S.cap + .3; P.x = lerp(S.hx, 2.6, w); P.h = w < .3 ? lerp(S.hy, top, Math.sin(w / .3 * 1.57)) : lerp(top, 1.1, Math.pow((w - .3) / .7, 1.8)); P.f = w < .16 ? 'pv1' : w < .62 ? 'hj1' : 'hj2'; P.rot = w < .16 ? -2.35 : w < .62 ? lerp(-2.2, -1.9, (w - .16) / .46) : lerp(-1.5, -1.05, (w - .62) / .38); if (w > .34 && !S.judged) judge(); if (w >= 1) { sfx('land'); shake(5); puff(2.6, .9, 0, 10, DUST, 2, .12); barDone(); } }
        follow(-.1, Math.max(0, P.h - 2.2), .8, .5, dt, 5); }
      else if (ph === 'after') { if (P.hip) { P.f = pt < .5 ? 'hj2' : 'sit0'; P.rot = pt < .5 ? -1 : 0; P.h = 1.1; } follow(P.x + .4, 0, 1.05, .5, dt); if (pt > 1.3) barNext(this, S.meet ? .2 : .3, .2, 5.8); } },
    press(t) { if (ph === 'ready') { phase('run'); stride(t); } else if (ph === 'run') { if (t !== 'act') { stride(t); return; } if (P.x < -6.5) { notYet(); return; } const q = clamp(1 - Math.max(0, Math.abs(P.x + .95) - .3) / S.win, 0, 1), pf = q > .88; S.cap = 1.35 + P.v * .31 + .85 * q; phase('fly'); sfx(pf ? 'perfect' : 'jump'); pop(pf ? 'PERFECT PLANT' : q > .45 ? 'Good plant' : P.x < -1 ? 'Early plant' : 'Late plant', pf ? OK : SOSO, .75); } else if (ph === 'fly' && !S.kick && pt / 1.25 > .5) { const u = pt / 1.25, o = Math.abs(u - .92); S.kick = 1; if (o < .2) { S.cap += o < .07 ? .55 : .35; pop('BIG PUSH', OK, .75); sfx('good'); } else pop(u < .9 ? 'Pushed early' : 'Pushed late', SOSO, .6); } },
    draw(L) { strips(TEX.run, -32, .2, -.85, .85); if (ph === 'run' || ph === 'ready') zone(-2, -.55, -.75, .75, P.x > -2.1); bars(L, 'pvmat', S.bar, 2.4);
      L.push([-.05, () => { const s = sc(0), pole = (x0, h0, x1, h1, b) => { const A = X(x0, 0), B = Y(h0, 0), M = X(x1, 0), N = Y(h1, 0), n = Math.hypot(M - A, N - B) || 1, mx = (A + M) / 2 + (N - B) / n * b * s, my = (B + N) / 2 - (M - A) / n * b * s; for (const [w, k] of [[.075, '#1e1416'], [.052, '#d63550'], [.018, '#fffafb']]) { c.lineCap = 'round'; c.lineWidth = w * s; c.strokeStyle = k; c.beginPath(); c.moveTo(A, B); c.quadraticCurveTo(mx, my, M, N); c.stroke(); } };
        if (ph === 'ready' || ph === 'run') { const g = hand(P, 1), a = lerp(.3, -.12, clamp((P.x + 5) / 5, 0, 1)); pole(g[0] - Math.cos(a) * 1.1, g[1] - Math.sin(a) * 1.1 + .05, g[0] + Math.cos(a) * 3.4, Math.max(.1, g[1] + Math.sin(a) * 3.4), 0); } else if (ph === 'fly') { const u = pt / 1.25; if (u < 1 && S.gr) pole(.05, .02, S.gr[0], S.gr[1], S.bend); else if (u >= 1) { const w = Math.min(1, (pt - 1.25) / .9); pole(.05, .02, .05 - Math.sin(w * 1.45) * 4.2, Math.max(.08, Math.cos(w * 1.45) * 4.2), 0); } } }]); },
    over() { const u = pt / 1.25; if (ph === 'run' && P.x > -7) ring(-.95, .12, .32, clamp((-.95 - P.x) / 5, 0, 1), Math.abs(P.x + .95) < .6); if (ph === 'fly' && !S.kick && u < 1.1 && u > .35) ring(P.x, P.h, .7, clamp((.92 - u) * 2, 0, 1), Math.abs(u - .92) < .16); } }
};
function sector(max, step, L) { for (let m = step; m <= max; m += step) { const a = X(m, 0); if (a < -200 || a > W + 200) continue; quad(m - .04, m + .04, -2.6, 2.6, 'rgba(255,253,254,.75)'); L.push([3, () => sign(m, 3, m + '')]); } }
function flag(x, z, col, t) { const s = sc(z), a = X(x, z), y = Y(0, z); if (a < -60 || a > W + 60) return; c.strokeStyle = '#faf7f7'; c.lineWidth = .03 * s; c.beginPath(); c.moveTo(a, y); c.lineTo(a, y - 1.1 * s); c.stroke(); const w = CALM ? 0 : Math.sin(time * 5 + x) * .05 * s; c.fillStyle = col; c.beginPath(); c.moveTo(a, y - 1.1 * s); c.quadraticCurveTo(a + .35 * s, y - 1.14 * s + w, a + .72 * s, y - .95 * s + w); c.lineTo(a, y - .72 * s); c.fill(); c.font = '800 ' + Math.max(11, .2 * s) + 'px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.lineWidth = 3; c.strokeStyle = 'rgba(20,12,13,.85)'; c.strokeText(t, a + .1 * s, y - 1.2 * s); c.fillStyle = '#fff'; c.fillText(t, a + .1 * s, y - 1.2 * s); }
function flags3(L) { RM.forEach((m, i) => L.push([1.95, () => flag(m, 1.95, ['#ffd24a', '#eae7e7', '#d98a4e'][i], ['Gold', 'Silver', 'Bronze'][i])])); const b = bestOf(); if (b) L.push([-1.8, () => flag(b, -1.8, OK, 'You')]); }
function bars(L, mat, h, half) { const q = () => S.fall, txt = h.toFixed(2) + ' m'; L.push([half + .02, () => post(0, h + .7, half, .055)]); L.push([half, () => { const f = q(); bar3(h * (1 - f) + .5 * f, h * (1 - f * f) + .8 * f, .4 * f, .9 * f, half, 0); }]); L.push([.6, () => prop(mat, 0, 0, 0)]);
  L.push([-.5, () => { const f = q(); bar3(h * (1 - f * f) + .8 * f, h * (1 - f) + .85 * f, .9 * f, 1.2 * f, 0, -half); post(0, h + .7, -half, .055); const s = sc(0), a = X(.55, half), y = Y(h + .95, half); c.font = '800 ' + .34 * s + 'px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.lineWidth = 5; c.strokeStyle = 'rgba(20,12,13,.85)'; c.strokeText(txt, a, y); c.fillStyle = '#ffd24a'; c.fillText(txt, a, y); }]); }
function meter(v) { const h = Math.min(210, H * .34), w = 34, x = clamp(X(P.x, 0) - 1.6 * sc(0), 20, W - 60), y = Y(1.05, 0) - h / 2, g = c.createLinearGradient(0, y + h, 0, y); c.fillStyle = 'rgba(27,16,17,.85)'; rr(x - 5, y - 5, w + 10, h + 10, 14); c.fill(); c.lineWidth = 2; c.strokeStyle = 'rgba(255,246,248,.6)'; c.stroke(); g.addColorStop(0, '#b21a33'); g.addColorStop(.6, '#ffd24a'); g.addColorStop(.88, '#63ffb0'); c.fillStyle = g; c.save(); rr(x, y, w, h, 10); c.clip(); c.globalAlpha = .28; c.fillRect(x, y, w, h); c.globalAlpha = 1; c.fillRect(x, y + h * (1 - v), w, h * v); c.restore(); c.strokeStyle = OK; c.lineWidth = 3; c.strokeRect(x - 2, y, w + 4, h * .12); c.fillStyle = '#fff'; c.fillRect(x - 8, y + h * (1 - v) - 2, w + 16, 4); c.font = '800 13px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText('POWER', x + w / 2, y - 12); }
function dial(a) { const r = Math.min(120, H * .2, W * .28), x = clamp(X(P.x, 0) + 1.1 * sc(0), 10, W - r - 30), y = Y(1.2, 0), arc = (p, q, k) => { c.lineWidth = 14; c.strokeStyle = k; c.beginPath(); c.arc(x, y, r - 8, -q * Math.PI / 180, -p * Math.PI / 180); c.stroke(); }; c.fillStyle = 'rgba(27,16,17,.82)'; c.beginPath(); c.moveTo(x - 12, y + 12); c.arc(x - 12, y + 12, r + 18, -Math.PI / 2, 0); c.closePath(); c.fill(); c.lineWidth = 2; c.strokeStyle = 'rgba(255,246,248,.5)'; c.stroke(); c.lineCap = 'butt'; arc(5, 80, 'rgba(255,255,255,.16)'); arc(30, 52, 'rgba(255,210,74,.75)'); arc(36, 46, OK); const q = a * Math.PI / 180; c.lineCap = 'round'; c.lineWidth = 6; c.strokeStyle = '#fff'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(q) * r, y - Math.sin(q) * r); c.stroke(); c.font = '800 22px ' + FONT; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillStyle = '#fff'; c.lineWidth = 4; c.strokeStyle = 'rgba(27,16,17,.9)'; const t = Math.round(a) + '\u00b0'; c.strokeText(t, x + r * .34, y + 2); c.fillText(t, x + r * .34, y + 2); }

// ------------------------------------------------------------------ input
function press(t) { if (S.scr !== 'play' || S.paused || S.done) return; audio(); held[t] = .001; const l = LOGIC[E.k]; l.press(l.run ? t : 'act'); }
function release(t) { held[t] = 0; if (S.scr !== 'play' || S.paused || S.done) return; const l = LOGIC[E.k]; if (l.rel) l.rel(t); }
const KEYS = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', Space: 'act', ArrowUp: 'act', KeyW: 'act' };
addEventListener('keydown', e => { if (e.code === 'Escape' || (e.code === 'KeyP' && S.scr === 'play')) { if (S.scr === 'play') pause(!S.paused); else if (S.scr === 'how' || S.scr === 'res') home(); return; } if (e.code === 'KeyM') { mute(); return; } const k = KEYS[e.code]; if (!k || S.scr !== 'play' || S.paused) return; e.preventDefault(); if (!e.repeat) press(k); });
addEventListener('keyup', e => { const k = KEYS[e.code]; if (!k) return; if (S.scr === 'play' && !S.paused) e.preventDefault(); release(k); }); addEventListener('blur', () => { held.left = held.right = held.act = 0; });
document.querySelectorAll('#gm-pad button').forEach(b => { const k = b.dataset.k; b.addEventListener('pointerdown', e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (_) {} b.classList.add('dn'); press(k); }); for (const n of ['pointerup', 'pointercancel']) b.addEventListener(n, e => { e.preventDefault(); b.classList.remove('dn'); release(k); }); b.addEventListener('contextmenu', e => e.preventDefault()); });
let side = 0, cvk = null; cv.addEventListener('pointerdown', e => { if (S.scr !== 'play') return; e.preventDefault(); cvk = !LOGIC[E.k].run ? 'act' : E.k === 'sprint' || e.clientX < W / 2 ? (side ^= 1) ? 'left' : 'right' : 'act'; press(cvk); }); addEventListener('pointerup', () => { if (cvk) { release(cvk); cvk = null; } });
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (S.scr === 'play' && !S.paused && !S.done) pause(true); if (ac) ac.suspend(); } else if (ac && !SAVE.mute) ac.resume(); });
function pulse(k) { const b = $('#gm-pad [data-k=' + k + ']'); if (b && TOUCH) { b.style.filter = 'brightness(1.35)'; setTimeout(() => { b.style.filter = ''; }, 70); } }
const svg = d => '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
const ICO = { on: svg('<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>'), off: svg('<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9.5l5 5M22 9.5l-5 5"/>'), pause: svg('<path d="M8 5v14M16 5v14"/>'), lock: svg('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>') };
function mute() { SAVE.mute = !SAVE.mute; save(); if (!SAVE.mute) audio(); if (master) master.gain.value = SAVE.mute ? 0 : .9; paintMute(); }
function paintMute() { const b = $('[data-mute]'); b.setAttribute('aria-label', SAVE.mute ? 'Turn sound on' : 'Turn sound off'); b.title = b.getAttribute('aria-label'); b.innerHTML = SAVE.mute ? ICO.off : ICO.on; }

// ------------------------------------------------------------------ screens
const ui = $('#gm-ui'), MED = ['', 'bronze', 'silver', 'gold'];
const medImg = (n, cls) => { const f = AT.p[n], w = IMG.p.width, h = IMG.p.height; return '<i class="gm-med ' + (cls || '') + '" role="img" aria-label="' + n + ' medal" style="aspect-ratio:' + f[2] + '/' + f[3] + ';background-image:url(games/props.webp);background-size:' + w / f[2] * 100 + '% ' + h / f[3] * 100 + '%;background-position:' + f[0] / (w - f[2]) * 100 + '% ' + f[1] / (h - f[3]) * 100 + '%"></i>'; };
function pose(el) { const ch = el.dataset.ch || SAVE.ch, f = AT[ch][el.dataset.f], im = sheet(ch, SUITS[SAVE.suit].c, SAVE.skin), n = el.dataset.n * 2; el.width = el.height = n; const k = Math.min(n / f[2], n / f[3]) * .96, x = el.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, f[0], f[1], f[2], f[3], (n - f[2] * k) / 2, n - f[3] * k, f[2] * k, f[3] * k); }
const cvs = (f, n, x) => '<canvas aria-hidden="true" data-f="' + f + '" data-n="' + n + '"' + (x || '') + '></canvas>';
function show(scr, html) { S.scr = scr; ui.innerHTML = html; ui.className = scr === 'play' ? '' : 'gm-' + scr; document.body.dataset.scr = scr; ui.querySelectorAll('canvas[data-f]').forEach(pose); }
function home(keep) {
  const y = keep ? ui.scrollTop : 0; S.paused = false; S.done = false; P = null; slow = 1; parts = []; pops = []; say(''); hype = .25; if (!openMeet(SAVE.meet)) SAVE.meet = 0; attract(); const t = SAVE.meet, g = goalText(), ni = nextEvent(t), st = stars(), all = allround();
  show('home', '<div class="gm-hero"><h1>Field <em>Day</em></h1><p class="gm-tag">' + TM.tag + '</p><div class="gm-goal"><span>Next goal</span><b>' + g.big + '</b><small>' + g.sub + '</small><i><u style="width:' + Math.round(g.p * 100) + '%"></u></i></div><button class="gm-play" data-play="' + ni + '"><span>Play</span><small>' + EV[ni].name + '</small></button></div>' +
    '<div class="gm-side"><div class="gm-meets" role="group" aria-label="Choose a meet">' + MEETS.map((m, i) => { const o = openMeet(i); return '<button data-meet="' + i + '" aria-pressed="' + (i === t) + '"' + (o ? '' : ' disabled') + '><b>' + m.n + '</b><small>' + (o ? medalsIn(i) + ' of 7 medals' : ICO.lock + 'Win ' + NEED + ' medals') + '</small></button>'; }).join('') + '</div><div class="gm-evs">' + EV.map((e, i) => { const m = medalAt(t, e.k), b = SAVE.best[e.k]; return '<button class="gm-ev" data-play="' + i + '">' + (m ? medImg(MED[m]) : '<i class="gm-med no"></i>') + cvs(e.icon, 84) + '<b>' + e.name + '</b><small>' + (b == null ? 'No mark yet' : 'Best ' + fmt(e, b)) + '</small></button>'; }).join('') + '<div class="gm-ev gm-tot"><small>All-around</small><b>' + all.toLocaleString() + '</b><small>of 7,000</small></div></div></div>' +
    '<div class="gm-locker"><div class="gm-chs" role="group" aria-label="Choose your athlete">' + ['a', 'b'].map((k, i) => '<button data-ch="' + k + '" aria-pressed="' + (SAVE.ch === k) + '" aria-label="' + TM.looks[i] + '">' + cvs('win2', 62, ' data-ch="' + k + '"') + '</button>').join('') + SKINS.map((s, i) => '<button class="gm-skin" data-skin="' + i + '" aria-pressed="' + (SAVE.skin === i) + '" aria-label="' + TM.toneName + ' ' + (i + 1) + '" style="--c:' + s + '"></button>').join('') + '</div><div class="gm-suits" role="group" aria-label="Choose a uniform">' + SUITS.map((s, i) => { const o = st >= s.need; return '<button data-suit="' + i + '" aria-pressed="' + (SAVE.suit === i) + '"' + (o ? '' : ' disabled') + ' style="--c:' + s.c + '"><i></i><b>' + s.n + '</b><small>' + (o ? (SAVE.suit === i ? 'Wearing' : 'Wear') : st + ' / ' + s.need + ' points') + '</small></button>'; }).join('') + '</div><p class="gm-foot">Gold is 3 points, silver 2, bronze 1. Everything saves on this device. <button data-lo aria-pressed="' + !!SAVE.lo + '">Low effects: ' + (SAVE.lo ? 'on' : 'auto') + '</button></p></div>');
  ui.scrollTop = y;
}
function how(i) {
  S.ev = i; E = EV[i]; const t = SAVE.meet, m = E.m[t], K = TOUCH ? ['&#9664;', '&#9654;', E.act] : ['&larr;', '&rarr;', 'Space'], T = s => s.replace(/\{(.)\}/g, (_, q) => '<kbd>' + K['LRA'.indexOf(q)] + '</kbd>');
  show('how', '<div class="gm-card" role="dialog" aria-label="How to play ' + E.name + '"><p class="gm-kick">' + MEETS[t].n + '</p><h2>' + E.name + '</h2><ol>' + E.how.map(h => '<li>' + cvs(h[0], 104) + '<b>' + T(h[1]) + '</b><span>' + h[2] + '</span></li>').join('') + '</ol><div class="gm-tars">' + [2, 1, 0].map(j => '<span>' + medImg(['gold', 'silver', 'bronze'][j]) + '<b>' + fmt(E, m[j]) + '</b></span>').join('') + '</div><div class="gm-row"><button class="gm-play" data-go><span>Start</span></button><button class="gm-sec" data-home>Back</button></div></div>'); ui.querySelector('[data-go]').focus({ preventScroll: true });
}
function go(i, meet) { SAVE.seen[EV[i].k] = 1; save(); show('play', ''); startEvent(i, meet == null ? SAVE.meet : meet); if (document.activeElement) document.activeElement.blur(); }
function results() {
  const o = outcome, t = S.meet, n = nextEvent(t, S.ev), g = goalText(), rows = R.map((r, i) => [r.name, RM[i], 0]).concat([['You', o.mark, 1]]).sort((a, b) => a[1] == null ? 1 : b[1] == null ? -1 : (E.low ? a[1] - b[1] : b[1] - a[1]) || b[2] - a[2]), btn = (cl, d, x) => '<button class="' + cl + '" ' + d + '>' + x + '</button>';
  show('res', '<div class="gm-card gm-rc" role="dialog" aria-label="Result"><div class="gm-top">' + (o.med ? medImg(MED[o.med], 'big') : cvs('sad0', 130)) + '<div><p class="gm-kick">' + E.name + ', ' + MEETS[t].n + '</p><h2>' + (o.med ? ['', 'Bronze!', 'Silver!', 'Gold!'][o.med] : o.mark == null ? 'No mark this time' : 'So close!') + '</h2><p class="gm-mark">' + fmt(E, o.mark) + (o.pb ? ' <em>' + (o.first ? 'First mark' : 'New personal best') + '</em>' : '') + '</p><p class="gm-nx">' + (o.med < 3 ? ['Bronze', 'Silver', 'Gold'][o.med] + ' needs ' + fmt(E, E.m[t][2 - o.med]) : 'You won the event!') + '</p></div></div><ol class="gm-tab">' + rows.map((r, i) => '<li' + (r[2] ? ' class="me"' : '') + '><i>' + (i + 1) + '</i><b>' + r[0] + '</b><span>' + fmt(E, r[1]) + '</span></li>').join('') + '</ol>' + (o.meet ? '<p class="gm-unl">New meet open: <b>' + MEETS[o.meet].n + '</b></p>' : '') + (o.suit > 0 ? '<p class="gm-unl">New uniform: <b>' + SUITS[o.suit].n + '</b> <button data-wear="' + o.suit + '">Wear it</button></p>' : '') + (o.meet ? '' : '<p class="gm-g2"><span>Next goal</span> ' + g.big + '</p>') +
    '<div class="gm-row">' + (o.meet ? btn('gm-play', 'data-nextmeet="' + o.meet + '"', '<span>Go to ' + MEETS[o.meet].n + '</span>') : o.med ? btn('gm-play', 'data-play="' + n + '"', '<span>Next</span><small>' + EV[n].name + '</small>') : btn('gm-play', 'data-again', '<span>Try again</span>')) + (o.med ? btn('gm-sec', 'data-again', 'Try again') : btn('gm-sec', 'data-play="' + n + '"', EV[n].name)) + btn('gm-sec', 'data-home', 'Menu') + '</div></div>');
  const b = ui.querySelector('.gm-row .gm-play'); setTimeout(() => { if (b.isConnected) b.focus({ preventScroll: true }); }, 450);
}
function pause(v) { if (S.scr !== 'play' || S.done) return; S.paused = v; held.left = held.right = held.act = 0; ui.innerHTML = v ? '<div class="gm-card gm-ps" role="dialog" aria-label="Paused"><h2>Paused</h2><button class="gm-play" data-resume><span>Resume</span></button><button class="gm-sec" data-again>Restart event</button><button class="gm-sec" data-home>Menu</button></div>' : ''; document.body.dataset.scr = v ? 'pause' : 'play'; if (v) ui.querySelector('button').focus(); }
document.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.closest('#gm-pad')) return; const d = b.dataset; if ('mute' in d) { mute(); return; } audio(); sfx('click');
  if ('play' in d) { const i = +d.play; if (S.scr === 'res' && SAVE.seen[EV[i].k]) go(i); else how(i); } else if ('go' in d) go(S.ev); else if ('home' in d) home(); else if ('again' in d) go(S.ev, S.meet); else if ('resume' in d) pause(false); else if ('pause' in d) { pause(!S.paused); b.blur(); }
  else if ('wear' in d) { SAVE.suit = +d.wear; save(); b.parentNode.innerHTML = 'Now wearing <b>' + SUITS[SAVE.suit].n + '</b>'; } else if ('nextmeet' in d) { SAVE.meet = +d.nextmeet; save(); home(); }
  else { let sel; if ('meet' in d) { SAVE.meet = +d.meet; sel = '[data-meet="' + d.meet + '"]'; } else if ('suit' in d) { SAVE.suit = +d.suit; sel = '[data-suit="' + d.suit + '"]'; } else if ('ch' in d) { SAVE.ch = d.ch; sel = '[data-ch="' + d.ch + '"]'; } else if ('skin' in d) { SAVE.skin = +d.skin; sel = '[data-skin="' + d.skin + '"]'; } else if ('lo' in d) { SAVE.lo = !SAVE.lo; fx = SAVE.lo ? 0 : 2; resize(); sel = '[data-lo]'; } if (sel) { save(); home(1); ui.querySelector('button' + sel).focus({ preventScroll: true }); } } });
function hud() { const b = bestOf(), hj = E.k === 'high' || E.k === 'vault', m = S.miss || 0; $('#gm-evn').textContent = E.name; $('#gm-sub').textContent = MEETS[S.meet].n; $('#gm-tries').innerHTML = E.low ? '' : hj ? 'Misses ' + '<i class="x"></i>'.repeat(m) + '<i></i>'.repeat(Math.max(0, 3 - m)) + (S.clr ? ' Best ' + S.clr.toFixed(2) + ' m' : '') : 'Try ' + Math.min(3, tries + 1) + ' of 3' + (b != null ? ', best ' + fmt(E, b) : ''); $('#gm-map').hidden = !E.low; $('#gm-tar').innerHTML = [2, 1, 0].map(j => '<span class="' + 'gsb'[j] + '">' + E.m[S.meet][j].toFixed(E.k === 'jav' ? 0 : 2) + '</span>').join(''); }
function showPad() { const l = LOGIC[E.k], p = $('#gm-pad'), k = '<kbd>Space</kbd> ' + E.act.toLowerCase(); p.className = l.run ? 'both' : 'one'; p.querySelector('[data-k=act]').textContent = E.act; $('#gm-keys').innerHTML = l.run ? '<kbd>&larr;</kbd><kbd>&rarr;</kbd> run &nbsp; ' + k : k; }
let clock = ''; function live() { const t = !E.low ? '' : ph === 'marks' ? '0.0' : ph === 'go' ? S.t.toFixed(1) : P.mark.toFixed(2); if (t !== clock) { $('#gm-clock').textContent = t; clock = t; } if (E.low) { const end = E.k === 'sprint' ? END : HEND, m = $('#gm-map'), w = m.clientWidth - 14; for (let i = 0; i < 4; i++) m.children[i].style.transform = 'translateX(' + clamp((i < 3 ? R[i].x : P.x) / end, 0, 1) * w + 'px)'; } const g = LOGIC[E.k].run && (ph === 'run' || ph === 'go'); $('#gm-spd').classList.toggle('on', !!g); if (g) $('#gm-spd u').style.transform = 'scaleX(' + clamp(P.v / 10.2, 0, 1) + ')'; }

// ------------------------------------------------------------------ menu backdrop: your athlete warms up while rivals jog past
let AM; function attract() { if (dry) return; AM = { t: 0, r: MEETS[SAVE.meet].r.map((r, i) => ({ ch: r[1], im: sheet(r[1], r[2], r[3]), x: 34 - i * 5, z: 1.6 * (i + 1), h: 0, v: 5.4 + i * .5, ph: i * .3 })), me: hero() }; cam.y = 0; cam.z = 1; cam.ax = .5; cam.x = 40; }
function drawAttract(dt) {
  const m = AM, b = (m.t += dt) % 9; hype = lerp(hype, .25, dt); cam.x = 40 + (CALM ? 0 : Math.sin(m.t * .12) * 1.6); m.me.x = cam.x + (!port && W > 900 ? -1.1 : 0); m.me.f = CALM ? 'win2' : b < 5 ? (b % 1.1 < .55 ? 'idle0' : 'idle1') : b < 7 ? (b % .6 < .3 ? 'win0' : 'win1') : 'win2'; world(TEX.track); quad(39.96, 40.06, -2.4, 5.6, 'rgba(255,253,254,.9)'); pools();
  m.r.forEach(r => { if (CALM) { r.x = cam.x + 2 + r.z; r.f = 'idle0'; } else { advance(r, dt); if (r.x > cam.x + 16) r.x = cam.x - 16 - Math.random() * 8; r.f = runFrame(r); } }); const A = m.r.concat(m.me).sort((a, q) => q.z - a.z); A.forEach(shadow); A.forEach(o => ath(o)); vignette();
}

// ------------------------------------------------------------------ frame loop
function update(dt) { dt *= slow; pt += dt; hype = Math.max(.1, hype - dt * .22); LOGIC[E.k].up(dt); }
function drawPlay(dt) {
  const l = LOGIC[E.k], L = [], still = S.paused; c.save(); if (shakeT > .2) { c.translate(rnd(-.6, .6) * shakeT, rnd(-.6, .6) * shakeT); shakeT *= Math.exp(-dt * 9); } world(TEX[l.tex]); l.draw(L); pools();
  const tr = SUITS[SAVE.suit].t, moving = ph === 'go' || ph === 'run' || ph === 'fly', fast = P.v > 8.6 && moving; if (!still) { P.tr.unshift([P.x, P.h, P.f, P.rot, P.hip]); if (P.tr.length > 9) P.tr.pop(); }
  R.concat(P).forEach(shadow); R.forEach(r => { const a = X(r.x, r.z); if (a > -200 && a < W + 200) L.push([r.z, () => ath(r)]); });
  L.push([0, () => { if (fx && !CALM && moving && (tr || fast || slow < 1) && P.tr.length > 6) { const m = sil(P.ch, tr || '#ffc3cd'); c.globalCompositeOperation = 'lighter'; [5, 3, 1].forEach((i, j) => { const q = P.tr[i]; ath({ ch: P.ch, x: q[0], h: q[1], z: 0, f: q[2], rot: q[3], hip: q[4] }, m, .1 + j * .07); }); c.globalCompositeOperation = 'source-over'; } ath(P); }]);
  L.sort((a, b) => b[0] - a[0]).forEach(q => q[1]()); drawParts(still ? 0 : dt * slow);
  if (fx && !CALM && P.v > 8 && moving) { c.strokeStyle = 'rgba(255,246,248,.28)'; c.lineWidth = 2; c.beginPath(); for (let i = 0; i < 10; i++) { const q = (i * 137.5 + time * 1900 * (1 + i % 3 * .3)) % (W + 300), y = H * (.3 + (i * .618 % 1) * .62), a = W + 150 - q; c.moveTo(a, y); c.lineTo(a + 60 + i % 4 * 30, y); } c.stroke(); }
  if (l.over) l.over(); vignette(); c.restore(); if (S.scr === 'play') drawPops(still ? 0 : dt); if (!still && hype > .5 && fx && !CALM && Math.random() < hype * .35) flashes.push({ x: cam.x + rnd(-22, 22), h: rnd(2, 6), t: time }); live();
}
// effects drop a level when a 1.2 second window runs slow; game time stays true even at low frame rates
let last = 0, gT = -1.5, gN = 0, fps = 60; const FT = [];
function frame(now) {
  requestAnimationFrame(frame); const raw = (now - last) / 1000; last = now; if (dry) return; let dt = clamp(raw, 0, .12);
  if (raw < .6) { fps = lerp(fps, 1 / Math.max(raw, .004), .05); FT.push(raw * 1000); if (FT.length > 600) FT.shift(); gT += raw; if (gT > 0) gN++; if (gT > 1.2) { const avg = gT / gN; if (fx && avg > .0235) { fx = avg > .04 ? 0 : fx - 1; resize(); gT = -.6; } else gT = 0; gN = 0; } }
  time += dt; c.setTransform(DPR, 0, 0, DPR, 0, 0); music(); if (S.scr === 'play' || S.scr === 'res') { if (!S.paused) for (let t = dt; t > .0005; t -= .02) update(Math.min(t, .02)); drawPlay(dt); } else drawAttract(Math.min(dt, .05));
}
addEventListener('resize', resize);

// ------------------------------------------------------------------ computer players for balance tests: __fd.sim(event, meet, skill 0..1, runs)
function sim(k, meet, skill, runs) {
  const i = EV.findIndex(e => e.k === k), l = LOGIC[k], out = [], nrm = () => (Math.random() + Math.random() + Math.random() - 1.5) * 1.15, err = (.15 * (1 - skill) + .018) * 1.5, dt = 1 / 60; dry = true;
  for (let n = 0; n < runs; n++) { outcome = null; startEvent(i, meet); let t = 0, tap = 0, sd = 0, key = 0, old = '', plan = {}; const at = (id, f) => f(plan[id] = plan[id] == null ? nrm() * err : plan[id]), A = () => l.press('act'), sp = 1.15 + meet * .3;
    while (!outcome && t < 240) { t += dt; if (ph !== old) { if (ph === 'ready' || ph === 'power' || (ph === 'run' && k === 'high')) key++; old = ph; } const id = key + ph, v = Math.max(P.v, 1);
      if (l.run && (ph === 'go' || ph === 'run' || ph === 'ready') && (tap -= dt) <= 0 && !(ph === 'go' && S.t < .12 + (1 - skill) * .5)) { tap = 1 / ((2.6 + skill * 6.4) * rnd(.85, 1.15)); l.press((sd ^= 1) ? 'left' : 'right'); }
      if (k === 'sprint') { if (ph === 'go' && skill > .4 && P.x > END - 8 && at(id, q => (END - P.x) / v < .12 + q)) A(); }
      else if (k === 'hurdles') { const h = ph === 'go' && !S.jump && S.hur.find(q => !q.done); if (h && at('h' + h.x, q => (h.x - P.x - 2.2) / v < q)) A(); }
      else if (k === 'long') { if (ph === 'run' ? at(id, q => (-.2 - P.x) / v < q) : ph === 'fly' && skill > .25 && at(id, q => pt > S.T * .85 + q)) A(); }
      else if (k === 'shot') { if (ph === 'power' ? pt > .3 && at(id, q => pt > 1 / sp + q) : ph === 'angle' && at(id, q => pt > 32 / 62 / (sp * .62) + q)) A(); }
      else if (k === 'jav') { if (ph === 'run' ? at(id, q => (-3 - P.x) / v < q) : ph === 'aim' && at(id, q => pt > 33 / (46 + meet * 13) + q)) A(); }
      else if (k === 'high') { if (ph === 'run' ? at(id, q => (-1.15 - P.x) / v < q) : ph === 'fly' && skill > .25 && at(id, q => pt > S.T * .5 + q)) A(); }
      else if (ph === 'run' ? at(id, q => (-.95 - P.x) / v < q) : ph === 'fly' && skill > .25 && at(id, q => pt > 1.15 + q)) A();
      update(dt); }
    out.push({ mark: outcome ? outcome.mark : null, med: outcome ? outcome.med : 0, t }); }
  dry = false; home(); const g = out.map(o => o.mark).filter(v => v != null).sort((a, b) => a - b), f = q => +(out.filter(q).length / runs).toFixed(2); return { q: [.1, .2, .5, .8, .9].map(p => g[Math.floor(p * (g.length - 1))]), nm: runs - g.length, avg: g.length ? +(g.reduce((a, b) => a + b, 0) / g.length).toFixed(2) : null, medal: f(o => o.med), silver: f(o => o.med > 1), gold: f(o => o.med === 3), sec: +(out.reduce((a, o) => a + o.t, 0) / runs).toFixed(0) };
}
window.__fd = { S, SAVE, EV, AT, FT, sim, go, press, release, home, results, get P() { return P; }, get ph() { return ph; }, get pt() { return pt; }, get fps() { return fps; }, get fx() { return fx; }, set fx(v) { fx = v; resize(); }, get outcome() { return outcome; }, set outcome(v) { outcome = v; } };

$('[data-pause]').innerHTML = ICO.pause; paintMute();
load.then(() => { if (SAVE.lo) fx = 0; resize(); buildGround(); buildGlow(); buildLED(); if (document.fonts) document.fonts.load('800 40px "Bricolage Grotesque"').then(buildLED, () => {}); home(); $('#gm-load').remove(); requestAnimationFrame(t => { last = t; frame(t); }); }).catch(e => { console.error(e); $('#gm-load').innerHTML = 'The stadium did not load. Check your internet, then <a href="">try again</a>.'; });
})();

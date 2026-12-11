// Rio Blaze Fireball (Dec 11 2026). Roulette by the rules page Steve sent + the fireball hold & spin from his two videos.
// Spins run on the games server (/casino/roulette); this page only draws them. Same account, balance and cash mode as the slots.
'use strict';
const API = location.hostname === 'localhost' || location.hostname.endsWith('.local') ? (window.__API || '') : 'https://games-server-g12o.onrender.com';
const $ = id => document.getElementById(id), sleep = ms => new Promise(r => setTimeout(r, ms));
const WHEEL = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];
const RED = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]), col = n => n === 0 ? 'g' : RED.has(n) ? 'r' : 'b';
const CASH = localStorage.getItem('sg-mode') === 'cash' && localStorage.getItem('sg-tc');
const st = { shown: 0, mode: CASH ? 'cash' : 'play', t: CASH || localStorage.getItem('sg-t') || '', player: null, chips: [25, 50, 100, 500], chip: 100, bets: {}, hist: [], last: null, busy: false, mode2: 'n', pickA: null, geo: null, bonus: [] };
try { const c = +localStorage.getItem('rb-chip'); if ([25, 50, 100, 500].includes(c)) st.chip = c; } catch (e) {}
const fmt = c => '$' + (c / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmtS = c => c % 100 ? fmt(c) : '$' + (c / 100).toLocaleString('en-US');
const MAX = 2500;
// ---------- sound: Web Audio, no files ----------
let AC = null, MUSIC = null; const PREF = { snd: localStorage.getItem('rb-snd') !== '0', mus: localStorage.getItem('rb-mus') !== '0' };
function ac() { if (!AC) try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} if (AC && AC.state === 'suspended') AC.resume(); return AC; }
function tone(f, d, type, v, at) { if (!PREF.snd || !ac()) return; const t = AC.currentTime + (at || 0), o = AC.createOscillator(), g = AC.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); g.gain.setValueAtTime(v || 0.06, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + d + 0.02); }
function noise(d, v, hp) { if (!PREF.snd || !ac()) return; const n = AC.sampleRate * d, b = AC.createBuffer(1, n, AC.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); f.type = 'bandpass'; f.frequency.value = hp || 900; g.gain.value = v || 0.2; s.buffer = b; s.connect(f); f.connect(g); g.connect(AC.destination); s.start(); }
const sChip = () => tone(1400, 0.05, 'square', 0.03), sTick = () => tone(2200 + Math.random() * 300, 0.02, 'square', 0.025), sBoom = () => { noise(0.6, 0.35, 300); tone(70, 0.5, 'sine', 0.2); };
const sWhoosh = () => noise(0.4, 0.18, 2200), sWin = big => { [0, 4, 7, 12, 16].forEach((s, i) => tone(523 * 2 ** (s / 12), 0.25, 'triangle', 0.06, i * 0.09)); if (big) [0, 4, 7, 12].forEach((s, i) => tone(1046 * 2 ** (s / 12), 0.3, 'triangle', 0.05, 0.5 + i * 0.1)); };
// own music: a slow Latin-flavored loop (minor key, guitar-ish plucks over a bass), on/off in the menu
function music(on) { if (MUSIC) { clearInterval(MUSIC); MUSIC = null; } if (!on || !PREF.mus) return; let i = 0; const B = [110, 110, 98, 98, 87.3, 87.3, 82.4, 82.4], M = [440, 523, 587, 659, 587, 523, 494, 440, 392, 440, 494, 523, 494, 440, 415, 330];
  MUSIC = setInterval(() => { if (!PREF.mus || document.hidden || !AC) return; if (i % 2 === 0) tone(B[(i >> 1) % 8], 0.5, 'triangle', 0.05); if (i % 4 !== 3) tone(M[i % 16], 0.22, 'sawtooth', 0.012); i++; }, 260); }
// ---------- server ----------
function getGeo() { return new Promise(res => { if (st.geo && Date.now() - st.geo.at < 300000) return res(st.geo); if (!navigator.geolocation) return res(null);
  navigator.geolocation.getCurrentPosition(p => { st.geo = { lat: p.coords.latitude, lng: p.coords.longitude, at: Date.now() }; res(st.geo); }, () => res(null), { timeout: 12000, maximumAge: 120000 }); }); }
async function api(path, body) { if (body && st.mode === 'cash') { const g = await getGeo(); if (g) body = Object.assign({}, body, { lat: g.lat, lng: g.lng }); }
  try { const r = await fetch(API + path, body ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) } : {}); const j = await r.json().catch(() => ({ error: 'network' })); if (!r.ok) j.status = r.status; return j; } catch (e) { return { error: 'No connection. Try again.' }; } }
function setBal(c) { $('bal').textContent = fmt(c); fit($('bal')); }
function fit(e) { e.style.fontSize = ''; let fs = parseFloat(getComputedStyle(e).fontSize); while (e.scrollWidth > e.clientWidth + 1 && fs > 10) { fs--; e.style.fontSize = fs + 'px'; } }
async function load() { $('vclab').textContent = st.mode === 'cash' ? 'CASH' : 'CREDIT'; if (!st.t) return showSignIn();
  const j = await api('/casino/me?t=' + encodeURIComponent(st.t)); if (j.player) { st.player = j.player; setBal(j.player.balance); } else if (j.status === 404) showSignIn(); jps(); }
async function jps() { const j = await api('/casino/jackpots?mode=' + st.mode); if (j.jackpots) drawJP(j.jackpots); }
function drawJP(p) { for (const k of ['grand', 'major', 'minor', 'mini']) $('j-' + k).textContent = fmt(Math.round(p[k])); } // pools show the prize for a $1 chip
setInterval(() => { if (!st.busy) jps(); }, 15000);
// ---------- the table ----------
const ROWS = 12;
function buildTable() { const T = $('tbl'); let h = `<div class="num g z" data-n="0">0</div>`;
  for (let r = 1; r <= ROWS; r++) for (let c = 1; c <= 3; c++) { const n = 3 * r - 3 + c; h += `<div class="num ${col(n)}" data-n="${n}" style="grid-row:${r + 1};grid-column:${c}">${n}</div>`; }
  h += `<div class="side"><div class="ob" data-k="dz-1">1st 12</div><div class="ob" data-k="dz-2">2nd 12</div><div class="ob" data-k="dz-3">3rd 12</div></div>`;
  h += [1, 2, 3].map(c => `<div class="ob" data-k="cl-${c}" style="grid-row:14;grid-column:${c}">2 TO 1</div>`).join('');
  T.innerHTML = h;
  $('outs').innerHTML = [['low', '1-18'], ['even', 'EVEN'], ['red', 'RED', 'red'], ['black', 'BLACK', 'blk'], ['odd', 'ODD'], ['high', '19-36']].map(([k, l, c]) => `<div class="ob ${c || ''}" data-k="${k}">${l}</div>`).join('');
  document.querySelectorAll('#tbl .num').forEach(e => e.onclick = () => tapNum(+e.dataset.n));
  document.querySelectorAll('.ob[data-k]').forEach(e => e.onclick = () => place(e.dataset.k)); }
const HINT = { n: 'Tap a number. Straight-up on a BONUS NUMBER can start the FIREBALL bonus.', sp: 'Split: tap two numbers side by side (pays 17 to 1).', st: 'Street: tap any number for its row of 3 (pays 11 to 1).', co: 'Corner: tap the top-left of 4 numbers (pays 8 to 1).', ln: 'Line: tap a number for its row and the next row, 6 numbers (pays 5 to 1).' };
document.querySelectorAll('#modes button').forEach(b => b.onclick = () => { st.mode2 = b.dataset.m; st.pickA = null; document.querySelectorAll('#modes button').forEach(x => x.classList.toggle('on', x === b)); $('hint').textContent = HINT[st.mode2]; paintPick(); });
const row = n => Math.ceil(n / 3);
function tapNum(n) { const m = st.mode2; if (m === 'n') return place('n-' + n);
  if (m === 'st') return n ? place('st-' + row(n)) : hint('0 is not in a street. Use NUMBER or SPLIT.');
  if (m === 'ln') return n ? place('ln-' + Math.min(11, row(n))) : hint('0 is not in a line.');
  if (m === 'co') { if (!n || n % 3 === 0 || n > 32) return hint('Tap the top-left number of the 4 (not the right column or the last row).'); return place('co-' + n); }
  if (m === 'sp') { if (st.pickA == null) { st.pickA = n; paintPick(); return hint(`Now tap a number next to ${n}.`); }
    const a = Math.min(st.pickA, n), b = Math.max(st.pickA, n); st.pickA = null; paintPick(); const ok = a === 0 ? b >= 1 && b <= 3 : (b - a === 3) || (b - a === 1 && row(a) === row(b));
    if (!ok) return hint('Those two are not side by side. Try again.'); place(`sp-${a}-${b}`); hint(HINT.sp); } }
function paintPick() { document.querySelectorAll('#tbl .num').forEach(e => e.classList.toggle('pick', st.pickA != null && +e.dataset.n === st.pickA)); }
function hint(t) { $('hint').textContent = t; }
const total = () => Object.values(st.bets).reduce((a, b) => a + b, 0);
function place(k) { if (st.busy) return; if (total() + st.chip > MAX) return hint(`Table max is ${fmtS(MAX)} a spin.`); if (st.player && total() + st.chip > st.player.balance) return hint('Not enough credit for that chip. Buy in from the MENU.');
  st.bets[k] = (st.bets[k] || 0) + st.chip; st.hist.push([k, st.chip]); sChip(); drawChips(); }
function cells(k) { const [t, a, b] = k.split('-'), A = +a, B = +b; const ns = t === 'n' ? [A] : t === 'sp' ? [A, B] : t === 'st' ? [3 * A - 2, 3 * A - 1, 3 * A] : t === 'co' ? [A, A + 1, A + 3, A + 4] : t === 'ln' ? [3 * A - 2, 3 * A - 1, 3 * A, 3 * A + 1, 3 * A + 2, 3 * A + 3] : null; return ns; }
function drawChips() { document.querySelectorAll('.chip').forEach(e => e.remove()); const T = $('tbl').getBoundingClientRect();
  for (const k in st.bets) { const ns = cells(k), lab = fmtS(st.bets[k]).replace('$', ''); let x, y, host = $('tbl');
    if (ns) { const rs = ns.map(n => document.querySelector(`#tbl .num[data-n="${n}"]`).getBoundingClientRect()); const xs = rs.map(r => r.left + r.width / 2), ys = rs.map(r => r.top + r.height / 2);
      x = (Math.min(...xs) + Math.max(...xs)) / 2 - T.left; y = (Math.min(...ys) + Math.max(...ys)) / 2 - T.top;
      if (k.startsWith('st') || k.startsWith('ln')) x = rs[0].left - T.left + 6; } // streets and lines sit on the left edge of their rows
    else { const e = document.querySelector(`.ob[data-k="${k}"]`), r = e.getBoundingClientRect(); host = e.closest('#outs') ? $('outs') : $('tbl'); const H = host.getBoundingClientRect(); x = r.left + r.width / 2 - H.left; y = r.top + r.height / 2 - H.top; }
    const c = document.createElement('div'); c.className = 'chip'; c.textContent = lab; c.style.left = (x - 11) + 'px'; c.style.top = (y - 11) + 'px'; host.style.position = 'relative'; host.appendChild(c); }
  $('bet').textContent = fmt(total()); fit($('bet')); $('spin').textContent = total() || !st.last ? 'SPIN' : 'REBET'; }
$('undo').onclick = () => { if (st.busy) return; const h = st.hist.pop(); if (!h) return; st.bets[h[0]] -= h[1]; if (st.bets[h[0]] <= 0) delete st.bets[h[0]]; drawChips(); };
$('clear').onclick = () => { if (st.busy) return; st.bets = {}; st.hist = []; drawChips(); };
$('vchip').onclick = () => { if (st.busy) return; modal(`<h2>Chip size</h2><div class="bgrid">${st.chips.map(c => `<button class="bpk${c === st.chip ? ' on' : ''}" data-c="${c}">${fmtS(c)}</button>`).join('')}</div><p style="font-size:13px;text-align:center">Every tap on the table puts down one chip. Table max ${fmtS(MAX)} a spin.</p><button class="gbtn" id="cx">Done</button>`);
  document.querySelectorAll('.bpk').forEach(b => b.onclick = () => { st.chip = +b.dataset.c; try { localStorage.setItem('rb-chip', st.chip); } catch (e) {} drawChip(); close(); }); $('cx').onclick = close; };
function drawChip() { $('chipv').textContent = fmtS(st.chip); }
// ---------- the wheel (SVG) ----------
const NS = 'http://www.w3.org/2000/svg', SEG = 360 / 37;
function buildWheel() { const W = $('wheel'); let h = `<defs><radialGradient id="wg"><stop offset=".55" stop-color="#3a1a06"/><stop offset="1" stop-color="#1a0802"/></radialGradient><radialGradient id="hub"><stop offset="0" stop-color="#fff6c0"/><stop offset=".6" stop-color="#e0a020"/><stop offset="1" stop-color="#7a4a08"/></radialGradient></defs>
    <circle r="158" fill="#2a1404" stroke="#ffcf4a" stroke-width="4"/><circle r="146" fill="#4a2808"/><g id="wrot">`;
  WHEEL.forEach((n, i) => { const a0 = (i * SEG - SEG / 2 - 90) * Math.PI / 180, a1 = (i * SEG + SEG / 2 - 90) * Math.PI / 180, R1 = 132, R0 = 92;
    const p = (r, a) => `${(r * Math.cos(a)).toFixed(2)},${(r * Math.sin(a)).toFixed(2)}`, am = (i * SEG - 90) * Math.PI / 180, fill = n === 0 ? '#12902e' : RED.has(n) ? '#c0101a' : '#151515';
    h += `<path d="M${p(R0, a0)} L${p(R1, a0)} A${R1},${R1} 0 0 1 ${p(R1, a1)} L${p(R0, a1)} A${R0},${R0} 0 0 0 ${p(R0, a0)}Z" fill="${fill}" stroke="#ffcf4a" stroke-width="1"/>
      <text x="${(118 * Math.cos(am)).toFixed(1)}" y="${(118 * Math.sin(am)).toFixed(1)}" transform="rotate(${i * SEG} ${(118 * Math.cos(am)).toFixed(1)} ${(118 * Math.sin(am)).toFixed(1)})" text-anchor="middle" dominant-baseline="central" font-size="13" font-weight="900" fill="#fff" font-family="system-ui">${n}</text>
      <g class="bm" data-i="${i}" opacity="0"><image href="art/rb_ball.webp" x="${(80 * Math.cos(am) - 11).toFixed(1)}" y="${(80 * Math.sin(am) - 11).toFixed(1)}" width="22" height="22"/></g>`; });
  h += `<circle r="92" fill="url(#wg)" stroke="#ffcf4a" stroke-width="2"/>${Array.from({ length: 8 }, (_, i) => `<rect x="-3" y="-80" width="6" height="64" rx="3" fill="#c89018" transform="rotate(${i * 45})"/>`).join('')}<circle r="26" fill="url(#hub)" stroke="#fff0b0" stroke-width="2"/></g>
    <circle id="ball" r="6" fill="#fff" stroke="#999" stroke-width="1" cx="0" cy="-140"/><path d="M0,-160 L-8,-148 L8,-148Z" fill="#ffcf4a"/>`;
  W.innerHTML = h; }
let WA = 0, BA = 0, BR = 140; // wheel angle, ball angle (absolute), ball radius
function drawWheel() { $('wrot').setAttribute('transform', `rotate(${WA})`); const a = (BA - 90) * Math.PI / 180; $('ball').setAttribute('cx', (BR * Math.cos(a)).toFixed(2)); $('ball').setAttribute('cy', (BR * Math.sin(a)).toFixed(2)); }
// spin so the ball comes to rest in pocket idx
function spinTo(idx, ms) { return new Promise(res => { const w0 = WA, b0 = BA, wTurns = 2, t0 = performance.now();
  const wEnd = w0 + 360 * wTurns + 40 + Math.random() * 60, bEnd0 = wEnd + idx * SEG; let bEnd = bEnd0; while (bEnd > b0 - 360 * 4) bEnd -= 360; // the ball runs the other way
  let lastTick = 0; const step = now => { const t = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - t, 3), eb = 1 - Math.pow(1 - t, 2.2);
    WA = w0 + (wEnd - w0) * e; BA = b0 + (bEnd - b0) * eb; BR = t < 0.6 ? 140 : 140 - (140 - 105) * Math.min(1, (t - 0.6) / 0.3); if (t > 0.6 && t < 0.97) BR += Math.sin(t * 90) * 4 * (1 - t);
    drawWheel(); if (t > 0.55 && now - lastTick > 70 + t * 160) { lastTick = now; sTick(); } if (t < 1) requestAnimationFrame(step); else { WA = wEnd; BA = bEnd; BR = 105; drawWheel(); res(); } }; requestAnimationFrame(step); }); }
function nudge(dir) { return new Promise(res => { const t0 = performance.now(), b0 = BA, d = dir === 'up' ? SEG : -SEG; const step = now => { const t = Math.min(1, (now - t0) / 380); BA = b0 + d * (1 - Math.pow(1 - t, 3)); BR = 105 - Math.sin(t * Math.PI) * 8; drawWheel(); if (t < 1) requestAnimationFrame(step); else res(); }; requestAnimationFrame(step); }); }
function markBonus(list) { document.querySelectorAll('.bm').forEach(e => e.setAttribute('opacity', '0')); for (const b of list) { const e = document.querySelector(`.bm[data-i="${WHEEL.indexOf(b.n)}"]`); if (e) e.setAttribute('opacity', '1'); }
  document.querySelectorAll('#tbl .num').forEach(e => e.classList.toggle('bon', list.some(b => b.n === +e.dataset.n))); }
// ---------- fire particles ----------
const FX = $('fx'), G = FX.getContext('2d'); let PARTS = [], FXON = 0;
function fxLoop() { if (FXON) return; const tick = () => { FXON = requestAnimationFrame(tick); const d = Math.min(2, devicePixelRatio || 1); if (FX.width !== innerWidth * d) { FX.width = innerWidth * d; FX.height = innerHeight * d; }
    G.setTransform(d, 0, 0, d, 0, 0); G.clearRect(0, 0, innerWidth, innerHeight); G.globalCompositeOperation = 'lighter';
    PARTS = PARTS.filter(p => (p.life -= 0.02) > 0); for (const p of PARTS) { p.x += p.vx; p.y += p.vy; p.vy += p.g; const r = p.r * p.life; const gr = G.createRadialGradient(p.x, p.y, 0, p.x, p.y, r); gr.addColorStop(0, `rgba(255,240,180,${p.life})`); gr.addColorStop(0.4, `rgba(255,140,20,${p.life * 0.8})`); gr.addColorStop(1, 'rgba(255,40,0,0)'); G.fillStyle = gr; G.beginPath(); G.arc(p.x, p.y, r, 0, 7); G.fill(); }
    if (!PARTS.length) { cancelAnimationFrame(FXON); FXON = 0; G.clearRect(0, 0, innerWidth, innerHeight); } }; FXON = requestAnimationFrame(tick); }
function burst(x, y, n, big) { for (let i = 0; i < n; i++) { const a = Math.random() * 7, s = (big ? 6 : 3) * Math.random(); PARTS.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - (big ? 2 : 1), g: 0.08, r: (big ? 26 : 14) * (0.4 + Math.random()), life: 1 }); } fxLoop(); }
function fireTrail(x0, y0, x1, y1, ms) { return new Promise(res => { const t0 = performance.now(); const step = now => { const t = Math.min(1, (now - t0) / ms), x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t - Math.sin(t * Math.PI) * 60;
  for (let i = 0; i < 3; i++) PARTS.push({ x, y, vx: (Math.random() - .5), vy: (Math.random() - .5), g: -0.02, r: 16, life: 0.7 }); fxLoop(); if (t < 1) requestAnimationFrame(step); else { burst(x1, y1, 30, false); res(); } }; requestAnimationFrame(step); }); }
// ---------- banners / modal ----------
async function banner(big, small, ms) { const b = $('banner'); b.innerHTML = `<b>${big}</b>${small ? `<span>${small}</span>` : ''}`; b.className = 'on'; await sleep(ms || 1600); b.className = ''; await sleep(300); }
function modal(h) { $('modal').innerHTML = `<div class="card">${h}</div>`; $('modal').className = 'show'; }
function close() { $('modal').className = ''; }
function view(v) { for (const x of ['tv', 'wv', 'hv']) $(x).classList.toggle('on', x === v); }
function rollTo(e, a, b, ms) { return new Promise(res => { const t0 = performance.now(); const step = now => { const t = Math.min(1, (now - t0) / ms); e.textContent = fmt(Math.round(a + (b - a) * t)); fit(e); if (t < 1) requestAnimationFrame(step); else res(); }; requestAnimationFrame(step); }); }
// ---------- a round ----------
$('spin').onclick = async () => { ac(); if (!MUSIC) music(true); if (st.busy) return; if (!st.player) return showSignIn();
  if (!total() && st.last) { st.bets = Object.assign({}, st.last); st.hist = Object.entries(st.bets); drawChips(); if (total() > st.player.balance) return hint('Not enough credit to rebet.'); }
  if (!total()) return hint('Put chips on the table first.');
  st.busy = true; $('spin').disabled = true; $('win').textContent = ''; const bets = Object.assign({}, st.bets);
  const r = await api('/casino/roulette', { t: st.t, bets }); if (r.error) { st.busy = false; $('spin').disabled = false; hint(r.error === 'network' ? 'No connection. Try again.' : r.error); return; }
  st.last = bets; const FT = r.fire ? r.fire.total : 0; st.shown = r.player.balance - FT; setBal(st.shown); /* the bet is off; the bonus shows when it plays */ view('wv'); $('wmsg').innerHTML = 'Bets closed'; $('bons').innerHTML = ''; markBonus([]); $('mv').className = '';
  // bonus numbers light up one by one, some with a BLAZE booster
  await sleep(500); $('wmsg').innerHTML = 'BONUS NUMBERS'; for (const b of r.bonus) { sWhoosh(); const e = document.createElement('div'); e.className = 'bn ' + col(b.n); e.innerHTML = `${b.n}${b.x > 1 ? `<i>${b.x}x</i>` : ''}`; $('bons').appendChild(e); markBonus(r.bonus.slice(0, $('bons').children.length)); if (b.x > 1) { const q = e.getBoundingClientRect(); burst(q.left + 20, q.top + 20, 24, true); sBoom(); } await sleep(b.x > 1 ? 650 : 380); }
  const mine = r.bonus.filter(b => bets['n-' + b.n]); $('wmsg').innerHTML = mine.length ? `You're on ${mine.map(b => b.n).join(', ')} — hit it for the FIREBALL BONUS!` : 'No straight-up chip on a bonus number this time';
  await sleep(700); $('wmsg').innerHTML = 'No more bets'; sWhoosh();
  const stop = r.skill ? r.skill.short : r.idx; await spinTo(stop, 5200);
  let won = 0;
  if (r.skill) { won = await moveRound(r); }
  else { $('wmsg').innerHTML = `<span style="color:${r.n === 0 ? '#5f5' : RED.has(r.n) ? '#f66' : '#ddd'}">${r.n}</span> ${r.n === 0 ? 'GREEN' : RED.has(r.n) ? 'RED' : 'BLACK'}`; await sleep(900); }
  if (r.fire) { await sleep(500); const ft = await holdShow(r.fire); won += ft; st.shown += ft; setBal(st.shown); }
  st.player.balance = st.shown;
  if (won > 0) { $('win').textContent = fmt(won); fit($('win')); sWin(won >= total() * 10); if (won >= total() * 20) await banner('BIG WIN!', fmt(won), 2200); }
  await sleep(won ? 1400 : 900); jps();
  st.bets = {}; st.hist = []; view('tv'); drawChips(); st.busy = false; $('spin').disabled = false; };
// skill move: the ball sits one pocket short of the win; the lit arrow is the winning way (rule shown, same as the slots)
function moveRound(r) { return new Promise(async res => { const B = r.skill, base = r.base; $('wmsg').innerHTML = `Ball on ${B.at}. <b style="color:#8dff6a">Move it ${B.dir === 'up' ? 'AHEAD &#8635;' : 'BACK &#8634;'} to win ${fmt(base)}</b> <small id="mvt"></small>`;
  $('mv').className = 'on'; $('mvL').classList.toggle('go', B.dir === 'down'); $('mvR').classList.toggle('go', B.dir === 'up');
  let left = B.secs, done = false; const tm = setInterval(async () => { left--; const e = $('mvt'); if (e) e.textContent = `(${left}s)`; if (left <= 0 && !done) { done = true; clearInterval(tm); await api('/casino/skill', { t: st.t, giveup: true }); $('mv').className = ''; $('wmsg').innerHTML = 'Time ran out. No move, no win.'; await sleep(1200); res(0); } }, 1000);
  const go = async dir => { if (done) return; const j = await api('/casino/skill', { t: st.t, reel: 0, dir }); if (j.hit) { done = true; clearInterval(tm); $('mv').className = ''; await nudge(dir); const n = WHEEL[r.idx];
      $('wmsg').innerHTML = `<span style="color:${n === 0 ? '#5f5' : RED.has(n) ? '#f66' : '#ddd'}">${n}</span> — you win <b>${fmt(j.win)}</b>`; st.shown += j.win; setBal(st.shown); await rollTo($('win'), 0, j.win, 900); await sleep(700); res(j.win); }
    else if (j.over) { done = true; clearInterval(tm); $('mv').className = ''; $('wmsg').innerHTML = 'Time ran out. No move, no win.'; await sleep(1000); res(0); }
    else { tone(160, 0.2, 'sawtooth', 0.05); await nudge(dir); await nudge(dir === 'up' ? 'down' : 'up'); } }; // wrong way springs back; try again
  $('mvL').onclick = () => go('down'); $('mvR').onclick = () => go('up'); }); }
// ---------- FIREBALL HOLD & SPIN (from Steve's videos): 3 rows open, 4 more unlock as fireballs pile up ----------
async function holdShow(F) { view('hv'); await banner('FIREBALL BONUS!', F.boost > 1 ? `BLAZE ${F.boost}x on your number` : '3 spins · every fireball resets them', 2000);
  const s = F.stake, G2 = $('hgrid'); $('hstake').textContent = `${fmtS(s)} chip on the winning number`; $('hboost').textContent = F.boost > 1 ? `BLAZE ${F.boost}x` : '';
  const rowsOpen = (rows, have) => { let h = ''; for (let rr = 0; rr < 7; rr++) { const openRow = rr >= 7 - rows; if (!openRow) { const more = Math.max(1, F.need[3 - rr] - have); h += `<div class="lockrow" data-r="${rr}"><img src="art/rb_ball.webp" alt="">${more} MORE TO UNLOCK</div>`; continue; }
      for (let c = 0; c < 5; c++) h += `<div class="hc" data-i="${rr * 5 + c}"></div>`; } G2.innerHTML = h; };
  const paint = (cells, fresh) => { cells.forEach((v, i) => { const e = G2.querySelector(`.hc[data-i="${i}"]`); if (!e) return; if (!v) { e.innerHTML = ''; return; } if (e.firstChild && !fresh.includes(i)) return;
      e.innerHTML = `<div class="fb ${v.kind === 'jack' ? v.tag : ''}"><b>${v.kind === 'jack' ? v.tag.toUpperCase() : fmtS(Math.round(v.v * s))}</b></div>`; }); };
  const cnt = c => c.filter(Boolean).length; let rows = 3; rowsOpen(rows, cnt(F.steps[0].cells)); const st0 = F.steps[0]; paint(st0.cells, st0.cells.map((v, i) => v ? i : -1).filter(i => i >= 0)); sBoom(); { const q = G2.getBoundingClientRect(); burst(q.left + q.width / 2, q.bottom - 60, 40, true); }
  $('hspins').textContent = '3 SPINS'; await sleep(1200);
  for (let k = 1; k < F.steps.length; k++) { const S = F.steps[k]; $('hspins').textContent = 'SPINNING…'; for (let i = 0; i < 6; i++) { sTick(); await sleep(70); }
    if (S.add.length) { for (const i of S.add) { const e = G2.querySelector(`.hc[data-i="${i}"]`); if (e) { const q = e.getBoundingClientRect(); await fireTrail(innerWidth / 2, innerHeight + 20, q.left + q.width / 2, q.top + q.height / 2, 320); } paint(S.cells, [i]); sBoom(); } }
    else await sleep(500);
    if (S.rows > rows) { rows = S.rows; const snap = S.cells; rowsOpen(rows, cnt(snap)); paint(snap, snap.map((v, i) => v ? i : -1).filter(i => i >= 0)); G2.querySelectorAll('.hc').forEach(e => { if (+e.dataset.i < (7 - rows + (S.rows - rows)) * 5) e.classList.add('new'); }); sWin(false); await banner('ROW UNLOCKED!', `${rows} rows open`, 1100); }
    else G2.querySelectorAll('.lockrow').forEach(e => { const rr = +e.dataset.r; e.innerHTML = `<img src="art/rb_ball.webp" alt="">${Math.max(1, F.need[3 - rr] - cnt(S.cells))} MORE TO UNLOCK`; });
    $('hspins').textContent = S.left === 3 && S.add.length ? 'RESET TO 3 SPINS' : S.left === 1 ? 'LAST SPIN!' : `${S.left} SPINS LEFT`; await sleep(650); }
  // tally: cash fireballs, BLAZE booster, then jackpots
  const cash = Math.round(F.cash * s); await banner('FIREBALLS', fmt(cash), 1500);
  if (F.boost > 1) { sBoom(); await banner(`BLAZE ${F.boost}x!`, fmt(F.cashAmt), 1800); }
  for (const c of F.steps[F.steps.length - 1].cells) if (c && c.kind === 'jack') { sWin(true); await banner(`${c.tag.toUpperCase()} JACKPOT!`, fmt(c.pv || Math.round(c.v * s)), 1800); }
  if (F.full) { sWin(true); await banner('GRAND JACKPOT!', fmt(F.grandAmt || 0), 2600); }
  await banner('FIREBALL BONUS WIN', fmt(F.total), 1800); return F.total; }
// ---------- menu / help / sign in ----------
function showSignIn() { modal(`<h2>Sign in first</h2><p style="text-align:center">Rio Blaze Fireball uses your Frontier Casino account and balance. Sign in or buy in at the casino lobby, then come back.</p><a class="gbtn" href="./">Go to the lobby</a>`); }
function showHelp() { modal(`<h2>How it pays</h2><table>
  <tr><td>Straight up (1 number)</td><td>25 to 1</td></tr><tr><td>Split (2)</td><td>17 to 1</td></tr><tr><td>Street (3)</td><td>11 to 1</td></tr><tr><td>Corner (4)</td><td>8 to 1</td></tr><tr><td>Line (6)</td><td>5 to 1</td></tr><tr><td>Dozen or column (12)</td><td>2 to 1</td></tr><tr><td>Red, black, odd, even, 1-18, 19-36</td><td>1 to 1</td></tr></table>
  <ul><li><b>Bonus numbers:</b> after bets close, 3 to 7 numbers light up. Some get a <b>BLAZE</b> booster from 2x to 20x.</li>
  <li><b>Fireball bonus:</b> a <b>straight-up</b> chip on the winning number, when it's a bonus number, starts the FIREBALL HOLD &amp; SPIN. 3 rows are open with fireballs worth 1x to 25x your chip. You get 3 spins; every new fireball resets them to 3. Collect fireballs to unlock up to 4 more rows (${'10, 14, 18 and 22'} fireballs). MINI, MINOR and MAJOR fireballs pay the shared Rio Link jackpots. Fill every spot for the GRAND. The BLAZE booster multiplies the fireball cash (top prize 2,500x your chip).</li>
  <li><b>Skill:</b> a regular win stops the ball one pocket short. The lit arrow shows the way: move the ball ahead or back within 30 seconds to collect. A wrong move springs back. No move, no win. The fireball bonus pays without a move.</li>
  <li>Chips $0.25 to $5 a tap, up to $25 a spin.</li></ul><button class="gbtn" id="cx">Got it</button>`); $('cx').onclick = close; }
function showMenu() { const it = (id, l) => `<button class="mni" data-m="${id}">${l}</button>`;
  modal(`<h2>Menu</h2><div class="mnu">${it('lobby', '&#9664; Lobby')}${it('buy', st.mode === 'cash' ? 'Add money' : 'Buy in / account')}${it('help', 'How it pays')}${it('snd', 'Sound: ' + (PREF.snd ? 'ON' : 'OFF'))}${it('mus', 'Music: ' + (PREF.mus ? 'ON' : 'OFF'))}${it('ref', 'Refresh')}</div><button class="gbtn" id="cx">Close</button>`);
  const act = { lobby: () => { location.href = './'; }, buy: () => { location.href = './'; }, help: showHelp, ref: () => location.reload(),
    snd: () => { PREF.snd = !PREF.snd; localStorage.setItem('rb-snd', PREF.snd ? '1' : '0'); showMenu(); }, mus: () => { PREF.mus = !PREF.mus; localStorage.setItem('rb-mus', PREF.mus ? '1' : '0'); music(PREF.mus); showMenu(); } };
  document.querySelectorAll('.mni').forEach(b => b.onclick = () => { const m = b.dataset.m; if (m !== 'snd' && m !== 'mus') close(); setTimeout(act[m], 30); }); $('cx').onclick = close; }
$('vmenu').onclick = showMenu;
$('modal').onclick = e => { if (e.target.id === 'modal') close(); };
addEventListener('resize', () => setTimeout(drawChips, 60));
buildTable(); buildWheel(); drawWheel(); drawChip(); drawChips(); load();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('/slots/sw.js', { scope: '/slots/' }).catch(() => {});

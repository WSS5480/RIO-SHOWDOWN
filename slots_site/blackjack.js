// Frontier 21 Blackjack (Dec 14 2026). The dealer, the shoe and the money live on the games server (/casino/bj solo, /casino/bjt tables);
// this page draws the table. Same Frontier Casino account, balance and cash mode as the slots. Table rules come from My Apps.
// SOLO: up to 3 hands of your own. TABLE (?table=CODE): up to 8 players, one seat each, sharing the shoe and the dealer (like golf: share the code).
'use strict';
const API = location.hostname === 'localhost' || location.hostname.endsWith('.local') ? (window.__API || '') : 'https://games-server-g12o.onrender.com';
const $ = id => document.getElementById(id), sleep = ms => new Promise(r => setTimeout(r, ms));
const CASH = localStorage.getItem('sg-mode') === 'cash' && localStorage.getItem('sg-tc');
const CHIPS = [{ v: 100, c: '#5a6f86' }, { v: 500, c: '#b81d26' }, { v: 2500, c: '#1d7f38' }, { v: 10000, c: '#1a1a1a' }];
const TABLE = (new URLSearchParams(location.search).get('table') || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 5);
const st = { mode: CASH ? 'cash' : 'play', t: CASH || localStorage.getItem('sg-t') || '', player: null, rules: null, round: null, shoe: null, stats: null, prev: null, can: [], book: null,
  chip: 500, seats: [], last: null, busy: false, shown: null, shownD: [], map: [0, 1, 2], table: null, code: TABLE, ver: 0, myBet: { bet: 0, pp: 0, t3: 0 }, rid: '' };
const N = () => st.code ? 8 : 3;
// tables: only the chairs in use plus one open chair show; a new chair appears as each player sits, up to 8 (Steve Dec 14 2026)
function visSeats() { if (!st.code) return [0, 1, 2]; const T = st.table; if (!T) return [0]; const v = [];
  for (let i = 0; i < 8; i++) if (T.seats[i]) v.push(i); const open = T.seats.findIndex((x, i) => i < 8 && !x); if (open >= 0) v.push(open); return v.sort((a, b) => a - b); }
const VN = () => visSeats().length;
st.seats = Array.from({ length: 3 }, () => ({ bet: 0, pp: 0, t3: 0 }));
const PREF = { snd: localStorage.getItem('bj-snd') !== '0', coach: localStorage.getItem('bj-coach') !== '0', count: localStorage.getItem('bj-count') === '1', fast: localStorage.getItem('bj-fast') === '1', voice: localStorage.getItem('bj-voice') !== '0' };
try { const c = +localStorage.getItem('bj-chip'); if (CHIPS.some(x => x.v === c)) st.chip = c; const l = JSON.parse(localStorage.getItem('bj-last') || 'null'); if (Array.isArray(l) && l.length === 3) st.last = l; } catch (e) {}
const fmt = c => (c < 0 ? '-$' : '$') + (Math.abs(c) / 100).toLocaleString('en-US', { minimumFractionDigits: c % 100 ? 2 : 0, maximumFractionDigits: 2 });
const SUITS = { S: '♠', H: '♥', D: '♦', C: '♣' }, RK = { T: '10' };
const val = c => c[0] === 'A' ? 11 : 'TJQK'.includes(c[0]) ? 10 : +c[0];
function total(cards) { let t = 0, a = 0; for (const c of cards) { if (c === '??') continue; t += val(c); if (c[0] === 'A') a++; } while (t > 21 && a) { t -= 10; a--; } return { t, soft: a > 0 }; }
const D = () => PREF.fast ? 150 : 280;
// ---------- sound ----------
let AC = null; function ac() { if (!AC) try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} if (AC && AC.state === 'suspended') AC.resume(); return AC; }
function tone(f, d, type, v, at) { if (!PREF.snd || !ac()) return; const t = AC.currentTime + (at || 0), o = AC.createOscillator(), g = AC.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); g.gain.setValueAtTime(v || 0.06, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + d + 0.02); }
function noise(d, v, hp) { if (!PREF.snd || !ac()) return; const n = AC.sampleRate * d, b = AC.createBuffer(1, n, AC.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3;
  const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); f.type = 'highpass'; f.frequency.value = hp || 1800; g.gain.value = v || 0.25; s.buffer = b; s.connect(f); f.connect(g); g.connect(AC.destination); s.start(); }
const sCard = () => noise(0.09, 0.22, 2500), sChip = () => { tone(2400, 0.04, 'square', 0.025); tone(1800, 0.05, 'square', 0.02, 0.03); }, sFlip = () => noise(0.06, 0.2, 3500);
const sWin = big => { [0, 4, 7, 12].forEach((s, i) => tone(523 * 2 ** (s / 12), 0.22, 'triangle', 0.06, i * 0.08)); if (big) [0, 4, 7, 12, 16].forEach((s, i) => tone(1046 * 2 ** (s / 12), 0.3, 'triangle', 0.05, 0.4 + i * 0.09)); };
const sLose = () => { tone(220, 0.25, 'sine', 0.05); tone(165, 0.35, 'sine', 0.05, 0.15); };
const sTurn = () => { tone(880, 0.12, 'triangle', 0.07); tone(1320, 0.16, 'triangle', 0.06, 0.1); try { navigator.vibrate && navigator.vibrate([60, 40, 60]); } catch (e) {} };
// ---------- server ----------
let geo = null; function getGeo() { return new Promise(res => { if (geo && Date.now() - geo.at < 300000) return res(geo); if (!navigator.geolocation) return res(null);
  navigator.geolocation.getCurrentPosition(p => { geo = { lat: p.coords.latitude, lng: p.coords.longitude, at: Date.now() }; res(geo); }, () => res(null), { timeout: 12000, maximumAge: 120000 }); }); }
async function post(path, body) { if (st.mode === 'cash' && !['state', 'join', 'create', 'leave'].includes(body.a)) { const g = await getGeo(); if (g) body = Object.assign({}, body, { lat: g.lat, lng: g.lng }); }
  try { const r = await fetch(API + path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(Object.assign({ t: st.t }, body)) }); const j = await r.json().catch(() => ({ error: 'network' })); if (!r.ok) j.status = r.status; return j; }
  catch (e) { return { error: 'No connection. Try again.' }; } }
const api = b => post('/casino/bj', b), tapi = b => post('/casino/bjt', Object.assign({ code: st.code }, b));
// ---------- helpers ----------
function fit(e) { e.style.fontSize = ''; let fs = parseFloat(getComputedStyle(e).fontSize); while (e.scrollWidth > e.clientWidth + 1 && fs > 9) { fs--; e.style.fontSize = fs + 'px'; } }
function setBal(c) { $('bal').textContent = fmt(c); fit($('bal')); } function setWin(c) { $('win').textContent = fmt(c); fit($('win')); }
async function rollWin(from, to) { const n = 14; for (let i = 1; i <= n; i++) { setWin(Math.round(from + (to - from) * i / n)); await sleep(28); } }
function msg(h) { $('msg').innerHTML = h || ''; }
async function banner(big, small, ms) { const b = $('banner'); b.innerHTML = `<b>${big}</b>${small ? `<span>${small}</span>` : ''}`; b.className = 'on'; await sleep(ms || 1300); b.className = ''; await sleep(200); }
function modal(h, noBack) { $('modal').innerHTML = `<div class="card2">${noBack ? '' : '<button class="bbtn dk" id="mx">&#8592; Back</button>'}${h}</div>`; $('modal').className = 'show'; if (!noBack) $('mx').onclick = close; }
function close() { $('modal').className = ''; }
const esc = s => String(s).replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' })[c]);
let coachT = 0; function coach(txt, good) { const c = $('coach'); c.textContent = txt; c.className = 'abs on ' + (good ? 'good' : 'bad'); clearTimeout(coachT); coachT = setTimeout(() => { c.className = 'abs'; }, 1800); }
// ---------- the table geometry (measured off the art: felt edge is an ellipse centred at 50% / 22% with radii 72% x 48.7%) ----------
const EL = { cx: 0.5, cy: 0.22, rx: 0.72, ry: 0.487 };
// live dealer view (Dec 20 2026): her camera looks across the table, so the seats run along a shallow arc at the front of the felt
const LIVE = document.body.classList.contains('live');
function seatPosLive(d, n) { const gap = n > 1 ? Math.min(0.3, 0.8 / (n - 1)) : 0, xs = 0.5 + (d - (n - 1) / 2) * gap, q = (xs - 0.5) / 0.4;
  return { x: xs, y: 0.85 - 0.03 * q * q, rot: (0.5 - xs) * 28 }; }  // y: fraction of the camera height (--V)
const camH = () => $('stage').clientWidth * 16 / 9;
// tall phones: the felt carries on below her camera; the seats move down into some of that extra room (not past the buttons)
const extraY = () => { const S = $('stage'); return Math.max(0, Math.min(S.clientHeight - camH(), S.clientWidth * 0.22)); };
function seatPos(d, n) { if (LIVE) return seatPosLive(d, n); const k = n > 3 ? 0.86 : 0.84, gap = n > 1 ? Math.min(0.3, 0.74 / (n - 1)) : 0, xs = 0.5 + (d - (n - 1) / 2) * gap, dx = (xs - EL.cx) / (EL.rx * k);
  return { x: xs, y: EL.cy + EL.ry * k * Math.sqrt(Math.max(0, 1 - dx * dx)), rot: (EL.cx - xs) * (n > 3 ? 46 : 40) }; }
const SCALE = LIVE ? [0.1, 0.1, 0.1, 0.1, 0.085, 0.078, 0.072, 0.066, 0.06] : [0.125, 0.125, 0.125, 0.125, 0.1, 0.092, 0.085, 0.077, 0.07], SPS = LIVE ? [0.12, 0.12, 0.12, 0.12, 0.105, 0.097, 0.09, 0.082, 0.075] : [0.15, 0.15, 0.15, 0.15, 0.125, 0.115, 0.105, 0.095, 0.086];
function sizeTable() { const S = $('stage'), w = S.clientWidth; const m = VN(); st.vn = m; const cw = w * SCALE[m]; S.style.setProperty('--cw', cw.toFixed(1) + 'px'); S.style.setProperty('--ch', (cw * 1.42).toFixed(1) + 'px'); S.style.setProperty('--sp', (w * SPS[m]).toFixed(1) + 'px'); drawPrint(); }
// the felt print: name and rules on gold arcs that follow the rail
function drawPrint() { const S = $('stage'), W = S.clientWidth, H = S.clientHeight, R = st.rules || { bjPays: '3:2', h17: false, decks: 6 };
  if (LIVE) { const V = camH(), u = W / 100, gold = '#e8c26a', cx = W / 2, cy = V * 0.53, rx = W * 0.62, ry = V * 0.23, arc = (id, k) => `<path id="${id}" d="M ${cx - rx * k} ${cy} A ${rx * k} ${ry * k} 0 0 0 ${cx + rx * k} ${cy}" fill="none"/>`;
    $('print').innerHTML = `<svg viewBox="0 0 ${W} ${V}" xmlns="http://www.w3.org/2000/svg"><defs>${arc('l1', 1)}${arc('l2', 1.075)}</defs>
      <text font-family="Rye, Georgia, serif" font-size="${u * 3.6}" fill="${gold}" opacity=".85" text-anchor="middle" letter-spacing="${u * .25}"><textPath href="#l1" startOffset="50%">Frontier 21 · Blackjack pays ${R.bjPays.replace(':', ' to ')}</textPath></text>
      <text font-family="Oswald, system-ui" font-weight="600" font-size="${u * 1.9}" fill="${gold}" opacity=".6" text-anchor="middle" letter-spacing="${u * .3}"><textPath href="#l2" startOffset="50%">DEALER ${R.h17 ? 'HITS' : 'STANDS ON ALL'} SOFT 17 · INSURANCE PAYS 2 TO 1</textPath></text></svg>`; return; }
  const arc = (k, id) => { const rx = EL.rx * W * k, ry = EL.ry * H * k, cx = EL.cx * W, cy = EL.cy * H; return `<path id="${id}" d="M ${cx - rx} ${cy} A ${rx} ${ry} 0 0 0 ${cx + rx} ${cy}" fill="none"/>`; };
  const u = W / 100, gold = '#e8c26a';
  $('print').innerHTML = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg"><defs>${arc(0.36, 'a1')}${arc(0.47, 'a2')}${arc(0.53, 'a3')}</defs>
    <text font-family="Rye, Georgia, serif" font-size="${u * 6.2}" fill="${gold}" opacity=".9" text-anchor="middle" letter-spacing="${u * .3}"><textPath href="#a1" startOffset="50%">Frontier 21</textPath></text>
    <text font-family="Oswald, system-ui" font-weight="600" font-size="${u * 3}" fill="${gold}" opacity=".8" text-anchor="middle" letter-spacing="${u * .5}"><textPath href="#a2" startOffset="50%">BLACKJACK PAYS ${R.bjPays.replace(':', ' TO ')}</textPath></text>
    <text font-family="Oswald, system-ui" font-weight="600" font-size="${u * 2.1}" fill="${gold}" opacity=".65" text-anchor="middle" letter-spacing="${u * .35}"><textPath href="#a3" startOffset="50%">DEALER ${R.h17 ? 'HITS' : 'STANDS ON ALL'} SOFT 17 · INSURANCE PAYS 2 TO 1 · ${R.decks} DECK${R.decks > 1 ? 'S' : ''}</textPath></text>
    <path d="M ${EL.cx * W - EL.rx * W * .58} ${EL.cy * H} A ${EL.rx * W * .58} ${EL.ry * H * .58} 0 0 0 ${EL.cx * W + EL.rx * W * .58} ${EL.cy * H}" fill="none" stroke="${gold}" stroke-opacity=".35" stroke-width="1.2"/></svg>`; }
// ---------- cards ----------
function cardEl(c) { const e = document.createElement('div'); if (c === '??') { e.className = 'card back'; e.innerHTML = '<span class="k"></span>'; return e; }
  const red = c[1] === 'H' || c[1] === 'D'; e.className = 'card' + (red ? ' r' : ''); e.innerHTML = `<span class="k">${RK[c[0]] || c[0]}<i>${SUITS[c[1]]}</i></span><span class="c">${SUITS[c[1]]}</span>`; return e; }
async function fly(el) { sCard(); if (!el || !el.getBoundingClientRect) return; const s = LIVE ? (() => { const S = $('stage').getBoundingClientRect(); return { left: S.left + S.width * 0.04, top: S.top + camH() * 0.5, width: S.width * 0.08, height: camH() * 0.05 }; })() : $('shoe').getBoundingClientRect(), r = el.getBoundingClientRect(); const dx = s.left + s.width / 2 - (r.left + r.width / 2), dy = s.top + s.height / 2 - (r.top + r.height / 2);
  if (el.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) { const a = el.animate([{ transform: `translate(${dx}px,${dy}px) rotate(-30deg) scale(.5)`, opacity: .5 }, { transform: 'none', opacity: 1 }], { duration: D(), easing: 'cubic-bezier(.2,.7,.3,1)' }); await a.finished.catch(() => {}); } else await sleep(D() / 2); }
// ---------- seats ----------
const chipColor = v => { let c = CHIPS[0].c; for (const x of CHIPS) if (v >= x.v) c = x.c; return c; };
const chipHTML = v => v ? `<div class="chip" style="--cc:${chipColor(v)}">${fmt(v).replace('$', '').replace('.00', '')}</div>` : '';
function seatData(i) { if (!st.code) return Object.assign({ mine: true }, st.seats[i]); const s = st.table && st.table.seats[i]; if (!s) return { open: true, bet: 0, pp: 0, t3: 0 };
  return s.me ? Object.assign({}, s, st.myBet, { mine: true }) : s; }
function drawSeats() { const box = $('seats'), vis = visSeats(), n = vis.length, side = !st.rules || st.rules.side; box.innerHTML = ''; if (st.vn !== n) sizeTable();
  for (let d0 = 0; d0 < n; d0++) { const i = vis[d0], p = seatPos(d0, n), d = seatData(i), el = document.createElement('div');
    el.className = 'seat ' + (d.mine ? 'mine' : d.open ? 'open' : 'other'); el.dataset.i = i; el.style.left = p.x * 100 + '%'; el.style.top = LIVE ? p.y * camH() + extraY() * 0.55 + 'px' : p.y * 100 + '%'; el.style.setProperty('--rot', p.rot + 'deg');
    const label = d.open ? (st.code && st.table && st.table.you < 0 ? 'SIT' : '') : 'BET';
    let plate = ''; if (st.code && !d.open) { const res = st.table.results && revealed(st.round) && st.table.results[i]; plate = `<div class="plate${st.table.turn === i ? ' turn' : ''}${d.ready && st.table.phase === 'betting' ? ' ready' : ''}${res ? (res.net > 0 ? ' win' : res.net < 0 ? ' loss' : '') : ''}">${esc(d.mine ? 'You' : d.name)}${res ? ' ' + (res.net > 0 ? '+' : '') + fmt(res.net) : ''}</div>`; }
    el.innerHTML = `<div class="hands"></div>${side && !d.open && (d.mine || d.pp || d.t3) ? `<button class="spot sd" data-k="pp" aria-label="Perfect Pairs bet">${chipHTML(d.pp) || 'PAIRS'}</button><button class="spot sd" data-k="t3" aria-label="21+3 bet">${chipHTML(d.t3) || '21+3'}</button>` : ''}<button class="spot main" data-k="bet" aria-label="Main bet">${chipHTML(d.bet) || label}</button>${plate}`;
    el.querySelectorAll('.spot').forEach(sp => { sp.onclick = () => d.open ? sit(i) : d.mine ? addChip(i, sp.dataset.k) : null; }); box.appendChild(el); }
  const playing = st.round && st.round.phase !== 'done';
  const myTot = st.code ? (st.myBet.bet + st.myBet.pp + st.myBet.t3) : st.seats.reduce((a, s) => a + s.bet + s.pp + s.t3, 0);
  $('tbet').textContent = fmt(playing && st.round && !st.code ? st.round.hands.reduce((a, h) => a + h.bet + (h.ins || 0), 0) + st.round.side.reduce((a, x) => a + x.bet, 0) : myTot); fit($('tbet')); }
function addChip(i, k) { if (st.busy || (st.round && st.round.phase !== 'done' && !st.code) || (st.code && st.table && st.table.phase !== 'betting')) return;
  const R = st.rules || { min: 100, max: 10000, sideMax: 2500 }, s = st.code ? st.myBet : st.seats[i], cap = k === 'bet' ? R.max : R.sideMax;
  if (k !== 'bet' && !s.bet) return msg('Put a main bet down first.');
  if (s[k] + st.chip > cap) return msg(`That spot's max is ${fmt(cap)}.`);
  const tot = st.code ? s.bet + s.pp + s.t3 : st.seats.reduce((a, x) => a + x.bet + x.pp + x.t3, 0); if (st.player && tot + st.chip > st.player.balance) return msg('Not enough credit for that chip. Buy in from the MENU.');
  if (!st.code && st.round && st.round.phase === 'done') clearTable(true);
  s[k] += st.chip; sChip(); msg(''); drawSeats(); if (st.round && !st.code) layout(st.round); if (st.code) sendBet(false); }
function clearTable(keepBets) { if (!st.code) { st.round = null; st.shown = null; st.shownD = []; $('dh').innerHTML = ''; $('dt').textContent = ''; if (!keepBets) st.seats.forEach(s => { s.bet = s.pp = s.t3 = 0; }); setWin(0); } else if (!keepBets) { st.myBet = { bet: 0, pp: 0, t3: 0 }; sendBet(false); } drawSeats(); }
function drawChips() { const C = $('chips'); C.innerHTML = CHIPS.map(x => `<button data-v="${x.v}" style="--cc:${x.c}" class="${x.v === st.chip ? 'sel' : ''}" aria-label="${fmt(x.v)} chip">${fmt(x.v).replace('$', '')}</button>`).join('');
  C.querySelectorAll('button').forEach(b => b.onclick = () => { st.chip = +b.dataset.v; localStorage.setItem('bj-chip', st.chip); sChip(); drawChips(); }); }
// ---------- the round on screen ----------
function resultText(h) { const net = h.pay - h.bet - (h.ins || 0); return h.result === 'blackjack' ? 'BLACKJACK +' + fmt(net) : h.result === 'win' ? 'WIN +' + fmt(net) : h.result === 'push' ? 'PUSH' : h.result === 'surrender' ? 'SURRENDER' : h.result === 'bust' ? 'BUST' : 'LOSE'; }
function totText(cards) { const t = total(cards); if (!cards.length) return ''; if (cards.length === 2 && t.t === 21 && !cards.includes('??')) return 'BJ'; return t.soft && t.t < 21 ? `${t.t - 10}/${t.t}` : String(t.t); }
// true once every card of a finished round, the dealer's included, has been drawn on the table (Dec 14 2026: no WIN before the card lands)
function revealed(R) { return !!(R && R.phase === 'done' && st.shown && R.hands.every((h, j) => (st.shown[j] || []).length === h.cards.length) && st.shownD.length === R.dealer.length && st.shownD.every((c, k) => c === R.dealer[k])); }
function layout(R) { const done = revealed(R);
  document.querySelectorAll('.seat .hands').forEach(b => { b.innerHTML = ''; });
  if (R) R.hands.forEach((h, j) => { const box = document.querySelector(`.seat[data-i="${st.code ? h.seat : st.map[h.seat]}"] .hands`); if (!box) return;
    const ph = document.createElement('div'); ph.className = 'ph' + (R.phase === 'play' && R.cur === j ? ' cur' : ''); ph.dataset.j = j;
    const hand = document.createElement('div'); hand.className = 'hand'; (st.shown[j] || []).forEach(c => hand.appendChild(cardEl(c)));
    const tot = document.createElement('div'); tot.className = 'tot'; tot.textContent = (h.doubled ? '2x · ' : '') + totText(st.shown[j] || []); ph.appendChild(hand); ph.appendChild(tot);
    if (done && h.result) { const r = document.createElement('div'); r.className = 'res ' + h.result; r.textContent = resultText(h); ph.appendChild(r); }
    box.appendChild(ph); });
  document.querySelectorAll('.seat .hands').forEach(b => { const n = b.children.length; b.style.scale = n > 1 ? String(Math.max(0.5, 1.1 / n + 0.12)) : ''; });
  const dh = $('dh'); dh.innerHTML = ''; st.shownD.forEach(c => dh.appendChild(cardEl(c))); $('dt').textContent = st.shownD.length ? totText(st.shownD) : ''; }
const cardAt = (j, k) => { const ph = document.querySelector(`.ph[data-j="${j}"] .hand`); return ph ? ph.children[k] : null; };
async function show(R) { if (!R) { layout(null); return; }
  if (!st.shown) { st.shown = R.hands.map(() => []); st.shownD = []; layout(R);
    const n0 = R.n || R.hands.length;
    for (let r = 0; r < 2; r++) { for (let j = 0; j < n0; j++) { if (!R.hands[j]) continue; st.shown[j].push(R.hands[j].cards[r]); layout(R); await fly(cardAt(j, r)); } st.shownD.push(R.dealer[r]); layout(R); await fly($('dh').children[r]); } }
  else if (R.hands.length > st.shown.length) { const k = R.hands.findIndex((h, j) => st.shown[j] && st.shown[j][1] && h.cards[1] !== st.shown[j][1]);
    if (k >= 0) { const moved = st.shown[k][1]; st.shown[k] = [st.shown[k][0]]; st.shown.splice(k + 1, 0, [moved]); } while (st.shown.length < R.hands.length) st.shown.push([]); layout(R); }
  for (let j = 0; j < R.hands.length; j++) { const want = R.hands[j].cards; while (st.shown[j].length < want.length) { st.shown[j].push(want[st.shown[j].length]); layout(R); await fly(cardAt(j, st.shown[j].length - 1)); } }
  if (st.shownD[1] === '??' && R.dealer[1] !== '??') { st.shownD[1] = R.dealer[1]; layout(R); const e = $('dh').children[1]; if (e) e.classList.add('flip'); sFlip(); await sleep(D() + 120); }
  while (st.shownD.length < R.dealer.length) { st.shownD.push(R.dealer[st.shownD.length]); layout(R); await fly($('dh').children[st.shownD.length - 1]); await sleep(PREF.fast ? 60 : 180); }
  layout(R); }
const say = k => { try { DEALER.say(k); } catch (e) {} }; // live dealer (dealer.js)
// ---------- controls ----------
function panel(which) { ['betUI', 'playUI', 'insUI', 'waitUI'].forEach(id => { $(id).style.display = id === which ? '' : 'none'; }); }
function controls() { const R = st.round, phase = st.code ? (st.table ? st.table.phase : 'betting') : (R ? R.phase : 'bet');
  document.body.classList.toggle('playing', phase === 'play' || phase === 'insurance');
  if (st.code) { const T = st.table, me = T ? T.you : -1;
    if (!T || me < 0) { panel('waitUI'); $('bWait').textContent = T && T.seats.filter(Boolean).length >= 8 ? 'TABLE FULL — WATCHING' : 'TAP AN OPEN SEAT TO SIT'; }
    else if (phase === 'betting') panel('betUI');
    else if (phase === 'insurance' && R && R.hands.some((h, j) => h.seat === me && !(T.ins && j in T.ins))) panel('insUI');
    else if (phase === 'play' && T.turn === me) panel('playUI');
    else { panel('waitUI'); $('bWait').textContent = phase === 'play' && T.turn >= 0 && T.seats[T.turn] ? 'WAITING FOR ' + T.seats[T.turn].name.toUpperCase() : phase === 'done' ? 'NEXT ROUND SOON' : 'WAITING'; }
    $('bRebet').style.display = 'none'; $('bX2').style.display = 'none'; }
  else panel(phase === 'play' ? 'playUI' : phase === 'insurance' ? 'insUI' : 'betUI');
  [['bHit', 'hit'], ['bStand', 'stand'], ['bDouble', 'double'], ['bSplit', 'split'], ['bSurr', 'surrender']].forEach(([id, a]) => { const b = $(id); b.disabled = !st.can.includes(a) || st.busy; b.classList.remove('hint'); });
  $('bSurr').style.display = st.rules && st.rules.surrender ? '' : 'none';
  if (phase === 'insurance' && R) { const mine = R.hands.filter(h => !st.code || h.seat === st.table.you); const any = mine.some(h => h.cards.length === 2 && total(h.cards).t === 21);
    $('bIns').textContent = any && mine.length === 1 ? 'EVEN MONEY' : 'INSURE ' + fmt(mine.reduce((a, h) => a + Math.floor(h.bet / 2 / 25) * 25, 0)); }
  $('bDeal').disabled = st.busy; $('bRebet').disabled = st.busy || !st.last; $('bX2').disabled = st.busy || !st.last;
  if (st.code && phase === 'betting') { const s = st.table && st.table.seats[st.table.you]; $('bDeal').textContent = s && s.ready ? 'READY ✓' : 'DEAL'; } else $('bDeal').textContent = 'DEAL'; }
function shoeUI() { const s = st.shoe; if (!s) return; $('shoe').querySelector('i b').style.width = (s.left / s.total * 100) + '%'; $('shoeTxt').textContent = (s.left / 52).toFixed(1) + ' decks left';
  $('tray').querySelector('b').style.height = Math.min(88, (1 - s.left / s.total) * 88) + '%';
  if (PREF.count) { const dl = Math.max(0.25, s.left / 52), tc = s.rc / dl; $('shoeTxt').textContent = `RC ${s.rc > 0 ? '+' : ''}${s.rc} · TC ${tc > 0 ? '+' : ''}${tc.toFixed(1)}`; } }
function take(j) { if (j.player) { st.player = j.player; setBal(j.player.balance); } if (j.rules) { const old = JSON.stringify(st.rules); st.rules = j.rules; if (old !== JSON.stringify(j.rules)) { drawPrint(); drawSeats(); } }
  if (j.shoe) { st.shoe = j.shoe; shoeUI(); } if (j.stats) st.stats = j.stats; if (j.prev) st.prev = j.prev; st.can = j.can || []; st.book = j.book || null; }
// ---------- SOLO play ----------
async function deal(seats) { if (st.busy) return; ac(); if (!st.t) return signIn(); if (st.code) return tableDeal();
  const use = (seats || st.seats).map(s => ({ bet: s.bet, pp: s.pp, t3: s.t3 })); if (!use.some(s => s.bet)) return msg('Tap a BET circle to put chips down, then DEAL.');
  st.busy = true; controls(); msg('');
  const j = await api({ a: 'deal', seats: use.filter(s => s.bet) });
  if (j.error) { st.busy = false; if (j.status === 409) return resync(); controls(); return msg(j.status === 402 ? 'Not enough credit. Buy in from the MENU.' : esc(j.error)); }
  if (j.shuffled) await banner('Shuffle', 'New shoe · sealed #' + j.shoe.id.slice(0, 6), 1100);
  st.last = use.map(s => Object.assign({}, s)); localStorage.setItem('bj-last', JSON.stringify(st.last)); st.seats = use.map(s => Object.assign({}, s));
  st.map = use.map((s, i) => s.bet ? i : -1).filter(i => i >= 0);
  st.round = null; st.shown = null; setWin(0); take(j); st.round = j.round; drawSeats(); setBal(j.player.balance); say('deal'); await show(j.round); await after(j); st.busy = false; controls(); }
async function move(a, on) { if (st.busy || !st.round) return; if (st.code) return tableMove(a, on); st.busy = true; controls();
  const j = await api(on ? { a, on } : { a });
  if (j.error) { st.busy = false; if (j.status === 409 || j.status === 400) return resync(esc(j.error)); controls(); return msg(esc(j.error)); }
  take(j); st.round = j.round;
  if (PREF.coach && j.round.coach && a !== 'insure') { const c = j.round.coach; c.did === c.said ? coach('✓ Book play', true) : coach('Book play: ' + c.said.toUpperCase(), false); }
  await show(j.round); await after(j); st.busy = false; controls(); }
async function after() { const R = st.round; if (R && R.phase !== 'done') st.busy = false; controls(); shoeUI();
  if (R.phase !== 'done') { try { DLR.call(R); } catch (e) {} }
  if (R.phase === 'insurance') { msg(R.hands.some(h => total(h.cards).t === 21) ? 'Dealer shows an ace — take even money?' : 'Dealer shows an ace — insurance?'); return; }
  if (R.phase === 'play') { const h = R.hands[R.cur]; msg(`Hand ${R.cur + 1}${R.hands.length > 1 ? ' of ' + R.hands.length : ''}: ${totText(h.cards)} against the dealer's ${totText([R.dealer[0]])}`); return; }
  const net = R.paid - R.wagered;
  for (const x of R.side.filter(x => x.win)) { msg(`${x.kind === 'pp' ? 'Perfect Pairs' : '21+3'}: ${x.win} pays ${fmt(x.pay - x.bet)}`); sWin(false); await sleep(900); }
  if (R.paid) await rollWin(0, R.paid);
  try { DLR.result(R); } catch (e) {}
  if (R.dealerBJ) { msg('Dealer has blackjack.'); sLose(); }
  else if (net > 0) { sWin(net >= R.wagered * 2); msg(`You win ${fmt(R.paid)} · up ${fmt(net)}`); if (R.hands.some(h => h.result === 'blackjack')) await banner('Blackjack!', '+' + fmt(net), 1200); else if (net >= R.wagered * 2) await banner('Big win', '+' + fmt(net), 1200); }
  else if (net === 0) msg('Push — your bet comes back.'); else { msg(R.dealerTotal > 21 ? `Dealer busts — you're down ${fmt(-net)}.` : `Dealer has ${R.dealerTotal} — you're down ${fmt(-net)}.`); sLose(); }
  if (st.round !== R) return; st.can = []; drawSeats(); layout(R); setTimeout(() => { if (st.round === R) say('greet'); }, 5000); }
function showHint() { if (!st.book) return; const id = { hit: 'bHit', stand: 'bStand', double: 'bDouble', split: 'bSplit', surrender: 'bSurr' }[st.book]; if (id) $(id).classList.add('hint'); coach('Book play: ' + st.book.toUpperCase(), true); }
async function resync(note) { const j = await api({ a: 'state' }); if (j.error) return msg(esc(j.error)); take(j); drawSeats();
  if (j.round && j.round.phase !== 'done') { st.map = j.round.hands.map(h => h.seat); st.round = j.round; st.shown = j.round.hands.map(h => h.cards.slice()); st.shownD = j.round.dealer.slice(); layout(j.round); await after(j); if (note) msg(note); }
  else { st.round = j.round; if (j.round) { st.map = [0, 1, 2]; st.shown = j.round.hands.map(h => h.cards.slice()); st.shownD = j.round.dealer.slice(); layout(j.round); } controls(); msg(note || 'Place your bets'); } }
// ---------- TABLE play (up to 8 players) ----------
let betT = 0; function sendBet(ready) { clearTimeout(betT); betT = setTimeout(async () => { const j = await tapi(Object.assign({ a: 'bet', ready: !!ready }, st.myBet)); if (j.error) msg(esc(j.error)); if (j.code) applyTable(j); }, ready ? 0 : 350); }
function tableDeal() { if (!st.myBet.bet) return msg('Tap your BET circle to put chips down, then DEAL.'); st.last = [Object.assign({}, st.myBet), { bet: 0, pp: 0, t3: 0 }, { bet: 0, pp: 0, t3: 0 }]; localStorage.setItem('bj-last', JSON.stringify(st.last)); sendBet(true); msg('Ready — the cards come out when everyone who bet is ready.'); }
async function tableMove(a, on) { st.busy = true; controls(); const j = await tapi(on ? { a, on } : { a }); st.busy = false; if (j.error) msg(esc(j.error)); if (j.code) await applyTable(j); else controls(); }
async function sit(i) { if (!st.t) return signIn(); const j = await tapi({ a: 'join', seat: i }); if (j.error) return msg(esc(j.error)); applyTable(j); }
let applying = false, lastTurn = -2;
async function applyTable(T) { if (applying) return; applying = true; try {
  const prev = st.table; st.table = T; st.ver = T.ver; take({ rules: T.rules, shoe: T.shoe, prev: T.prev, can: T.can });
  if (T.round && (!prev || !prev.round || st.rid !== T.shoe.id + ':' + T.round.start)) { st.rid = T.shoe.id + ':' + T.round.start; st.shown = null; st.shownD = []; st.round = T.round; drawSeats(); setWin(0); if (prev) say('deal'); await show(T.round); }
  else if (T.round) { st.round = T.round; drawSeats(); await show(T.round); }
  if (T.round && T.phase === 'done') { drawSeats(); layout(T.round); }
  else if (!T.round) { if (st.round) { st.round = null; st.shown = null; st.shownD = []; $('dh').innerHTML = ''; $('dt').textContent = ''; } const me = T.seats[T.you]; if (me && prev && prev.phase !== 'betting') st.myBet = { bet: me.bet, pp: me.pp, t3: me.t3 }; drawSeats(); }
  if (T.phase === 'done' && T.results && T.you >= 0 && T.results[T.you] && (!prev || prev.phase !== 'done')) { const r = T.results[T.you]; if (r.paid) rollWin(0, r.paid); r.net > 0 ? sWin(r.net >= 2000) : r.net < 0 ? sLose() : 0;  refreshMe(); }
  if (T.phase === 'betting' && prev && prev.phase !== 'betting' && T.you >= 0) setTimeout(() => say('greet'), 2500);
  if (T.phase === 'play' && T.turn === T.you && lastTurn !== T.you) sTurn(); lastTurn = T.phase === 'play' ? T.turn : -2;
  if (T.round && (T.phase === 'play' || T.phase === 'insurance')) { try { DLR.call(st.round); } catch (e) {} }
  if (T.round && T.phase === 'done' && (!prev || prev.phase !== 'done')) { try { DLR.result(T.round); } catch (e) {} }
  controls(); tableMsg(); } finally { applying = false; } }
function tableMsg() { const T = st.table; if (!T) return; const me = T.you, cl = $('clock');
  const secs = Math.ceil((T.left || 0) / 1000); cl.style.display = secs > 0 && T.phase !== 'done' ? 'block' : 'none';
  if (T.phase === 'betting') { cl.textContent = T.seats.some(s => s && s.bet) ? `Cards in ${secs}s` : ''; if (!secs) cl.style.display = 'none'; msg(me < 0 ? 'Tap an open seat to sit down' : T.seats[me].bet ? (T.seats[me].ready ? 'Ready — waiting for the others' : 'Tap DEAL when you are set') : 'Tap your BET circle to bet'); }
  else if (T.phase === 'insurance') { cl.textContent = `Insurance · ${secs}s`; msg('Dealer shows an ace — insurance?'); }
  else if (T.phase === 'play') { const s = T.seats[T.turn]; cl.textContent = `${T.turn === me ? 'Your turn' : (s ? s.name : '') + "'s turn"} · ${secs}s`; if (T.turn === me && st.round) { const h = st.round.hands[st.round.cur]; msg(`Your hand: ${totText(h.cards)} against the dealer's ${totText([st.round.dealer[0]])}`); } else msg(''); }
  else if (T.phase === 'done') { if (!revealed(st.round)) return msg(''); const r = me >= 0 && T.results && T.results[me]; msg(r ? (r.net > 0 ? `You won ${fmt(r.net)}` : r.net < 0 ? `You lost ${fmt(-r.net)}` : 'Push') : (T.feed.length ? esc(T.feed[T.feed.length - 1].s) : '')); } }
async function refreshMe() { try { const r = await fetch(API + '/casino/me?t=' + encodeURIComponent(st.t)); const j = await r.json(); if (j.player) { st.player = j.player; setBal(j.player.balance); } } catch (e) {} }
async function poll() { if (!st.code) return; try { const j = await tapi({ a: 'state', v: st.ver });
    if (j.same) { if (st.table) { st.table.left = j.left; tableMsg(); } } else if (j.code) await applyTable(j); else if (j.status === 404) { modal('<h2>Table closed</h2><p>That table code is not open any more.</p><a class="bbtn gb" href="blackjack.html">Play solo</a>'); st.code = ''; return; } } catch (e) {}
  setTimeout(poll, document.hidden ? 4000 : 1000); }
async function openTable(code) { st.code = code; if (!st.t) { history.replaceState(null, '', 'blackjack.html?table=' + code); return signIn(); } if (st.t) try { localStorage.removeItem('bj-join'); } catch (e) {} history.replaceState(null, '', 'blackjack.html?table=' + code); sizeTable(); drawSeats(); await refreshMe();
  const j = await tapi({ a: 'join' }); if (j.error && !j.code) { msg(esc(j.error)); } if (j.code) await applyTable(j); poll(); }
function inviteSheet() { const url = location.origin + location.pathname + '?table=' + st.code;
  modal(`<h2>Invite friends</h2><div class="code">${st.code}</div><p style="text-align:center">Up to 8 players. Friends open Frontier 21 and enter this code, or tap your link. Everyone bets their own ${st.mode === 'cash' ? 'cash' : 'play'} credit.</p>
  <div class="mnu"><button class="bbtn" id="shr">Share the link</button><button class="bbtn dk" id="cpy">Copy the link</button></div>`);
  $('shr').onclick = () => { if (navigator.share) navigator.share({ title: 'Frontier 21 Blackjack', text: 'Sit down at my blackjack table — code ' + st.code, url }).catch(() => {}); else { navigator.clipboard && navigator.clipboard.writeText(url); $('shr').textContent = 'Link copied'; } };
  $('cpy').onclick = () => { navigator.clipboard && navigator.clipboard.writeText(url).then(() => { $('cpy').textContent = 'Copied'; }); }; }
function friendsSheet() { modal(`<h2>Play with friends</h2><p style="text-align:center">Open a table for up to 8 players, or sit at a friend's table with their code.</p>
  <div class="mnu"><button class="bbtn" id="mk">Open a table</button></div><p style="text-align:center;margin:14px 0 0">Have a code?</p><input id="cd" maxlength="5" autocomplete="off" placeholder="CODE" aria-label="Table code"><div class="mnu"><button class="bbtn dk" id="jn">Join the table</button></div>`);
  $('mk').onclick = async () => { if (!st.t) return signIn(); const j = await post('/casino/bjt', { a: 'create' }); if (j.error) { $('mk').textContent = j.error; return; } close(); await openTable(j.code); inviteSheet(); };
  $('jn').onclick = async () => { const c = $('cd').value.toUpperCase().replace(/[^A-Z]/g, ''); if (c.length !== 5) return; close(); await openTable(c); }; }
// ---------- menu / sheets ----------
// invite links survive sign-in (Dec 20 2026, Steve: "Sent link. She's playing but cannot see me."): a friend who opens the link
// before signing in is sent to the lobby; the table code waits in bj-join and the lobby / this page bring her back to the table
function pendingJoin() { try { const p = JSON.parse(localStorage.getItem('bj-join') || 'null'); return p && Date.now() - p.at < 3600e3 ? p.code : ''; } catch (e) { return ''; } }
function signIn() { if (st.code) try { localStorage.setItem('bj-join', JSON.stringify({ code: st.code, at: Date.now() })); } catch (e) {}
  modal(`<h2>Sign in first</h2><p style="text-align:center">Frontier 21 uses your Frontier Casino account and balance. Sign in or buy in at the casino lobby${st.code ? `, then you'll come right back to table ${st.code}` : ', then come back'}.</p><a class="bbtn gb" href="./">Go to the lobby</a>`); }
function rulesSheet() { const R = st.rules || {}; modal(`<h2>How to play</h2><p>Beat the dealer: get closer to 21 without going over. Face cards count 10, aces 1 or 11.</p>
  <table><tr><td>Blackjack</td><td>${(R.bjPays || '3:2').replace(':', ' to ')}</td></tr><tr><td>Win</td><td>1 to 1</td></tr><tr><td>Insurance</td><td>2 to 1</td></tr><tr><td>Surrender</td><td>${R.surrender ? 'half back' : 'off'}</td></tr>
  <tr><td>Perfect Pairs: mixed, colored, perfect</td><td>6, 12, 25 to 1</td></tr><tr><td>21+3: flush, straight, trips, straight flush, suited trips</td><td>5, 10, 30, 40, 100 to 1</td></tr></table>
  <ul><li>${R.decks || 6}-deck shoe. The dealer ${R.h17 ? 'hits' : 'stands on'} soft 17 and checks for blackjack under an ace or ten. Double any two cards${R.das ? ', also after a split' : ''}. Split to 4 hands; split aces get one card each.</li>
  <li>Solo: play up to 3 hands. With friends: open a table from the MENU (up to 8 players, one seat each) and share the code.</li>
  <li>The 💡 button lights the book move. With the coach on, every move gets a check or the book play.</li>
  <li>The count trainer shows the Hi-Lo running and true count of every card you've seen in this shoe.</li>
  <li>The whole shoe is shuffled before the first card and sealed with a code. Cards come off the top in order, whatever anyone bets. When the shoe is done you can check every card (MENU, Check the shoe).</li></ul>`); }
function statsSheet() { const s = st.stats || {}; const pct = (a, b) => b ? Math.round(a / b * 100) + '%' : '—';
  modal(`<h2>Your stats</h2><div class="tiles"><div><b>${s.hands || 0}</b><small>Hands</small></div><div><b>${pct(s.wins, s.hands)}</b><small>Won</small></div><div><b>${s.bj || 0}</b><small>Blackjacks</small></div>
  <div><b>${s.pushes || 0}</b><small>Pushes</small></div><div><b>${fmt((s.paid || 0) - (s.wagered || 0))}</b><small>Net</small></div><div><b>${pct(s.book, s.moves)}</b><small>Book moves</small></div></div>
  <p style="text-align:center;margin-top:12px">Biggest round ${fmt(s.best || 0)} · wagered ${fmt(s.wagered || 0)}</p>`); }
async function shoeSheet() { const s = st.shoe, p = st.prev; let check = '';
  if (p && window.crypto && crypto.subtle) { const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(p.salt + ':' + p.cards.join(','))); const hex = [...new Uint8Array(h)].map(b => b.toString(16).padStart(2, '0')).join('');
    check = hex === p.hash ? '<b style="color:#9fffa8">✓ Every card matches its seal.</b>' : '<b style="color:#ffb0a0">✗ Does not match.</b>'; }
  modal(`<h2>Check the shoe</h2><p>Before the first card, the whole shoe is shuffled and sealed with a SHA-256 code. Nothing anyone bets changes the order.</p>
  <p><b>This shoe</b> (${s ? s.decks : '?'} decks, ${s ? s.left : '?'} cards left) — seal:<br><span class="mono">${s ? s.hash : ''}</span></p>
  ${p ? `<p><b>Last shoe</b> — seal <span class="mono">${p.hash}</span><br>${check}<br><span style="font-size:13px;color:#c8a878">First cards: ${p.cards.slice(0, 20).map(c => (RK[c[0]] || c[0]) + SUITS[c[1]]).join(' ')} …</span></p>` : '<p>When this shoe runs out, its full order and key show here so you can check it.</p>'}`); }
function menu() { const it = (id, l) => `<button class="bbtn dk mni" data-m="${id}">${l}</button>`;
  modal(`<h2>Menu</h2><div class="mnu">${st.code ? it('invite', 'Invite friends · ' + st.code) + it('solo', 'Leave the table, play solo') : it('friends', 'Play with friends (up to 8)')}${it('lobby', '&#9664; Casino lobby')}${it('buy', st.mode === 'cash' ? 'Add money' : 'Buy in or account')}${it('rules', 'How to play and pays')}${it('stats', 'Your stats')}
  ${it('coach', 'Coach: ' + (PREF.coach ? 'on' : 'off'))}${it('count', 'Count trainer: ' + (PREF.count ? 'on' : 'off'))}${it('fast', 'Deal speed: ' + (PREF.fast ? 'fast' : 'normal'))}${it('snd', 'Sound: ' + (PREF.snd ? 'on' : 'off'))}${it('voice', 'Dealer voice: ' + (PREF.voice ? 'on' : 'off'))}${it('shoe', 'Check the shoe')}</div>`);
  const tog = k => { PREF[k] = !PREF[k]; localStorage.setItem('bj-' + k, PREF[k] ? '1' : '0'); shoeUI(); menu(); };
  const act = { friends: friendsSheet, invite: inviteSheet, solo: async () => { await tapi({ a: 'leave' }); location.href = 'blackjack.html'; }, lobby: () => { location.href = './'; }, buy: () => { location.href = './'; },
    rules: rulesSheet, stats: statsSheet, shoe: shoeSheet, coach: () => tog('coach'), count: () => tog('count'), fast: () => tog('fast'), snd: () => tog('snd'), voice: () => tog('voice') };
  document.querySelectorAll('.mni').forEach(b => b.onclick = () => act[b.dataset.m]()); }
// ---------- ONE BUTTON: tap, ask out loud, she answers (Dec 20 2026, Steve: "Mic dones not work now." / "One button add") ----------
const IOSDEV = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
let rec = null;
function listen(onText, onFail) { const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) return onFail('none'); if (IOSDEV && navigator.standalone) return onFail('pwa');
  let txt = '', err = '', r; try { r = new SR(); } catch (e) { return onFail('none'); }
  r.lang = 'en-US'; r.interimResults = true; r.continuous = false; r.maxAlternatives = 1;
  r.onresult = e => { txt = Array.from(e.results).map(x => x[0].transcript).join(' ').trim(); };
  r.onerror = e => { err = (e && e.error) || 'error'; };
  r.onend = () => { rec = null;
    // iPhone/iPad: listening leaves the sound in recording mode (quiet or silent); a fresh audio context puts it back
    if (IOSDEV) { try { AC && AC.close(); } catch (e) {} AC = null; try { ac(); } catch (e) {} }
    txt ? onText(txt) : onFail(err || 'no-speech'); };
  try { r.start(); rec = r; } catch (e) { onFail('busy'); } }
const MICWHY = { none: "This browser can't listen. Type your question instead.", pwa: "iPad apps on the home screen aren't allowed to listen. Open the game in Safari, or type your question (the mic on your keyboard works too).",
  'not-allowed': 'The microphone is blocked for this site. Allow it in Settings > Safari > Microphone, then try again.', 'service-not-allowed': 'Listening is off on this device. Turn on Siri & Dictation in Settings, or type your question.',
  'no-speech': "I didn't hear anything. Tap the button and ask right away.", 'audio-capture': "I can't reach the microphone. Check it isn't in use, then try again.", network: 'Listening needs the internet. Check your connection.' };
function heard(q, a) { const e = $('heard'); e.innerHTML = (q ? `<i>&ldquo;${esc(q)}&rdquo;</i>` : '') + esc(a); e.classList.add('on'); clearTimeout(heard.t); heard.t = setTimeout(() => e.classList.remove('on'), 6500); }
function askButton() { const b = $('ask');
  if (rec) { try { rec.stop(); } catch (e) {} return; }
  ac(); b.classList.add('rec'); heard('', 'Listening…');
  listen(q => { b.classList.remove('rec'); heard(q, DLR.ask(q)); }, why => { b.classList.remove('rec'); $('heard').classList.remove('on'); askSheet(MICWHY[why] || "I didn't catch that. Try again, or type it."); }); }
// ---------- ASK HER (Dec 20 2026, Steve: "Should be able to answer basic question like should I hit that") ----------
function askSheet(note) { const Q = ['Should I hit?', 'What do I have?', 'What are you showing?', 'Should I take insurance?', 'When do I double?', 'When do I split?', 'What does blackjack pay?', 'What are my odds?'];
  modal(`<h2>Ask the dealer</h2><div class="qa" id="qa"></div><div class="qchips">${Q.map(q => `<button class="bbtn dk qc">${q}</button>`).join('')}</div>
    <div class="qrow"><input id="qin" placeholder="Type or talk a question" maxlength="120" autocomplete="off" enterkeyhint="send"><button class="bbtn dk" id="qmic" aria-label="Ask out loud">&#127908;</button><button class="bbtn" id="qgo">ASK</button></div>`);
  const out = a => { $('qa').textContent = a; $('qa').style.display = 'block'; };
  const go = q => { if (!q.trim()) return; out(DLR.ask(q)); $('qin').value = ''; };
  document.querySelectorAll('.qc').forEach(b => b.onclick = () => go(b.textContent)); $('qgo').onclick = () => go($('qin').value); $('qin').onkeydown = e => { if (e.key === 'Enter') go($('qin').value); };
  if (note) out(note);
  $('qmic').onclick = () => { if (rec) return; $('qmic').classList.add('rec'); out('Listening…'); listen(q => { $('qmic').classList.remove('rec'); $('qin').value = q; go(q); }, why => { $('qmic').classList.remove('rec'); out(MICWHY[why] || "I didn't catch that. Try again, or type it."); }); }; }
// ---------- wire up ----------
$('vmenu').onclick = menu; $('ask').onclick = askButton; $('modal').onclick = e => { if (e.target.id === 'modal') close(); };
$('bDeal').onclick = () => deal(); $('bClear').onclick = () => { if (!st.busy) { clearTable(false); msg(''); } };
$('bRebet').onclick = () => { if (st.last) { st.seats = st.last.map(s => Object.assign({}, s)); clearTable(true); deal(); } };
$('bX2').onclick = () => { if (!st.last) return; const R = st.rules || { max: 10000, sideMax: 2500 }; st.seats = st.last.map(s => ({ bet: Math.min(R.max, s.bet * 2), pp: Math.min(R.sideMax, s.pp * 2), t3: Math.min(R.sideMax, s.t3 * 2) })); clearTable(true); deal(); };
$('bHit').onclick = () => move('hit'); $('bStand').onclick = () => move('stand'); $('bDouble').onclick = () => move('double'); $('bSplit').onclick = () => move('split'); $('bSurr').onclick = () => move('surrender');
$('bTip').onclick = showHint;
$('bIns').onclick = () => move('insure', st.round.hands.map(h => !st.code || h.seat === st.table.you)); $('bNoIns').onclick = () => move('insure', st.round.hands.map(() => false));
addEventListener('resize', () => { sizeTable(); drawSeats(); if (st.round) layout(st.round); });
async function load() { sizeTable(); drawChips(); drawSeats(); controls();
  if (!st.t) { msg('Sign in at the casino lobby to play.'); return signIn(); }
  if (!st.code && pendingJoin()) st.code = pendingJoin();
  if (st.code) return openTable(st.code);
  const j = await api({ a: 'state' }); if (j.error) { msg(j.status === 404 ? 'Sign in at the casino lobby to play.' : esc(j.error)); if (j.status === 404) signIn(); return; }
  take(j); drawPrint(); drawSeats();
  if (j.round && j.round.phase !== 'done') { st.map = j.round.hands.map(h => h.seat); st.round = j.round; st.shown = j.round.hands.map(h => h.cards.slice()); st.shownD = j.round.dealer.slice(); layout(j.round); await after(j); }
  else { say('greet'); if (st.last) { st.seats = st.last.map(s => Object.assign({}, s)); drawSeats(); } msg(st.mode === 'cash' ? 'Cash table — tap a BET circle, then DEAL' : 'Tap a BET circle to bet, then DEAL'); }
  controls(); }
if (document.fonts && document.fonts.load) Promise.all([document.fonts.load('20px Rye'), document.fonts.load('600 20px Oswald')]).then(drawPrint, () => {});
load();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('/slots/sw.js', { scope: '/slots/' }).catch(() => {});

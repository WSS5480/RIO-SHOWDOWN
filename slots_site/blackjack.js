// Frontier 21 Blackjack (Dec 14 2026). The dealer, the shoe and the money live on the games server (/casino/bj); this page draws the table.
// Same Frontier Casino account, balance and cash mode as the slots. Table rules (decks, soft 17, 3:2, surrender, side bets) come from My Apps.
'use strict';
const API = location.hostname === 'localhost' || location.hostname.endsWith('.local') ? (window.__API || '') : 'https://games-server-g12o.onrender.com';
const $ = id => document.getElementById(id), sleep = ms => new Promise(r => setTimeout(r, ms));
const CASH = localStorage.getItem('sg-mode') === 'cash' && localStorage.getItem('sg-tc');
const CHIPS = [{ v: 100, c: '#5a6f86' }, { v: 500, c: '#c8202a' }, { v: 2500, c: '#1f8a3a' }, { v: 10000, c: '#1a1a1a' }];
const st = { mode: CASH ? 'cash' : 'play', t: CASH || localStorage.getItem('sg-t') || '', player: null, rules: null, round: null, shoe: null, stats: null, prev: null,
  chip: 500, seats: [{ bet: 0, pp: 0, t3: 0 }, { bet: 0, pp: 0, t3: 0 }, { bet: 0, pp: 0, t3: 0 }], last: null, busy: false, shown: null, shownD: [], win: 0, geo: null };
const PREF = { snd: localStorage.getItem('bj-snd') !== '0', coach: localStorage.getItem('bj-coach') !== '0', count: localStorage.getItem('bj-count') === '1', fast: localStorage.getItem('bj-fast') === '1' };
try { const c = +localStorage.getItem('bj-chip'); if (CHIPS.some(x => x.v === c)) st.chip = c; const l = JSON.parse(localStorage.getItem('bj-last') || 'null'); if (Array.isArray(l) && l.length === 3) st.last = l; } catch (e) {}
const fmt = c => '$' + (c / 100).toLocaleString('en-US', { minimumFractionDigits: c % 100 ? 2 : 0, maximumFractionDigits: 2 });
const SUITS = { S: '♠', H: '♥', D: '♦', C: '♣' }, RK = { T: '10', J: 'J', Q: 'Q', K: 'K', A: 'A' };
const val = c => c[0] === 'A' ? 11 : 'TJQK'.includes(c[0]) ? 10 : +c[0];
function total(cards) { let t = 0, a = 0; for (const c of cards) { if (c === '??') continue; t += val(c); if (c[0] === 'A') a++; } while (t > 21 && a) { t -= 10; a--; } return { t, soft: a > 0 }; }
const D = () => PREF.fast ? 150 : 280;
// ---------- sound (Web Audio, no files) ----------
let AC = null; function ac() { if (!AC) try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} if (AC && AC.state === 'suspended') AC.resume(); return AC; }
function tone(f, d, type, v, at) { if (!PREF.snd || !ac()) return; const t = AC.currentTime + (at || 0), o = AC.createOscillator(), g = AC.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); g.gain.setValueAtTime(v || 0.06, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + d + 0.02); }
function noise(d, v, hp) { if (!PREF.snd || !ac()) return; const n = AC.sampleRate * d, b = AC.createBuffer(1, n, AC.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3;
  const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); f.type = 'highpass'; f.frequency.value = hp || 1800; g.gain.value = v || 0.25; s.buffer = b; s.connect(f); f.connect(g); g.connect(AC.destination); s.start(); }
const sCard = () => noise(0.09, 0.22, 2500), sChip = () => { tone(2400, 0.04, 'square', 0.025); tone(1800, 0.05, 'square', 0.02, 0.03); }, sFlip = () => noise(0.06, 0.2, 3500);
const sWin = big => { [0, 4, 7, 12].forEach((s, i) => tone(523 * 2 ** (s / 12), 0.22, 'triangle', 0.06, i * 0.08)); if (big) [0, 4, 7, 12, 16].forEach((s, i) => tone(1046 * 2 ** (s / 12), 0.3, 'triangle', 0.05, 0.4 + i * 0.09)); };
const sLose = () => { tone(220, 0.25, 'sine', 0.05); tone(165, 0.35, 'sine', 0.05, 0.15); };
// ---------- server ----------
function getGeo() { return new Promise(res => { if (st.geo && Date.now() - st.geo.at < 300000) return res(st.geo); if (!navigator.geolocation) return res(null);
  navigator.geolocation.getCurrentPosition(p => { st.geo = { lat: p.coords.latitude, lng: p.coords.longitude, at: Date.now() }; res(st.geo); }, () => res(null), { timeout: 12000, maximumAge: 120000 }); }); }
async function api(body) { if (st.mode === 'cash' && body.a !== 'state') { const g = await getGeo(); if (g) body = Object.assign({}, body, { lat: g.lat, lng: g.lng }); }
  try { const r = await fetch(API + '/casino/bj', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(Object.assign({ t: st.t }, body)) }); const j = await r.json().catch(() => ({ error: 'network' })); if (!r.ok) j.status = r.status; return j; }
  catch (e) { return { error: 'No connection. Try again.' }; } }
// ---------- small UI helpers ----------
function fit(e) { e.style.fontSize = ''; let fs = parseFloat(getComputedStyle(e).fontSize); while (e.scrollWidth > e.clientWidth + 1 && fs > 10) { fs--; e.style.fontSize = fs + 'px'; } }
function setBal(c) { $('bal').textContent = fmt(c); fit($('bal')); }
function setWin(c) { st.win = c; $('win').textContent = fmt(c); fit($('win')); }
async function rollWin(from, to) { const n = 14; for (let i = 1; i <= n; i++) { setWin(Math.round(from + (to - from) * i / n)); await sleep(28); } }
function msg(h) { $('msg').innerHTML = h || '&nbsp;'; }
async function banner(big, small, ms) { const b = $('banner'); b.innerHTML = `<b>${big}</b>${small ? `<span>${small}</span>` : ''}`; b.className = 'on'; await sleep(ms || 1300); b.className = ''; await sleep(200); }
function modal(h) { $('modal').innerHTML = `<div class="card2"><button class="btn dk" id="mx" style="margin-bottom:8px">&#8592; Back</button>${h}</div>`; $('modal').className = 'show'; $('mx').onclick = close; }
function close() { $('modal').className = ''; }
let coachT = 0; function coach(txt, good) { const c = $('coach'); c.textContent = txt; c.className = 'on ' + (good ? 'good' : 'bad'); clearTimeout(coachT); coachT = setTimeout(() => { c.className = ''; }, 1800); }
// ---------- cards ----------
function cardEl(c) { const e = document.createElement('div'); if (c === '??') { e.className = 'card back'; e.innerHTML = '<span class="k"></span>'; return e; }
  const red = c[1] === 'H' || c[1] === 'D'; e.className = 'card' + (red ? ' r' : ''); e.dataset.c = c; e.innerHTML = `<span class="k">${RK[c[0]] || c[0]}<i>${SUITS[c[1]]}</i></span><span class="c">${SUITS[c[1]]}</span>`; return e; }
function sizeCards() { const f = $('felt'), w = f.clientWidth, h = f.clientHeight; const cw = Math.max(36, Math.min(70, w * 0.155, h * 0.12)); f.style.setProperty('--cw', cw.toFixed(1) + 'px'); f.style.setProperty('--ch', (cw * 1.42).toFixed(1) + 'px'); }
// fly a card from the shoe into place
async function fly(el) { sCard(); const s = $('shoe').getBoundingClientRect(), r = el.getBoundingClientRect(); const dx = s.left + s.width / 2 - (r.left + r.width / 2), dy = s.top + s.height / 2 - (r.top + r.height / 2);
  if (el.animate) { const a = el.animate([{ transform: `translate(${dx}px,${dy}px) rotate(-25deg) scale(.6)`, opacity: .4 }, { transform: 'none', opacity: 1 }], { duration: D(), easing: 'cubic-bezier(.2,.7,.3,1)' }); await a.finished.catch(() => {}); } else await sleep(D()); }
// ---------- seats and bets ----------
function seatsTotal(S) { return (S || st.seats).reduce((a, s) => a + s.bet + s.pp + s.t3, 0); }
function chipColor(v) { let c = CHIPS[0].c; for (const x of CHIPS) if (v >= x.v) c = x.c; return c; }
function spotHTML(kind, amt, label) { return `<div class="spot ${kind === 'bet' ? 'main' : 'sd'}${amt ? ' on' : ''}" data-k="${kind}">${amt ? `<div class="chip" style="--cc:${chipColor(amt)}">${fmt(amt).replace('$', '')}</div>` : label}</div>`; }
function drawSeats() { const S = $('seats'); const playing = st.round && st.round.phase !== 'done'; S.innerHTML = '';
  for (let i = 0; i < 3; i++) { const s = st.seats[i], el = document.createElement('div'); el.className = 'seat'; el.dataset.i = i;
    const side = !st.rules || st.rules.side; el.innerHTML = `<div class="hands"></div><div class="spots">${side ? spotHTML('pp', s.pp, 'PAIRS') : ''}${spotHTML('bet', s.bet, 'BET')}${side ? spotHTML('t3', s.t3, '21+3') : ''}</div>`;
    el.querySelectorAll('.spot').forEach(sp => { sp.onclick = () => addChip(i, sp.dataset.k); }); S.appendChild(el); }
  $('tbet').textContent = fmt(playing && st.round ? st.round.hands.reduce((a, h) => a + h.bet + (h.ins || 0), 0) + st.round.side.reduce((a, x) => a + x.bet, 0) : seatsTotal()); fit($('tbet')); }
function addChip(i, k) { if (st.busy || (st.round && st.round.phase !== 'done')) return; const R = st.rules || { min: 100, max: 10000, sideMax: 2500 }, s = st.seats[i], cap = k === 'bet' ? R.max : R.sideMax;
  if (k !== 'bet' && !s.bet) return msg('Put a main bet on that spot first.');
  if (s[k] + st.chip > cap) return msg(`That spot's max is ${fmt(cap)}.`); if (st.player && seatsTotal() + st.chip > st.player.balance) return msg('Not enough credit for that chip. Buy in from the MENU.');
  if (st.round && st.round.phase === 'done') clearTable(true);
  s[k] += st.chip; sChip(); msg(''); drawSeats(); }
function clearTable(keepBets) { st.round = null; st.shown = null; st.shownD = []; $('dh').innerHTML = ''; $('dt').textContent = ''; if (!keepBets) st.seats.forEach(s => { s.bet = s.pp = s.t3 = 0; }); setWin(0); drawSeats(); }
function drawChips() { const C = $('chips'); C.innerHTML = CHIPS.map(x => `<button data-v="${x.v}" style="--cc:${x.c}" class="${x.v === st.chip ? 'sel' : ''}">${fmt(x.v).replace('$', '')}</button>`).join('');
  C.querySelectorAll('button').forEach(b => b.onclick = () => { st.chip = +b.dataset.v; localStorage.setItem('bj-chip', st.chip); sChip(); drawChips(); }); }
// ---------- the round on screen ----------
function resultText(h) { const net = h.pay - h.bet - (h.ins || 0); return h.result === 'blackjack' ? 'BLACKJACK +' + fmt(net) : h.result === 'win' ? 'WIN +' + fmt(net) : h.result === 'push' ? 'PUSH' : h.result === 'surrender' ? 'SURRENDER' : h.result === 'bust' ? 'BUST' : 'LOSE'; }
function totText(cards) { const t = total(cards); if (!cards.length) return ''; if (cards.length === 2 && t.t === 21 && !cards.includes('??')) return 'BJ'; return t.soft && t.t < 21 ? `${t.t - 10}/${t.t}` : String(t.t); }
// rebuild the table from what has been shown so far (no animation), then animate whatever is new
function layout(R) { const done = R && R.phase === 'done';
  for (let i = 0; i < 3; i++) { const box = document.querySelector(`.seat[data-i="${i}"] .hands`); if (!box) continue; box.innerHTML = ''; if (!R) continue;
    R.hands.forEach((h, j) => { if (h.seat !== i) return; const ph = document.createElement('div'); ph.className = 'ph' + (R.phase === 'play' && R.cur === j ? ' cur' : ''); ph.dataset.j = j;
      const hand = document.createElement('div'); hand.className = 'hand'; (st.shown[j] || []).forEach(c => hand.appendChild(cardEl(c)));
      const tot = document.createElement('div'); tot.className = 'tot'; tot.textContent = (h.doubled ? '2x · ' : '') + totText(st.shown[j] || []); ph.appendChild(hand); ph.appendChild(tot);
      if (done && h.result && (st.shown[j] || []).length === h.cards.length) { const r = document.createElement('div'); r.className = 'res ' + h.result; r.textContent = resultText(h); ph.appendChild(r); }
      box.appendChild(ph); });
    // split hands share the seat: shrink them to fit
    const n = box.children.length; box.style.transform = n > 1 ? `scale(${Math.max(0.5, 1.15 / n + 0.15)})` : ''; box.style.transformOrigin = 'bottom center'; }
  const dh = $('dh'); dh.innerHTML = ''; st.shownD.forEach(c => dh.appendChild(cardEl(c))); $('dt').textContent = st.shownD.length ? totText(st.shownD) : ''; }
async function show(R) { if (!R) { layout(null); return; }
  const fresh = !st.shown || !st.round || st.round.shoe !== R.shoe && false || st.shown.length === 0;
  if (fresh) { st.shown = R.hands.map(() => []); st.shownD = []; layout(R);
    // deal order: each hand, then the dealer, twice
    for (let r = 0; r < 2; r++) { for (let j = 0; j < R.hands.length; j++) { st.shown[j].push(R.hands[j].cards[r]); layout(R); await fly(cardAt(j, r)); } st.shownD.push(R.dealer[r]); layout(R); await fly($('dh').children[r]); } }
  else { // a split adds a hand right after the one that split: both keep their first card, the new second cards are dealt
    if (R.hands.length > st.shown.length) { const k = R.hands.findIndex((h, j) => st.shown[j] && st.shown[j][1] && h.cards[1] !== st.shown[j][1]);
      if (k >= 0) { const moved = st.shown[k][1]; st.shown[k] = [st.shown[k][0]]; st.shown.splice(k + 1, 0, [moved]); } while (st.shown.length < R.hands.length) st.shown.push([]); layout(R); } }
  for (let j = 0; j < R.hands.length; j++) { const want = R.hands[j].cards; while (st.shown[j].length < want.length) { st.shown[j].push(want[st.shown[j].length]); layout(R); await fly(cardAt(j, st.shown[j].length - 1)); } }
  // the hole card turns over, then the dealer draws
  if (st.shownD[1] === '??' && R.dealer[1] !== '??') { st.shownD[1] = R.dealer[1]; layout(R); const e = $('dh').children[1]; e.classList.add('flip'); sFlip(); await sleep(D() + 120); }
  while (st.shownD.length < R.dealer.length) { st.shownD.push(R.dealer[st.shownD.length]); layout(R); await fly($('dh').children[st.shownD.length - 1]); await sleep(PREF.fast ? 60 : 180); }
  layout(R); }
function cardAt(j, k) { const ph = document.querySelector(`.ph[data-j="${j}"] .hand`); return ph ? ph.children[k] : document.body; }
// ---------- controls ----------
function controls() { const R = st.round, phase = R ? R.phase : 'bet'; document.body.classList.toggle('playing', phase === 'play' || phase === 'insurance');
  $('betUI').style.display = phase === 'play' || phase === 'insurance' ? 'none' : ''; $('playUI').style.display = phase === 'play' ? '' : 'none'; $('insUI').style.display = phase === 'insurance' ? '' : 'none';
  const can = st.can || []; [['bHit', 'hit'], ['bStand', 'stand'], ['bDouble', 'double'], ['bSplit', 'split'], ['bSurr', 'surrender']].forEach(([id, a]) => { const b = $(id); b.disabled = !can.includes(a) || st.busy; b.classList.remove('hint'); });
  $('bSurr').style.display = st.rules && st.rules.surrender ? '' : 'none';
  if (phase === 'insurance') { const any = R.hands.some(h => h.cards.length === 2 && total(h.cards).t === 21); $('bIns').textContent = any && R.hands.length === 1 ? 'EVEN MONEY' : 'INSURE ' + fmt(R.hands.reduce((a, h) => a + Math.floor(h.bet / 2 / 25) * 25, 0)); }
  $('bDeal').disabled = st.busy; $('bRebet').disabled = st.busy || !st.last; $('bX2').disabled = st.busy || !st.last; }
function shoeUI() { const s = st.shoe; if (!s) return; $('shoe').querySelector('i b').style.width = (s.left / s.total * 100) + '%'; $('shoe').querySelector('span').textContent = (s.left / 52).toFixed(1) + ' decks';
  $('tray').querySelector('b').style.height = Math.min(44, (1 - s.left / s.total) * 44) + 'px';
  const dl = Math.max(0.25, s.left / 52), tc = s.rc / dl; $('cnt').textContent = `COUNT  running ${s.rc > 0 ? '+' : ''}${s.rc}  ·  true ${tc > 0 ? '+' : ''}${tc.toFixed(1)}  ·  ${dl.toFixed(1)} decks left`; }
function rulesUI() { const R = st.rules; if (!R) return; $('rules1').textContent = `BLACKJACK PAYS ${R.bjPays.replace(':', ' TO ')} · INSURANCE PAYS 2 TO 1`;
  $('rules2').textContent = `${R.decks} DECK${R.decks > 1 ? 'S' : ''} · DEALER ${R.h17 ? 'HITS' : 'STANDS ON ALL'} SOFT 17${R.surrender ? ' · SURRENDER' : ''}${R.das ? '' : ' · NO DOUBLE AFTER SPLIT'} · ${fmt(R.min)}–${fmt(R.max)}`; }
function take(j) { if (j.player) { st.player = j.player; setBal(j.player.balance); } if (j.rules) { const sideWas = st.rules && st.rules.side; st.rules = j.rules; rulesUI(); if (sideWas !== j.rules.side) drawSeats(); }
  if (j.shoe) { st.shoe = j.shoe; shoeUI(); } if (j.stats) st.stats = j.stats; if (j.prev) st.prev = j.prev; st.can = j.can || []; st.book = j.book || null; }
// ---------- play ----------
async function deal(seats) { if (st.busy) return; ac(); if (!st.t) return signIn();
  const use = (seats || st.seats).map(s => ({ bet: s.bet, pp: s.pp, t3: s.t3 })); if (!use.some(s => s.bet)) return msg('Tap a BET circle to put chips down, then DEAL.');
  const send = use.filter(s => s.bet); st.busy = true; controls(); msg('');
  const j = await api({ a: 'deal', seats: send });
  if (j.error) { st.busy = false; if (j.status === 409) return resync(); controls(); return msg(j.status === 402 ? 'Not enough credit. Buy in from the MENU.' : esc(j.error)); }
  if (j.shuffled) { await banner('SHUFFLE', 'New shoe · sealed #' + j.shoe.id.slice(0, 6), 1100); }
  st.last = use.map(s => Object.assign({}, s)); localStorage.setItem('bj-last', JSON.stringify(st.last)); st.seats = use.map(s => Object.assign({}, s));
  // seats that didn't bet sit out; map the server's seat numbers back to the circles
  const map = use.map((s, i) => s.bet ? i : -1).filter(i => i >= 0); j.round.hands.forEach(h => { h.seat = map[h.seat]; }); j.round.side.forEach(x => { x.seat = map[x.seat]; }); st.map = map;
  st.round = null; st.shown = null; setWin(0); take(j); st.round = j.round; drawSeats(); setBal(j.player.balance); await show(j.round); await after(j); st.busy = false; controls(); }
async function move(a, on) { if (st.busy || !st.round) return; st.busy = true; controls();
  const j = await api(on ? { a, on } : { a });
  if (j.error) { st.busy = false; if (j.status === 409 || j.status === 400) return resync(esc(j.error)); controls(); return msg(esc(j.error)); }
  j.round.hands.forEach(h => { h.seat = st.map[h.seat]; }); j.round.side.forEach(x => { x.seat = st.map[x.seat]; });
  const was = st.round; take(j); st.round = j.round;
  if (PREF.coach && j.round.coach && a !== 'insure') { const c = j.round.coach; c.did === c.said ? coach('✓ Book play', true) : coach('Book play: ' + c.said.toUpperCase(), false); }
  await show(j.round); await after(j, was); st.busy = false; controls(); }
async function after(j) { const R = st.round; if (R && R.phase !== 'done') st.busy = false; controls(); shoeUI(); // the round's result plays out while DEAL stays locked (a fast tap used to deal into a stale table)
  if (R.phase === 'insurance') { const any = R.hands.some(h => total(h.cards).t === 21); msg(any ? 'Dealer shows an Ace — take even money?' : 'Dealer shows an Ace — insurance?'); return; }
  if (R.phase === 'play') { const h = R.hands[R.cur], t = total(h.cards); msg(`Hand ${R.cur + 1}${R.hands.length > 1 ? ' of ' + R.hands.length : ''}: ${totText(h.cards)} vs dealer ${totText([R.dealer[0]])}`);
    if (PREF.coach && st.hintOn) showHint(); st.hintOn = false; return; }
  // round over: results, side bets, win
  const net = R.paid - R.wagered, side = R.side.filter(x => x.win);
  for (const x of side) { msg(`${x.kind === 'pp' ? 'Perfect Pairs' : '21+3'}: ${x.win} pays ${fmt(x.pay - x.bet)}!`); sWin(false); await sleep(900); }
  if (R.paid) await rollWin(0, R.paid);
  const bj = R.hands.some(h => h.result === 'blackjack');
  if (R.dealerBJ) { msg('Dealer has blackjack.'); sLose(); }
  else if (net > 0) { sWin(net >= R.wagered * 2); msg(`You win ${fmt(R.paid)} · net +${fmt(net)}`); if (bj) await banner('BLACKJACK!', '+' + fmt(net), 1200); else if (net >= R.wagered * 2) await banner('BIG WIN', '+' + fmt(net), 1200); }
  else if (net === 0) msg('Push — your bet comes back.'); else { msg(`Dealer ${R.dealerTotal > 21 ? 'busts but' : 'has ' + R.dealerTotal + ' —'} you're down ${fmt(-net)}.`.replace('busts but you', 'busts — you')); if (net < 0) sLose(); }
  if (st.round !== R) return; st.can = []; drawSeats(); layout(R); }
function esc(s) { return String(s).replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' })[c]); }
function showHint() { if (!st.book) return; const id = { hit: 'bHit', stand: 'bStand', double: 'bDouble', split: 'bSplit', surrender: 'bSurr' }[st.book]; if (id) $(id).classList.add('hint'); coach('Book play: ' + st.book.toUpperCase(), true); }
// ---------- menu / sheets ----------
function signIn() { modal(`<h2>Sign in first</h2><p style="text-align:center">Frontier 21 uses your Frontier Casino account and balance. Sign in or buy in at the casino lobby, then come back.</p><a class="btn gbtn" href="./">Go to the lobby</a>`); }
function rulesSheet() { const R = st.rules || {}; modal(`<h2>How to play</h2><p>Beat the dealer: get closer to 21 without going over. Face cards are 10, aces 1 or 11.</p>
  <table><tr><td>Blackjack</td><td>${(R.bjPays || '3:2').replace(':', ' to ')}</td></tr><tr><td>Win</td><td>1 to 1</td></tr><tr><td>Insurance</td><td>2 to 1</td></tr><tr><td>Surrender</td><td>${R.surrender ? 'half back' : 'off'}</td></tr>
  <tr><td>Perfect Pairs: mixed / colored / perfect</td><td>6 / 12 / 25 to 1</td></tr><tr><td>21+3: flush / straight / trips / straight flush / suited trips</td><td>5 / 10 / 30 / 40 / 100 to 1</td></tr></table>
  <ul><li><b>Table:</b> ${R.decks || 6} deck shoe, dealer ${R.h17 ? 'hits' : 'stands on'} soft 17, dealer checks for blackjack under an ace or ten. Double any two cards${R.das ? ', also after a split' : ''}. Split to 4 hands; split aces get one card each.</li>
  <li><b>Up to 3 hands:</b> tap any of the 3 BET circles. Side bets sit beside each one.</li>
  <li><b>Coach:</b> the &#128161; button lights the book move; with Coach on, every move gets a ✓ or the book play.</li>
  <li><b>Count trainer:</b> shows the Hi-Lo running and true count of every card you've seen in this shoe.</li>
  <li><b>Fair shoe:</b> the whole shoe is shuffled before the first card and sealed with a code. Cards come off the top in order, whatever you bet. When the shoe is done you can check every card against its seal (MENU · Check the shoe).</li></ul>`); }
function statsSheet() { const s = st.stats || {}; const pct = (a, b) => b ? Math.round(a / b * 100) + '%' : '—';
  modal(`<h2>Your stats</h2><div class="tiles"><div><b>${s.hands || 0}</b><small>Hands</small></div><div><b>${pct(s.wins, s.hands)}</b><small>Won</small></div><div><b>${s.bj || 0}</b><small>Blackjacks</small></div>
  <div><b>${s.pushes || 0}</b><small>Pushes</small></div><div><b>${fmt((s.paid || 0) - (s.wagered || 0)).replace('$-', '-$')}</b><small>Net</small></div><div><b>${pct(s.book, s.moves)}</b><small>Book moves</small></div></div>
  <p style="text-align:center;margin-top:12px">Biggest round: <b style="color:#ffe9a0">${fmt(s.best || 0)}</b> · Wagered ${fmt(s.wagered || 0)}</p>`); }
async function shoeSheet() { const s = st.shoe, p = st.prev; let check = '';
  if (p && window.crypto && crypto.subtle) { const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(p.salt + ':' + p.cards.join(','))); const hex = [...new Uint8Array(h)].map(b => b.toString(16).padStart(2, '0')).join('');
    check = hex === p.hash ? '<b style="color:#9fffa8">✓ Every card matches its seal.</b>' : '<b style="color:#ffb0a0">✗ Does not match.</b>'; }
  modal(`<h2>Check the shoe</h2><p>Before the first card, the whole shoe is shuffled and sealed with a SHA-256 code. Nothing you bet changes the order.</p>
  <p><b>This shoe</b> (${s ? s.decks : '?'} decks, ${s ? s.left : '?'} cards left) — seal:<br><span class="mono">${s ? s.hash : ''}</span></p>
  ${p ? `<p><b>Last shoe</b> — seal <span class="mono">${p.hash}</span><br>${check}<br><span style="font-size:12px;color:#c8a878">First cards: ${p.cards.slice(0, 20).map(c => (RK[c[0]] || c[0]) + SUITS[c[1]]).join(' ')} …</span></p>` : '<p>When this shoe runs out, its full order and key show here so you can check it.</p>'}`); }
function menu() { const it = (id, l) => `<button class="btn dk mni" data-m="${id}">${l}</button>`;
  modal(`<h2>Menu</h2><div class="mnu">${it('lobby', '&#9664; Casino lobby')}${it('buy', st.mode === 'cash' ? 'Add money' : 'Buy in / account')}${it('rules', 'How to play & pays')}${it('stats', 'Your stats')}
  ${it('coach', 'Coach: ' + (PREF.coach ? 'ON' : 'OFF'))}${it('count', 'Count trainer: ' + (PREF.count ? 'ON' : 'OFF'))}${it('fast', 'Deal speed: ' + (PREF.fast ? 'FAST' : 'NORMAL'))}${it('snd', 'Sound: ' + (PREF.snd ? 'ON' : 'OFF'))}${it('shoe', 'Check the shoe')}${it('ref', 'Refresh')}</div>`);
  const tog = k => { PREF[k] = !PREF[k]; localStorage.setItem('bj-' + k, PREF[k] ? '1' : '0'); document.body.classList.toggle('counting', PREF.count); menu(); };
  const act = { lobby: () => { location.href = './'; }, buy: () => { location.href = './'; }, rules: rulesSheet, stats: statsSheet, shoe: shoeSheet, ref: () => location.reload(), coach: () => tog('coach'), count: () => tog('count'), fast: () => tog('fast'), snd: () => tog('snd') };
  document.querySelectorAll('.mni').forEach(b => b.onclick = () => act[b.dataset.m]()); }
// ---------- wire up ----------
$('vmenu').onclick = menu; $('modal').onclick = e => { if (e.target.id === 'modal') close(); };
$('bDeal').onclick = () => deal(); $('bClear').onclick = () => { if (!st.busy) { clearTable(false); msg(''); } };
$('bRebet').onclick = () => { if (st.last) { st.seats = st.last.map(s => Object.assign({}, s)); clearTable(true); deal(); } };
$('bX2').onclick = () => { if (!st.last) return; const R = st.rules || { max: 10000, sideMax: 2500 }; const x2 = st.last.map(s => ({ bet: Math.min(R.max, s.bet * 2), pp: Math.min(R.sideMax, s.pp * 2), t3: Math.min(R.sideMax, s.t3 * 2) })); st.seats = x2; clearTable(true); deal(); };
$('bHit').onclick = () => move('hit'); $('bStand').onclick = () => move('stand'); $('bDouble').onclick = () => move('double'); $('bSplit').onclick = () => move('split'); $('bSurr').onclick = () => move('surrender');
$('bTip').onclick = showHint; $('bIns').onclick = () => move('insure', st.round.hands.map(() => true)); $('bNoIns').onclick = () => move('insure', st.round.hands.map(() => false));
addEventListener('resize', () => { sizeCards(); if (st.round) layout(st.round); });
// the table and the server disagree (another tab, a reload, a lost reply): take the server's table as it stands
async function resync(note) { const j = await api({ a: 'state' }); if (j.error) return msg(esc(j.error)); take(j); drawSeats();
  if (j.round && j.round.phase !== 'done') { st.map = j.round.hands.map(h => h.seat); st.round = j.round; st.shown = j.round.hands.map(h => h.cards.slice()); st.shownD = j.round.dealer.slice(); layout(j.round); await after(j); if (note) msg(note); }
  else { st.round = j.round; if (j.round) { st.shown = j.round.hands.map(h => h.cards.slice()); st.shownD = j.round.dealer.slice(); layout(j.round); } controls(); msg(note || 'Place your bets'); } }
async function load() { document.body.classList.toggle('counting', PREF.count); sizeCards(); drawChips(); drawSeats(); controls();
  if (!st.t) { msg('Sign in at the casino lobby to play.'); return signIn(); }
  const j = await api({ a: 'state' }); if (j.error) { msg(j.status === 404 ? 'Sign in at the casino lobby to play.' : esc(j.error)); if (j.status === 404) signIn(); return; }
  take(j); drawSeats();
  if (j.round && j.round.phase !== 'done') { // a hand was still going (page reloaded): put it back on the table
    st.map = [0, 1, 2]; st.round = j.round; st.shown = j.round.hands.map(h => h.cards.slice()); st.shownD = j.round.dealer.slice(); layout(j.round); await after(j); }
  else { if (st.last) { st.seats = st.last.map(s => Object.assign({}, s)); drawSeats(); } msg(st.mode === 'cash' ? 'Cash table · tap a BET circle, then DEAL' : 'Tap a BET circle to bet, then DEAL'); }
  controls(); }
load();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('/slots/sw.js', { scope: '/slots/' }).catch(() => {});

// Frontier Hold'em (Dec 14 2026). The deck, the pot and the chips live on the games server (/casino/hdt); this page draws the table.
// Same Frontier Casino account and balance (play money only for now — real-money poker waits on the attorney). Up to 6 at a table:
// open one, share the code like golf, and the host can seat house players in empty chairs. You always sit at the bottom.
'use strict';
const API = location.hostname === 'localhost' || location.hostname.endsWith('.local') ? (window.__API || '') : 'https://games-server-g12o.onrender.com';
const $ = id => document.getElementById(id), sleep = ms => new Promise(r => setTimeout(r, ms));
const CODE = (new URLSearchParams(location.search).get('table') || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 5);
const st = { t: localStorage.getItem('sg-t') || '', T: null, ver: 0, code: CODE, shownBoard: 0, hand: 0, busy: false, applying: false, lastTurn: -2, raiseTo: 0 };
const fmt = c => (c < 0 ? '-$' : '$') + (Math.abs(c) / 100).toLocaleString('en-US', { minimumFractionDigits: c % 100 ? 2 : 0, maximumFractionDigits: 2 });
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const SUITS = { S: '♠', H: '♥', D: '♦', C: '♣' }, RK = { T: '10' };
let snd = localStorage.getItem('hd-snd') !== '0', AC = null;
const ac = () => { if (!AC) try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} if (AC && AC.state === 'suspended') AC.resume(); return AC; };
function tone(f, d, type, v, at) { if (!snd || !ac()) return; const t = AC.currentTime + (at || 0), o = AC.createOscillator(), g = AC.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); g.gain.setValueAtTime(v || 0.05, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + d + 0.02); }
const sCard = () => tone(1800, 0.05, 'triangle', 0.03), sChip = () => { tone(2400, 0.04, 'square', 0.02); tone(3100, 0.04, 'square', 0.015, 0.03); };
const sTurn = () => { tone(660, 0.12, 'sine', 0.06); tone(880, 0.16, 'sine', 0.06, 0.12); }, sWin = () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.18, 'triangle', 0.06, i * 0.09));
// ---------- helpers ----------
function msg(h) { $('msg').innerHTML = h || ''; }
function modal(h, noBack) { $('modal').innerHTML = `<div class="card2">${noBack ? '' : '<button class="bbtn dk" id="mx">&#8592; Back</button>'}${h}</div>`; $('modal').className = 'show'; if (!noBack) $('mx').onclick = close; }
function close() { $('modal').className = ''; }
async function banner(big, small, ms) { const b = $('banner'); b.innerHTML = `<b>${esc(big)}</b>${small ? `<span>${esc(small)}</span>` : ''}`; b.className = 'on'; await sleep(ms || 1300); b.className = ''; }
function fit(e) { e.style.fontSize = ''; let fs = parseFloat(getComputedStyle(e).fontSize); while (e.scrollWidth > e.clientWidth + 1 && fs > 9) { fs--; e.style.fontSize = fs + 'px'; } }
function setBal(c) { $('bal').textContent = fmt(c); fit($('bal')); }
async function api(body) { try { const r = await fetch(API + '/casino/hdt', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(Object.assign({ t: st.t, code: st.code }, body)) });
    const j = await r.json().catch(() => ({ error: 'network' })); if (!r.ok) j.status = r.status; return j; } catch (e) { return { error: 'No connection — trying again', status: 0 }; } }
async function refreshMe() { try { const r = await fetch(API + '/casino/me?t=' + encodeURIComponent(st.t)); const j = await r.json(); if (j.player) setBal(j.player.balance); } catch (e) {} }
function cardEl(c, cls) { const e = document.createElement('div'); if (c === '??') { e.className = 'card back' + (cls ? ' ' + cls : ''); e.innerHTML = '<span class="k"></span>'; return e; }
  const s = c[1], r = RK[c[0]] || c[0]; e.className = 'card' + (s === 'H' || s === 'D' ? ' r' : '') + (cls ? ' ' + cls : ''); e.innerHTML = `<span class="k">${r}<i>${SUITS[s]}</i></span><span class="c">${SUITS[s]}</span>`; e.setAttribute('aria-label', r + ' of ' + { S: 'spades', H: 'hearts', D: 'diamonds', C: 'clubs' }[s]); return e; }
// ---------- the table ----------
// chairs around the oval: only the ones in use plus one open chair show, spread evenly, so a new chair appears as each player sits (up to 8).
// You are always at the bottom; the others go round clockwise in seat order.
const toward = (x, y, k) => [x + (50 - x) * k, y + (40 - y) * k];
function chairs() { const T = st.T; if (!T) return []; const n = T.seats.length, me = T.you; const used = [];
  for (let k = 0; k < n; k++) { const i = me >= 0 ? (me + k) % n : k; if (T.seats[i]) used.push(i); }
  const open = T.seats.findIndex(x => !x); if (open >= 0) { // the open chair sits where that seat falls in clockwise order
    const key = i => me >= 0 ? (i - me + n) % n : i; used.push(open); used.sort((a, b) => key(a) - key(b)); }
  const m = used.length; return used.map((i, d) => { const a = Math.PI / 2 + (me >= 0 || m < 2 ? d : d + 0.5) * 2 * Math.PI / Math.max(m, 2);
    return { i, x: 50 + 39 * Math.cos(a), y: 40 + 30 * Math.sin(a) * (Math.sin(a) > 0 ? 1.03 : 0.9), d }; }); }
function drawBoard() { const T = st.T, B = $('board'), want = T ? T.board : [];
  if (!T || want.length < st.shownBoard || st.hand !== T.hand) { B.innerHTML = ''; st.shownBoard = 0; }
  B.querySelectorAll('.slot').forEach(e => e.remove());
  for (let k = st.shownBoard; k < want.length; k++) { B.appendChild(cardEl(want[k], 'in')); B.lastChild.style.animationDelay = (k - st.shownBoard) * 0.12 + 's'; sCard(); }
  st.shownBoard = want.length; for (let k = want.length; k < 5; k++) { const e = document.createElement('div'); e.className = 'slot'; B.appendChild(e); }
  const best = T && T.phase !== 'hand' && T.winners && T.winners[0] && T.seats[T.winners[0].seats[0]] && T.seats[T.winners[0].seats[0]].best;
  B.querySelectorAll('.card').forEach((e, k) => { e.classList.toggle('hi', !!(best && best.hand && best.hand.includes(want[k]))); });
  $('pot').textContent = T && T.pot ? 'POT ' + fmt(T.pot) : ''; }
function drawSeats() { const T = st.T, box = $('seats'); box.innerHTML = ''; if (!T) return; const won = T.phase !== 'hand' && T.winners ? new Set(T.winners.flatMap(w => w.seats)) : new Set();
  for (const C of chairs()) { const i = C.i, s = T.seats[i], d = C.d, x = C.x, y = C.y, el = document.createElement('div'); el.dataset.i = i; el.style.left = x + '%'; el.style.top = y + '%';
    if (!s) { el.className = 'seat empty'; const canSit = T.you < 0; const canBot = T.host && T.you >= 0;
      el.innerHTML = canSit || canBot ? `<button class="av" data-i="${i}" aria-label="${canSit ? 'Sit here' : 'Seat a house player'}">${canSit ? 'SIT<br>HERE' : '+ HOUSE'}</button>` : `<div class="av" style="cursor:default">OPEN</div>`;
      box.appendChild(el); continue; }
    const turn = T.phase === 'hand' && T.turn === i, cards = s.cards || [];
    el.className = 'seat' + (s.me ? ' me' : '') + (s.bot ? ' bot' : '') + (turn ? ' turn' : '') + (s.cards && s.folded ? ' folded' : '') + (s.out ? ' out' : '');
    const [bx, by] = toward(x, y, d === 0 ? 0.42 : 0.4), [dx, dy] = toward(x, y, 0.24);
    const showCards = cards.length && !(s.folded && !s.me) ? cards.map(c => cardEl(c, s.folded ? 'dim' : '').outerHTML).join('') : '';
    const last = lastAct(i), act = won.has(i) ? 'WON ' + fmt(s.won) : last;
    el.innerHTML = `<div class="ring" style="--p:0"></div><div class="av">${esc((s.name || '?')[0].toUpperCase())}</div><div class="hc">${showCards}</div>`
      + `<div class="act${won.has(i) ? ' win' : ''}">${esc(act)}</div><div class="pl"><b>${esc(s.me ? 'You' : s.name)}${s.bot ? ' · house' : ''}${s.away ? ' · away' : ''}</b><i>${s.allin && T.phase === 'hand' ? 'ALL IN' : fmt(s.stack)}</i></div>`
      + (s.bet ? `<div class="bet" style="left:${(bx - x) * W() / 100}px;top:${(by - y) * H() / 100}px">${fmt(s.bet)}</div>` : '')
      + (T.button === i && T.phase === 'hand' ? `<div class="btn" style="${s.me ? 'left:calc(var(--u) * -10.5);top:calc(var(--u) * 1)' : `left:${(dx - x) * W() / 100 + 28}px;top:${(dy - y) * H() / 100}px`}">D</div>` : '')
      + (s.best && !s.me && T.board.length >= 3 && !s.folded ? `<div class="hn">${esc(s.best.name)}</div>` : '');
    box.appendChild(el); }
  box.querySelectorAll('button.av').forEach(b => b.onclick = () => { const i = +b.dataset.i; if (st.T.you < 0) sitSheet(i); else addBot(); }); ring(); }
const W = () => $('stage').clientWidth, H = () => $('stage').clientHeight;
function lastAct(i) { const T = st.T; if (!T || T.phase !== 'hand') return ''; const s = T.seats[i]; if (s.allin) return 'ALL IN'; if (s.folded && s.cards) return 'FOLD';
  if (T.sb === i && T.street === 'preflop' && s.bet && s.bet <= T.stakes.sb) return 'SMALL BLIND'; if (T.bb === i && T.street === 'preflop' && s.bet === T.stakes.bb && T.toCall === T.stakes.bb) return 'BIG BLIND'; return ''; }
function ring() { const T = st.T; if (!T || T.phase !== 'hand') return; const el = $('seats').querySelector(`.seat[data-i="${T.turn}"]`); if (!el) return; const r = el.querySelector('.ring'); if (r) r.style.setProperty('--p', Math.max(0, Math.min(100, (T.left || 0) / 300))); }
// ---------- controls ----------
function controls() { const T = st.T, me = T ? T.you : -1, L = T && T.legal;
  const mine = !!(L && T.phase === 'hand' && T.turn === me); $('actUI').style.display = mine ? '' : 'none'; $('waitUI').style.display = mine ? 'none' : '';
  if (!mine) { const w = $('wbtn'); w.disabled = true; w.onclick = null;
    if (!T) w.textContent = 'WAITING';
    else if (me < 0) w.textContent = T.seats.filter(Boolean).length >= T.seats.length ? 'TABLE FULL — WATCHING' : 'TAP AN OPEN SEAT TO SIT';
    else if (T.seats[me].stack <= 0 && T.phase !== 'hand') { w.textContent = 'OUT OF CHIPS — TOP UP'; w.disabled = false; w.onclick = topUp; }
    else if (T.phase === 'waiting') { const n = T.seats.filter(Boolean).length; w.textContent = n < 2 ? (T.host ? 'ADD A HOUSE PLAYER OR INVITE' : 'WAITING FOR PLAYERS') : 'NEXT HAND SOON'; if (n < 2 && T.host) { w.disabled = false; w.onclick = () => menu(); } }
    else if (T.phase === 'hand') { const s = T.seats[T.turn]; w.textContent = s ? (s.me ? 'YOUR TURN' : 'WAITING FOR ' + s.name.toUpperCase()) : 'WAITING'; }
    else w.textContent = T.seats[me].out ? 'SITTING OUT — TAP TO PLAY' : 'NEXT HAND SOON';
    if (T && me >= 0 && T.seats[me].out) { w.disabled = false; w.onclick = () => send({ a: 'out' }); } return; }
  $('fold').style.display = L.fold ? '' : 'none'; $('call').textContent = L.check ? 'CHECK' : 'CALL ' + fmt(L.call); $('call').onclick = () => send({ a: L.check ? 'check' : 'call' });
  $('fold').onclick = () => send({ a: 'fold' });
  const R = L.raise; $('raise').style.display = R ? '' : 'none'; $('rz').style.display = R ? '' : 'none'; $('presets').style.display = R ? '' : 'none';
  if (R) { const r = $('rzr'); r.min = R.min; r.max = R.max; r.step = 25; if (!st.raiseTo || st.raiseTo < R.min || st.raiseTo > R.max) st.raiseTo = R.min; r.value = st.raiseTo; showRaise(); } }
function showRaise() { const T = st.T, R = T && T.legal && T.legal.raise; if (!R) return; const v = st.raiseTo; $('rzo').textContent = fmt(v);
  $('raise').textContent = v >= R.max ? 'ALL IN ' + fmt(v) : (R.bet ? 'BET ' : 'RAISE TO ') + fmt(v); }
$('rzr').oninput = e => { st.raiseTo = +e.target.value; showRaise(); };
$('presets').onclick = e => { const p = e.target.dataset.p, T = st.T, R = T && T.legal && T.legal.raise; if (!p || !R) return; const me = T.seats[T.you];
  const callAmt = T.toCall - me.bet, pot = T.pot + callAmt; let v = p === 'min' ? R.min : p === 'all' ? R.max : T.toCall + Math.round((p === 'half' ? pot / 2 : pot) / 25) * 25;
  st.raiseTo = Math.max(R.min, Math.min(R.max, v)); $('rzr').value = st.raiseTo; showRaise(); };
$('raise').onclick = () => { const R = st.T && st.T.legal && st.T.legal.raise; if (!R) return; send(st.raiseTo >= R.max ? { a: 'allin' } : { a: 'raise', to: st.raiseTo }); };
async function send(b) { if (st.busy) return; ac(); st.busy = true; ['fold', 'call', 'raise'].forEach(id => $(id).disabled = true);
  const j = await api(b); st.busy = false; ['fold', 'call', 'raise'].forEach(id => $(id).disabled = false); if (b.a === 'raise' || b.a === 'call' || b.a === 'allin') sChip();
  if (j.error) msg(esc(j.error)); if (j.code) await apply(j); else controls(); }
// ---------- state ----------
async function apply(T) { if (st.applying) return; st.applying = true; try {
  const prev = st.T; st.T = T; st.ver = T.ver; $('tcode').textContent = T.code; $('blinds').textContent = T.stakes.name; fit($('blinds'));
  if (prev && prev.hand !== T.hand) { st.raiseTo = 0; }
  drawBoard(); if (st.hand !== T.hand) st.hand = T.hand; drawSeats(); controls(); tableMsg();
  if (T.phase === 'hand' && T.turn === T.you && st.lastTurn !== T.you) sTurn(); st.lastTurn = T.phase === 'hand' ? T.turn : -2;
  if (T.phase === 'between' && T.winners && (!prev || prev.phase === 'hand' || prev.hand !== T.hand)) { const me = T.you >= 0 && T.seats[T.you];
    if (me && me.won) { sWin(); const w = T.winners.find(w => w.seats.includes(T.you)); banner(me.best ? me.best.name : 'You win', '+' + fmt(me.won), 1500); } }
  feed(); } finally { st.applying = false; } }
function tableMsg() { const T = st.T; if (!T) return; const me = T.you;
  if (T.phase === 'hand') { const secs = Math.ceil((T.left || 0) / 1000), s = T.seats[T.turn]; if (T.turn === me) { const b = T.seats[me].best; msg(`Your move · ${secs}s` + (T.legal && T.legal.call ? ` · ${fmt(T.legal.call)} to call` : '') + (b && T.board.length >= 3 ? ` · ${esc(b.name)}` : '')); }
    else msg(s ? `${esc(s.me ? 'You' : s.name)} to act` + (s.bot ? '' : ` · ${secs}s`) : ''); }
  else if (T.phase === 'between' && T.winners) { const ws = [...new Set(T.winners.flatMap(w => w.seats))].map(i => T.seats[i]).filter(x => x && x.won);
    msg(ws.map(x => `${esc(x.me ? 'You' : x.name)} ${x.me ? 'win' : 'wins'} ${fmt(x.won)}${x.best ? ' · ' + esc(x.best.name.toLowerCase()) : ''}`).join('<br>')); }
  else if (T.phase === 'between') { const me = T.you >= 0 && T.seats[T.you]; msg(me && me.best && me.cards && !me.folded ? esc(me.best.name) : ''); }
  else if (T.phase === 'waiting') msg(me < 0 ? 'Tap SIT HERE to buy in' : T.seats.filter(Boolean).length < 2 ? 'Invite friends with the code, or seat house players' : 'Dealing soon');
  else msg(''); }
function feed() { const T = st.T; $('feed').innerHTML = (T.feed || []).slice(-2).map(f => esc(f.s)).join('<br>'); }
async function poll() { if (!st.code) return; try { const j = await api({ a: 'state', v: st.ver });
    if (j.same) { if (st.T) { st.T.left = j.left; tableMsg(); ring(); } } else if (j.code) await apply(j);
    else if (j.status === 404) { st.code = ''; history.replaceState(null, '', 'holdem.html'); modal('<h2>Table closed</h2><p style="text-align:center">That table is not open any more.</p><a class="bbtn gb" href="holdem.html">Open another</a>', true); return; } } catch (e) {}
  setTimeout(poll, document.hidden ? 4000 : 1000); }
async function openTable(code) { st.code = code; $('lobby').style.display = 'none'; history.replaceState(null, '', 'holdem.html?table=' + code); await refreshMe();
  const j = await api({ a: 'state' }); if (j.status === 404) { st.code = ''; showLobby(); return msg('No table with code ' + esc(code)); } if (j.code) await apply(j); poll();
  if (j.code && j.you < 0 && j.seats.some(s => !s)) sitSheet(j.seats.findIndex(s => !s)); }
// ---------- sheets ----------
function sitSheet(i) { const T = st.T; if (!T) return; const B = T.stakes.bb, min = B * 20, max = B * 100; let v = B * 50;
  modal(`<h2>Sit down</h2><p style="text-align:center">Blinds ${esc(T.stakes.name)}. Buy in for ${fmt(min)} to ${fmt(max)} from your credit — the chips go back to your credit when you stand up.</p>
  <div class="big" id="bv">${fmt(v)}</div><input type="range" id="br" min="${min}" max="${max}" step="${B}" value="${v}" aria-label="Buy-in"><div class="mnu" style="margin-top:12px"><button class="bbtn" id="sit">Buy in and sit</button></div>`);
  $('br').oninput = e => { v = +e.target.value; $('bv').textContent = fmt(v); };
  $('sit').onclick = async () => { $('sit').disabled = true; const j = await api({ a: 'sit', seat: i, buy: v }); if (j.error) { $('sit').disabled = false; return msg(esc(j.status === 402 ? 'Not enough credit — buy in at the casino lobby.' : j.error)), close(); } close(); refreshMe(); if (j.code) apply(j); }; }
function topUp() { const T = st.T, me = T && T.seats[T.you]; if (!me) return; const B = T.stakes.bb, room = B * 100 - me.stack; if (room < B) return msg('You already have the most you can bring to this table.');
  let v = Math.min(room, B * 50); modal(`<h2>Add chips</h2><p style="text-align:center">Top up to as much as ${fmt(B * 100)} at this table.</p><div class="big" id="bv">${fmt(v)}</div><input type="range" id="br" min="${B}" max="${room}" step="25" value="${v}" aria-label="Add chips"><div class="mnu" style="margin-top:12px"><button class="bbtn" id="tu">Add chips</button></div>`);
  $('br').oninput = e => { v = +e.target.value; $('bv').textContent = fmt(v); }; $('tu').onclick = async () => { const j = await api({ a: 'rebuy', buy: v }); close(); if (j.error) msg(esc(j.error)); refreshMe(); if (j.code) apply(j); }; }
async function addBot() { const j = await api({ a: 'bot' }); if (j.error) msg(esc(j.error)); if (j.code) apply(j); }
function inviteSheet() { const url = location.origin + location.pathname + '?table=' + st.code;
  modal(`<h2>Invite friends</h2><div class="code">${st.code}</div><p style="text-align:center">Up to 8 players. Friends open Frontier Hold'em and enter this code, or tap your link.</p><div class="mnu"><button class="bbtn" id="shr">Share the link</button><button class="bbtn dk" id="cpy">Copy the link</button></div>`);
  $('shr').onclick = () => { if (navigator.share) navigator.share({ title: "Frontier Hold'em", text: "Sit down at my Hold'em table — code " + st.code, url }).catch(() => {}); else { navigator.clipboard && navigator.clipboard.writeText(url); $('shr').textContent = 'Link copied'; } };
  $('cpy').onclick = () => { navigator.clipboard && navigator.clipboard.writeText(url).then(() => { $('cpy').textContent = 'Copied'; }); }; }
function joinSheet() { modal(`<h2>Join a table</h2><input type="text" id="cd" maxlength="5" autocomplete="off" placeholder="CODE" aria-label="Table code"><div class="mnu"><button class="bbtn" id="jn">Join the table</button></div>`);
  $('jn').onclick = () => { const c = $('cd').value.toUpperCase().replace(/[^A-Z]/g, ''); if (c.length === 5) { close(); openTable(c); } }; }
function rulesSheet() { modal(`<h2>How to play</h2><p>Each player gets two cards face down. Five shared cards come out in the middle: three (the flop), one (the turn), one (the river). Make the best five-card hand from your two and the five.</p>
  <p>Bet in four rounds. <b>Check</b> passes, <b>call</b> matches the bet, <b>raise</b> makes it bigger, <b>fold</b> gives up the hand. No limit: you can bet everything you have on the table at any time (all in).</p>
  <p>The two players left of the button post the small and big blinds. You have 30 seconds to act, then you check or fold for you.</p>
  <table>${[['Royal flush', 'A K Q J 10, one suit'], ['Straight flush', 'Five in a row, one suit'], ['Four of a kind', 'Four of one rank'], ['Full house', 'Three and a pair'], ['Flush', 'Five of one suit'], ['Straight', 'Five in a row'], ['Three of a kind', 'Three of one rank'], ['Two pair', 'Two pairs'], ['Pair', 'Two of one rank'], ['High card', 'Nothing else']].map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('')}</table>
  <p>Fair cards: each deck is shuffled and sealed before the hand. After it, MENU → Check the deck shows the whole deck and proves it matches the seal.</p>`); }
async function deckSheet() { const T = st.T, d = T && T.lastDeck; if (!d) return modal('<h2>Check the deck</h2><p style="text-align:center">The deck from the last finished hand shows here once the hand is over.</p>');
  let ok = ''; if (window.crypto && crypto.subtle) { const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(d.salt + ':' + d.cards.join(','))); const hex = [...new Uint8Array(h)].map(b => b.toString(16).padStart(2, '0')).join(''); ok = hex === d.hash ? '<p style="color:#9fffa8;text-align:center">✓ This deck matches the seal it was dealt under.</p>' : '<p style="color:#ffb4a4;text-align:center">✗ The deck does not match its seal.</p>'; }
  modal(`<h2>Check the deck</h2>${ok}<p>Seal</p><div class="mono">${d.hash}</div><p>Deck in dealing order</p><div class="mono">${d.cards.join(' ')}</div>`); }
function menu() { const T = st.T, me = T && T.you >= 0 ? T.seats[T.you] : null, it = (id, l) => `<button class="bbtn dk" data-m="${id}">${l}</button>`;
  const bots = T ? T.seats.map((s, i) => s && s.bot ? i : -1).filter(i => i >= 0) : [];
  modal(`<h2>Menu</h2><div class="mnu">${st.code ? it('invite', 'Invite friends') : ''}${T && T.host && T.seats.some(s => !s) ? it('bot', 'Seat a house player') : ''}${T && T.host && bots.length ? it('kick', 'Remove a house player') : ''}
    ${me ? it('top', 'Add chips') + it('out', me.out ? 'Play again next hand' : 'Sit out next hand') + it('leave', 'Stand up (chips back to credit)') : ''}${it('rules', 'How to play')}${st.code ? it('deck', 'Check the deck') : ''}
    ${it('snd', snd ? 'Sound: on' : 'Sound: off')}${st.code ? it('lobby', 'Other tables') : ''}<a class="bbtn dk gb" href="./">Back to the casino</a></div>`);
  $('modal').querySelectorAll('[data-m]').forEach(b => b.onclick = async () => { const m = b.dataset.m; close();
    if (m === 'invite') inviteSheet(); else if (m === 'bot') addBot(); else if (m === 'kick') { const j = await api({ a: 'kickbot', seat: bots[bots.length - 1] }); if (j.code) apply(j); }
    else if (m === 'top') topUp(); else if (m === 'out') { const j = await api({ a: 'out' }); if (j.code) apply(j); } else if (m === 'leave') { const j = await api({ a: 'leave' }); if (j.error) msg(esc(j.error)); else msg('You stood up — your chips go back to your credit.'); if (j.code) apply(j); setTimeout(refreshMe, 1500); }
    else if (m === 'rules') rulesSheet(); else if (m === 'deck') deckSheet(); else if (m === 'snd') { snd = !snd; localStorage.setItem('hd-snd', snd ? '1' : '0'); }
    else if (m === 'lobby') { st.code = ''; st.T = null; history.replaceState(null, '', 'holdem.html'); showLobby(); } }); }
function showLobby() { $('lobby').style.display = 'flex'; $('seats').innerHTML = ''; $('board').innerHTML = ''; $('pot').textContent = ''; $('feed').innerHTML = ''; $('tcode').textContent = '—'; $('blinds').textContent = '—'; controls(); }
$('lobby').querySelectorAll('[data-s]').forEach(b => b.onclick = async () => { ac(); if (!st.t) return signIn(); b.disabled = true; const j = await api({ a: 'create', stakes: b.dataset.s }); b.disabled = false;
  if (j.error) return modal(`<h2>Hold'em</h2><p style="text-align:center">${esc(j.status === 409 ? "Hold'em is play money for now. Switch to play credit at the casino lobby to sit down." : j.error)}</p>`); openTable(j.code); });
$('ljoin').onclick = joinSheet; $('lrules').onclick = rulesSheet; $('vmenu').onclick = menu;
function signIn() { modal(`<h2>Sign in first</h2><p style="text-align:center">Frontier Hold'em uses your Frontier Casino account and balance. Sign in at the casino lobby, then come back.</p><a class="bbtn gb" href="./">Go to the lobby</a>`); }
window.addEventListener('resize', () => { drawSeats(); });
(async function load() { controls(); drawBoard();
  if (!st.t) { showLobby(); return signIn(); } refreshMe();
  if (st.code) openTable(st.code); else showLobby(); })();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('/slots/sw.js', { scope: '/slots/' }).catch(() => {});

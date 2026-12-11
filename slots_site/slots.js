// Stampede Gold — play-money video slot with a skill round. The server spins (payout set by the owner in My Apps);
// this page only shows what the server decided. Our own name, art and code (Dec 10 2026).
const API = location.hostname === 'localhost' || location.hostname.endsWith('.local') ? (window.__API || '') : 'https://games-server-g12o.onrender.com';
const $ = id => document.getElementById(id);
const IMG = { BISON: 'bison', EAGLE: 'eagle', COUGAR: 'cougar', WOLF: 'wolf', ELK: 'elk', WILD: 'wild', COIN: 'coin' };
const LET = { A: ['A', '#ff5a4f', '#7a0d0d'], K: ['K', '#4fa8ff', '#0d2f7a'], Q: ['Q', '#c77dff', '#4a137a'], J: ['J', '#5fe07a', '#0d5a22'], T: ['10', '#ffb347', '#7a3d0d'], N: ['9', '#4fe0d6', '#0d5a56'] };
const NAME = { BISON: 'Buffalo', EAGLE: 'Eagle', COUGAR: 'Cougar', WOLF: 'Wolf', ELK: 'Elk', A: 'A', K: 'K', Q: 'Q', J: 'J', T: '10', N: '9' };
const ALL = ['BISON', 'EAGLE', 'COUGAR', 'WOLF', 'ELK', 'A', 'K', 'Q', 'J', 'T', 'N', 'WILD', 'COIN'];
const st = { t: localStorage.getItem('sg-t') || '', player: null, bets: Array.from({ length: 20 }, (_, i) => 25 * (i + 1)), buyins: [500, 1000, 2000, 5000, 10000], bi: 3, busy: false, shown: 0, skillSecs: 30 };
// play money in cents, shown as dollars (bets $0.25 to $5, buy-in $5 and up)
const fmt = n => '$' + (Math.round(n) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// ---------- sound ----------
let AC = null; const ac = () => (AC = AC || new (window.AudioContext || window.webkitAudioContext)());
function tone(f, d, type, vol, when) { try { const a = ac(), o = a.createOscillator(), g = a.createGain(), t0 = a.currentTime + (when || 0); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t0); g.gain.setValueAtTime(vol || 0.06, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d); o.connect(g).connect(a.destination); o.start(t0); o.stop(t0 + d + 0.02); } catch (e) {} }
function noise(d, vol, lp) { try { const a = ac(), n = a.sampleRate * d, b = a.createBuffer(1, n, a.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); f.type = 'lowpass'; f.frequency.value = lp || 400; g.gain.value = vol || 0.2; s.buffer = b; s.connect(f).connect(g).connect(a.destination); s.start(); } catch (e) {} }
const sThud = () => { tone(90, 0.12, 'square', 0.05); noise(0.08, 0.12, 900); };
const sWin = (big) => { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.25, 'triangle', 0.06, i * 0.09)); if (big) [1047, 1319, 1568].forEach((f, i) => tone(f, 0.4, 'triangle', 0.06, 0.4 + i * 0.12)); };
const sRumble = () => { noise(2.2, 0.35, 180); tone(55, 1.8, 'sawtooth', 0.04); };
const sTick = () => tone(1400 + Math.random() * 200, 0.03, 'square', 0.015);

// ---------- symbol tiles ----------
function tile(s, mult) { if (IMG[s]) return `<div class="sym img ${s === 'WILD' ? 'wild' : s === 'COIN' ? 'coin' : ''}" style="background-image:url(art/${IMG[s]}.webp)">${s === 'WILD' ? '<i>WILD</i>' : ''}${mult > 1 ? `<u>${mult}x</u>` : ''}</div>`;
  const L = LET[s]; return `<div class="sym let" style="--a:${L[1]};--b:${L[2]}"><span>${L[0]}</span></div>`; }
const rnd = () => ALL[Math.floor(Math.random() * 11.6)];

// ---------- reels ----------
const reels = [];
function buildReels() { const R = $('reels'); R.innerHTML = ''; for (let c = 0; c < 5; c++) { const col = document.createElement('div'); col.className = 'reel'; const strip = document.createElement('div'); strip.className = 'strip'; col.appendChild(strip); R.appendChild(col); reels.push(strip);
    strip.innerHTML = [0, 1, 2, 3].map(() => `<div class="cell">${tile(rnd())}</div>`).join(''); } }
function cellH() { return reels[0].parentElement.clientHeight / 4; }
function spinTo(grid, mult, fast) { // returns a promise when every reel has stopped
  return new Promise(done => { const H = cellH(); let stopped = 0; const coinsSoFar = [];
    reels.forEach((strip, c) => { const n = (fast ? 10 : 16) + c * (fast ? 3 : 5); const extra = []; for (let i = 0; i < n; i++) extra.push(rnd());
      strip.style.transition = 'none'; strip.innerHTML = grid[c].map((s, r) => `<div class="cell" data-c="${c}" data-r="${r}">${tile(s, mult ? mult[c][r] : 1)}</div>`).join('') + extra.map(s => `<div class="cell blur">${tile(s)}</div>`).join('') + strip.innerHTML;
      strip.style.transform = `translateY(${-(n + 4) * H}px)`; void strip.offsetHeight; });
    let tick = setInterval(sTick, 70);
    reels.forEach((strip, c) => { const coinsBefore = grid.slice(0, c).reduce((a, col) => a + col.filter(x => x === 'COIN').length, 0); const tease = !fast && c >= 2 && coinsBefore >= 2;
      const dur = (fast ? 0.45 : 0.75) + c * (fast ? 0.14 : 0.22) + (tease ? 1.1 : 0);
      if (tease) setTimeout(() => strip.parentElement.classList.add('tease'), (dur - 1.1) * 1000);
      requestAnimationFrame(() => { strip.style.transition = `transform ${dur}s cubic-bezier(.15,.85,.25,1.04)`; strip.style.transform = 'translateY(0)'; });
      setTimeout(() => { strip.parentElement.classList.remove('tease'); while (strip.children.length > 4) strip.lastChild.remove(); sThud(); if (grid[c].includes('COIN')) tone(1200, 0.2, 'sine', 0.05);
        if (++stopped === 5) { clearInterval(tick); done(); } }, dur * 1000 + 30); }); }); }
const cellEl = (c, r) => reels[c].children[r];
function clearMarks() { document.querySelectorAll('.cell').forEach(e => e.classList.remove('hit', 'dim', 'pick', 'answer')); }

// ---------- money display ----------
function setBal(v) { st.shown = v; $('bal').textContent = fmt(v); }
function rollTo(el, from, to, ms) { return new Promise(r => { const t0 = performance.now(); const f = now => { const k = Math.min(1, (now - t0) / ms); el.textContent = fmt(from + (to - from) * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(f); else r(); }; requestAnimationFrame(f); }); }
function drawBet() { $('bet').textContent = fmt(st.bets[st.bi]); }
const sleep = ms => new Promise(r => setTimeout(r, ms));
function msg(t) { $('msg').innerHTML = t; }

// ---------- show wins ----------
async function showWins(res, label) { const wins = res.wins || []; if (!wins.length && !res.scat) return;
  const all = new Set(); wins.forEach(w => w.cells.forEach(([c, r]) => all.add(c + ':' + r))); if (res.scat) res.grid.forEach((col, c) => col.forEach((s, r) => { if (s === 'COIN') all.add(c + ':' + r); }));
  for (let c = 0; c < 5; c++) for (let r = 0; r < 4; r++) cellEl(c, r).classList.add(all.has(c + ':' + r) ? 'hit' : 'dim');
  const lines = wins.slice().sort((a, b) => b.win - a.win).slice(0, 3).map(w => `${w.n} × ${NAME[w.s]} · ${w.ways} way${w.ways > 1 ? 's' : ''}${w.mult > 1 ? ` · ${w.mult}x` : ''} = <b>${fmt(w.win)}</b>`);
  if (res.scat) lines.push(`${res.coins} gold coins = <b>${fmt(res.scat)}</b>`); msg((label ? label + '<br>' : '') + lines.join('<br>')); }

// ---------- overlays ----------
function banner(h, sub, cls, ms) { const b = $('banner'); b.className = 'show ' + (cls || ''); b.innerHTML = `<h2>${h}</h2>${sub ? `<p>${sub}</p>` : ''}`; return sleep(ms || 1800).then(() => { b.className = ''; }); }
async function stampede(amount) { const s = $('stampede'); s.innerHTML = ''; s.className = 'show'; sRumble();
  for (let i = 0; i < 14; i++) { const b = document.createElement('div'); b.className = 'runner'; b.style.top = (18 + Math.random() * 64) + '%'; b.style.animationDelay = (Math.random() * 1.6) + 's'; b.style.animationDuration = (1.6 + Math.random() * 0.8) + 's'; b.style.setProperty('--s', 0.6 + Math.random() * 0.6); s.appendChild(b); }
  for (let i = 0; i < 40; i++) { const c = document.createElement('div'); c.className = 'gold'; c.style.left = Math.random() * 100 + '%'; c.style.animationDelay = (Math.random() * 2) + 's'; s.appendChild(c); }
  const h = document.createElement('div'); h.className = 'bigwin'; h.innerHTML = `<h1>STAMPEDE!</h1><b id="bigAmt">0</b>`; s.appendChild(h); sWin(true);
  await rollTo($('bigAmt'), 0, amount, 2600); await sleep(1400); s.className = ''; s.innerHTML = ''; }

// ---------- skill round: "Move the wheel" ----------
// After some spins, nudging ONE reel one step up or down makes a bigger win. The player has 30 s to find it; wrong moves spring
// back and can be tried again; the next spin waits until it's found or the time runs out (Steve, Dec 10 2026).
function peeks(base) { const show = (id, arr) => { $(id).innerHTML = arr ? arr.map(s => `<div class="pk">${tile(s)}</div>`).join('') : ''; }; show('peekTop', base && base.above); show('peekBot', base && base.below); }
function nudgeRound(base, secs) { return new Promise(resolve => { let done = false, busy = false, left = secs; const ring = $('skill'); ring.className = 'show';
  ring.innerHTML = `<b>MOVE THE WHEEL!</b><span>Nudge one reel up or down to make a win. Swipe a reel or tap its arrow.</span><i id="cd">${secs}</i>`;
  $('cab').classList.add('nudge'); $('spin').classList.add('on'); const H = cellH(), arrows = [];
  const grid = base.grid.map(c => c.slice());
  for (let c = 0; c < 5; c++) { const col = reels[c].parentElement;
    for (const dir of ['up', 'down']) { const a = document.createElement('button'); a.className = 'nud ' + dir; a.innerHTML = dir === 'up' ? '&#9650;' : '&#9660;'; a.onclick = () => tryMove(c, dir); col.appendChild(a); arrows.push(a); }
    let y0 = null; col.ontouchstart = e => { y0 = e.touches[0].clientY; }; col.ontouchend = e => { if (y0 == null) return; const dy = e.changedTouches[0].clientY - y0; y0 = null; if (Math.abs(dy) > 18) tryMove(c, dy < 0 ? 'up' : 'down'); };
    col.onpointerdown = e => { if (e.pointerType === 'touch') return; y0 = e.clientY; }; col.onpointerup = e => { if (e.pointerType === 'touch' || y0 == null) return; const dy = e.clientY - y0; y0 = null; if (Math.abs(dy) > 18) tryMove(c, dy < 0 ? 'up' : 'down'); }; }
  const iv = setInterval(() => { left--; const cd = $('cd'); if (cd) cd.textContent = Math.max(0, left); if (left <= 5) tone(880, 0.06, 'square', 0.03); if (left <= 0) end(null); }, 1000);
  function slide(c, dir, back) { return new Promise(res => { const strip = reels[c]; const inS = dir === 'up' ? base.below[c] : base.above[c];
    strip.style.transition = 'none'; strip.innerHTML = `<div class="cell">${tile(base.above[c])}</div>` + grid[c].map(s => `<div class="cell">${tile(s)}</div>`).join('') + `<div class="cell">${tile(base.below[c])}</div>`;
    strip.style.transform = `translateY(${-H}px)`; void strip.offsetHeight; strip.style.transition = 'transform .28s cubic-bezier(.3,1.4,.5,1)'; strip.style.transform = `translateY(${dir === 'up' ? -2 * H : 0}px)`; tone(dir === 'up' ? 520 : 420, 0.08, 'triangle', 0.05);
    setTimeout(() => { if (!back) { res(); return; } strip.style.transition = 'transform .25s ease-in'; strip.style.transform = `translateY(${-H}px)`; setTimeout(res, 260); }, 300); }); }
  async function tryMove(c, dir) { if (done || busy) return; busy = true; clearMarks(); const r = await api('/casino/skill', { t: st.t, reel: c, dir });
    if (r.hit) { await slide(c, dir, false); const strip = reels[c]; const col = dir === 'up' ? [grid[c][1], grid[c][2], grid[c][3], base.below[c]] : [base.above[c], grid[c][0], grid[c][1], grid[c][2]];
      strip.style.transition = 'none'; strip.style.transform = 'translateY(0)'; strip.innerHTML = col.map((s, rr) => `<div class="cell" data-c="${c}" data-r="${rr}">${tile(s)}</div>`).join(''); grid[c] = col; return end(r); }
    await slide(c, dir, true); tone(150, 0.25, 'sawtooth', 0.05); const cd = $('cd'); if (cd) { cd.classList.remove('no'); void cd.offsetWidth; cd.classList.add('no'); } busy = false; if (r.over) end(r); }
  async function end(r) { if (done) return; done = true; clearInterval(iv); arrows.forEach(a => a.remove()); for (let c = 0; c < 5; c++) { const col = reels[c].parentElement; col.ontouchstart = col.ontouchend = col.onpointerdown = col.onpointerup = null; }
    ring.className = ''; $('cab').classList.remove('nudge'); if (!r) r = await api('/casino/skill', { t: st.t, giveup: true }); resolve(r); } }); }

// ---------- server ----------
async function api(path, body) { const r = await fetch(API + path, body ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) } : {}); const j = await r.json().catch(() => ({ error: 'network' })); if (!r.ok) j.status = r.status; return j; }

async function spin() { if (st.busy) return; ac(); const bet = st.bets[st.bi]; if (!st.player) return showJoin(); if (st.player.balance < bet) return showBuy('Not enough money for that bet.');
  st.busy = true; $('spin').classList.add('on'); clearMarks(); msg('&nbsp;'); $('win').textContent = fmt(0);
  setBal(st.shown - bet);
  const r = await api('/casino/spin', { t: st.t, bet }); if (r.error && r.status === 409) { st.busy = false; $('spin').classList.remove('on'); setBal(st.player.balance); msg('Finish the skill round: move a reel first.'); return; } if (r.error) { st.busy = false; $('spin').classList.remove('on'); setBal(st.player.balance); if (r.status === 402) showBuy('Not enough money.'); else msg('Connection trouble: ' + r.error); return; }
  peeks(null); await spinTo(r.base.grid, null, false); peeks(r.base); let total = 0;
  if (r.base.total > 0) { await showWins(r.base); total = r.base.total; sWin(r.base.total >= bet * 5); await rollTo($('win'), 0, total, Math.min(1800, 300 + total / bet * 120)); setBal(st.shown + r.base.total); }
  if (r.free && r.free.length) { await sleep(900); clearMarks(); $('cab').classList.add('free'); let awarded = r.base.fg; await banner(`${awarded} FREE GAMES`, 'Wilds pay 2x or 3x', 'gold', 2200); let ft = 0;
    peeks(null); for (let i = 0; i < r.free.length; i++) { const f = r.free[i]; $('fgc').textContent = `FREE GAME ${i + 1} OF ${awarded}`; clearMarks(); await spinTo(f.grid, f.mult, true);
      if (f.total > 0) { await showWins(f); ft += f.total; sWin(false); await rollTo($('win'), total + ft - f.total, total + ft, 600); }
      if (f.fg) { awarded += f.fg; await banner(`+${f.fg} FREE GAMES`, '', 'gold', 1300); } await sleep(f.total > 0 ? 700 : 250); }
    $('fgc').textContent = ''; $('cab').classList.remove('free'); total += ft; setBal(st.shown + ft); if (ft < bet * 15) await banner('FREE GAMES WON', fmt(ft), 'gold', 2000); }
  if (total >= bet * 15) await stampede(total);
  if (r.skill) { await sleep(400); const s = await nudgeRound(r.base, r.skill.secs || 30);
    if (s && s.hit) { sWin(true); msg(`You moved the wheel! Skill win <b>${fmt(s.win)}</b>`); await rollTo($('win'), total, total + s.win, 900); total += s.win; setBal(st.shown + s.win); }
    else if (s) { tone(200, 0.3, 'sawtooth', 0.04); msg(`Time's up. ${s.moves ? `Reel ${s.moves[0][0] + 1} ${s.moves[0][1]} was worth <b>${fmt(s.gain)}</b>` : ''}`); }
    if (s && s.player) r.player = s.player; }
  st.player = r.player; setBal(r.player.balance); st.busy = false; $('spin').classList.remove('on');
  if (total === 0 && !r.skill) msg('&nbsp;'); if (st.auto > 0 && st.player.balance >= bet) { st.auto--; $('auto').textContent = st.auto ? 'AUTO ' + st.auto : 'AUTO'; setTimeout(spin, 500); } else { st.auto = 0; $('auto').textContent = 'AUTO'; } }

// ---------- join / buy-in / cash-out ----------
function modal(html) { $('modal').innerHTML = `<div class="card">${html}</div>`; $('modal').className = 'show'; }
const close = () => { $('modal').className = ''; };
function showJoin() { modal(`<h2>Welcome to Stampede Gold</h2><p>Pick a player name. You play with play money — no real money.</p><input id="nm" maxlength="20" placeholder="Your name" autocomplete="off"><button class="gbtn" id="go">Start playing</button>`);
  $('go').onclick = async () => { const name = $('nm').value.trim(); if (!name) return; const r = await api('/casino/join', { name }); if (r.error) return alert(r.error); st.t = r.t; localStorage.setItem('sg-t', r.t); st.player = r.player; setBal(0); $('who').textContent = r.player.name; showBuy('Buy in to get your play money.'); }; }
function showBuy(why) { modal(`<h2>Buy in</h2><p>${why || ''} Play money only: no purchase, no cash value. $5 minimum.</p><div class="buys">${st.buyins.map(a => `<button class="gbtn" data-a="${a}">${fmt(a).replace('.00', '')}</button>`).join('')}</div>
    <div class="own"><span>$</span><input id="amt" inputmode="numeric" placeholder="Other amount" maxlength="4"><button class="gbtn" id="amtGo">Buy in</button></div><button class="xbtn" id="cx">Close</button>`);
  const buy = async cents => { if (!(cents >= 500)) return alert('The minimum buy-in is $5.'); const r = await api('/casino/buyin', { t: st.t, amount: cents }); if (r.error) return alert(r.error); st.player = r.player; setBal(r.player.balance); close(); tone(880, 0.2, 'triangle'); };
  $('modal').querySelectorAll('[data-a]').forEach(b => b.onclick = () => buy(+b.dataset.a)); $('amtGo').onclick = () => buy(Math.floor(+$('amt').value.replace(/[^0-9]/g, '')) * 100); $('cx').onclick = close; }
function showCash() { if (!st.player) return; const p = st.player, net = p.balance + p.cashed - p.bought;
  modal(`<h2>${p.name}</h2><table><tr><td>Bought in</td><td>${fmt(p.bought)}</td></tr><tr><td>Cashed out</td><td>${fmt(p.cashed)}</td></tr><tr><td>Balance</td><td>${fmt(p.balance)}</td></tr><tr><td>Spins</td><td>${p.spins.toLocaleString('en-US')}</td></tr><tr><td><b>You are</b></td><td><b class="${net >= 0 ? 'up' : 'dn'}">${net >= 0 ? '+' : ''}${fmt(net)}</b></td></tr></table>
    <button class="gbtn" id="co" ${p.balance > 0 ? '' : 'disabled'}>Cash out ${fmt(p.balance)}</button><button class="gbtn" id="bi">Buy in</button><button class="xbtn" id="help">How to play</button><button class="xbtn" id="cx">Close</button>`);
  $('co').onclick = async () => { const r = await api('/casino/cashout', { t: st.t }); if (r.error) return alert(r.error); st.player = r.player; setBal(r.player.balance); showCash(); };
  $('bi').onclick = () => showBuy(''); $('cx').onclick = close; $('help').onclick = showHelp; }
function showHelp() { modal(`<h2>How to play</h2><ul><li>1,024 ways: match symbols on neighbouring reels from the left, anywhere on each reel.</li><li><b>Sunset WILD</b> (middle reels) stands in for any animal or card.</li><li><b>3+ gold coins</b> anywhere pay and start 8, 15 or 20 <b>free games</b>. In free games every wild is worth 2x or 3x.</li><li><b>Skill round — Move the wheel:</b> when one reel moved one step up or down would make a win, you get ${st.skillSecs} seconds to find it. Swipe the reel (or tap its arrow) the right way to collect. A wrong move springs back — try again. You can't spin again until you make the move or the time runs out. Peek at the symbols just above and below each reel to spot it.</li><li>15x your bet or more starts a <b>STAMPEDE</b>.</li></ul><p class="small">Play credits only. No purchase, no cash value.</p><button class="gbtn" id="cx">Got it</button>`); $('cx').onclick = close; }

// ---------- wire up ----------
$('spin').onclick = spin; $('minus').onclick = () => { if (st.busy) return; st.bi = Math.max(0, st.bi - 1); drawBet(); tone(500, 0.05); }; $('plus').onclick = () => { if (st.busy) return; st.bi = Math.min(st.bets.length - 1, st.bi + 1); drawBet(); tone(700, 0.05); };
$('auto').onclick = () => { if (st.auto) { st.auto = 0; $('auto').textContent = 'AUTO'; return; } st.auto = 10; $('auto').textContent = 'AUTO 10'; if (!st.busy) { st.auto--; spin(); } };
$('acct').onclick = () => st.player ? showCash() : showJoin(); $('buyBtn').onclick = () => st.player ? showBuy('') : showJoin();
addEventListener('keydown', e => { if (e.code === 'Space') { e.preventDefault(); spin(); } });
buildReels(); drawBet();
(async () => { if (st.t) { const r = await api('/casino/me?t=' + encodeURIComponent(st.t)); if (r.player) { st.player = r.player; st.bets = r.bets || st.bets; st.buyins = r.buyins || st.buyins; drawBet(); st.skillSecs = r.skillSecs || 30; setBal(r.player.balance); $('who').textContent = r.player.name; if (r.player.balance < 25) showBuy('Out of money.'); return; } }
  showJoin(); })();
window.__sg = { st, spinTo, stampede, banner };

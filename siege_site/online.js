// Gulf Siege online (Dec 19 2026, Steve: "Make this two player exactly like the golf game").
// Same as Lone Star Links golf online: the games server (rooms.js on /siege/ws), a 4-letter code + invite link, My Games on this
// phone (14 days), Anytime (no timers, turn alerts) or Live (everyone on now, 90 s turns), host starts, take turns, game over
// card. Everyone gets the same castle; one shot per turn; fewest shots to take the castle wins (10 shots each at most).
const Net = window.Net;
const GAMES = 'gs-games', NAME = 'gs-name', ASKED = 'gs-push-asked', KEEP = 14 * 24 * 3600e3;
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const $ = id => document.getElementById(id);
const css = `
#ol .card { max-height: calc(100vh - 40px); overflow-y: auto; }
#ol .tin { width:100%; height:48px; border-radius:12px; border:2px solid rgba(255,255,255,.3); background:rgba(0,0,0,.3); color:#fff; font:800 18px system-ui; padding:0 12px; margin:4px 0; }
#ol .codein { height:62px; text-align:center; font-size:34px; letter-spacing:10px; text-transform:uppercase; }
#ol .lbl { text-align:left; font:800 12px system-ui; opacity:.8; margin:10px 2px 2px; }
#ol .msg { min-height:18px; color:#ffb3a8; font:800 13px system-ui; margin:6px 0; }
#ol .note { font:700 13px/1.4 system-ui; opacity:.85; margin:6px 0; }
#ol .code { font:900 15px system-ui; margin:-4px 0 8px; } #ol .code b { color:#ffe066; font-size:26px; letter-spacing:4px; }
#ol .share { font:700 12px system-ui; opacity:.85; overflow-wrap:anywhere; margin:4px 0; }
#ol .pl { display:flex; align-items:center; gap:8px; background:rgba(0,0,0,.25); border-radius:12px; padding:9px 12px; margin:6px 0; text-align:left; font:800 16px system-ui; }
#ol .pl i { width:14px; height:14px; border-radius:7px; display:inline-block; flex:none; } #ol .pl span { flex:1; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
#ol .pl small { font:800 12px system-ui; opacity:.8; } #ol .pl.off { opacity:.55; }
#ol .modes, #ol .lvls { display:flex; gap:6px; margin:4px 0; } #ol .lvls { flex-wrap:wrap; }
#ol .mode { flex:1; text-align:left; padding:9px 10px; border-radius:12px; border:2px solid rgba(255,255,255,.15); background:rgba(0,0,0,.2); color:#fff; font:900 15px system-ui; }
#ol .mode small { display:block; font:700 11px system-ui; opacity:.8; margin-top:2px; } #ol .mode.on { border-color:#ffe066; background:rgba(255,224,102,.15); }
#ol .lv { width:44px; height:40px; flex:none; border-radius:10px; border:2px solid rgba(255,255,255,.15); background:rgba(0,0,0,.2); color:#fff; font:900 16px system-ui; } #ol .lv.on { border-color:#ffe066; background:rgba(255,224,102,.2); }
#ol .gcard { display:block; width:100%; text-align:left; padding:11px 12px; margin:7px 0; border-radius:12px; background:rgba(0,0,0,.25); border:2px solid transparent; color:#fff; font-family:inherit; position:relative; }
#ol .gcard.turn { border-color:#ffe066; } #ol .gcard .gt { font:italic 900 17px system-ui; padding-right:70px; } #ol .gcard .gp { font:700 12.5px system-ui; opacity:.85; margin-top:2px; }
#ol .gcard .gs { font:900 13px system-ui; margin-top:4px; } #ol .gcard.turn .gs { color:#ffe066; }
#ol .gcard .badge { position:absolute; right:10px; top:10px; font:900 11px system-ui; color:#1a1a1a; background:#ffe066; border-radius:8px; padding:2px 7px; }
#ol .gcard .gx { position:absolute; right:8px; bottom:8px; width:30px; height:30px; border-radius:15px; border:0; background:rgba(255,255,255,.15); color:#fff; font:900 14px system-ui; }
#ol .rank { display:flex; align-items:center; gap:10px; background:rgba(0,0,0,.25); border-radius:12px; padding:10px 12px; margin:6px 0; text-align:left; }
#ol .rank b { font:italic 900 24px system-ui; width:30px; color:#ffe066; } #ol .rank div { flex:1; font:900 16px system-ui; } #ol .rank small { display:block; font:700 12px system-ui; opacity:.85; }
#ol .rank.me { box-shadow: inset 0 0 0 2px #7fc0ff; }
#waitBar { position:fixed; left:50%; transform:translateX(-50%); bottom:calc(76px + env(safe-area-inset-bottom)); width:min(330px,88vw); background:rgba(8,24,44,.82); border-radius:14px; padding:8px 12px; text-align:center; z-index:6; pointer-events:none; box-shadow: inset 0 0 0 2px rgba(127,192,255,.6); display:none; }
#waitBar.on { display:block; } #waitBar b { display:block; font:italic 900 18px system-ui; } #waitBar small { display:block; font:800 12px system-ui; color:#ffe066; }
#board { position:fixed; left:0; right:0; top:calc(96px + env(safe-area-inset-top)); display:none; justify-content:center; gap:5px; flex-wrap:wrap; padding:0 70px; pointer-events:none; z-index:3; }
#board.on { display:flex; } #board span { background:rgba(0,0,0,.5); border-radius:10px; padding:3px 8px; font:800 11.5px system-ui; white-space:nowrap; } #board span.up { box-shadow: inset 0 0 0 2px #ffe066; } #board span.won { color:#9dff8a; }
#olMenu { display:none; } body.online #olMenu { display:block; } body.online #restartB { display:none; }
`;

export function initOnline(GAME) {
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  document.body.insertAdjacentHTML('beforeend', `<div class="sheet" id="ol"><div class="card" id="olCard"></div></div><div id="waitBar"><small></small><b></b></div><div id="board"></div>`);
  // title: online buttons under PLAY; settings menu: My Games + Leave game while online
  $('play').insertAdjacentHTML('afterend', `<button class="btn alt" id="olBtn" style="background:linear-gradient(#ffb347,#e0761f);box-shadow:0 4px 0 #8a430b">PLAY ONLINE · 2–8 players</button><button class="btn alt" id="olGames">MY GAMES</button>`);
  $('restartB').insertAdjacentHTML('afterend', `<div id="olMenu"><button class="btn alt" id="mGames">My Games</button><button class="btn alt" id="mLeave">Leave this game</button></div>`);
  const O = { net: null, room: null, state: null, seat: null, queue: [], busy: false, pushKey: undefined, inGame: false };
  const me = { name: '' }; try { me.name = localStorage.getItem(NAME) || ''; } catch (e) {}
  const show = html => { $('olCard').innerHTML = html; $('ol').classList.add('on'); ['title', 'menu', 'win', 'lose', 'how'].forEach(id => $(id).classList.remove('on')); return $('olCard'); };
  const hide = () => $('ol').classList.remove('on');
  const q = (el, s) => el.querySelector(s);

  // ---------------------------------------------------------------- this phone's games
  function games() { let l = []; try { l = JSON.parse(localStorage.getItem(GAMES) || '[]'); } catch (e) {} return l.filter(g => g && g.code && Date.now() - (g.at || 0) < KEEP); }
  function putGames(l) { try { localStorage.setItem(GAMES, JSON.stringify(l.slice(0, 30))); } catch (e) {} }
  function upsert(code, token, extra) { const l = games(); let g = l.find(x => x.code === code); if (!g) { g = { code }; l.unshift(g); } Object.assign(g, extra || {}, { token: token || g.token, at: Date.now() }); putGames(l); }
  function drop(code) { putGames(games().filter(g => g.code !== code)); }

  // ---------------------------------------------------------------- transport
  function net() { if (!O.net) { O.net = Net.ws(Net.serverUrl(), { game: 'siege', timeout: 9000 }); bind(O.net); } return O.net; }
  function connect(then) { show(`<h2>Connecting…</h2><div class="note">Reaching the game server</div>`); net().connect().then(then, () => {
    const el = show(`<h2>Can't connect</h2><div class="note">Couldn't reach the game server. It may be starting up — try again in a minute.</div><button class="btn" id="oR">TRY AGAIN</button><button class="btn alt" id="oB">BACK</button>`);
    q(el, '#oR').onclick = () => connect(then); q(el, '#oB').onclick = home; }); }
  function bind(n) {
    n.onRoom(r => { O.room = r; if (O.stage === 'lobby' && r.phase === 'lobby') lobby(); if (O.stage === 'lobby' && r.phase === 'cancelled') cancelled(); board(); });
    n.onStart(m => { O.state = m.state; O.o = m.o; O.seat = n.info.seat; upsert(m.room.code, n.info.token, { title: m.room.title }); begin(); });
    n.onSync(m => { O.state = m.state; O.o = m.o; O.seat = n.info.seat; if (m.room.phase === 'over') return over(); if (m.room.phase === 'cancelled') return cancelled(); begin(); });
    n.onShot(m => { O.queue.push(m); pump(); });
    n.onCancelled(() => cancelled());
    n.onError(e => { if (O.stage === 'lobby' || O.stage === 'form') { const el = q($('olCard'), '.msg'); if (el) el.textContent = e.msg; } });
  }

  // ---------------------------------------------------------------- screens
  function nameRow() { return `<div class="lbl">YOUR NAME</div><input class="tin" id="oN" maxlength="14" placeholder="Name" value="${esc(me.name)}">`; }
  function takeName(el) { const v = q(el, '#oN').value.trim().slice(0, 14); if (!v) { q(el, '.msg').textContent = 'Type your name first'; return false; } me.name = v; try { localStorage.setItem(NAME, v); } catch (e) {} return true; }
  function home() { O.stage = 'home'; GAME.startMusic();
    const el = show(`<h2>Play online</h2><div class="note">Same castle for everyone. Take turns, one shot each. Fewest shots to take the castle wins.</div>${nameRow()}<div class="msg"></div>
      <button class="btn" id="oNew">NEW GAME</button><button class="btn alt" id="oJoin">JOIN WITH A CODE</button><button class="btn alt" id="oMine">MY GAMES</button><button class="btn alt" id="oBack">BACK</button>`);
    q(el, '#oNew').onclick = () => { if (takeName(el)) newGame(); }; q(el, '#oJoin').onclick = () => { if (takeName(el)) joinScreen(); };
    q(el, '#oMine').onclick = myGames; q(el, '#oBack').onclick = toTitle; }
  function toTitle() { hide(); leaveView(); $('title').classList.add('on'); }
  function newGame() { O.stage = 'form'; let mode = 'anytime', lvl = Math.min(GAME.save.level || 1, 12);
    const el = show(`<h2>New game</h2><div class="lbl">GAME NAME</div><input class="tin" id="oT" maxlength="24" value="${esc(me.name + "'s game")}">
      <div class="lbl">HOW YOU PLAY</div><div class="modes"><button class="mode on" data-m="anytime">Anytime<small>Shoot when you can · turn alerts</small></button><button class="mode" data-m="live">Live<small>Everyone on now · 90 s turns</small></button></div>
      <div class="lbl">CASTLE (LEVEL)</div><div class="lvls">${Array.from({ length: 12 }, (_, i) => `<button class="lv${i + 1 === lvl ? ' on' : ''}" data-l="${i + 1}">${i + 1}</button>`).join('')}</div>
      <div class="note">Up to 8 players · 10 shots each</div><div class="msg"></div><button class="btn" id="oGo">CREATE GAME</button><button class="btn alt" id="oBack">BACK</button>`);
    el.querySelectorAll('.mode').forEach(b => b.onclick = () => { mode = b.dataset.m; el.querySelectorAll('.mode').forEach(x => x.classList.toggle('on', x === b)); });
    el.querySelectorAll('.lv').forEach(b => b.onclick = () => { lvl = +b.dataset.l; el.querySelectorAll('.lv').forEach(x => x.classList.toggle('on', x === b)); });
    q(el, '#oBack').onclick = home;
    q(el, '#oGo').onclick = () => { const title = q(el, '#oT').value.trim() || me.name + "'s game"; connect(() => net().create(me, { title, mode }).then(m => { O.lvl = lvl; try { const c = JSON.parse(localStorage.getItem('gs-lvls') || '{}'); c[m.code] = lvl; localStorage.setItem('gs-lvls', JSON.stringify(c)); } catch (e) {} joined(m); }, e => { newGame(); q($('olCard'), '.msg').textContent = e.message; })); }; }
  function joinScreen(code) { O.stage = 'form';
    const el = show(`<h2>Join a game</h2>${code ? '' : '<div class="note">Type the 4-letter code your friend sent</div>'}${nameRow()}<div class="lbl">CODE</div><input class="tin codein" id="oC" maxlength="4" value="${esc(code || '')}" autocapitalize="characters"><div class="msg"></div><button class="btn" id="oGo">JOIN</button><button class="btn alt" id="oBack">BACK</button>`);
    q(el, '#oBack').onclick = home;
    q(el, '#oGo').onclick = () => { if (!takeName(el)) return; const c = q(el, '#oC').value.trim().toUpperCase(); if (c.length < 4) { q(el, '.msg').textContent = 'The code has 4 letters'; return; }
      connect(() => net().join(c, me).then(joined, e => { joinScreen(c); q($('olCard'), '.msg').textContent = e.message; })); }; }
  function joined(m) { O.room = m.room; O.seat = m.seat; upsert(m.code, m.token, { title: m.room.title }); if (m.room.phase === 'lobby') afterJoin(); }
  function inviteUrl(code) { return location.origin + location.pathname.replace(/[^/]*$/, '') + '?join=' + code; }
  function lobby() { O.stage = 'lobby'; const r = O.room, host = O.seat === r.host, n = r.players.length;
    const el = show(`<h2>${esc(r.title)}</h2><div class="code">CODE <b>${r.code}</b></div><button class="btn alt" id="oShare">SEND INVITE</button><div class="share"></div>
      ${r.players.map(p => `<div class="pl${p.online ? '' : ' off'}"><i style="background:${p.color}"></i><span>${esc(p.name)}${p.seat === O.seat ? ' (you)' : ''}</span><small>${p.seat === r.host ? 'HOST' : p.online ? 'here' : 'away'}</small></div>`).join('')}
      <div class="note">${r.mode === 'live' ? 'Live game · 90 s turns' : 'Anytime game · you get an alert on your turn'}</div><div class="msg"></div>
      ${host ? `<button class="btn" id="oStart"${n < 2 ? ' disabled style="opacity:.5"' : ''}>${n < 2 ? 'WAITING FOR PLAYERS' : 'START · ' + n + ' PLAYERS'}</button>` : '<div class="note">Waiting for the host to start</div>'}
      <button class="btn alt" id="oMine">MY GAMES</button><button class="btn alt" id="oLeave">${host ? 'CANCEL GAME' : 'LEAVE GAME'}</button>`);
    q(el, '#oShare').onclick = () => { const url = inviteUrl(r.code), text = 'Join "' + r.title + '" on Gulf Siege. Tap the link (or use code ' + r.code + ').'; q(el, '.share').textContent = url;
      if (navigator.share) navigator.share({ title: r.title, text, url }).catch(() => {}); else if (navigator.clipboard) navigator.clipboard.writeText(text + ' ' + url).then(() => { q(el, '.share').textContent = 'Invite link copied — paste it to your friends'; }, () => {}); };
    const sb = q(el, '#oStart'); if (sb) sb.onclick = () => { if (n < 2) return; sb.disabled = true; let lvl = O.lvl; try { lvl = JSON.parse(localStorage.getItem('gs-lvls') || '{}')[r.code] || lvl || 1; } catch (e) {} net().start({ lvl }).catch(() => {}); };
    q(el, '#oMine').onclick = () => { net().close(); O.net = null; myGames(); };
    q(el, '#oLeave').onclick = () => { if (host) { if (confirmIt('Cancel this game for everyone?')) net().cancel(); } else net().leaveGame().then(() => { drop(r.code); home(); }); }; }
  const confirmIt = t => window.confirm(t);
  function cancelled() { O.stage = 'cancelled'; leaveView(); const r = O.room || {}; drop(r.code); const el = show(`<h2>Game cancelled</h2><div class="note">${esc(r.cancelledBy || 'The host')} cancelled ${esc(r.title || 'the game')}.</div><button class="btn" id="oOk">OK</button>`); q(el, '#oOk').onclick = home; }
  function myGames() { O.stage = 'games'; const list = games();
    const el = show(`<h2>My Games</h2><div id="gl"><div class="note">${list.length ? 'Checking…' : 'No games on this phone yet.'}</div></div><button class="btn" id="oNew">NEW GAME</button><button class="btn alt" id="oBack">BACK</button>`);
    q(el, '#oNew').onclick = () => { if (me.name) newGame(); else home(); }; q(el, '#oBack').onclick = home;
    if (!list.length) return;
    net().connect().then(() => net().status(list.map(g => ({ code: g.code, token: g.token })))).then(rows => {
      const box = q(el, '#gl'); if (!box) return; const good = rows.filter(g => g.ok);
      rows.filter(g => !g.ok && !g.retry).forEach(g => drop(g.code));
      if (!good.length) { box.innerHTML = '<div class="note">No games on this phone yet.</div>'; return; }
      const rank = g => (g.phase === 'play' && g.turn === g.you ? 0 : g.phase === 'lobby' ? 1 : g.phase === 'play' ? 2 : 3);
      box.innerHTML = good.sort((a, b) => rank(a) - rank(b)).map(g => { const mine = g.phase === 'play' && g.turn === g.you, up = g.players[g.turn];
        const s = g.phase === 'lobby' ? 'Waiting to start · code ' + g.code : g.phase === 'play' ? (mine ? 'Your turn!' : 'Waiting for ' + (up ? up.name : '…')) + ' · round ' + g.hole : g.phase === 'over' ? (g.winner === g.you ? 'You won' : (g.players[g.winner] ? g.players[g.winner].name : '') + ' won') : 'Cancelled';
        return `<button class="gcard${mine ? ' turn' : ''}" data-c="${g.code}">${mine ? '<span class="badge">YOUR TURN</span>' : ''}<div class="gt">${esc(g.title)}</div><div class="gp">${g.players.map(p => esc(p.name)).join(' · ')}${g.lvl ? ' · castle ' + g.lvl : ''}</div><div class="gs">${s}</div>${g.phase === 'over' || g.phase === 'cancelled' ? `<span class="gx" data-x="${g.code}">✕</span>` : ''}</button>`; }).join('');
      box.querySelectorAll('.gcard').forEach(b => b.onclick = e => { const x = e.target.closest('[data-x]'); if (x) { e.stopPropagation(); drop(x.dataset.x); b.remove(); return; } open(b.dataset.c); });
    }, () => { const box = q(el, '#gl'); if (box) box.innerHTML = `<div class="note">Couldn't reach the game server. Try again in a minute.</div>`; }); }
  function open(code) { const g = games().find(x => x.code === code); if (!g) return joinScreen(code);
    connect(() => net().resume(code, g.token).then(m => { O.room = m.room; O.seat = m.seat; upsert(code, m.token); if (m.room.phase === 'lobby') lobby(); }, e => { if (e.code === 'gone') drop(code); myGames(); })); }

  // ---------------------------------------------------------------- turn alerts (Web Push), asked once after create/join
  const pushable = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window && window.isSecureContext;
  const iosBrowser = () => /iPhone|iPad|iPod/.test(navigator.userAgent) && !(navigator.standalone || (window.matchMedia && matchMedia('(display-mode: standalone)').matches));
  const asked = k => { try { return localStorage.getItem(k) === '1'; } catch (e) { return true; } }, markAsked = k => { try { localStorage.setItem(k, '1'); } catch (e) {} };
  function pushKey() { if (O.pushKey !== undefined) return Promise.resolve(O.pushKey); return fetch(Net.serverUrl().replace(/^ws/, 'http').replace(/\/+$/, '') + '/push/key').then(r => r.json()).then(j => (O.pushKey = j.key || null), () => null); }
  function b64(s) { const p = '='.repeat((4 - s.length % 4) % 4), b = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(b, c => c.charCodeAt(0)); }
  function subscribe() { return pushKey().then(key => { if (!key || !pushable()) return;
    return navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(reg => reg.pushManager.getSubscription().then(s => s || reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(key) }))).then(sub => { if (sub && O.net) O.net.pushSub(sub.toJSON()); });
  }).catch(e => console.log('push', e && e.message)); }
  function afterJoin() { pushKey().then(key => { if (!key) return null; if (iosBrowser()) return asked(ASKED + '-ios') ? null : 'ios'; if (!pushable()) return null; if (Notification.permission === 'granted') { subscribe(); return null; } return Notification.permission === 'default' && !asked(ASKED) ? 'ask' : null; })
    .then(kind => { if (!kind) return lobby(); O.stage = 'prompt';
      if (kind === 'ios') { const el = show(`<h2>Turn alerts</h2><div class="note">Add Gulf Siege to your Home Screen to get turn alerts: tap Share, then "Add to Home Screen", and open the game from there.</div><button class="btn" id="oOk">OK</button>`); q(el, '#oOk').onclick = () => { markAsked(ASKED + '-ios'); lobby(); }; return; }
      const el = show(`<h2>Turn alerts</h2><div class="note">Turn on notifications so you know when it's your turn.</div><button class="btn" id="oOn">TURN ON</button><button class="btn alt" id="oNo">NOT NOW</button>`);
      q(el, '#oNo').onclick = () => { markAsked(ASKED); lobby(); };
      q(el, '#oOn').onclick = () => { markAsked(ASKED); Promise.resolve(Notification.requestPermission()).then(p => p === 'granted' && subscribe()).catch(() => {}).then(lobby); }; }, lobby); }

  // ---------------------------------------------------------------- the match
  const nameOf = i => (O.room && O.room.players[i] ? O.room.players[i].name : 'Player ' + (i + 1));
  function begin() { hide(); O.inGame = true; O.stage = 'play'; document.body.classList.add('online'); GAME.ON.on = true; GAME.ON.mine = sendMine; if (window.Notification && Notification.permission === 'granted') subscribe(); if (!O.busy) view(); board(); }
  function view() { const s = O.state; if (!s) return; if (s.over) return over();
    if (s.turn === O.seat) { wait(''); GAME.onlineMyTurn(s, O.seat); }
    else { GAME.onlineWatch(s, s.turn, nameOf(s.turn)); wait('Waiting for ' + nameOf(s.turn), s.p[s.turn].shots ? 'their castle · ' + s.p[s.turn].castle + '% left' : 'their first shot'); } board(); }
  function wait(big, small) { const w = $('waitBar'); w.classList.toggle('on', !!big); q(w, 'b').textContent = big || ''; q(w, 'small').textContent = small || ''; }
  function board() { const b = $('board'), s = O.state; if (!O.inGame || !s || !O.room) { b.classList.remove('on'); return; }
    b.innerHTML = s.p.map((p, i) => `<span class="${s.turn === i ? 'up' : ''}${p.won ? ' won' : ''}">${esc(nameOf(i))}${i === O.seat ? ' (you)' : ''} · ${p.won ? '🏆 ' + p.shots + ' shots' : p.shots + '/' + s.maxShots + ' · ' + p.castle + '%'}</span>`).join(''); b.classList.add('on');
    const mine = s.p[O.seat]; $('shotsLeft').textContent = !mine ? '' : mine.done ? (mine.won ? 'Castle taken!' : 'Done') : s.turn === O.seat ? 'Shot ' + (mine.shots + 1) + ' of ' + s.maxShots : 'You: ' + mine.shots + ' of ' + s.maxShots + ' used'; }
  function sendMine(shot) { const n = O.state.shotNo; wait('Sending…'); net().sendShot(Object.assign({ n }, shot)).catch(() => wait('Reconnecting…', 'your shot will send when you are back online')); }
  // shots arrive one at a time; someone else's is played back on their castle, yours just moves the game on
  function pump() { if (O.busy || !O.queue.length) return; const m = O.queue.shift(), before = O.state; O.state = m.state; board();
    if (m.from === O.seat || !before || !before.p[m.from]) { if (!O.queue.length) setTimeout(view, m.from === O.seat ? 1200 : 0); pump(); return; }
    O.busy = true; wait(nameOf(m.from) + (m.auto ? '' : ' shoots'), m.auto ? 'turn ran out' : 'shot ' + m.state.p[m.from].shots + ' of ' + m.state.maxShots);
    GAME.onlineReplay(before.lvl, before.p[m.from], m.input, nameOf(m.from), () => { O.busy = false; const r = m.input.res; if (r && r.won) GAME.say(nameOf(m.from), 'took the castle in ' + m.state.p[m.from].shots + '!', 1800);
      if (O.queue.length) pump(); else view(); }); }
  function over() { O.stage = 'over'; wait(''); GAME.ON.on = false; GAME.hint(''); GAME.mode = 'wait'; const s = O.state, r = O.room || { players: [] };
    const st = s.p.map((x, p) => ({ p, ...x })).sort((a, b) => (b.won - a.won) || (a.won ? (a.shots - b.shots) || (b.hp - a.hp) : (a.castle - b.castle) || (b.kills - a.kills) || (b.hp - a.hp)));
    const win = st[0]; const el = show(`<h1>${win.p === O.seat ? 'YOU WIN' : 'GAME OVER'}</h1><h2>${esc(nameOf(win.p))} ${win.won ? 'took the castle in ' + win.shots + ' shot' + (win.shots === 1 ? '' : 's') : 'did the most damage'}</h2>
      ${st.map((x, i) => `<div class="rank${x.p === O.seat ? ' me' : ''}"><b>${i + 1}</b><div>${esc(nameOf(x.p))}<small>${x.won ? 'Castle taken in ' + x.shots + ' shots' : 'Castle left at ' + x.castle + '%'} · ${x.kills} defender${x.kills === 1 ? '' : 's'} · tower ${x.hp}%</small></div></div>`).join('')}
      <button class="btn" id="oAgain">NEW GAME</button><button class="btn alt" id="oMine">MY GAMES</button><button class="btn alt" id="oT">MAIN MENU</button>`);
    q(el, '#oAgain').onclick = () => { leaveView(); if (me.name) newGame(); else home(); }; q(el, '#oMine').onclick = () => { leaveView(); myGames(); }; q(el, '#oT').onclick = toTitle; }
  function leaveView() { O.inGame = false; O.state = null; O.queue = []; O.busy = false; GAME.ON.on = false; document.body.classList.remove('online'); wait(''); board(); if (O.net) { O.net.close(); O.net = null; } }

  // ---------------------------------------------------------------- buttons and deep links
  $('olBtn').onclick = () => { GAME.startMusic(); home(); };
  $('olGames').onclick = () => { GAME.startMusic(); myGames(); };
  $('mGames').onclick = () => { $('menu').classList.remove('on'); leaveView(); myGames(); };
  $('mLeave').onclick = () => { if (!O.room || !confirmIt('Leave this game? Your turns will be skipped.')) return; $('menu').classList.remove('on'); const code = O.room.code; net().leaveGame().then(() => { drop(code); leaveView(); home(); }); };
  window.__online = { solo() { if (O.inGame) leaveView(); }, get O() { return O; }, over, myGames };
  const qs = new URLSearchParams(location.search), jc = (qs.get('join') || '').toUpperCase(), gc = (qs.get('game') || '').toUpperCase();
  if (jc || gc) { history.replaceState(null, '', location.pathname + (qs.get('server') ? '?server=' + qs.get('server') : '')); const code = gc || jc;
    if (games().some(g => g.code === code)) open(code); else if (me.name && jc) joinScreen(code); else joinScreen(code); }
  if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', e => { if (e.data && e.data.type === 'gs-open' && e.data.code) { leaveView(); open(e.data.code); } });
}

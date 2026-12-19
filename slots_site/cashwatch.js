// Money-landed notices for cash players (Dec 19 2026, Steve: "Be sure that casino send update notification when a deposit hits").
// On every casino page: while a deposit is waiting it checks /casino/cash/news every 8 s (every 45 s otherwise, and the moment the
// page comes back), and when a deposit (or money the owner added, or a share bonus) lands it shows a banner, chimes, buzzes and
// updates the balance. Players can also turn on phone notifications, so the games server pushes "Deposit landed" even when the
// app is closed (sw.js shows it).
(function () {
  var API = location.hostname === 'localhost' || location.hostname.endsWith('.local') ? (window.__API || '') : 'https://games-server-g12o.onrender.com';
  var T = function () { try { return localStorage.getItem('sg-tc') || ''; } catch (e) { return ''; } };
  if (!T()) return; // no cash account on this phone
  var SEEN = 'cw-seen', ASK = 'cw-asked', $d = function (c) { return '$' + (c / 100).toFixed(2); };
  var css = document.createElement('style');
  css.textContent = '#cwBar{position:fixed;left:50%;top:calc(10px + env(safe-area-inset-top));transform:translate(-50%,-140%);transition:transform .35s cubic-bezier(.2,1.4,.4,1);z-index:9999;width:min(360px,92vw);background:linear-gradient(#2e8b3a,#17591f);color:#fff;border-radius:16px;padding:12px 14px;box-shadow:0 10px 30px rgba(0,0,0,.5),inset 0 0 0 2px #9dff8a;font:800 15px/1.3 system-ui,sans-serif;text-align:center}#cwBar.on{transform:translate(-50%,0)}#cwBar b{display:block;font-size:20px;font-style:italic}#cwBar small{display:block;font-weight:700;opacity:.9;margin-top:2px}#cwBar.ask{background:linear-gradient(#2a5aa8,#173a75);box-shadow:0 10px 30px rgba(0,0,0,.5),inset 0 0 0 2px #7fc0ff}#cwBar button{margin:8px 4px 0;height:36px;padding:0 14px;border:0;border-radius:10px;font:900 14px system-ui;color:#1a1a1a;background:#ffe066}#cwBar button.no{background:rgba(255,255,255,.2);color:#fff}';
  document.head.appendChild(css);
  var bar = document.createElement('div'); bar.id = 'cwBar'; document.body.appendChild(bar); var hideT = 0;
  function show(html, ms, cls) { bar.className = cls || ''; bar.innerHTML = html; void bar.offsetWidth; bar.classList.add('on'); clearTimeout(hideT); if (ms) hideT = setTimeout(function () { bar.classList.remove('on'); }, ms); }
  function chime() { try { var A = window.__cwAC || (window.__cwAC = new (window.AudioContext || window.webkitAudioContext)()); [880, 1175, 1568].forEach(function (f, i) { var o = A.createOscillator(), g = A.createGain(), t = A.currentTime + i * 0.12; o.frequency.value = f; o.type = 'triangle'; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.18, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35); o.connect(g); g.connect(A.destination); o.start(t); o.stop(t + 0.4); }); } catch (e) {} try { navigator.vibrate && navigator.vibrate([60, 40, 60]); } catch (e) {} }
  function seen() { try { return JSON.parse(localStorage.getItem(SEEN) || 'null'); } catch (e) { return null; } }
  function setSeen(a) { try { localStorage.setItem(SEEN, JSON.stringify(a.slice(-60))); } catch (e) {} }
  function cashMode() { try { return localStorage.getItem('sg-mode') === 'cash'; } catch (e) { return false; } }
  // put the new balance on screen when this page is showing the cash account
  function balance(b) { if (!cashMode()) return; try { if (typeof st !== 'undefined' && st && st.player) st.player.balance = b; } catch (e) {} try { if (typeof setBal === 'function') setBal(b); } catch (e) {} try { if (typeof st !== 'undefined' && st) st.shown = b; } catch (e) {}
    try { var m = document.getElementById('modal'); if (m && /Add cash/.test(m.textContent) && m.classList.contains('show')) { try { close(); } catch (x) { m.className = ''; } } } catch (e) {} } // the money is in: the Add cash sheet goes away
  var waiting = 0, busy = false, last = 0;
  function check() {
    if (busy || document.hidden) return; busy = true; last = Date.now();
    fetch(API + '/casino/cash/news?t=' + encodeURIComponent(T())).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      busy = false; if (!j || !j.player) return; waiting = j.waiting || 0;
      var s = seen(), codes = (j.landed || []).map(function (x) { return x.code; });
      if (!s) { setSeen(codes); return; } // first look on this phone: nothing to announce yet
      var fresh = (j.landed || []).filter(function (x) { return s.indexOf(x.code) < 0; });
      if (fresh.length) {
        setSeen(s.concat(fresh.map(function (x) { return x.code; })));
        var amt = fresh.reduce(function (a, x) { return a + x.amount; }, 0), dep = fresh.some(function (x) { return /deposit/.test(x.kind) && x.kind !== 'owner-deposit'; });
        var head = dep ? 'Deposit landed!' : fresh.some(function (x) { return x.kind === 'referral'; }) ? 'Share bonus!' : fresh.some(function (x) { return x.kind === 'owner-promo'; }) ? 'Free credit added!' : 'Money added!';
        show('<b>💵 ' + head + ' +' + $d(amt) + '</b><small>Cash balance ' + $d(j.player.balance) + ' · ready to play</small>', 6000); chime(); balance(j.player.balance);
      }
      if (waiting > 0) offerPush();
    }, function () { busy = false; });
  }
  function loop() { var every = waiting > 0 ? 8000 : 45000; if (Date.now() - last >= every) check(); }
  setInterval(loop, 2000); document.addEventListener('visibilitychange', function () { if (!document.hidden) check(); }); setTimeout(check, 1500);
  window.addEventListener('focus', check);
  // after a deposit is started on any page, look sooner (slots.js tells us)
  window.cashWatchNow = function () { waiting = Math.max(waiting, 1); setTimeout(check, 1200); };

  // ---------------- phone notifications (Web Push), offered once while a deposit is waiting
  var pushable = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window && window.isSecureContext;
  function b64(s) { var p = '='.repeat((4 - s.length % 4) % 4), b = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(b, function (c) { return c.charCodeAt(0); }); }
  var subbed = false;
  function subscribe() { if (subbed || !pushable) return Promise.resolve(); subbed = true;
    return fetch(API + '/push/key').then(function (r) { return r.json(); }).then(function (k) { if (!k || !k.key) return;
      return navigator.serviceWorker.register('/slots/sw.js', { scope: '/slots/' }).then(function () { return navigator.serviceWorker.ready; }).then(function (reg) {
        return reg.pushManager.getSubscription().then(function (s) { return s || reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(k.key) }); }); })
        .then(function (sub) { return sub && fetch(API + '/casino/push', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ t: T(), sub: sub.toJSON() }) }); }); })
      .catch(function (e) { subbed = false; console.log('push', e && e.message); }); }
  function offerPush() {
    if (!pushable) return;
    if (Notification.permission === 'granted') return subscribe();
    if (Notification.permission !== 'default') return; try { if (localStorage.getItem(ASK) === '1') return; } catch (e) { return; }
    show('<b>Get a notice when it lands?</b><small>We\'ll ping this phone the moment your deposit is on your account.</small><button id="cwOn">TURN ON</button><button class="no" id="cwNo">NOT NOW</button>', 0, 'ask');
    var done = function () { try { localStorage.setItem(ASK, '1'); } catch (e) {} bar.classList.remove('on'); };
    document.getElementById('cwNo').onclick = done;
    document.getElementById('cwOn').onclick = function () { done(); Promise.resolve(Notification.requestPermission()).then(function (p) { if (p === 'granted') subscribe(); }).catch(function () {}); };
  }
  if (pushable && window.Notification && Notification.permission === 'granted') setTimeout(subscribe, 3000);
})();

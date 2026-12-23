'use strict';
// Shared pieces of the little-kid games: voice, sounds, stars, sticker book, one-tap settings behind a times-table question,
// pull-down refresh. A game calls K.init({ key, title, emoji, levels, stickers, round }) — round() starts one round.
const $ = id => document.getElementById(id), sleep = ms => new Promise(r => setTimeout(r, ms)), rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const K = { gen: 0, started: false };
K.init = o => { K.o = o; let saved = {}; try { saved = JSON.parse(localStorage.getItem(o.key) || '{}') || {}; } catch (e) {}
  const S = K.S = Object.assign({ lvl: 0, stars: 0, total: 0, stickers: 0, voice: true, music: true }, saved); S.lvl = Math.min(o.levels.length - 1, Math.max(0, S.lvl | 0));
  document.body.insertAdjacentHTML('beforeend', `<div id="ptr">↻ Release to refresh</div><div id="start"><div class="e">${o.emoji}</div><h1>${o.title}</h1><button id="playB">▶ Play</button></div><div id="cele"></div>
  <div class="sheet" id="book"><div class="box"><h2>📒 My Sticker Book</h2><p id="bookP"></p><div id="grid"></div><button class="close" id="bookX">Back to the game</button></div></div>
  <div class="sheet" id="gate"><div class="box"><h2>Grown-ups only</h2><p id="gateQ"></p><div id="gateA"></div><button class="close" id="gateX">Back to the game</button></div></div>
  <div class="sheet" id="parent"><div class="box"><h2>Grown-ups</h2><p>Pick a level. The game moves up by itself after 5 stars.</p>${o.levels.map((l, i) => `<button data-l="${i}">${i + 1} · ${l}</button>`).join('')}<p id="stats"></p><button id="voiceB"></button><button id="musicB"></button><button id="resetB">Start over (clear stars and stickers)</button><button class="close" id="pClose">Back to the game</button><p><a href="./">All games</a></p></div></div>`);
  $('playB').onclick = () => K.begin(); $('bookB').onclick = () => K.book(); $('bookX').onclick = () => { $('book').classList.remove('on'); K.resume(); };
  $('gear').onclick = () => { K.ac(); K.hush(); const a = rnd(3, 9), b = rnd(3, 9), ans = a * b, c = new Set([ans]); while (c.size < 4) c.add(Math.max(4, ans + rnd(-9, 9)));
    $('gateQ').textContent = `${a} × ${b} = ?`; $('gateA').innerHTML = [...c].sort((x, y) => x - y).map(n => `<button data-g="${n}">${n}</button>`).join('');
    $('gateA').querySelectorAll('button').forEach(q => q.onclick = () => { $('gate').classList.remove('on'); if (+q.dataset.g === ans) K.parent(); else K.resume(); }); $('gate').classList.add('on'); };
  $('gateX').onclick = () => { $('gate').classList.remove('on'); K.resume(); }; $('pClose').onclick = () => { $('parent').classList.remove('on'); K.resume(); };
  $('voiceB').onclick = () => { S.voice = !S.voice; K.hush(); K.save(); K.parent(); }; $('musicB').onclick = () => { S.music = !S.music; K.save(); K.music(); K.parent(); };
  let sure = 0; $('resetB').onclick = () => { if (!sure) { sure = 1; $('resetB').textContent = 'Tap again to clear everything'; setTimeout(() => { sure = 0; $('resetB').textContent = 'Start over (clear stars and stickers)'; }, 3000); return; } Object.assign(S, { lvl: 0, stars: 0, total: 0, stickers: 0 }); K.save(); K.top(); K.parent(); if (K.started) K.next(); };
  document.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { S.lvl = +b.dataset.l; S.stars = 0; K.save(); K.top(); $('parent').classList.remove('on'); K.begin(); });
  let py = null, go = false; const top = $('top'); top.addEventListener('touchstart', e => { py = e.touches[0].clientY; go = false; }, { passive: true });
  top.addEventListener('touchmove', e => { if (py == null) return; const d = e.touches[0].clientY - py; go = d > 90; $('ptr').style.transform = `translate(-50%, ${Math.min(0, d - 110)}%)`; }, { passive: true });
  ['touchend', 'touchcancel'].forEach(n => top.addEventListener(n, () => { if (go && n === 'touchend') location.reload(); py = null; go = false; $('ptr').style.transform = ''; }));
  addEventListener('gesturestart', e => e.preventDefault()); document.addEventListener('contextmenu', e => e.preventDefault()); document.addEventListener('visibilitychange', () => { if (document.hidden) K.hush(); });
  K.top(); };
K.save = () => { try { localStorage.setItem(K.o.key, JSON.stringify(K.S)); } catch (e) {} };
K.paused = () => document.hidden || !!document.querySelector('.sheet.on');
K.begin = () => { K.ac(); K.started = true; if ($('start')) { $('start').remove(); K.music(); } K.next(); };
K.next = () => { K.gen++; $('cele').classList.remove('on'); K.o.round(K.gen); };
K.resume = () => { if (K.started && K.o.resume) K.o.resume(); };
K.live = g => g === K.gen; // false once a newer round has started
K.top = popped => { $('stars').innerHTML = Array.from({ length: 5 }, (_, i) => `<span class="${popped && i === K.S.stars - 1 ? 'new' : ''}">${i < K.S.stars ? '⭐' : '☆'}</span>`).join(''); };
K.parent = () => { const S = K.S; document.querySelectorAll('[data-l]').forEach(b => b.classList.toggle('on', +b.dataset.l === S.lvl)); $('stats').textContent = `Rounds finished: ${S.total} · Stickers: ${S.stickers}`; $('voiceB').textContent = 'Voice: ' + (S.voice ? 'on' : 'off'); $('musicB').textContent = 'Music: ' + (S.music ? 'on' : 'off'); $('parent').classList.add('on'); };
K.book = isNew => { const n = K.o.stickers.length, S = K.S; $('grid').innerHTML = K.o.stickers.map((s, i) => `<div class="${i < S.stickers ? '' : 'no'} ${isNew && i === S.stickers - 1 ? 'new' : ''}">${i < S.stickers ? s : '?'}</div>`).join(''); $('bookP').textContent = S.stickers ? `${Math.min(n, S.stickers)} of ${n} stickers!` : 'Get 5 stars to win your first sticker!'; $('book').classList.add('on'); };
// a finished round: cheer, star, maybe a sticker and the next level, then straight into the next round (no button to find)
K.win = async (g, big, words) => { const S = K.S; S.stars++; S.total++; K.top(true); K.save(); K.cheer(); K.confetti(); $('cele').textContent = big; $('cele').classList.add('on'); await Promise.all([K.speak(words), sleep(1500)]); if (!K.live(g)) return; $('cele').classList.remove('on');
  if (S.stars >= 5) { S.stars = 0; S.stickers++; const up = S.lvl < K.o.levels.length - 1; if (up) S.lvl++; K.save(); K.book(true); K.cheer(); await Promise.all([K.speak('Wow! Five stars! You won a sticker!'), sleep(2600)]); if (!K.live(g)) return; $('book').classList.remove('on'); K.top(); }
  while (K.paused()) { await sleep(300); if (!K.live(g)) return; } K.next(); };
K.confetti = () => { const C = ['#ff6a3d', '#ffc83d', '#2bb34a', '#3d8bff', '#ff5fa2']; for (let i = 0; i < 40; i++) { const d = document.createElement('i'); d.className = 'conf'; d.style.cssText = `left:${Math.random() * 100}vw;background:${C[i % 5]};animation-delay:${Math.random() * .5}s`; document.body.appendChild(d); setTimeout(() => d.remove(), 2700); } };
// voice = the device's own speaking voice
let VOICE = null; const TTS = 'speechSynthesis' in window; const pickVoice = () => { const v = speechSynthesis.getVoices().filter(x => /^en/i.test(x.lang)); VOICE = v.find(x => /samantha|ava|allison|susan|zira|jenny|aria|female|google us english/i.test(x.name)) || v[0] || null; }; if (TTS) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
let sayN = 0; K.hush = () => { sayN++; if (TTS) speechSynthesis.cancel(); };
K.speak = t => new Promise(res => { K.hush(); const me = sayN; if (!K.S.voice || !TTS) return setTimeout(res, 200 + t.length * 30); const u = new SpeechSynthesisUtterance(t); if (VOICE) u.voice = VOICE; u.rate = .88; u.pitch = 1.2; u.onend = u.onerror = () => res(); setTimeout(res, 1200 + t.length * 85); setTimeout(() => { if (me === sayN) speechSynthesis.speak(u); else res(); }, 50); });
let AC = null; K.ac = () => { if (!AC) try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} if (AC && AC.state !== 'running') AC.resume().catch(() => {}); return AC; };
K.tone = (f1, f2, d, type, v, at) => { const C = K.ac(); if (!C) return; const t = C.currentTime + (at || 0), o = C.createOscillator(), g = C.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(v || .2, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(C.destination); o.start(t); o.stop(t + d); };
K.cheer = () => [523, 659, 784, 1046, 1318].forEach((f, i) => K.tone(f, f, .3, 'triangle', .15, i * .1));
let mT = 0; K.music = () => { clearInterval(mT); if (!K.S.music) return; let i = 0; mT = setInterval(() => { const f = K.o.tune[i++ % K.o.tune.length]; if (f && !K.paused()) K.tone(f, f, .32, 'triangle', .03); }, 400); };

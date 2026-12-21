// Frontier 21 live dealer (Dec 20 2026, Steve: "build me a live dealer for the blackjack game", then his screen recording of a
// live-dealer stream: "Like this look. Including the table."). She is a fictional dealer made in Canva (picture + one locked-camera
// clip cut into pieces): the whole table screen is her camera, and the game's own cards are drawn on her felt.
// Two <video> layers: #vIdle loops her waiting; #vAct plays one moment over it and fades out when done. Videos are muted (phones only
// autoplay muted video); her voice plays through the game's own sound (blackjack.js ac() / PREF.snd), so the sound switch covers her.
'use strict';
const DEALER = (() => {
  const B = 'art/dealer/', CLIPS = true; // CLIPS: true once the Canva clips are cut into art/dealer (until then she shows as a still)
  // a moment: video, optional voice line, rank (a bigger moment replaces a smaller one that is still playing)
  const M = { greet: { v: 'greet.mp4', a: 'greet.mp3', r: 1 }, deal: { v: 'deal.mp4', a: 'deal.mp3', r: 2 },
    bj: { v: 'bj.mp4', a: 'bj.mp3', r: 3 }, win: { v: 'win.mp4', r: 3 }, house: { v: 'house.mp4', r: 3 } };
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches || (navigator.connection && navigator.connection.saveData);
  let vI = null, vA = null, cur = null, lastGreet = 0, voices = {}, endT = 0;
  function init() { vI = document.getElementById('vIdle'); vA = document.getElementById('vAct'); if (!CLIPS && vI) vI.parentNode.classList.add('still'); if (!vI || still || !CLIPS) return;
    vI.src = B + 'idle.mp4?v=2'; vI.play().catch(() => {});
    vA.addEventListener('ended', done); vA.addEventListener('error', done);
    document.addEventListener('visibilitychange', () => { if (document.hidden) { vI.pause(); vA.pause(); } else vI.play().catch(() => {}); });
    // keep the idle loop alive: iOS pauses video after interruptions; the first tap anywhere restarts it
    addEventListener('pointerdown', () => { if (vI.paused && !document.hidden) vI.play().catch(() => {}); }, { passive: true });
    Object.values(M).forEach(m => { const l = document.createElement('link'); l.rel = 'prefetch'; l.href = B + m.v; document.head.appendChild(l); }); }
  function done() { clearTimeout(endT); vA.classList.remove('on'); cur = null; }
  async function voice(f) { if (typeof PREF === 'undefined' || !PREF.snd || typeof ac !== 'function') return; const C = ac(); if (!C || C.state !== 'running') return;
    try { if (!voices[f]) voices[f] = fetch(B + f).then(r => r.arrayBuffer()).then(b => C.decodeAudioData(b)); const buf = await voices[f];
      const s = C.createBufferSource(), g = C.createGain(); g.gain.value = 0.9; s.buffer = buf; s.connect(g); g.connect(C.destination); s.start(); } catch (e) { delete voices[f]; } }
  // say('greet' | 'deal' | 'bj' | 'win' | 'house')
  function say(k) { const m = M[k]; if (!m || !vA || still || !CLIPS) return;
    if (k === 'greet') { if (Date.now() - lastGreet < 40e3) return; lastGreet = Date.now(); }
    if (cur && M[cur].r > m.r) return; cur = k;
    vA.src = B + m.v; vA.currentTime = 0;
    vA.play().then(() => { vA.classList.add('on'); if (m.a) voice(m.a); clearTimeout(endT); endT = setTimeout(done, 6000); }).catch(done); }
  // ---------- her voice (Dec 20 2026, Steve: "know the numbers"): the phone's own speech, a woman's voice when the phone has one ----------
  let V = null; const PICK = ['Samantha', 'Ava', 'Allison', 'Susan', 'Aria', 'Jenny', 'Zira', 'Google US English', 'Karen', 'Moira', 'Tessa', 'Victoria', 'Serena', 'Female'];
  function voicePick() { if (!window.speechSynthesis) return; const vs = speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang)); if (!vs.length) return;
    for (const n of PICK) { const v = vs.find(x => x.name.includes(n)); if (v) { V = v; return; } } V = vs.find(v => /en-US/i.test(v.lang)) || vs[0]; }
  if (window.speechSynthesis) { voicePick(); speechSynthesis.addEventListener && speechSynthesis.addEventListener('voiceschanged', voicePick); }
  let unlocked = false; addEventListener('pointerdown', () => { if (unlocked || !window.speechSynthesis) return; unlocked = true; try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } catch (e) {} }, { passive: true });
  let bubT = 0;
  function bubble(t) { const b = document.getElementById('bubble'); if (!b) return; b.textContent = t; b.classList.add('on'); clearTimeout(bubT); bubT = setTimeout(() => b.classList.remove('on'), Math.max(2200, t.length * 70)); }
  // talk(text): she says it (sound on + her voice on) and it shows in her speech bubble either way
  function talk(t, quiet) { if (!t) return; bubble(t); if (quiet || typeof PREF === 'undefined' || !PREF.snd || !PREF.voice || !window.speechSynthesis) return;
    const go = () => { try { const u = new SpeechSynthesisUtterance(t); if (V) u.voice = V; u.lang = V ? V.lang : 'en-US'; u.rate = 1.04; u.pitch = 1.08; speechSynthesis.speak(u); } catch (e) {} };
    try { if (speechSynthesis.speaking || speechSynthesis.pending) { speechSynthesis.cancel(); setTimeout(go, 90); } else go(); } catch (e) {} }
  return { init, say, talk, get clips() { return CLIPS && !still; } };
})();
// ---------- what she knows: totals, the book play, the rules (dealer.js uses the page's own st / total / PREF) ----------
const DLR = (() => {
  const up = R => R && R.dealer && R.dealer[0] && R.dealer[0] !== '??' ? R.dealer[0] : null;
  const cardWord = c => ({ A: 'an ace', T: 'a 10', J: 'a jack', Q: 'a queen', K: 'a king', 8: 'an 8' })[c[0]] || 'a ' + c[0];
  const upVal = c => c[0] === 'A' ? 11 : 'TJQK'.includes(c[0]) ? 10 : +c[0];
  const totWord = cards => { const t = total(cards); if (cards.length === 2 && t.t === 21) return 'blackjack'; return (t.soft && t.t < 21 ? 'soft ' : '') + t.t; };
  const mine = R => !R ? [] : R.hands.map((h, j) => j).filter(j => !st.code || R.hands[j].seat === (st.table && st.table.you));
  const curHand = R => { if (!R) return null; const m = mine(R); if (R.phase === 'play' && m.includes(R.cur)) return R.hands[R.cur]; return m.length ? R.hands[m[0]] : null; };
  // multi-deck basic strategy (double after split); the server's own book play wins when it sent one
  function book(h, R) { const c = h.cards, d = upVal(up(R)), t = total(c), two = c.length === 2, can = a => !st.can.length || st.can.includes(a), h17 = st.rules && st.rules.h17;
    const dbl = alt => two && can('double') ? 'double' : alt;
    if (two && c[0][0] === c[1][0] || two && 'TJQK'.includes(c[0][0]) && 'TJQK'.includes(c[1][0])) { const v = upVal(c[0]); let sp = false;
      if (v === 11 || v === 8) sp = true; else if (v === 9) sp = d <= 9 && d !== 7; else if (v === 7) sp = d <= 7; else if (v === 6) sp = d <= 6; else if (v === 4) sp = d === 5 || d === 6; else if (v === 2 || v === 3) sp = d <= 7;
      if (sp && can('split')) return 'split'; }
    if (two && can('surrender') && !t.soft && (t.t === 16 && d >= 9 || t.t === 15 && d === 10)) return 'surrender';
    if (t.soft && t.t < 21) { const t2 = t.t; if (t2 >= 19) return t2 === 19 && d === 6 && h17 ? dbl('stand') : 'stand';
      if (t2 === 18) return d <= 6 ? dbl('stand') : d <= 8 ? 'stand' : 'hit'; if (t2 === 17) return d >= 3 && d <= 6 ? dbl('hit') : 'hit';
      if (t2 >= 15) return d >= 4 && d <= 6 ? dbl('hit') : 'hit'; return d >= 5 && d <= 6 ? dbl('hit') : 'hit'; }
    const x = t.t; if (x >= 17) return 'stand'; if (x >= 13) return d <= 6 ? 'stand' : 'hit'; if (x === 12) return d >= 4 && d <= 6 ? 'stand' : 'hit';
    if (x === 11) return d === 11 && !h17 ? 'hit' : dbl('hit'); if (x === 10) return d <= 9 ? dbl('hit') : 'hit'; if (x === 9) return d >= 3 && d <= 6 ? dbl('hit') : 'hit'; return 'hit'; }
  const say1 = { hit: 'Hit', stand: 'Stand', double: 'Double down', split: 'Split them', surrender: 'Surrender' };
  function bookLine() { const R = st.round, h = curHand(R); if (!R || R.phase !== 'play' || !h || !up(R)) return "Ask me when it's your turn and I'll tell you the book play.";
    const a = (!st.code && st.book) || book(h, R), t = total(h.cards);
    const why = { hit: t.t <= 11 ? "you can't bust with one more card" : 'my ' + upVal(up(R)) + " is strong, so you need more", stand: upVal(up(R)) <= 6 ? "let me take the risk of busting" : 'you have enough', double: "you're in great shape for one more card", split: 'two hands are better than this one', surrender: 'save half your bet on this one' }[a];
    return `${say1[a]}. You have ${totWord(h.cards)} against my ${cardWord(up(R)).replace(/^an? /, '')}, ${why}.`; }
  // ---------- calling the game ----------
  let last = '';
  function call(R) { if (!R) return; const h = curHand(R), u = up(R), key = R.phase + '|' + R.cur + '|' + (h ? h.cards.length : 0) + '|' + R.dealer.length;
    if (key === last) return; last = key;
    if (R.phase === 'insurance') return DEALER.talk(h && total(h.cards).t === 21 ? 'Even money?' : 'Insurance?');
    if (R.phase === 'play' && h && (!st.code || (st.table && st.table.turn === st.table.you))) { const t = total(h.cards);
      if (t.t > 21) return DEALER.talk('Bust.');
      return DEALER.talk(h.cards.length === 2 && !h.split ? `You have ${totWord(h.cards)}. I show ${cardWord(u)}.` : totWord(h.cards) + '.'); } }
  function result(R, net) { if (!R) return; const dt = R.dealerTotal, bj = mine(R).some(j => R.hands[j].result === 'blackjack');
    const d = R.dealerBJ ? 'I have blackjack.' : dt > 21 ? 'Dealer busts!' : dt ? `Dealer has ${dt}.` : '';
    DEALER.talk(d + ' ' + (bj ? (DEALER.clips ? '' : 'Blackjack! Nice.') : net > 0 ? 'You win!' : net === 0 ? 'Push.' : 'Sorry, house wins.')); last = ''; }
  // ---------- questions ----------
  function answer(q) { q = String(q || '').toLowerCase(); const R = st.round, h = curHand(R), u = up(R), rules = st.rules || { bjPays: '3:2', h17: false, decks: 6 };
    const has = (...w) => w.some(x => q.includes(x));
    if (has('insurance', 'even money')) return 'The book says no insurance. It loses money in the long run unless you count cards.';
    if (has('split') && /\b(8|8s|eights?)\b/.test(q)) return 'Always split eights. Sixteen is the worst hand in the game.';
    if (has('split') && /\b(a|aces?|as)\b/.test(q) && has('ace')) return 'Always split aces.';
    if (has('split') && /\b(10|10s|tens?|face|kings?|queens?|jacks?)\b/.test(q)) return 'Never split tens. Twenty is a great hand, keep it.';
    if (has('hit', 'stand', 'what should', 'what do i do', 'double', 'surrender', 'split', 'book', 'play this', 'take a card', 'stay')) {
      if (R && R.phase === 'play' && h) return bookLine();
      if (has('double')) return 'Double on 11, on 10 unless I show a 10 or an ace, and on 9 when I show 3 through 6.';
      if (has('split')) return 'Always split aces and eights. Never split tens or fives.';
      return "Ask me when it's your turn and I'll tell you the book play."; }
    if (has('what do i have', 'my total', 'my hand', 'what i have', 'what have i', 'how much do i have', 'my count')) return h ? `You have ${totWord(h.cards)}.` : 'No cards yet. Put a bet down and hit DEAL.';
    if (has('you show', 'your card', 'dealer have', 'dealer show', 'do you have', 'you got', 'your hand', 'up card', 'upcard')) return !R ? "I don't have any cards yet." : R.phase === 'done' && R.dealerTotal ? `I finished with ${R.dealerTotal > 21 ? 'a bust' : R.dealerTotal}.` : u ? `I'm showing ${cardWord(u)}.` : 'Nothing yet.';
    if (has('soft')) return 'A soft hand has an ace counted as 11. One more card can never bust it.';
    if (has('pay', 'payout')) return `Blackjack pays ${rules.bjPays.replace(':', ' to ')}, a win pays even money, and insurance pays 2 to 1.`;
    if (has('odds', 'edge', 'chance', 'win rate')) return rules.bjPays === '3:2' ? 'Play the book and the house edge is only about half a percent.' : 'Play the book and the house edge is about two percent here.';
    if (has('deck', 'shoe', 'shuffle')) return st.shoe ? `${(st.shoe.left / 52).toFixed(1)} decks are left in the shoe.` : `We deal from a ${rules.decks}-deck shoe.`;
    if (has('count')) return 'Turn on the count trainer in the menu and the count shows on the table.';
    if (has('rule', 'how do i play', 'how to play')) return `Beat my hand without going over 21. I ${rules.h17 ? 'hit' : 'stand on all'} soft 17s.`;
    if (has('hello', 'hi ', 'hey', 'how are you')) return 'Hi! Glad you sat down at my table. Good luck!';
    if (has('name', 'who are you')) return "I'm your dealer here at Frontier 21.";
    return 'I can tell you the book play, your total, my card, the pays and the rules. Try: should I hit?'; }
  function ask(q) { const a = answer(q); DEALER.talk(a); return a; }
  return { call, result, answer, ask, book };
})();
DEALER.init();

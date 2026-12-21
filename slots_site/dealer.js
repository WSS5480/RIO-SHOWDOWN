// Frontier 21 live dealer (Dec 20 2026, Steve: "build me a live dealer for the blackjack game", then his screen recording of a
// live-dealer stream: "Like this look. Including the table."). She is a fictional dealer made in Canva (picture + one locked-camera
// clip cut into pieces): the whole table screen is her camera, and the game's own cards are drawn on her felt.
// Two <video> layers: #vIdle loops her waiting; #vAct plays one moment over it and fades out when done. Videos are muted (phones only
// autoplay muted video); her voice plays through the game's own sound (blackjack.js ac() / PREF.snd), so the sound switch covers her.
'use strict';
// Dec 20 2026 (Steve: "Only use her voice not the computer voice. Need to automate her"): she only ever speaks with her own
// recorded voice. Every word the game needs was recorded as Canva video of her saying it (art/dealer/w*.mp4 + .mp3, cut points in
// art/dealer/words.json); speak(['you_have','15','i_show','10']) plays those words in a row with her lips moving. Anything she
// has no recording for shows only in her speech bubble.
const DEALER = (() => {
  const B = 'art/dealer/', CLIPS = true;
  const M = { greet: { v: 'greet.mp4', a: 'greet.mp3' }, deal: { v: 'deal.mp4', a: 'deal.mp3' }, bj: { v: 'bj.mp4?v=2', a: 'bj.mp3?v=2' }, win: { v: 'win.mp4' }, house: { v: 'house.mp4' } };
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches || (navigator.connection && navigator.connection.saveData);
  let vI = null, vA = null, W = null, wv = {}, lastGreet = 0, gen = 0;
  const bufs = {}; // audio file -> Promise<AudioBuffer>
  const on = () => CLIPS && !still && vI;
  const audioOK = () => typeof PREF !== 'undefined' && PREF.snd && PREF.voice;
  function buf(f) { const C = typeof ac === 'function' && ac(); if (!C) return Promise.resolve(null);
    if (!bufs[f]) bufs[f] = fetch(B + f).then(r => r.arrayBuffer()).then(x => C.decodeAudioData(x)).catch(() => { delete bufs[f]; return null; }); return bufs[f]; }
  function playAudio(f, from, dur) { if (!audioOK()) return Promise.resolve(); return buf(f).then(b => { const C = ac(); if (!b || !C || C.state !== 'running') return;
    const s = C.createBufferSource(), g = C.createGain(); g.gain.value = 1; s.buffer = b; s.connect(g); g.connect(C.destination); s.start(0, from || 0, dur || undefined); }); }
  function init() { vI = document.getElementById('vIdle'); vA = document.getElementById('vAct'); if (!vI || still || !CLIPS) { if (vI) vI.parentNode.classList.add('still'); vI = null; return; }
    vI.src = B + 'idle.mp4?v=2'; vI.play().catch(() => {});
    document.addEventListener('visibilitychange', () => { if (document.hidden) { vI.pause(); vA.pause(); } else vI.play().catch(() => {}); });
    addEventListener('pointerdown', () => { if (vI.paused && !document.hidden) vI.play().catch(() => {}); }, { passive: true });
    fetch(B + 'words.json?v=3').then(r => r.json()).then(j => { W = j; // one hidden video per recording, ready to seek
      Object.keys(j.files || {}).forEach(f => { const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto'; v.className = 'wv'; v.src = B + f + '.mp4'; vI.parentNode.insertBefore(v, vA); wv[f] = v; }); }).catch(() => {}); }
  // ---- one queue: reaction clips and spoken words take turns, so she never does two things at once ----
  let Q = [], busy = false;
  function run() { if (busy || !Q.length) return; busy = true; const job = Q.shift(), g = gen; job().catch(() => {}).then(() => { busy = false; if (g === gen) run(); }); }
  const push = f => { Q.push(f); run(); };
  function clip(k) { const m = M[k]; return () => new Promise(res => { if (!on()) return res(); vA.src = B + m.v; vA.currentTime = 0;
    const end = () => { vA.classList.remove('on'); vA.onended = null; clearTimeout(t); res(); }, t = setTimeout(end, 5000);
    vA.onended = end; vA.play().then(() => { vA.classList.add('on'); if (m.a) playAudio(m.a); }).catch(end); }); }
  // a word: seek her recording to it, show that video, play the same slice of her voice
  function word(key) { return new Promise(res => { const w = W && W.words[key]; if (!w) return res(); const v = wv[w.f];
    const dur = w.e - w.s, show = !!(v && on());
    const go = () => { if (show) { v.classList.add('on'); v.play().catch(() => {}); } playAudio(w.f + '.mp3', w.s, dur); setTimeout(() => { if (show) { v.pause(); v.classList.remove('on'); } res(); }, dur * 1000 + 40); };
    if (!show) return go(); v.pause(); if (Math.abs(v.currentTime - w.s) < 0.02) return go(); let done = false; const ok = () => { if (done) return; done = true; v.removeEventListener('seeked', ok); go(); };
    v.addEventListener('seeked', ok); setTimeout(ok, 350); v.currentTime = w.s; }); }
  function words(keys) { return async () => { for (const k of keys) { await word(k); await new Promise(r => setTimeout(r, 70)); } }; }
  // say(clip): a reaction (greet at most every 40 s); 'deal' clears anything still waiting
  function say(k) { if (!M[k]) return; if (k === 'greet') { if (Date.now() - lastGreet < 90e3) return; lastGreet = Date.now(); }
    if (k === 'deal') { Q = []; gen++; busy = false; } push(clip(k)); }
  let bubT = 0;
  function bubble(t) { const b = document.getElementById('bubble'); if (!b || !t) return; b.textContent = t; b.classList.add('on'); clearTimeout(bubT); bubT = setTimeout(() => b.classList.remove('on'), Math.max(2200, t.length * 70)); }
  // speak(keys, text): her recorded words out loud (lips moving), the text in her bubble
  // speak([key]): one whole line from one take (Dec 20 2026, Steve: choppy / slow / "Fewer, smoother lines"): never stitched,
  // never queued behind old lines, no bubble over her face
  function speak(keys) { if (!keys || !keys.length) return; Q = Q.filter(f => !f.line); const f = words([keys[0]]); f.line = true; push(f); }
  // unlock the phone's sound on the first tap (her voice goes through the game's own sound)
  addEventListener('pointerdown', () => { try { typeof ac === 'function' && ac(); } catch (e) {} }, { passive: true });
  // seq([{ k, clip?, j? }]): results one by one (Dec 20 2026, Steve: "Should speak to each win unless it is for the entire table
  // like dealer busts. To each player"); while a line plays, that player's hand (.ph[data-j]) lights up
  function seq(items) { if (!items.length) return; Q = []; gen++; busy = false;
    items.forEach(it => { const lit = on => { const e = it.j == null ? null : document.querySelector(`.ph[data-j="${it.j}"]`); if (e) e.classList.toggle('call', on); };
      const f = it.clip ? clip(it.k) : words([it.k]); push(() => { lit(true); return f().then(() => { lit(false); return new Promise(r => setTimeout(r, 160)); }); }); }); }
  return { init, say, speak, seq, bubble, get clips() { return !!on(); }, get ready() { return !!W; } };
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
    const why = { hit: t.t <= 11 || (t.soft && t.t < 21) ? "you can't bust with one more card" : upVal(up(R)) >= 7 ? 'my ' + (up(R)[0] === 'A' ? 'ace' : upVal(up(R))) + " is strong, so you need more" : 'the book takes one more card here', stand: upVal(up(R)) <= 6 ? "let me take the risk of busting" : 'you have enough', double: "you're in great shape for one more card", split: 'two hands are better than this one', surrender: 'save half your bet on this one' }[a];
    return `${say1[a]}. You have ${totWord(h.cards)} against my ${cardWord(up(R)).replace(/^an? /, '')}, ${why}.`; }
  // her recorded words: '2'..'21', 'ace', 'blackjack', 'you_have', 'i_show', 'dealer_has', 'hit', 'stand', 'double_down', 'split',
  // 'bust', 'dealer_busts', 'you_win', 'push', 'insurance', 'even_money', 'sorry_house_wins'
  const nk = cards => { const t = total(cards); return cards.length === 2 && t.t === 21 ? 'blackjack' : String(t.t); };
  const ck = c => c[0] === 'A' ? 'ace' : String(upVal(c));
  const vk = { hit: 'hit', stand: 'stand', double: 'double_down', split: 'split' };
  // ---------- calling the game ----------
  let last = '';
  function call(R) { if (!R) return; const h = curHand(R), u = up(R), key = R.phase + '|' + R.cur + '|' + (h ? h.cards.length : 0) + '|' + R.dealer.length;
    if (key === last) return; last = key;
    if (R.phase === 'insurance') { const em = h && total(h.cards).t === 21; return DEALER.speak([em ? 'even_money' : 'insurance']); }
    if (R.phase === 'play' && h && total(h.cards).t > 21 && (!st.code || (st.table && st.table.turn === st.table.you))) return DEALER.speak(['bust']); }
  // results, player by player: a table-wide call once (dealer busts), then each hand's own line in seat order
  function result(R) { if (!R) return; last = ''; const H = R.hands.map((h, j) => ({ h, j })), items = [];
    const bust = R.dealerTotal > 21 && !R.dealerBJ;
    if (bust) items.push({ k: 'dealer_busts' });
    H.forEach(({ h, j }) => { if (h.result === 'blackjack') items.push({ k: 'bj', clip: true, j });
      else if (h.result === 'win' && !bust) items.push({ k: 'you_win', j }); else if (h.result === 'push') items.push({ k: 'push', j }); });
    if (!items.length && H.some(x => x.h.result === 'lose' || x.h.result === 'bust' || x.h.result === 'surrender')) items.push({ k: 'house', clip: true });
    DEALER.seq(items); }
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
  // what she says out loud for an answer (her recorded words only); the full answer is in her bubble
  function keysFor(q, a) { const R = st.round, h = curHand(R), u = up(R); q = String(q || '').toLowerCase();
    const v = Object.keys(vk).find(x => a.startsWith({ hit: 'Hit', stand: 'Stand', double: 'Double down', split: 'Split' }[x])); if (v) return [vk[v]];
    if (/^You have/.test(a) && h) return ['you_have', nk(h.cards)];
    if (/^I'm showing/.test(a) && u) return ['i_show', ck(u)];
    if (/^The book says no insurance/.test(a)) return []; return []; }
  function ask(q) { const a = answer(q), k = keysFor(q, a); if (k.length === 1) DEALER.speak(k); return a; }
  return { call, result, answer, ask, book };
})();
DEALER.init();

// Frontier 21 live dealer (Dec 20 2026, Steve: "build me a live dealer for the blackjack game", then his screen recording of a
// live-dealer stream: "Like this look. Including the table."). She is a fictional dealer made in Canva (picture + one locked-camera
// clip cut into pieces): the whole table screen is her camera, and the game's own cards are drawn on her felt.
// Two <video> layers: #vIdle loops her waiting; #vAct plays one moment over it and fades out when done. Videos are muted (phones only
// autoplay muted video); her voice plays through the game's own sound (blackjack.js ac() / PREF.snd), so the sound switch covers her.
'use strict';
const DEALER = (() => {
  const B = 'art/dealer/', CLIPS = false; // CLIPS: true once the Canva clips are cut into art/dealer (until then she shows as a still)
  // a moment: video, optional voice line, rank (a bigger moment replaces a smaller one that is still playing)
  const M = { greet: { v: 'greet.mp4', a: 'greet.mp3', r: 1 }, deal: { v: 'deal.mp4', a: 'deal.mp3', r: 2 },
    bj: { v: 'bj.mp4', a: 'bj.mp3', r: 3 }, win: { v: 'win.mp4', r: 3 }, house: { v: 'house.mp4', a: 'house.mp3', r: 3 } };
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches || (navigator.connection && navigator.connection.saveData);
  let vI = null, vA = null, cur = null, lastGreet = 0, voices = {}, endT = 0;
  function init() { vI = document.getElementById('vIdle'); vA = document.getElementById('vAct'); if (!CLIPS && vI) vI.parentNode.classList.add('still'); if (!vI || still || !CLIPS) return;
    vI.src = B + 'idle.mp4'; vI.play().catch(() => {});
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
  return { init, say };
})();
DEALER.init();

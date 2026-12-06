// node capnext.js shots [w h]   -> shots/cap-<w>-NN-*.png at DPR 2, frame-stepped, auto-played match vs the bot
// node capnext.js video [w h]   -> shots/next-match-<w>.webm, a full match recorded frame by frame at 30 fps (smooth even on a slow box)
// node capnext.js highlight [w h] -> shots/next-highlight-<w>.webm, ~50 s: crowded fight, Rally, Wagon, two towers falling, result
// Serves dist/ through Playwright routing. Frame stepping: the page's real loop is paused and advanced 1/30 s per frame.
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const mode = process.argv[2] || 'shots', num = process.argv.slice(3).filter(a => /^\d+$/.test(a));
const VW = +num[0] || 390, VH = +num[1] || 844, HL = mode === 'highlight', VIDEO = mode === 'video' || HL;
const OUT = path.join(__dirname, 'shots'); fs.mkdirSync(OUT, { recursive: true });
const MIME = { '.html': 'text/html', '.js': 'application/javascript', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.mp3': 'audio/mpeg', '.json': 'application/json' };
(async () => {
  const b = await chromium.launch({ args: ['--enable-webgl', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ viewport: { width: VW, height: VH }, deviceScaleFactor: VIDEO ? 1 : 2, hasTouch: true });
  await ctx.route('http://rio.local/**', r => {
    let u = new URL(r.request().url()).pathname; if (u.endsWith('/')) u += 'index.html';
    const f = path.join(__dirname, 'dist', decodeURIComponent(u));
    if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: 'nf' });
    r.fulfill({ status: 200, body: fs.readFileSync(f), headers: { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' } });
  });
  const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('http://rio.local/next/' + (process.env.QS || ''));
  await p.waitForFunction(() => window.__rs && window.__rs.phase() === 'title', null, { timeout: 30000 });
  const adv = (n) => p.evaluate(n => window.__rs.advance(n, 0, true), n);
  let fr = 0, sn = 0; const FR = '/tmp/rio-frames';
  if (VIDEO) { fs.rmSync(FR, { recursive: true, force: true }); fs.mkdirSync(FR); }
  const frame = async () => { if (VIDEO) await p.screenshot({ path: FR + '/' + String(fr++).padStart(5, '0') + '.jpg', type: 'jpeg', quality: 82 }); };
  const shot = async (name) => { await p.screenshot({ path: path.join(OUT, 'cap-' + VW + '-' + String(++sn).padStart(2, '0') + '-' + name + '.png') }); console.log('shot', name); };
  if (VIDEO) { (await p.evaluate(() => window.__rs.grab(45, 0.85))).forEach(d => fs.writeFileSync(FR + '/' + String(fr++).padStart(5, '0') + '.jpg', Buffer.from(d.split(',')[1], 'base64'))); } else for (let i = 0; i < 50; i++) await adv(1);
  if (!VIDEO) await shot('title');
  await p.evaluate(() => { const s = window.__rs.scene; window.__rs.tap(s.fightB.x, s.fightB.y); window.__rs.auto(true); });
  const want = { countdown: 1 }, got = {}; let prev = await p.evaluate(() => window.__rs.evc()), t = 0, guard = 0, after = -1, crowdDone = false, dragShot = false, spawnShot = 0;
  if (VIDEO) { // fast path: grab frames straight from the canvas, 15 per round trip
    let after = -1;
    while (fr < 9000) {
      const imgs = await p.evaluate(() => window.__rs.grab(15, 0.85));
      imgs.forEach(d => fs.writeFileSync(FR + '/' + String(fr++).padStart(5, '0') + '.jpg', Buffer.from(d.split(',')[1], 'base64')));
      if (HL) await p.evaluate(() => { const r = window.__rs, s = r.s, k = r.__hl || (r.__hl = {});
        if (s.t > 5 && !k.a) { k.a = 1; r.fill(22); }
        if (s.t > 9 && !k.w) { k.w = 1; r.wagon(); }
        if (s.t > 16 && !k.b) { k.b = 1; const t = s.ents.find(e => e.side === 1 && e.kind === 'tower'); if (t) t.hp = Math.min(t.hp, 160); r.fill(10); }
        if (s.t > 44 && !k.d) { k.d = 1; s.ents.filter(e => e.side === 1 && e.kind === 'king').forEach(e => e.hp = 0); }
        if (s.t > 30 && !k.c) { k.c = 1; s.ents.filter(e => e.side === 1 && e.kind !== 'unit' && e.kind !== 'bldg').forEach(e => e.hp = Math.min(e.hp, 150)); r.fill(12); } });
      const ph = await p.evaluate(() => window.__rs.phase());
      if (ph === 'result' && after < 0) after = fr;
      if (after >= 0 && fr - after > 150) break;
      if (fr % 900 < 15) console.log('frames', fr, 't', await p.evaluate(() => window.__rs.s.t));
    }
  }
  while (!VIDEO && guard++ < 9000) {
    await adv(3); await frame(); t += 3;
    const st = await p.evaluate(() => { const r = window.__rs, sc = r.scene; return { ph: r.phase(), ev: r.evc(), t: r.s.t, drag: !!(sc.dragging && sc.dragOnField), units: sc.vis.size, arm: sc.heroArm }; });
    if (!VIDEO) {
      if (t >= 40 && !got.countdown) { got.countdown = 1; await shot('countdown'); }
      if (st.drag && !dragShot) { dragShot = true; await shot('drag-ghost'); }
      if (st.arm && !got.arm) { got.arm = 1; await shot('rally-aim'); }
      const d = (k) => (st.ev[k] || 0) - (prev[k] || 0);
      if (d('play') > 0 && spawnShot < 1 && st.t > 3) { spawnShot++; await adv(6); await shot('spawn-drop'); }
      if (d('hero:rally') > 0 && !got.rally) { got.rally = 1; await adv(5); await shot('hero-rally'); await adv(25); await shot('rallied-troops'); }
      if (d('hero:wagon') > 0 && (got.wagon || 0) < 1) { got.wagon = 1; await adv(18); await shot('wagon-warning'); }
      if (d('boom:wagon') > 0 && !got.wboom) { got.wboom = 1; await adv(2); await shot('wagon-explosion'); }
      if (d('boom:cannon') + d('boom:barrage') + d('boom:dyna') > 0 && (got.boom || 0) < 2 && st.t > 20) { got.boom = (got.boom || 0) + 1; await adv(2); await shot('explosion'); }
      if (d('tower') > 0 && (got.tower || 0) < 2) { got.tower = (got.tower || 0) + 1; await adv(8); await shot('tower-fall'); await adv(45); await shot('tower-rubble'); }
      if (st.t > 50 && !crowdDone) { crowdDone = true; await p.evaluate(() => window.__rs.fill(34)); await adv(45); await shot('crowd-40'); }
      if (st.t > 75 && (got.mid || 0) < 1) { got.mid = 1; await shot('mid-battle'); }
      if (st.t > 110 && !got.push) { got.push = 1; await p.evaluate(() => window.__rs.hurt(1, 'tower', 0.03)); }
      if (st.t > 150 && !got.end) { got.end = 1; await p.evaluate(() => { const s = window.__rs.s; s.ents.filter(e => e.side === 1 && e.kind !== 'unit' && e.kind !== 'bldg').forEach(e => e.hp = Math.min(e.hp, 30)); }); }
    }
    prev = st.ev;
    if (st.ph === 'result' && after < 0) after = t;
    if (after >= 0 && t - after > 130) break;
    if (!VIDEO && t % 300 < 3) console.log('t', st.t, 'units', st.units);
  }
  if (!VIDEO) await shot('result');
  else {
    const out = path.join(OUT, (HL ? 'next-highlight-' : 'next-match-') + VW + '.webm');
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '30', '-i', FR + '/%05d.jpg', '-c:v', 'libvpx-vp9', '-crf', '36', '-b:v', '0', '-deadline', 'good', '-cpu-used', '5', '-row-mt', '1', '-pix_fmt', 'yuv420p', out]);
    console.log('video', out, fr, 'frames');
  }
  console.log('match t', await p.evaluate(() => window.__rs.s.t), 'winner', await p.evaluate(() => window.__rs.s.winner));
  console.log('errors:', errs.length ? errs.slice(0, 10) : 'none');
  await b.close();
})();

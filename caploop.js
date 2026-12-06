// node caploop.js [w h] [--video] -> shots/loop-<w>-NN-*.png (+ shots/loop-<w>.webm with --video)
// The town <-> Phaser battle loop, end to end, served from dist/ through Playwright routing:
// fresh start -> map -> territory 1 FIGHT -> battle (engine sped up by frame stepping) -> loot -> territory 2 open;
// reload on the result (no double pay); boss fight start; night fight; quick battle; quit mid-battle.
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const num = process.argv.slice(2).filter(a => /^\d+$/.test(a)), VW = +num[0] || 390, VH = +num[1] || 844, VIDEO = process.argv.includes('--video');
const OUT = path.join(__dirname, 'shots'); fs.mkdirSync(OUT, { recursive: true });
const MIME = { '.html': 'text/html', '.js': 'application/javascript', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.mp3': 'audio/mpeg', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };
const FR = '/tmp/rio-loop-frames';
let checks = 0, fails = 0; const ok = (c, m) => { checks++; if (!c) { fails++; console.log('FAIL', m); } else console.log('ok  ', m); };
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
  let sn = 0, fr = 0;
  if (VIDEO) { fs.rmSync(FR, { recursive: true, force: true }); fs.mkdirSync(FR); }
  const still = async (name) => { if (!VIDEO) await p.screenshot({ path: path.join(OUT, 'loop-' + VW + '-' + String(++sn).padStart(2, '0') + '-' + name + '.png') }); };
  const hold = async (n) => { if (!VIDEO) return; const buf = await p.screenshot({ type: 'jpeg', quality: 82 }); for (let i = 0; i < n; i++) fs.writeFileSync(FR + '/' + String(fr++).padStart(5, '0') + '.jpg', buf); };
  const grab = async (n) => { if (!VIDEO) { await p.evaluate(n => window.__rs.advance(n, 0, true), n); return; } for (let k = 0; k < n; k += 15) { const imgs = await p.evaluate(m => window.__rs.grab(m, 0.82), Math.min(15, n - k)); imgs.forEach(d => fs.writeFileSync(FR + '/' + String(fr++).padStart(5, '0') + '.jpg', Buffer.from(d.split(',')[1], 'base64'))); } };
  const town = () => p.evaluate(() => JSON.parse(localStorage.getItem('rio-town') || 'null'));
  const res = (t) => t ? (t.res.gold + t.res.timber + t.res.cattle) : 0;
  const app = async () => { await p.waitForFunction(() => window.__rio, null, { timeout: 30000 }); await p.waitForTimeout(500); };
  const battle = async () => { await p.waitForURL(/\/next\//, { timeout: 30000 }); await p.waitForFunction(() => window.__rs && window.__rs.scene && window.__rs.scene.s, null, { timeout: 60000 }); };
  const pin = async (i) => { const P = await p.evaluate((i) => window.__rio.pins()[i], i); const bx = await p.locator('#mapC').boundingBox(); await p.mouse.click(bx.x + P.x, bx.y + P.y - 6); await p.waitForTimeout(400); };
  // play a while (bot vs our scripted player), then knock the enemy down and wait for the result screen
  const fight = async (secs, win) => {
    await p.evaluate(() => window.__rs.auto(true));
    await grab(90); await p.evaluate(() => window.__rs.fill(14)); // a crowd on both sides so the short test fight has action
    await grab(Math.round(secs * 30) - 90);
    await p.evaluate((win) => { const s = window.__rs.s; s.ents.filter(e => e.side === (win ? 1 : 0) && e.kind === 'tower').slice(0, 1).forEach(e => e.hp = 0); }, win);
    await grab(75);
    await p.evaluate((win) => { const s = window.__rs.s; s.ents.filter(e => e.side === (win ? 1 : 0) && e.kind === 'king').forEach(e => e.hp = 0); }, win);
    for (let i = 0; i < 40; i++) { await grab(30); if (await p.evaluate(() => window.__rs.phase() === 'result')) break; }
    await grab(80);
  };
  const collect = async () => { await p.evaluate(() => { const sc = window.__rs.scene; window.__rs.tap(sc.reB.x, sc.reB.y); }); await app(); await p.waitForSelector('#ovEnd.on', { timeout: 15000 }); await p.waitForTimeout(600); };

  // 1. fresh start -> map -> territory 1
  await p.goto('http://rio.local/'); await p.evaluate(() => localStorage.clear()); await p.goto('http://rio.local/'); await app();
  await p.click('#howOk'); await hold(30); await still('home');
  await p.click('#bMap'); await p.waitForTimeout(900); await hold(30); await still('map');
  await pin(0); await hold(30); await still('territory-1');
  const before = res(await town());
  await p.click('#shFight'); await p.waitForTimeout(150); await hold(10); await still('riding-out');
  await battle();
  const req1 = await p.evaluate(() => JSON.parse(localStorage.getItem('rio-match')));
  ok(req1 && req1.terr === 0 && req1.hero[0] === 'rally' && req1.hero[1] === null, 'territory 1 request: Rally, no enemy hero');
  ok(await p.evaluate(() => !window.__rs.scene.titleO && window.__rs.scene.s.hero[1] === null), 'battle starts straight away, enemy has no hero');
  await grab(36); await still('battle-intro');
  await fight(14, true); await still('battle-result');
  ok(await p.evaluate(() => JSON.parse(localStorage.getItem('rio-result')).won === true), 'battle wrote a winning result');
  await collect(); await hold(60); await still('town-loot');
  const t1 = await town(), after = res(t1);
  ok(after > before, 'loot paid: resources ' + before + ' -> ' + after);
  ok(await p.evaluate(() => /You win/.test(document.getElementById('endT').textContent) && getComputedStyle(document.getElementById('nextM')).display !== 'none'), 'result screen shows the win and "Next territory"');
  ok(t1.terr && t1.terr[0] && t1.terr[0].s >= 1, 'territory 1 held with ' + (t1.terr[0] || {}).s + ' stars');
  // reload on the result page: nothing paid twice, no stale loot screen
  await p.reload(); await app();
  ok(res(await town()) === after, 'reload on the result page: no double pay');
  ok(await p.evaluate(() => !document.getElementById('ovEnd').classList.contains('on')), 'reload: result screen not shown again');
  // browser back into the finished battle bounces straight to town
  await p.goto('http://rio.local/next/'); await p.waitForURL(u => !/\/next\//.test(u.toString()), { timeout: 15000 }); await app();
  ok(res(await town()) === after, 'opening the finished battle again goes back to town, no pay');
  await p.evaluate(() => window.__rio.openMap()); await p.waitForTimeout(800); await pin(1); await hold(30); await still('territory-2-open');
  ok(await p.evaluate(() => !!document.getElementById('shFight')), 'territory 2 unlocked (FIGHT button)');
  await p.click('#shX');

  // 2. boss fight start (territory 5) and a night fight (territory 3): unlock them in the save
  await p.evaluate(() => { const t = window.__rio.town(); for (let i = 0; i < 4; i++) t.terr[i] = { s: 2, at: Date.now() - 864e5, pa: Date.now() }; window.__rio.save(); });
  await p.goto('http://rio.local/'); await app();
  await p.evaluate(() => window.__rio.start('hard', 4)); await battle();
  ok(await p.evaluate(() => window.__rs.scene.s.hero[1] && window.__rs.scene.s.hero[1].k === 'wagon'), 'boss fight: enemy has the Dynamite Wagon');
  await grab(30); await still('boss-intro'); await grab(60);
  await p.evaluate(() => { const sc = window.__rs.scene, ev = []; sc.s.hero[1].ready = 0; window.Game.heroUse(sc.s, 1, 13.5, 8, ev); ev.forEach(sc.onEvent, sc); }); await grab(30); await still('boss-wagon'); await grab(40);
  await p.evaluate(() => { const sc = window.__rs.scene; sc.pause(); }); await grab(3);
  await p.evaluate(() => { const sc = window.__rs.scene; sc.pauseTap(sc.pRe.x, sc.pRe.y); }); await app(); await p.waitForSelector('#ovEnd.on');
  ok(await p.evaluate(() => /rode off/.test(document.getElementById('endT').textContent)), 'quit mid-battle returns as a loss');
  await hold(40); await still('quit-loss');
  await p.click('#toHome'); await p.waitForTimeout(400);
  await p.evaluate(() => window.__rio.start('medium', 2)); await battle();
  ok(await p.evaluate(() => window.__rs.scene.nightMode === true), 'night territory runs at night');
  await grab(90); await p.evaluate(() => window.__rs.fill(12)); await grab(75); await still('night-fight');
  await p.evaluate(() => { const sc = window.__rs.scene; sc.pause(); sc.pauseTap(sc.pRe.x, sc.pRe.y); }); await app();
  await p.click('#toHome'); await p.waitForTimeout(400);
  await p.evaluate(() => window.__rio.start('hard', 5)); await battle();
  ok(await p.evaluate(() => { const t = window.__rs.s.ents.find(e => e.side === 1 && e.kind === 'tower'); return t.max === Math.round(1400 * 1.3); }), 'hp1 modifier: enemy towers 1820 HP');
  await grab(30); await still('thick-walls');
  await p.evaluate(() => { const sc = window.__rs.scene; sc.pause(); sc.pauseTap(sc.pRe.x, sc.pRe.y); }); await app();
  await p.click('#toHome'); await p.waitForTimeout(400);

  // 3. quick battle from home: win and collect
  await p.goto('http://rio.local/'); await app();
  const q0 = res(await town());
  await p.click('#bPlay'); await battle();
  ok(await p.evaluate(() => JSON.parse(localStorage.getItem('rio-match')).terr === 'quick'), 'quick battle request');
  await fight(6, true); await still('quick-result'); await collect(); await hold(45); await still('quick-loot');
  ok(res(await town()) > q0, 'quick battle win pays loot');
  // quick battle quit in the first minute: no loot
  await p.click('#toHome'); await p.waitForTimeout(300); const q1 = res(await town());
  await p.click('#bPlay'); await battle(); await grab(30);
  await p.evaluate(() => { const sc = window.__rs.scene; sc.pause(); sc.pauseTap(sc.pRe.x, sc.pRe.y); }); await app(); await p.waitForSelector('#ovEnd.on');
  ok(res(await town()) === q1, 'quick battle quit in the first minute: no loot');

  if (VIDEO) { const out = path.join(OUT, 'loop-' + VW + '.webm'); execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '30', '-i', FR + '/%05d.jpg', '-c:v', 'libvpx-vp9', '-crf', '36', '-b:v', '0', '-deadline', 'good', '-cpu-used', '5', '-row-mt', '1', '-pix_fmt', 'yuv420p', out]); console.log('video', out, fr, 'frames'); }
  console.log(checks - fails + ' passed, ' + fails + ' failed');
  console.log('errors:', errs.length ? errs.slice(0, 10) : 'none');
  await b.close();
  process.exit(fails ? 1 : 0);
})();

const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 760 }, deviceScaleFactor: 2, hasTouch: true });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file:///home/claude/warlords/dist/index.html'); await p.click('#howOk'); await p.click('.chip[data-lv=easy]'); await p.screenshot({ path: 'h1.png' }); await p.click('#bPlay'); await p.waitForTimeout(800);
  const bx = await p.locator('#cv').boundingBox();
  const tap = async (i, fx, fy) => { await p.evaluate(() => { const s = window.__rio.state(); s.hand[0] = ['cannon', 'barrage', 'vaqueros', 'rifles']; s.energy[0] = 10; }); await p.waitForTimeout(150); await p.click('#hand .card:nth-child(' + i + ')'); await p.mouse.click(bx.x + bx.width * fx, bx.y + bx.height * fy); };
  await tap(1, 0.25, 0.60); await tap(3, 0.3, 0.62); await tap(4, 0.2, 0.66);
  await p.waitForTimeout(2500);
  await tap(2, 0.25, 0.27); await p.waitForTimeout(1250); await p.screenshot({ path: 'a1.png' });
  await p.waitForTimeout(700); await p.screenshot({ path: 'a2.png' });
  await p.evaluate(() => { const s = window.__rio.state(); s.ents.filter(e => e.side === 1 && e.kind === 'tower' && e.x < 9).forEach(e => e.hp = 150); });
  for (let i = 0; i < 12; i++) { await p.waitForTimeout(500); const n = await p.evaluate(() => window.__rio.state().ents.filter(e => e.side === 1 && e.kind === 'tower').length); if (n < 2) { await p.waitForTimeout(180); await p.screenshot({ path: 'a3.png' }); break; } }
  await p.click('#quit'); await p.waitForTimeout(1800); await p.click('#toHome'); await p.click('#bDeck'); await p.screenshot({ path: 'a4.png' });
  console.log('errors:', errs.length ? errs : 'none'); await b.close();
})();

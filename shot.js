const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 760 }, deviceScaleFactor: 2, hasTouch: true });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto('file:///home/claude/warlords/dist/index.html');
  await p.screenshot({ path: 'o1-how.png' });
  await p.click('#howOk'); await p.screenshot({ path: 'o2-home.png' });
  await p.click('#bDeck'); await p.screenshot({ path: 'o3-deck.png' }); await p.click('#deckBack');
  await p.click('.chip[data-lv=hard]'); await p.click('#bPlay'); await p.waitForTimeout(1500);
  // play cards by tap-select then tap field
  await p.evaluate(() => { const s = window.__rio.state(); s.hand[0] = ['cannon','barrage','vaqueros','gatling']; });
  for (let i = 0; i < 14; i++) {
    await p.click('#hand .card:nth-child(' + (1 + i % 4) + ')');
    const bx = await p.locator('#cv').boundingBox();
    await p.mouse.click(bx.x + bx.width * (i % 2 ? 0.25 : 0.75), bx.y + bx.height * 0.66);
    await p.waitForTimeout(2600);
    if (i === 3) await p.screenshot({ path: 'o4-match.png' });
    if (i === 9) await p.screenshot({ path: 'o5-match.png' });
  }
  await p.click('#hand .card:nth-child(1)'); await p.screenshot({ path: 'o6-selected.png' });
  await p.evaluate(() => { const s = window.__rio.state(); s.ents.find(e => e.side === 1 && e.kind === 'king').hp = 1; s.energy[0] = 10; });
  await p.waitForTimeout(400); await p.screenshot({ path: 'o7-late.png' });
  await p.evaluate(() => { const s = window.__rio.state(); s.ents.find(e => e.side === 1 && e.kind === 'king').hp = 0; });
  await p.waitForTimeout(2500); await p.screenshot({ path: 'o8-end.png' });
  await p.click('#toHome'); await p.click('#bRec'); await p.screenshot({ path: 'o9-rec.png' });
  console.log('errors:', errs.length ? errs : 'none'); await b.close();
})();

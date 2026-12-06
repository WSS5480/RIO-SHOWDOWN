// node shot3.js -> s3-*.png: Layer 1 screens at 390 px (town, sheets, army, map, territory, battle, loot)
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const URL = 'file://' + __dirname + '/dist/index.html';
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  const shot = async (n) => { await p.waitForTimeout(450); await p.screenshot({ path: 's3-' + n + '.png' }); };
  await p.goto(URL); await p.evaluate(() => localStorage.clear()); await p.goto(URL); await p.waitForTimeout(500);
  await p.click('#howOk'); await shot('01-home-new');
  // a town that has been played a while: some levels, an upgrade running, gold and timber waiting
  await p.evaluate(() => { const t = window.__rio.town(), n = Date.now(); t.b = { fort: 3, barracks: 3, bank: 2, sawmill: 3 }; t.res = { gold: 2150, timber: 1720, cattle: 230 }; t.prod = { bank: n - 50 * 60e3, sawmill: n - 3 * 3600e3 };
    t.cards.ranger = 3; t.cards.rifles = 2; t.cards.cannon = 2; t.got = []; t.terr[0] = { s: 3, at: n - 864e5, pa: n - 20 * 3600e3 }; t.terr[1] = { s: 2, at: n - 864e5, pa: n - 20 * 3600e3 }; t.terr[2] = { s: 1, at: n - 3600e3, pa: n - 3600e3 };
    t.job = { b: 'bank', start: n - 40e3, end: n + 80e3 }; window.__rio.save(); });
  await p.goto(URL); await p.waitForTimeout(600); await shot('02-home');
  await p.click('#bTown'); await p.waitForTimeout(700); await shot('03-town');
  const lot = async (k) => { const L = await p.evaluate((k) => { const o = window.__rio.lots(); const l = o.lots.find(x => x.k === k); return { x: l.x * o.k, y: l.y * o.k }; }, k); const bx = await p.locator('#townC').boundingBox(); await p.mouse.click(bx.x + L.x, bx.y + L.y); };
  await lot('sawmill'); await shot('04-sheet-sawmill');
  await p.click('#shX'); await lot('bank'); await shot('05-sheet-bank-upgrading');
  await p.click('#shX'); await lot('barracks'); await shot('06-sheet-barracks');
  await p.click('#shArmy'); await p.waitForTimeout(300); await shot('07-army');
  await p.click('#armyG .card:nth-child(1)'); await shot('08-card');
  await p.click('#shX'); await p.click('#armyG .card.locked'); await shot('09-card-locked');
  await p.click('#shX'); await p.click('.scr.on .rc[data-r=cattle]'); await shot('10-res-cattle');
  await p.click('#shX'); await p.click('#armyBack'); await p.waitForTimeout(300);
  // collect timber from the bubble
  const bub = await p.evaluate(() => { const o = window.__rio.lots(); const l = o.lots.find(x => x.k === 'sawmill'); return l.bub ? { x: l.bub.x * o.k, y: l.bub.y * o.k } : null; });
  if (bub) { const bx = await p.locator('#townC').boundingBox(); await p.mouse.click(bx.x + bub.x, bx.y + bub.y); await p.waitForTimeout(250); await p.screenshot({ path: 's3-11-collect.png' }); }
  await p.click('#townBack'); await p.click('#bDeck'); await shot('12-deck');
  await p.click('#deckBack'); await p.click('#bMap'); await p.waitForTimeout(700); await shot('13-map');
  const pin = async (i) => { const P = await p.evaluate((i) => window.__rio.pins()[i], i); const bx = await p.locator('#mapC').boundingBox(); await p.mouse.click(bx.x + P.x, bx.y + P.y - 6); };
  await pin(3); await shot('14-territory');
  await p.locator('#shB').evaluate(e => e.scrollTop = 999); await shot('15-territory-bottom');
  await p.click('#shX'); await pin(4); await shot('16-boss');
  await p.click('#shX'); await pin(3); await p.waitForTimeout(300); await p.click('#shFight'); await p.waitForTimeout(6000); await shot('17-battle');
  await p.evaluate(() => { const s = window.__rio.state(); s.ents.find(e => e.side === 1 && e.kind === 'king').hp = 0; }); await p.waitForTimeout(3600); await shot('18-result');
  await p.click('#toHome'); await p.waitForTimeout(700); await shot('19-map-after');
  // boss fort: first win unlocks a card
  await pin(4); await p.waitForTimeout(300); await p.click('#shFight'); await p.waitForTimeout(1500);
  await p.evaluate(() => { const s = window.__rio.state(); s.ents.filter(e => e.side === 0 && e.kind === 'tower').forEach(e => e.hp = 0); s.ents.find(e => e.side === 1 && e.kind === 'king').hp = 0; }); await p.waitForTimeout(3600); await shot('20-boss-unlock');
  // quick battle from home: small loot
  await p.click('#toHome'); await p.waitForTimeout(400); await p.click('#mapBack'); await p.click('#bPlay'); await p.waitForTimeout(1500);
  await p.evaluate(() => { const s = window.__rio.state(); s.ents.find(e => e.side === 0 && e.kind === 'king').hp = 0; }); await p.waitForTimeout(3600); await shot('21-quick-loss');
  await p.click('#toHome'); await p.waitForTimeout(400); await shot('22-home-after');
  console.log('errors:', errs.length ? errs : 'none'); await b.close();
})();

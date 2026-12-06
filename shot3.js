// node shot3.js [width height] -> s3-<w>-*.png: Layer 1 screens (town, sheets, army, map, territory, battle, loot)
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const URL = 'file://' + __dirname + '/dist/index.html';
const VW = +process.argv[2] || 390, VH = +process.argv[3] || 844, PRE = 's3-' + VW + '-';
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: VW, height: VH }, deviceScaleFactor: 2, hasTouch: true });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  const shot = async (n) => { await p.waitForTimeout(450); await p.screenshot({ path: PRE + n + '.png' }); };
  await p.goto(URL); await p.evaluate(() => localStorage.clear()); await p.goto(URL); await p.waitForTimeout(500);
  await p.click('#howOk'); await shot('01-home-new');
  // a town that has been played a while: some levels, an upgrade running, gold and timber waiting
  await p.evaluate(() => { const t = window.__rio.town(), n = Date.now(); t.b = { fort: 3, barracks: 3, bank: 2, sawmill: 3 }; t.res = { gold: 2150, timber: 1720, cattle: 230 }; t.prod = { bank: n - 50 * 60e3, sawmill: n - 3 * 3600e3 };
    t.cards.ranger = 3; t.cards.rifles = 2; t.cards.cannon = 2; t.got = []; t.terr[0] = { s: 3, at: n - 864e5, pa: n - 20 * 3600e3 }; t.terr[1] = { s: 2, at: n - 864e5, pa: n - 20 * 3600e3 }; t.terr[2] = { s: 1, at: n - 3600e3, pa: n - 3600e3 };
    t.job = { b: 'bank', start: n - 40e3, end: n + 80e3 }; window.__rio.save(); });
  await p.goto(URL); await p.waitForTimeout(600); await shot('02-home');
  await p.click('#bTown'); await p.waitForTimeout(900); await shot('03-town');
  await p.evaluate(() => { const w = document.getElementById('townWrap'); w.scrollTop = 9999; }); await shot('03b-town-bottom');
  await p.evaluate(() => { document.getElementById('townWrap').scrollTop = 0; });
  // tap a lot: scroll it into view first (short phones scroll the town)
  const lot = async (k, bub) => { const pt = await p.evaluate(([k, bub]) => { const o = window.__rio.lots(), l = o.lots.find(x => x.k === k); if (bub && !l.bub) return null; const q = bub ? l.bub : l.plank ? { x: (l.plank.x0 + l.plank.x1) / 2 + 8, y: (l.plank.y0 + l.plank.y1) / 2 } : { x: l.x, y: l.y }; const w = document.getElementById('townWrap'); w.scrollTop = Math.max(0, q.y * o.k - w.clientHeight / 2); return { x: q.x * o.k, y: q.y * o.k }; }, [k, bub]);
    if (!pt) return false; await p.waitForTimeout(150); const bx = await p.locator('#townC').boundingBox(); await p.mouse.click(bx.x + pt.x, bx.y + pt.y); return true; };
  await lot('sawmill'); await shot('04-sheet-sawmill');
  await p.click('#shX'); await lot('bank'); await shot('05-sheet-bank-upgrading');
  await p.click('#shX'); await lot('saloon'); await shot('05b-sheet-locked');
  await p.click('#shX'); await p.click('#townSub'); await shot('05c-header-drill');
  await p.click('#shX'); await lot('barracks'); await shot('06-sheet-barracks');
  await p.click('#shArmy'); await p.waitForTimeout(300); await shot('07-army');
  await p.evaluate(() => { document.getElementById('army').scrollTop = 400; }); await shot('07b-army-scrolled');
  await p.evaluate(() => { document.getElementById('army').scrollTop = 0; });
  await p.click('#armyG .card:nth-child(1)'); await shot('08-card');
  await p.click('#shX'); await p.click('#armyG .card.locked'); await shot('09-card-locked');
  await p.click('#shX'); const up = await p.$('#armyNote [data-l=up]'); if (up) { await up.click(); await shot('09b-can-upgrade'); await p.click('#shX'); }
  await p.click('.scr.on .rc[data-r=cattle]'); await shot('10-res-cattle');
  await p.click('#shX'); await p.click('#armyBack'); await p.waitForTimeout(300);
  if (await lot('sawmill', true)) { await p.waitForTimeout(250); await p.screenshot({ path: PRE + '11-collect.png' }); }
  await p.click('#townBack'); await p.click('#bDeck'); await shot('12-deck');
  await p.click('#deckBack'); await p.click('#bMap'); await p.waitForTimeout(900); await shot('13-map');
  await p.click('#mapSub'); await shot('13b-map-list'); await p.click('#shX');
  await p.click('#payB .pt'); await shot('13c-pay-list'); await p.click('#shX');
  const pin = async (i) => { const P = await p.evaluate((i) => window.__rio.pins()[i], i); const bx = await p.locator('#mapC').boundingBox(); await p.mouse.click(bx.x + P.x, bx.y + P.y - 6); };
  await pin(3); await shot('14-territory');
  await p.locator('#shB').evaluate(e => e.scrollTop = 999); await shot('15-territory-bottom');
  await p.click('#shX'); await pin(4); await shot('16-boss');
  await p.click('#shX'); await pin(3); await p.waitForTimeout(300); await p.click('#shFight'); await p.waitForTimeout(2500);
  // put soldiers on both sides of the river so the painted figures show
  await p.evaluate(() => { const s = window.__rio.state(); for (let r = 0; r < 4; r++) { s.energy[0] = 10; for (let i = 0; i < 4; i++) { const k = s.hand[0][i]; if (Game.CARDS[k].type === 'spell') continue; Game.play(s, 0, i, 4 + i * 3.2, 22 + (r % 2) * 2.5); } } s.energy[1] = 10; });
  await p.waitForTimeout(5000); await shot('17-battle');
  await p.waitForTimeout(2500); await shot('17b-battle-later');
  await p.evaluate(() => { const s = window.__rio.state(); s.ents.find(e => e.side === 1 && e.kind === 'king').hp = 0; }); await p.waitForTimeout(3600); await shot('18-result');
  await p.click('#toHome'); await p.waitForTimeout(700); await shot('19-map-after');
  // boss fort: first win unlocks a card (and settles the land's pay)
  await p.evaluate(() => { const t = window.__rio.town(), n = Date.now(); t.terr.forEach(r => { if (r && r.s) r.pa = n - 30 * 3600e3; }); window.__rio.save(); });
  await pin(4); await p.waitForTimeout(300); await p.click('#shFight'); await p.waitForTimeout(1500);
  await p.evaluate(() => { const s = window.__rio.state(); s.ents.filter(e => e.side === 0 && e.kind === 'tower').forEach(e => e.hp = 0); s.ents.find(e => e.side === 1 && e.kind === 'king').hp = 0; }); await p.waitForTimeout(3600); await shot('20-boss-unlock');
  // quick battle from home: small loot
  await p.click('#toHome'); await p.waitForTimeout(400); await p.click('#mapBack'); await p.click('#bPlay'); await p.waitForTimeout(1500);
  await p.evaluate(() => { const s = window.__rio.state(); s.ents.find(e => e.side === 0 && e.kind === 'king').hp = 0; }); await p.waitForTimeout(3600); await shot('21-quick-loss');
  await p.click('#toHome'); await p.waitForTimeout(400); await shot('22-home-after');
  console.log('errors:', errs.length ? errs : 'none'); await b.close();
})();

// node link.test.js — town <-> Phaser battle hand-off: request/result encode, validate, clamp, pay once
const L = require('./link.js'), G = require('./game.js');
let pass = 0, fail = 0;
function ok(c, m) { if (c) pass++; else { fail++; console.log('FAIL', m); } }
const D = G.DEFAULT_DECK, E = ['ranger', 'rifles', 'bandits', 'vaqueros', 'keg', 'gatling', 'doc', 'volley'];
const base = { terr: 4, deck: D, edeck: E, lv: [{ ranger: 3 }, { ranger: 2 }], bot: 'hard', hp1: 1.4, e1: 1.25, night: 1, seed: 77, hero: ['rally', 'wagon'], title: 'Stampede Pass', sub: 'La Feria', boss: "'Black Jack' Ybarra" };

// requests
let r = L.makeRequest(base, 'abc123');
ok(r && r.id === 'abc123' && r.terr === 4 && r.bot === 'hard' && r.night === 1 && r.boss, 'request built');
ok(JSON.stringify(L.validateRequest(JSON.parse(JSON.stringify(r)))) === JSON.stringify(r), 'request survives encode/decode');
ok(L.makeRequest(base, 'x') === null, 'short id rejected');
ok(L.makeRequest(Object.assign({}, base, { deck: ['ranger'] }), 'abcd') === null, 'bad deck rejected');
ok(L.makeRequest(Object.assign({}, base, { deck: D.slice(0, 7).concat(['ranger']) }), 'abcd') === null || D.indexOf('ranger') < 0, 'duplicate card rejected');
ok(L.makeRequest(Object.assign({}, base, { terr: 'nope' }), 'abcd') === null, 'bad territory rejected');
ok(L.makeRequest(Object.assign({}, base, { terr: 'quick' }), 'abcd').terr === 'quick', 'quick battle allowed');
const cl = L.makeRequest(Object.assign({}, base, { hp1: 99, e1: -3, bot: 'god', lv: [{ ranger: 40, BAD: 3 }, null], hero: ['nuke', 'wagon'] }), 'abcd');
ok(cl.hp1 === 3 && cl.e1 === 0.5 && cl.bot === 'medium' && cl.lv[0].ranger === 10 && !('BAD' in cl.lv[0]) && cl.hero[0] === null, 'request values clamped');
const mo = L.matchOpts(r);
ok(mo.hp1 === 1.4 && mo.e1 === 1.25 && mo.hero[1] === 'wagon' && mo.lv[0].ranger === 3, 'engine options carried');
ok(!('hp1' in L.matchOpts(L.makeRequest(Object.assign({}, base, { hp1: 1, e1: 1 }), 'abcd'))), 'no modifier -> no option');

// results from real matches
const s = G.newMatch(r.deck, r.edeck, r.seed, mo);
ok(s.ents.find(e => e.side === 1 && e.kind === 'tower').hp === Math.round(1400 * 1.4), 'hp1 applied to enemy towers');
s.ents.filter(e => e.side === 1 && e.kind === 'tower').forEach(e => e.hp = 0); G.step(s);
s.ents.find(e => e.side === 1 && e.kind === 'king').hp = 0; G.step(s);
let res = L.makeResult(r, s, G, false);
ok(res.won && res.took === 3 && res.lost === 0 && res.stars === 3 && res.id === r.id, 'win result: 3 stars, 3 towers');
const s2 = G.newMatch(r.deck, r.edeck, 5, mo); s2.t = 30;
let q = L.makeResult(r, s2, G, true);
ok(!q.won && q.quit && q.stars === 0 && q.t === 30, 'quit is a loss');
const s3 = G.newMatch(r.deck, r.edeck, 5, mo); s3.ents.find(e => e.side === 0 && e.kind === 'tower').hp = 0; G.step(s3);
s3.ents.filter(e => e.side === 1 && e.kind === 'tower').forEach(e => e.hp = 0); G.step(s3); s3.over = true; s3.winner = 0;
ok(L.makeResult(r, s3, G, false).stars === 2, 'won losing one tower: 2 stars');

// tampering
const t1 = L.validateResult({ id: r.id, won: true, took: 0, lost: 2, stars: 3 }, r);
ok(!t1.won && t1.stars === 0, 'won without taking towers is a loss');
const t2 = L.validateResult({ id: r.id, won: true, took: 9, lost: -4, stars: 99, t: 1e9, dmg: -5 }, r);
ok(t2.won && t2.took === 3 && t2.lost === 0 && t2.stars === 3 && t2.t === 600 && t2.dmg === 0, 'values clamped, stars from towers lost');
const t3 = L.validateResult({ id: r.id, won: true, took: 1, lost: 1, stars: 2 }, r);
ok(!t3.won, 'win with equal towers rejected');
ok(L.validateResult({ id: 'other', won: true, took: 3 }, r) === null, 'result for another request rejected');
ok(L.validateResult({ id: r.id, won: true, quit: true, took: 3 }, r).won === false, 'quit cannot win');

// pay once
const RQ = JSON.stringify(r), RS = JSON.stringify(res);
let c = L.consume(RQ, RS, null);
ok(c.res && c.res.won && c.req.terr === 4, 'fresh result consumed');
const done = L.markDone(null, r.id);
ok(L.consume(RQ, RS, done).why === 'paid', 'same result again: already paid (reload / back button)');
ok(L.consume(RQ, null, null).why === 'none', 'missing result');
ok(L.consume(RQ, '{bad json', null).why === 'none', 'garbled result ignored');
ok(L.consume(null, RS, null).why === 'bad', 'result without request');
const r2 = L.makeRequest(base, 'newer1');
ok(L.consume(JSON.stringify(r2), RS, null).why === 'stale', 'stale result for an older request');
ok(JSON.parse(L.markDone(L.markDone(done, 'b2b2'), 'b2b2')).length === 2, 'done list has no duplicates');

console.log(pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);

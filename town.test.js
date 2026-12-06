// node town.test.js — town, economy, card levels, map
const TW = require('./town.js');
const G = require('./game.js');
let pass = 0, fail = 0;
function ok(c, m) { if (c) pass++; else { fail++; console.log('FAIL', m); } }
const MIN = 60000, HR = 3600000, DAY = 24 * HR;
const t0 = 1765000000000;

// shape of the module
ok(Object.keys(TW.BUILD).join() === 'fort,barracks,bank,sawmill' && TW.BUILD.fort.max === 10, 'four buildings, max 10');
ok(TW.LOTS.map(l => l.key).join() === 'stables,foundry,saloon,ranch', 'four coming-soon lots');
ok(TW.RES.join() === 'gold,timber,cattle', 'three resources');
ok(TW.CARDS.slice().sort().join() === G.KEYS.slice().sort().join(), 'town knows every engine card');

// new town
let s = TW.newTown(t0);
ok(JSON.parse(JSON.stringify(s)) && s.b.fort === 1 && s.res.gold === 400 && s.res.timber === 400, 'fresh town');
ok(TW.unlocked(s).length === 8 && G.validDeck(TW.unlocked(s)), 'eight starter cards = a full deck');
const lv = TW.levels(s); ok(Object.keys(lv).length === 18 && Object.values(lv).every(v => v === 1), 'all cards level 1');

// first two upgrades are affordable from the start (one builder: one after the other)
ok(TW.bInfo(s, 'fort', t0).ok, 'fort upgrade ok at start');
ok(!TW.bInfo(s, 'barracks', t0).ok && /Fort/.test(TW.bInfo(s, 'barracks', t0).why), 'nothing above the Fort');
ok(TW.startUp(s, 'fort', t0).ok && s.res.gold === 250 && s.res.timber === 400 - TW.timberOf(150), 'fort upgrade started, cost paid');
let r = TW.startUp(s, 'bank', t0); ok(!r.ok && /busy/i.test(r.why), 'one builder');
ok(TW.finish(s, t0 + 29000).length === 0 && s.b.fort === 1, 'not done before 30 s');
let bi = TW.bInfo(s, 'fort', t0 + 15000); ok(bi.job && bi.job.left === 15 && bi.job.pct === 50, 'job countdown');
ok(TW.finish(s, t0 + 30000).join() === 'fort' && s.b.fort === 2 && !s.job, 'fort reaches 2 after 30 s');
ok(TW.finish(s, t0 + 31000).length === 0, 'finish only once');
ok(TW.startUp(s, 'barracks', t0 + 30000).ok, 'second upgrade affordable');
TW.finish(s, t0 + 60000); ok(s.b.barracks === 2, 'barracks 2');
ok(TW.unlocked(s).indexOf('smith') >= 0 && TW.unlocked(s).indexOf('barrage') >= 0 && TW.unlocked(s).length === 10, 'barracks 2 unlocks two cards');

// timers ramp 30 s -> 4 h
ok(TW.UP_SECS[1] === 30 && TW.UP_SECS[9] === 4 * 3600, 'timers 30 s to 4 h');
for (let i = 2; i < 10; i++) ok(TW.UP_SECS[i] > TW.UP_SECS[i - 1], 'timers rise ' + i);
// every upgrade fits the storage it needs (cost at level L <= cap at Fort L+1 for others, Fort L for the Fort)
for (const b of ['fort', 'barracks', 'bank', 'sawmill']) for (let l = 1; l < 10; l++) ok(TW.UP_COST[b][l] <= TW.CAP_GT[b === 'fort' ? l : l + 1], 'cost fits storage ' + b + l);
for (let l = 1; l < 10; l++) ok(TW.CARD_GOLD[l] <= TW.CAP_GT[l + 1] && TW.CARD_CATTLE[l] <= TW.CAP_C[l + 1], 'card cost fits storage ' + l);

// production: fills over time, capped at ~2 h, collect keeps fractions
s = TW.newTown(t0);
ok(TW.rate(s, 'bank') === 120 && TW.rate(s, 'fort') === 0, 'bank 120/h at level 1');
ok(TW.pending(s, 'bank', t0 + 30 * MIN) === 60, 'half hour = 60 gold');
ok(TW.pending(s, 'bank', t0 + 10 * HR) === 240, 'bank holds 2 h');
s.res.gold = 0;
r = TW.collect(s, 'bank', t0 + 30 * MIN); ok(r.got === 60 && r.lost === 0 && s.res.gold === 60, 'collect gold');
ok(TW.pending(s, 'bank', t0 + 30 * MIN) === 0, 'empty after collect');
let tot = 0; for (let i = 1; i <= 60; i++) tot += TW.collect(s, 'bank', t0 + 30 * MIN + i * 1000 * 7).got; // tap every 7 s
ok(Math.abs(tot - 14) <= 1, 'frequent taps lose nothing: ' + tot);
s = TW.newTown(t0); s.res.timber = 950;
r = TW.collect(s, 'sawmill', t0 + 5 * HR); ok(r.got === 50 && r.lost === 190 && s.res.timber === 1000, 'collect beyond cap is lost');
ok(TW.pending(s, 'sawmill', t0 + 5 * HR) === 0, 'full bucket restarts');
ok(TW.pending(s, 'bank', t0 - HR) === 0, 'clock set back: nothing pending, no throw');
// upgrading a producer keeps what it made
s = TW.newTown(t0); s.b.fort = 2; s.res.gold = s.res.timber = 1000;
TW.startUp(s, 'bank', t0 + HR - 30000); TW.finish(s, t0 + HR);
ok(s.b.bank === 2 && TW.pending(s, 'bank', t0 + HR) === 120, 'level-up keeps pending gold');
ok(TW.rate(s, 'bank') === 200, 'rate grows with level');
for (let l = 2; l <= 10; l++) ok(TW.RATE[l] > TW.RATE[l - 1], 'rates rise ' + l);

// caps from the Fort
s = TW.newTown(t0); ok(TW.caps(s).gold === 1000 && TW.caps(s).cattle === 200, 'caps at fort 1');
s.b.fort = 10; ok(TW.caps(s).gold === 110000, 'caps at fort 10');
r = TW.addLoot(TW.newTown(t0), { gold: 5000, timber: 10, cattle: 'x' }); ok(r.got.gold === 600 && r.lost.gold === 4400 && r.got.cattle === 0, 'addLoot respects caps');

// cards
s = TW.newTown(t0); s.res.gold = 900; s.res.cattle = 190;
let ci = TW.cInfo(s, 'ranger'); ok(ci.lvl === 1 && ci.unlocked && !ci.ok && /Barracks/.test(ci.why) && ci.mul === 1 && ci.nextMul === 1.06, 'card capped by barracks');
s.b.fort = 3; s.b.barracks = 3;
ok(TW.upCard(s, 'ranger').ok && TW.levels(s).ranger === 2 && s.res.gold === 840 && s.res.cattle === 180, 'card upgrade costs gold + cattle');
ok(TW.upCard(s, 'ranger').ok && TW.levels(s).ranger === 3, 'card level 3');
ok(!TW.upCard(s, 'ranger').ok, 'card stops at barracks level');
ok(TW.cInfo(s, 'ranger').mul === 1.12, 'level 3 = +12%');
ci = TW.cInfo(s, 'sawbones'); ok(!ci.unlocked && /Barracks 6/.test(ci.unlockText) && /Pumphouse/.test(ci.unlockText), 'locked card says how to unlock');
ok(!TW.upCard(s, 'sawbones').ok, 'locked card cannot level');
ok(!TW.upCard(s, 'nope').ok && !TW.cInfo(s, 'nope').ok, 'unknown card');
// unlock order: two per barracks level 2..6, all 18 by 6
s = TW.newTown(t0); s.b.fort = 10;
let prev = 8;
for (let b = 2; b <= 6; b++) { s.b.barracks = b; const n = TW.unlocked(s).length; ok(n === prev + 2, 'barracks ' + b + ' unlocks 2'); prev = n; }
ok(prev === 18, 'all 18 by barracks 6');

// map
s = TW.newTown(t0);
ok(TW.TERR.length === 10, 'ten territories');
TW.TERR.forEach((t, i) => {
  ok(G.validDeck(t.deck), 'deck valid ' + t.n);
  ok(t.x >= 0 && t.x <= 1 && t.y >= 0 && t.y <= 1 && t.place && t.d && t.id === 't' + (i + 1), 'fields ' + t.n);
  ok(t.again.gold === Math.round(t.loot.gold / 3), 'replay = 1/3 ' + t.n);
  ok(['easy', 'medium', 'hard'].indexOf(t.lv) >= 0 && t.elv >= 1 && t.elv <= 5, 'bot + level ' + t.n);
  ok(t.loot.gold <= TW.CAP_GT[3 + Math.floor(i / 3)], 'loot fits likely storage ' + t.n);
});
ok(TW.TERR[4].boss && TW.TERR[9].boss && TW.TERR.filter(t => t.boss).length === 2, 'bosses at 5 and 10');
ok(TW.TERR[0].elv === 1 && TW.TERR[9].elv === 5, 'enemy level 1 rising to 5');
ok(TW.TERR[0].place === 'Brownsville' && TW.TERR.every((t, i) => !i || t.x <= TW.TERR[i - 1].x + 0.001), 'runs from Brownsville westward');
ok(['Border Crossing', 'Saloon Row', 'Night Raid', 'Iron Thunder', 'Stampede Pass', 'The Last Fort'].every((n, i) => TW.TERR[i].n === n), 'first six are the old Trail');
ok(TW.tOpen(s, 0) && !TW.tOpen(s, 1) && !TW.tOpen(s, 99) && !TW.tOpen(s, 'x'), 'only the first is open');
r = TW.winT(s, 1, 3, t0); ok(r.loot.gold === 0 && !TW.tInfo(s, 1, t0).held, 'cannot win a locked territory');
r = TW.winT(s, 0, 2, t0); ok(r.loot.gold === 300 && r.first && s.res.gold === 700 && TW.tInfo(s, 0, t0).stars === 2, 'first win full loot');
ok(TW.tOpen(s, 1), 'next one opens');
r = TW.winT(s, 0, 3, t0 + 1000); ok(r.loot.gold === 100 && !r.first && TW.tInfo(s, 0, t0).stars === 3, 'replay loot + better stars');
TW.winT(s, 0, 1, t0 + 2000); ok(TW.tInfo(s, 0, t0).stars === 3, 'stars never go down');
ok(TW.tInfo(s, 0, t0).firstWin === t0, 'first win time kept');
// boss unlock
s = TW.newTown(t0); s.b.fort = 5; s.res = { gold: 0, timber: 0, cattle: 0 };
for (let i = 0; i < 4; i++) TW.winT(s, i, 3, t0);
r = TW.winT(s, 4, 1, t0); ok(r.unlocked === 'stampede' && TW.unlocked(s).indexOf('stampede') >= 0, 'boss unlocks Stampede early');
ok(TW.winT(s, 4, 3, t0).unlocked === null, 'unlock only once');
// daily pay
s = TW.newTown(t0); s.b.fort = 10; s.res = { gold: 0, timber: 0, cattle: 0 };
TW.winT(s, 0, 3, t0); s.res = { gold: 0, timber: 0, cattle: 0 };
r = TW.payT(s, t0 + DAY); ok(r.gold === 150 && r.cattle === 15 && s.res.gold === 150, 'one day of pay');
r = TW.payT(s, t0 + DAY); ok(r.gold === 0, 'paid once');
r = TW.payT(s, t0 + 10 * DAY); ok(r.gold === 300, 'pay piles up to 2 days only');
let pg = 0; for (let i = 1; i <= 1440; i++) pg += TW.payT(s, t0 + 10 * DAY + i * MIN).gold; // check every minute for a day
ok(Math.abs(pg - 150) <= 1, 'frequent pay checks lose nothing: ' + pg);
ok(TW.payDue(s, t0 + 11 * DAY + 12 * HR).gold === 75, 'payDue shows what waits');
// quick battles
ok(TW.quickLoot(true, t0).gold > TW.quickLoot(false, t0).gold && TW.quickLoot(false).gold > 0, 'quick loot');

// save / load / migrate
s = TW.newTown(t0); TW.winT(s, 0, 2, t0); TW.startUp(s, 'fort', t0);
let s2 = TW.load(JSON.stringify(s), t0 + 1000); ok(JSON.stringify(s2) === JSON.stringify(s), 'round trip');
ok(TW.load(s, t0).terr[0].s === 2, 'load accepts an object');
for (const bad of [null, undefined, '', '{', 'null', 42, [], [1, 2], { b: 'x', res: 7 }, { terr: 'no' }, true])
  ok(TW.load(bad, t0).b.fort === 1 && TW.load(bad, t0).res.gold === 400, 'garbage -> fresh: ' + JSON.stringify(bad));
s2 = TW.load({ trail: [3, 2, 1] }, t0); ok(s2.terr[0].s === 3 && s2.terr[2].s === 1 && TW.tOpen(s2, 3) && !TW.tOpen(s2, 4), 'migrates Trail stars');
s2 = TW.load({ trail: [3, 3, 3, 3, 3, 3] }, t0); ok(TW.unlocked(s2).indexOf('stampede') >= 0 && TW.tOpen(s2, 6), 'migrated boss win unlocks its card');
s2 = TW.load({ trail: [3, 0, 2] }, t0); ok(s2.terr[2].s === 0, 'gaps are dropped');
s2 = TW.load({ b: { fort: 2, barracks: 9, bank: -4, sawmill: 'z' }, cards: { ranger: 50 }, res: { gold: 1e9 } }, t0);
ok(s2.b.barracks === 2 && s2.b.bank === 1 && s2.cards.ranger === 2 && s2.res.gold === 1500, 'load clamps levels and resources');

// bad input never throws
const junk = [null, undefined, 5, 'x', {}, [], { b: {}, res: {} }, { b: null }];
let threw = false;
try {
  for (const j of junk) for (const b of ['fort', 'bank', 'zzz', null]) {
    TW.caps(j); TW.pending(j, b, 'x'); TW.rate(j, b); TW.collect(j, b, NaN); TW.finish(j, t0); TW.bInfo(j, b, t0); TW.startUp(j, b, t0);
    TW.cInfo(j, b); TW.upCard(j, b); TW.unlocked(j); TW.levels(j); TW.tOpen(j, b); TW.tInfo(j, b, t0); TW.winT(j, b, 'q', t0); TW.payT(j, t0); TW.addLoot(j, b); TW.payDue(j, t0);
  }
  TW.newTown('x'); TW.quickLoot(); TW.winT({ b: {}, res: {}, terr: 5 }, 0, 3, t0); TW.collect({ b: { bank: 3 }, res: { gold: 1 }, prod: 9 }, 'bank', t0);
} catch (e) { threw = e; }
ok(!threw, 'bad input never throws ' + (threw && threw.stack));
s = TW.newTown(t0); s.res.gold = 12.7; ok(Number.isInteger(TW.bInfo(s, 'fort', t0).cost.gold), 'ints');

// first evening and the days after: a steady player (wins the next territory once his deck is strong enough)
function play(minutes, st, now, need) {
  const deck = ['ranger', 'rifles', 'bandits', 'vaqueros', 'keg', 'volley', 'gatling', 'cannon'];
  for (let m = 0; m < minutes; m++) {
    now += MIN;
    TW.finish(st, now); TW.collect(st, 'bank', now); TW.collect(st, 'sawmill', now); TW.payT(st, now);
    if (!st.job) {
      const order = ['barracks', 'bank', 'sawmill'].filter(b => st.b[b] < st.b.fort).sort((a, b) => st.b[a] - st.b[b]);
      const b = order[0] || 'fort';
      TW.startUp(st, b, now);
    }
    // spend spare gold on deck cards, keeping what the next building needs
    // (unless the deck is too weak for the next territory: then cards come first)
    const nx = st.terr.findIndex(t => !t.s), weak = nx >= 0 && deck.reduce((a, k) => a + st.cards[k], 0) / 8 < need[nx];
    const keep = st.job || weak ? 0 : (TW.bInfo(st, ['barracks', 'bank', 'sawmill'].filter(b => st.b[b] < st.b.fort)[0] || 'fort', now).cost.gold);
    for (const k of deck) { const c = TW.cInfo(st, k); if (c.ok && st.res.gold - c.cost.gold >= keep) TW.upCard(st, k); }
    if (m % 4 === 3) { // one battle every 4 minutes
      const next = st.terr.findIndex(t => !t.s);
      const avg = deck.reduce((a, k) => a + st.cards[k], 0) / 8;
      if (next >= 0 && avg >= need[next]) TW.winT(st, next, 2, now);
      else TW.addLoot(st, TW.quickLoot(true, now));
    }
  }
  return now;
}
const NEED = [1, 1, 2, 2, 3, 3, 4, 5, 5, 6];
s = TW.newTown(t0);
let now = play(150, s, t0, NEED);
const won1 = s.terr.filter(t => t.s).length;
console.log('first evening (2.5 h):', JSON.stringify(s.b), 'territories', won1, 'deck lvl', s.cards.ranger, 'res', JSON.stringify(s.res));
ok(s.b.fort >= 3 && s.b.fort <= 5, 'first evening: Fort ~4');
ok(won1 >= 5 && won1 <= 7, 'first evening: ~6 territories');
let day = 1;
while (s.terr.filter(t => t.s).length < 10 && day < 30) { now = t0 + day * DAY; now = play(60, s, now, NEED); if (process.env.V) console.log(' day', day, JSON.stringify(s.b), 'won', s.terr.filter(t => t.s).length, 'deck', s.cards.ranger, JSON.stringify(s.res)); day++; } // one hour a day after that
console.log('all ten held after day', day, JSON.stringify(s.b), 'deck lvl', s.cards.ranger);
ok(day >= 4, 'the rest takes days');

console.log(pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);

// node game.test.js  — engine checks + bot-vs-bot balance run
const G = require('./game.js');
let pass = 0, fail = 0;
function ok(c, m) { if (c) pass++; else { fail++; console.log('FAIL', m); } }

// setup
let s = G.newMatch(G.DEFAULT_DECK, G.DEFAULT_DECK, 5);
ok(s.ents.length === 6, 'six towers');
ok(s.hand[0].length === 4 && s.queue[0].length === 4, 'hand 4 + queue 4');
ok(G.validDeck(G.DEFAULT_DECK), 'default deck valid');
ok(!G.validDeck(['ranger', 'ranger', 'smith', 'bandits', 'vaqueros', 'doc', 'keg', 'gatling']), 'duplicate deck rejected');
ok(!G.validDeck(['ranger']), 'short deck rejected');

// placement + energy
ok(G.play(s, 0, 0, 9, 5) !== null || G.CARDS[s.hand[0][0]].type === 'spell', 'troop cannot drop on enemy half');
s.energy[0] = 0;
ok(G.play(s, 0, 0, 9, 24) === 'energy', 'no energy, no play');
s.energy[0] = 10;
const before = s.hand[0][0];
ok(G.play(s, 0, 0, 9, 24) === null, 'play works');
ok(s.energy[0] === 10 - G.CARDS[before].cost, 'energy spent');
ok(s.queue[0][s.queue[0].length - 1] === before && s.hand[0].length === 4, 'card cycles to back');

// energy fills, doubles late, caps
s = G.newMatch(null, null, 1); s.energy = [0, 0];
for (let i = 0; i < 40; i++) G.step(s);
ok(Math.abs(s.energy[0] - 2) < 0.01, 'energy 0.5/s early: ' + s.energy[0]);
for (let i = 0; i < 400; i++) G.step(s);
ok(s.energy[0] === 10, 'energy caps at 10');

// a lone ranger walks the lane, crosses on the bridge and hits the tower
s = G.newMatch(['ranger', 'rifles', 'smith', 'bandits', 'vaqueros', 'doc', 'keg', 'gatling'], null, 3);
s.energy[0] = 10; s.hand[0][0] = 'ranger';
G.play(s, 0, 0, 2, 20);
let wet = false, hit = false;
for (let i = 0; i < 600 && !hit; i++) {
  G.step(s).forEach(e => { if (e.e === 'atk' && e.c === 'ranger') hit = true; });
  const u = s.ents.find(e => e.c === 'ranger');
  if (u && Math.abs(u.y - G.RIVER) < G.BANK - 0.15 && Math.abs(u.x - 4.5) > 1.2) wet = true;
}
ok(hit, 'ranger reaches and attacks');
ok(!wet, 'ranger used the bridge');

// blacksmith ignores units
s = G.newMatch(null, null, 3); s.energy = [10, 10]; s.hand[0][0] = 'smith'; s.hand[1][0] = 'bandits';
G.play(s, 0, 0, 4.5, 19); G.play(s, 1, 0, 4.5, 13);
let smithHitUnit = false;
for (let i = 0; i < 300; i++) G.step(s).forEach(e => { if (e.e === 'atk' && e.c === 'smith' && e.ty > 8) smithHitUnit = true; });
ok(!smithHitUnit, 'blacksmith only hits buildings');

// keg hurts towers at 35%
s = G.newMatch(null, null, 3); s.energy[0] = 10; s.hand[0][0] = 'keg';
G.play(s, 0, 0, 4.5, 6.5);
const tw = s.ents.find(e => e.side === 1 && e.kind === 'tower' && e.x === 4.5);
ok(Math.abs(tw.hp - (G.TOWER.hp - 360 * 0.35)) < 0.01, 'keg tower damage reduced');

// norther freezes
s = G.newMatch(null, null, 3); s.energy = [10, 10]; s.hand[1][0] = 'ranger'; s.hand[0][0] = 'norther';
G.play(s, 1, 0, 9, 12); for (let i = 0; i < 15; i++) G.step(s);
const r = s.ents.find(e => e.c === 'ranger'); const y0 = r.y;
G.play(s, 0, 0, r.x, r.y); for (let i = 0; i < 30; i++) G.step(s);
ok(r.y === y0, 'frozen unit does not move');
for (let i = 0; i < 20; i++) G.step(s);
ok(r.y !== y0, 'unit thaws');

// field cannon outranges a tower and its shell lands later
s = G.newMatch(null, null, 3); s.energy[0] = 10; s.hand[0][0] = 'cannon';
G.play(s, 0, 0, 4.5, 18.7);
const tw2 = s.ents.find(e => e.side === 1 && e.kind === 'tower' && e.x === 4.5);
let fired = 0, landed = 0;
for (let i = 0; i < 200 && tw2.hp === G.TOWER.hp; i++) G.step(s).forEach(e => { if (e.e === 'atk' && e.c === 'cannon') fired = s.t; if (e.e === 'boom') landed = s.t; });
const cn = s.ents.find(e => e.c === 'cannon');
ok(cn && cn.hp === cn.max && tw2.hp < G.TOWER.hp, 'cannon hits tower from out of its range');
ok(landed - fired > 0.5, 'shell takes time to land');

// barrage: six shells, spread over time
s = G.newMatch(null, null, 3); s.energy[0] = 10; s.hand[0][0] = 'barrage';
let bev = []; G.play(s, 0, 0, 4.5, 6.5, bev);
ok(bev.filter(e => e.e === 'shell').length === 6 && s.pend.length === 6, 'barrage queues six shells');
let booms = 0; for (let i = 0; i < 40; i++) G.step(s).forEach(e => { if (e.e === 'boom') booms++; });
ok(booms === 6 && s.pend.length === 0, 'all shells land');

// buildings expire, saloon spawns
s = G.newMatch(null, null, 3); s.energy[0] = 10; s.hand[0][0] = 'saloon';
G.play(s, 0, 0, 9, 22);
let maxB = 0;
for (let i = 0; i < 420; i++) { G.step(s); maxB = Math.max(maxB, s.ents.filter(e => e.c === 'bandits').length); }
ok(maxB >= 1, 'saloon spawns bandits');
ok(!s.ents.find(e => e.c === 'saloon'), 'saloon expires');

// damage is credited to the card that dealt it; mission options scale the enemy
s = G.newMatch(null, null, 3); s.energy[0] = 10; s.hand[0][0] = 'keg'; G.play(s, 0, 0, 4.5, 6.5);
ok(Math.abs(s.stats[0].by.keg - 126) < 0.01 && s.stats[0].dmg === s.stats[0].by.keg, 'keg damage credited to the keg');
s = G.newMatch(null, null, 3, { hp1: 1.3, e1: 1.2 }); s.energy = [0, 0]; for (let i = 0; i < 40; i++) G.step(s);
ok(s.ents.find(e => e.side === 1 && e.kind === 'king').max === 3250 && s.ents.find(e => e.side === 0 && e.kind === 'king').max === 2500, 'mission toughens enemy towers only');
ok(Math.abs(s.energy[1] - 2.4) < 0.01 && Math.abs(s.energy[0] - 2) < 0.01, 'mission speeds enemy energy only');

// king down ends it
s = G.newMatch(null, null, 3);
s.ents.find(e => e.side === 1 && e.kind === 'king').hp = 0;
let ev = G.step(s);
ok(s.over && s.winner === 0 && ev.some(e => e.e === 'over'), 'king down = win');

// tie goes to overtime, then lowest tower loses
s = G.newMatch(null, null, 3);
while (!s.ot && s.t < 200) G.step(s);
ok(s.ot && !s.over && s.dur === 240, 'tie -> overtime');
s.ents.find(e => e.side === 1 && e.kind === 'tower').hp -= 10;
while (!s.over && s.t < 300) G.step(s);
ok(s.over && s.winner === 0, 'overtime end: lower tower loses');

// card levels: opts.lv scales units, buildings and spells by 1 + 0.06*(lvl-1); towers unchanged; absent = no change
ok(G.lvMul(1) === 1 && Math.abs(G.lvMul(5) - 1.24) < 1e-9 && G.lvMul(99) === G.lvMul(10) && G.lvMul('x') === 1, 'level multiplier');
s = G.newMatch(null, null, 3, { lv: [{ ranger: 5, keg: 3, saloon: 4, barrage: 2, stampede: 2 }, null] }); s.energy = [10, 10];
ok(s.ents.every(e => e.hp === e.max && (e.kind === 'king' ? e.max === 2500 : e.max === 1400)), 'towers unchanged by levels');
s.hand[0][0] = 'ranger'; s.hand[1][0] = 'ranger';
G.play(s, 0, 0, 4.5, 24); G.play(s, 1, 0, 4.5, 8);
const r0 = s.ents.find(e => e.c === 'ranger' && e.side === 0), r1 = s.ents.find(e => e.c === 'ranger' && e.side === 1);
ok(r0.max === Math.round(720 * 1.24) && r0.hp === r0.max && r1.max === 720, 'level 5 ranger has +24% health, enemy level 1 unchanged');
let lvHit = null; for (let i = 0; i < 400 && !lvHit; i++) { const hp1 = r1.hp; G.step(s).forEach(e => { if (e.e === 'atk' && e.id === r0.id) lvHit = 1; }); if (lvHit) lvHit = hp1 - r1.hp; }
ok(lvHit && Math.abs(lvHit - 90 * 1.24) < 0.01, 'level 5 ranger hits +24%: ' + lvHit);
s = G.newMatch(null, null, 3, { lv: [{ keg: 3, saloon: 4, barrage: 2, stampede: 2 }] }); s.energy[0] = 10; s.hand[0][0] = 'keg';
G.play(s, 0, 0, 4.5, 6.5);
ok(Math.abs(s.ents.find(e => e.side === 1 && e.kind === 'tower' && e.x === 4.5).hp - (1400 - 360 * 1.12 * 0.35)) < 0.01, 'level 3 keg does +12%');
s.energy[0] = 10; s.hand[0][0] = 'barrage'; G.play(s, 0, 0, 13.5, 6.5);
ok(s.pend.every(p => Math.abs(p.dmg - 120 * 1.06) < 1e-9), 'level 2 barrage shells +6%');
s.energy[0] = 10; s.hand[0][0] = 'stampede'; G.play(s, 0, 0, 4.5, 20);
ok(Math.abs(s.zones[0].m - 1.06) < 1e-9, 'level 2 stampede +6%');
s.energy[0] = 10; s.hand[0][0] = 'saloon'; G.play(s, 0, 0, 9, 22);
const sal = s.ents.find(e => e.c === 'saloon'); ok(sal.max === Math.round(620 * 1.18), 'level 4 saloon health');
let kid = null; for (let i = 0; i < 100 && !kid; i++) { G.step(s); kid = s.ents.find(e => e.c === 'bandits' && e.side === 0); }
ok(kid && kid.max === Math.round(95 * 1.18), 'saloon bandits come out at the saloon level');
let threwLv = false; try { s = G.newMatch(null, null, 3, { lv: ['x', 7] }); s.energy = [10, 10]; G.play(s, 0, 0, 9, 24); for (let i = 0; i < 50; i++) G.step(s); s = G.newMatch(null, null, 3, { lv: 'bad' }); G.step(s); } catch (e) { threwLv = e; }
ok(!threwLv, 'bad lv input is ignored');
s = G.newMatch(null, null, 3); s.energy[0] = 10; s.hand[0][0] = 'ranger'; G.play(s, 0, 0, 9, 24);
ok(s.ents.find(e => e.c === 'ranger').max === 720, 'no lv: no change');

// level 5 deck vs level 1 deck (hard bots, random decks, sides swapped every match): should win clearly, not always
function allAt(l) { const o = {}; G.KEYS.forEach(k => o[k] = l); return o; }
{
  const n = +process.env.NL || 200; let w = 0;
  for (let m = 0; m < n; m++) {
    const R = G.rng(5000 + m), mk = () => G.KEYS.slice().sort(() => R() - 0.5).slice(0, 8), sw = m % 2;
    const st = G.newMatch(mk(), mk(), m + 1, { lv: sw ? [allAt(1), allAt(5)] : [allAt(5), allAt(1)] });
    const b0 = G.makeBot('hard', 0, m * 2 + 1), b1 = G.makeBot('hard', 1, m * 2 + 2);
    let g = 0; while (!st.over && g++ < 3000) { G.botStep(b0, st); G.botStep(b1, st); G.step(st); }
    if (st.winner === (sw ? 1 : 0)) w++;
  }
  const pct = Math.round(100 * w / n);
  console.log('level 5 v level 1: ' + pct + '% wins (' + w + '/' + n + ')');
  ok(pct >= 70 && pct <= 97, 'level 5 beats level 1 clearly but not always');
}

// heroes: no hero passed = the exact same match as before heroes existed (fingerprint taken from the pre-hero engine)
function fingerprint(opts) {
  const st = G.newMatch(null, null, 42, opts), b0 = G.makeBot('hard', 0, 11), b1 = G.makeBot('hard', 1, 12); let h = 0, g = 0;
  while (!st.over && g++ < 3000) { G.botStep(b0, st); G.botStep(b1, st); G.step(st).forEach(e => { h = (h * 31 + e.e.length + Math.round((e.x || 0) * 10)) | 0; }); }
  return [st.t, st.winner, G.towers(st, 0), G.towers(st, 1), h].join(',');
}
const FP0 = '239.7,0,3,2,1004141554';
ok(fingerprint() === FP0, 'no opts: unchanged match ' + fingerprint());
ok(fingerprint({ hero: [null, null] }) === FP0, 'hero [null,null]: unchanged match');
ok(fingerprint({ hero: ['nope', undefined] }) === FP0, 'unknown hero keys: unchanged match');
ok(!G.newMatch(null, null, 1).hero, 'no hero state without heroes');

// Rally: cooldown, radius, +40% attack speed, +25% move speed for 6 s
s = G.newMatch(null, null, 9, { hero: ['rally', null] });
ok(s.hero[0].k === 'rally' && s.hero[1] === null, 'hero state per side');
ok(G.heroUse(s, 0, 9, 24) === 'cooldown', 'rally not ready at start');
ok(G.heroUse(s, 1, 9, 8) === 'none', 'side without a hero cannot use one');
while (s.t < G.HEROES.rally.first) G.step(s);
ok(G.heroReady(s, 0), 'rally ready after first cooldown');
s.energy[0] = 10; s.hand[0][0] = 'ranger'; s.hand[0][1] = 'ranger';
G.play(s, 0, 0, 4, 24); G.play(s, 0, 1, 14, 24);
const rA = s.ents.filter(e => e.c === 'ranger')[0], rB = s.ents.filter(e => e.c === 'ranger')[1];
let hev = [];
ok(G.heroUse(s, 0, 4, 24, hev) === null, 'rally works when ready');
ok(rA.rl > s.t && !rB.rl, 'only soldiers in the radius are rallied');
ok(hev.length === 1 && hev[0].e === 'hero' && hev[0].k === 'rally' && hev[0].ids.length === 1, 'rally event lists the rallied ids');
ok(G.heroUse(s, 0, 4, 24) === 'cooldown' && Math.abs(s.hero[0].ready - (s.t + 25)) < 0.01, '25 s cooldown');
// move speed: rallied ranger walks 25% further in the same time (both still deploying 0.8 s, then walk)
for (let i = 0; i < 8; i++) G.step(s);
const yA = rA.y, yB = rB.y; for (let i = 0; i < 10; i++) G.step(s);
const mvA = yA - rA.y, mvB = yB - rB.y;
ok(Math.abs(mvA / mvB - 1.25) < 0.03, 'rally +25% move speed: ' + (mvA / mvB).toFixed(3));
for (let i = 0; i < 60; i++) G.step(s);
ok(!(rA.rl > s.t), 'rally ends after 6 s');
// attack speed: a rallied ranger on a tower swings ~40% more often than a plain one
function swings(rally) {
  const m = G.newMatch(null, null, 4, { hero: ['rally', null] }); m.hero[0].ready = 0; m.ents = m.ents.filter(e => !(e.side === 0 && e.kind !== 'unit') && !(e.side === 1 && e.kind === 'king'));
  m.energy[0] = 10; m.hand[0][0] = 'ranger'; G.play(m, 0, 0, 4.5, 24);
  const r = m.ents.find(e => e.c === 'ranger'); r.hp = r.max = 1e6; r.dep = 0; r.x = 4.5; r.y = 7.8; let n = 0;
  for (let i = 0; i < 300; i++) { if (rally) r.rl = m.t + 10; G.step(m).forEach(e => { if (e.e === 'atk' && e.c === 'ranger') n++; }); }
  return n;
}
const sw0 = swings(false), sw1 = swings(true);
ok(sw1 > sw0 && sw1 / sw0 >= 1.3 && sw1 / sw0 <= 1.55, 'rally +40% attack speed: ' + sw0 + ' -> ' + sw1);

// Dynamite Wagon: telegraphed 1.5 s, rolls down the lane, blows up on the first enemy it touches
s = G.newMatch(null, null, 9, { hero: [null, 'wagon'] });
s.hero[1].ready = 0; hev = [];
ok(G.heroUse(s, 1, 3, 8, hev) === null && hev[0].k === 'wagon' && hev[0].lane === 0 && hev[0].go === 1.5, 'wagon starts in the left lane with a 1.5 s warning');
const w0 = s.wag[0], wy0 = w0.y;
for (let i = 0; i < 14; i++) G.step(s);
ok(w0.y === wy0, 'wagon waits during the warning');
s.energy[0] = 10; s.hand[0][0] = 'ranger'; G.play(s, 0, 0, 4.5, 21);
const vic = s.ents.find(e => e.c === 'ranger'); vic.dep = 1e9;
let boom = null;
for (let i = 0; i < 80 && !boom; i++) G.step(s).forEach(e => { if (e.e === 'boom' && e.c === 'wagon') boom = e; });
ok(boom && Math.abs(boom.y - 21) < 1.6 && s.wag.length === 0, 'wagon explodes on the first soldier in its lane');
ok(vic.hp <= vic.max - G.HEROES.wagon.dmg + 1, 'wagon hurts what it hits');
const tw0 = s.ents.find(e => e.side === 0 && e.kind === 'tower' && e.x < 9);
s.ents = s.ents.filter(e => e !== vic); s.hero[1].ready = 0; G.heroUse(s, 1, 3, 8); boom = null;
for (let i = 0; i < 120 && !boom; i++) G.step(s).forEach(e => { if (e.e === 'boom' && e.c === 'wagon') boom = e; });
ok(boom && tw0.max - tw0.hp === Math.round(G.HEROES.wagon.dmg * G.HEROES.wagon.tower), 'wagon on a tower does reduced damage: ' + (tw0.max - tw0.hp));
// bots use their hero; hero matches always finish
{
  let uses = [0, 0], over = 0;
  for (let m = 0; m < 40; m++) {
    const st = G.newMatch(null, null, 100 + m, { hero: ['rally', 'wagon'] }), b0 = G.makeBot('hard', 0, m * 2 + 1), b1 = G.makeBot('hard', 1, m * 2 + 2);
    let g = 0; while (!st.over && g++ < 3000) { G.botStep(b0, st); G.botStep(b1, st); G.step(st); }
    if (st.over) over++; uses[0] += st.hero[0].uses; uses[1] += st.hero[1].uses;
  }
  ok(over === 40, 'hero matches finish');
  ok(uses[0] >= 40 && uses[1] >= 120, 'bots use rally and wagon: ' + uses);
}

// bot-vs-bot: matches finish, sides fair, harder bot wins more, no card dominates
function run(l0, l1, n, decks) {
  const res = { w0: 0, w1: 0, d: 0, ot: 0, len: 0, towers: 0 }, card = {};
  for (let m = 0; m < n; m++) {
    const R = G.rng(1000 + m);
    const mk = () => decks ? decks() : G.KEYS.slice().sort(() => R() - 0.5).slice(0, 8);
    const d0 = mk(), d1 = mk();
    const st = G.newMatch(d0, d1, m + 1), b0 = G.makeBot(l0, 0, m * 2 + 1), b1 = G.makeBot(l1, 1, m * 2 + 2);
    let guard = 0;
    while (!st.over && guard++ < 3000) { G.botStep(b0, st); G.botStep(b1, st); G.step(st); }
    if (!st.over) { fail++; console.log('FAIL match did not end'); }
    if (st.winner === 0) res.w0++; else if (st.winner === 1) res.w1++; else res.d++;
    if (st.ot) res.ot++;
    res.len += st.t; res.towers += 6 - G.towers(st, 0) - G.towers(st, 1);
    [d0, d1].forEach((d, sd) => d.forEach(k => { card[k] = card[k] || [0, 0]; card[k][1]++; if (st.winner === sd) card[k][0]++; }));
  }
  res.len = Math.round(res.len / n); res.towers = (res.towers / n).toFixed(2);
  return { res, card };
}
const N = +process.env.N || 300;
const hh = run('hard', 'hard', N);
console.log('hard v hard', JSON.stringify(hh.res));
ok(Math.abs(hh.res.w0 - hh.res.w1) < N * 0.14, 'sides are fair');
ok(hh.res.d < N * 0.12, 'few draws');
const rates = Object.keys(hh.card).map(k => [k, Math.round(100 * hh.card[k][0] / hh.card[k][1])]).sort((a, b) => b[1] - a[1]);
console.log('card win % ', rates.map(r => r.join(' ')).join(', '));
ok(rates[0][1] <= 62 && rates[rates.length - 1][1] >= 36, 'no card dominates or is dead');
const he = run('hard', 'easy', 100);
console.log('hard v easy', JSON.stringify(he.res));
ok(he.res.w0 > 75, 'hard beats easy');
const me = run('medium', 'easy', 100);
console.log('medium v easy', JSON.stringify(me.res));
ok(me.res.w0 > 60, 'medium beats easy');

console.log(pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);

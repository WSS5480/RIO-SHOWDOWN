// Rio Showdown — town, resources, card levels and the territory map (Layer 1).
// Pure: no DOM, no clock, no network. Every time-based function takes `now` (ms).
// Never throws on bad input; every amount it returns is a whole number.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.RioTown = factory();
})(this, function () {
  'use strict';
  var V = 1, HOUR = 3600000, DAY = 24 * HOUR, MAXLV = 10;
  var RES = ['gold', 'timber', 'cattle'];

  var BUILD = {
    fort:     { name: 'Fort',     max: MAXLV, desc: 'Your stronghold. No other building can rise above the Fort, and it sets how much gold, timber and cattle you can store.' },
    barracks: { name: 'Barracks', max: MAXLV, desc: 'Trains your army. Card levels cannot go past the Barracks level, and new cards join as it grows.' },
    bank:     { name: 'Bank',     max: MAXLV, desc: 'Makes gold over time. Tap to collect; the vault holds about two hours of gold.' },
    sawmill:  { name: 'Sawmill',  max: MAXLV, desc: 'Cuts timber over time. Tap to collect; the yard holds about two hours of timber.' }
  };
  var BKEYS = ['fort', 'barracks', 'bank', 'sawmill'];
  var LOTS = [
    { key: 'stables', name: 'Stables', desc: 'Coming soon: trains riders.' },
    { key: 'foundry', name: 'Foundry', desc: 'Coming soon: casts cannon and Gatling guns.' },
    { key: 'saloon',  name: 'Saloon',  desc: 'Coming soon: recruits bandits and heroes.' },
    { key: 'ranch',   name: 'Ranch',   desc: 'Coming soon: raises cattle.' }
  ];

  // ---- economy tables (index = current level; [0] unused) ----
  // upgrade from level L to L+1: time in seconds; cost in gold, and timber = 85% of the gold (rounded to 10)
  var UP_SECS = [0, 30, 120, 300, 900, 1800, 3600, 5400, 9000, 14400];
  var UP_COST = {
    fort:     [0, 150, 450, 1100, 3000, 6500, 12000, 20000, 32000, 50000],
    barracks: [0, 100, 300, 800, 2000, 4500, 8500, 14000, 22000, 34000],
    bank:     [0, 80, 250, 700, 1800, 4000, 7500, 12500, 20000, 31000],
    sawmill:  [0, 80, 250, 700, 1800, 4000, 7500, 12500, 20000, 31000]
  };
  // production per hour at level L (Bank = gold, Sawmill = timber); a building holds BUCKET hours
  function timberOf(g) { return Math.round(g * 0.085) * 10; }
  var RATE = [0, 120, 200, 300, 450, 650, 900, 1200, 1600, 2100, 2700];
  var BUCKET = 2;
  // storage caps by Fort level
  var CAP_GT = [0, 1000, 1500, 3000, 6000, 12000, 20000, 32000, 50000, 75000, 110000];
  var CAP_C = [0, 200, 300, 500, 900, 1500, 2500, 4000, 6000, 9000, 13000];
  // card upgrade from level L to L+1
  var CARD_GOLD = [0, 60, 150, 350, 800, 1600, 3000, 5000, 8000, 12000];
  var CARD_CATTLE = [0, 10, 20, 40, 80, 150, 260, 420, 650, 1000];
  var STEP = 0.06;
  var START = { gold: 400, timber: 400, cattle: 50 };

  var CARDS = ['ranger', 'rifles', 'smith', 'bandits', 'vaqueros', 'doc', 'dyna', 'sawbones', 'sharp', 'cannon',
    'keg', 'volley', 'norther', 'stampede', 'barrage', 'gatling', 'watch', 'saloon'];
  var NAMES = { ranger: 'Ranger', rifles: 'Riflemen', smith: 'Blacksmith', bandits: 'Bandits', vaqueros: 'Vaqueros', doc: 'Snake-Oil Doc',
    dyna: 'Dynamiter', sawbones: 'Sawbones', sharp: 'Sharpshooter', cannon: 'Field Cannon', keg: 'Powder Keg', volley: 'Volley',
    norther: 'Blue Norther', stampede: 'Stampede', barrage: 'Artillery Barrage', gatling: 'Gatling Gun', watch: 'Watchtower', saloon: 'Saloon' };
  var STARTER = ['ranger', 'rifles', 'bandits', 'vaqueros', 'keg', 'volley', 'gatling', 'cannon'];
  // Barracks level -> cards it unlocks
  var BARRACKS_UNLOCK = { 2: ['smith', 'barrage'], 3: ['doc', 'watch'], 4: ['dyna', 'norther'], 5: ['sharp', 'saloon'], 6: ['sawbones', 'stampede'] };

  // ---- the map: lower Rio Grande Valley, Brownsville west/north. x: west=0 .. Gulf=1, y: north=0 .. south=1 ----
  function L(g, t, c) { return { gold: g, timber: t, cattle: c }; }
  function third(l) { return { gold: Math.round(l.gold / 3), timber: Math.round(l.timber / 3), cattle: Math.round(l.cattle / 3) }; }
  var TERR = [
    { n: 'Border Crossing', place: 'Brownsville', x: 0.763, y: 0.827, d: 'A greenhorn gang tests the river by the old bridge. Learn the ropes.', lv: 'easy', elv: 1, opts: {}, boss: null,
      deck: ['ranger', 'rifles', 'bandits', 'vaqueros', 'keg', 'gatling', 'doc', 'volley'], loot: L(300, 250, 30), pay: { gold: 150, cattle: 15 }, unlock: null },
    { n: 'Saloon Row', place: 'Olmito', x: 0.742, y: 0.707, d: 'They keep pouring out of the saloons along the rail line. Burn them down.', lv: 'easy', elv: 1, opts: {}, boss: null,
      deck: ['saloon', 'bandits', 'ranger', 'rifles', 'dyna', 'keg', 'watch', 'volley'], loot: L(400, 350, 40), pay: { gold: 200, cattle: 20 }, unlock: null },
    { n: 'Night Raid', place: 'San Benito', x: 0.695, y: 0.56, d: 'They come after dark along the resaca. Watch for the muzzle flashes.', lv: 'medium', elv: 1, opts: { night: 1 }, boss: null,
      deck: ['vaqueros', 'bandits', 'sharp', 'rifles', 'ranger', 'norther', 'keg', 'gatling'], loot: L(600, 500, 60), pay: { gold: 250, cattle: 25 }, unlock: null },
    { n: 'Iron Thunder', place: 'Harlingen', x: 0.658, y: 0.48, d: 'An artillery train in the rail yards. Rush their cannons before they shell you.', lv: 'medium', elv: 2, opts: {}, boss: null,
      deck: ['cannon', 'barrage', 'gatling', 'ranger', 'rifles', 'smith', 'keg', 'watch'], loot: L(800, 700, 80), pay: { gold: 300, cattle: 30 }, unlock: null },
    { n: 'Stampede Pass', place: 'La Feria', x: 0.595, y: 0.52, d: "Boss fort. 'Black Jack' Ybarra drives riders and cattle through the brush country. Hold the bridges.", lv: 'hard', elv: 2, opts: {}, boss: "'Black Jack' Ybarra",
      deck: ['stampede', 'vaqueros', 'bandits', 'ranger', 'sharp', 'doc', 'keg', 'volley'], loot: L(1500, 1200, 150), pay: { gold: 500, cattle: 50 }, unlock: 'stampede' },
    { n: 'The Last Fort', place: 'Mercedes', x: 0.547, y: 0.533, d: 'Their stronghold on the Llano Grande: thicker walls and a faster war chest.', lv: 'hard', elv: 2, opts: { night: 1, hp1: 1.3, e1: 1.2 }, boss: null,
      deck: ['smith', 'cannon', 'sawbones', 'rifles', 'vaqueros', 'barrage', 'keg', 'watch'], loot: L(1200, 1000, 120), pay: { gold: 400, cattle: 40 }, unlock: null },
    { n: 'Progreso Ford', place: 'Progreso', x: 0.526, y: 0.613, d: 'Smugglers wade the ford at dusk with dynamite and a saloon full of hired guns.', lv: 'medium', elv: 3, opts: { night: 1 }, boss: null,
      deck: ['bandits', 'vaqueros', 'dyna', 'rifles', 'ranger', 'volley', 'saloon', 'norther'], loot: L(1800, 1500, 180), pay: { gold: 500, cattle: 50 }, unlock: null },
    { n: 'Grove Ambush', place: 'Weslaco', x: 0.505, y: 0.52, d: 'Sharpshooters hide in the citrus groves. Their powder never runs dry.', lv: 'hard', elv: 3, opts: { e1: 1.15 }, boss: null,
      deck: ['sharp', 'rifles', 'watch', 'ranger', 'doc', 'barrage', 'keg', 'smith'], loot: L(2400, 2000, 240), pay: { gold: 600, cattle: 60 }, unlock: null },
    { n: 'Bridge Toll', place: 'Pharr', x: 0.405, y: 0.48, d: 'A gang holds the big bridge road and charges every wagon. Their guns are dug in.', lv: 'hard', elv: 4, opts: { hp1: 1.3 }, boss: null,
      deck: ['cannon', 'barrage', 'smith', 'sawbones', 'vaqueros', 'gatling', 'keg', 'rifles'], loot: L(3200, 2600, 320), pay: { gold: 700, cattle: 70 }, unlock: null },
    { n: 'Pumphouse Fort', place: 'Hidalgo', x: 0.363, y: 0.6, d: 'Boss fort. El Coyote rules the river from the old pumphouse. Walls of brick, cannon on the roof.', lv: 'hard', elv: 5, opts: { night: 1, hp1: 1.4, e1: 1.25 }, boss: 'El Coyote',
      deck: ['smith', 'cannon', 'sharp', 'sawbones', 'stampede', 'barrage', 'watch', 'vaqueros'], loot: L(6000, 5000, 600), pay: { gold: 1200, cattle: 120 }, unlock: 'sawbones' }
  ];
  TERR.forEach(function (t, i) { t.id = 't' + (i + 1); t.again = third(t.loot); });

  // ---- helpers ----
  function num(v, d) { v = +v; return isFinite(v) ? v : d; }
  function int(v, d) { return Math.round(num(v, d)); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function T(now) { return num(now, 0); }
  function okSt(st) {
    if (!st || typeof st !== 'object' || !st.b || typeof st.b !== 'object' || !st.res || typeof st.res !== 'object') return false;
    if (!st.prod || typeof st.prod !== 'object') st.prod = {};
    if (!st.cards || typeof st.cards !== 'object') st.cards = {};
    return true;
  }
  function isB(b) { return BKEYS.indexOf(b) >= 0; }
  function isProd(b) { return b === 'bank' || b === 'sawmill'; }
  function lvl(st, b) { return okSt(st) && isB(b) ? clamp(int(st.b[b], 1), 1, MAXLV) : 1; }
  function mulAt(l) { return Math.round((1 + STEP * (clamp(int(l, 1), 1, MAXLV) - 1)) * 100) / 100; }
  function zero() { return { gold: 0, timber: 0, cattle: 0 }; }
  function fmt(s) {
    s = Math.max(0, Math.round(s));
    if (s < 60) return s + 's';
    if (s < 3600) return Math.floor(s / 60) + 'm' + (s % 60 ? ' ' + (s % 60) + 's' : '');
    return Math.floor(s / 3600) + 'h' + (Math.floor(s % 3600 / 60) ? ' ' + Math.floor(s % 3600 / 60) + 'm' : '');
  }

  function newTown(now) {
    now = T(now);
    var st = { v: V, b: { fort: 1, barracks: 1, bank: 1, sawmill: 1 }, res: { gold: START.gold, timber: START.timber, cattle: START.cattle },
      prod: { bank: now, sawmill: now }, job: null, cards: {}, got: [], terr: [], payC: { gold: 0, cattle: 0 } };
    CARDS.forEach(function (k) { st.cards[k] = 1; });
    TERR.forEach(function () { st.terr.push({ s: 0, at: 0, pa: 0 }); });
    return st;
  }

  function load(raw, now) {
    now = T(now);
    var st = newTown(now);
    try {
      if (typeof raw === 'string') raw = JSON.parse(raw);
    } catch (e) { raw = null; }
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return st;
    var i;
    if (raw.b && typeof raw.b === 'object') BKEYS.forEach(function (k) { st.b[k] = clamp(int(raw.b[k], 1), 1, MAXLV); });
    if (raw.res && typeof raw.res === 'object') RES.forEach(function (k) { st.res[k] = Math.max(0, int(raw.res[k], st.res[k])); });
    if (raw.prod && typeof raw.prod === 'object') ['bank', 'sawmill'].forEach(function (k) { var v = num(raw.prod[k], now); st.prod[k] = Math.min(v, now); });
    if (raw.job && typeof raw.job === 'object' && isB(raw.job.b) && isFinite(+raw.job.end) && isFinite(+raw.job.start))
      st.job = { b: raw.job.b, start: +raw.job.start, end: +raw.job.end };
    if (raw.cards && typeof raw.cards === 'object') CARDS.forEach(function (k) { st.cards[k] = clamp(int(raw.cards[k], 1), 1, MAXLV); });
    if (Array.isArray(raw.got)) st.got = raw.got.filter(function (k, j, a) { return CARDS.indexOf(k) >= 0 && a.indexOf(k) === j; });
    if (Array.isArray(raw.terr)) for (i = 0; i < TERR.length; i++) {
      var r = raw.terr[i];
      if (r && typeof r === 'object') { var s = clamp(int(r.s, 0), 0, 3); st.terr[i] = { s: s, at: s ? num(r.at, now) : 0, pa: s ? Math.min(num(r.pa, now), now) : 0 }; }
    }
    if (raw.payC && typeof raw.payC === 'object') { st.payC.gold = clamp(num(raw.payC.gold, 0), 0, 1); st.payC.cattle = clamp(num(raw.payC.cattle, 0), 0, 1); }
    // migrate the old Trail (localStorage rio-trail): stars for the first six battles
    if (Array.isArray(raw.trail)) for (i = 0; i < 6 && i < raw.trail.length; i++) {
      var ts = clamp(int(raw.trail[i], 0), 0, 3);
      if (ts > st.terr[i].s) {
        if (!st.terr[i].s) { st.terr[i].at = now; st.terr[i].pa = now; if (TERR[i].unlock && st.got.indexOf(TERR[i].unlock) < 0) st.got.push(TERR[i].unlock); }
        st.terr[i].s = ts;
      }
    }
    // the map only opens in order: drop wins that skip a gap
    for (i = 1; i < TERR.length; i++) if (!st.terr[i - 1].s) st.terr[i] = { s: 0, at: 0, pa: 0 };
    // no building above the Fort, no card above the Barracks
    BKEYS.forEach(function (k) { if (k !== 'fort') st.b[k] = Math.min(st.b[k], st.b.fort); });
    if (st.job && (st.job.b !== 'fort' && st.b[st.job.b] >= st.b.fort || st.b[st.job.b] >= MAXLV)) st.job = null;
    CARDS.forEach(function (k) { st.cards[k] = Math.min(st.cards[k], st.b.barracks); });
    var c = caps(st);
    RES.forEach(function (k) { st.res[k] = Math.min(st.res[k], c[k]); });
    return st;
  }

  function caps(st) {
    var f = lvl(st, 'fort');
    return { gold: CAP_GT[f], timber: CAP_GT[f], cattle: CAP_C[f] };
  }

  function rate(st, b) { return isProd(b) && okSt(st) ? RATE[lvl(st, b)] : 0; }
  function bucket(st, b) { return rate(st, b) * BUCKET; }
  function rawPend(st, b, now) {
    var r = rate(st, b), t0 = num(st.prod && st.prod[b], now);
    return Math.max(0, r * (T(now) - t0) / HOUR);
  }
  function pending(st, b, now) {
    if (!isProd(b) || !okSt(st)) return 0;
    return Math.floor(Math.min(bucket(st, b), rawPend(st, b, now)));
  }

  function addRes(st, k, amt) {
    var c = caps(st)[k], have = int(st.res[k], 0), got = Math.max(0, Math.min(amt, c - have));
    st.res[k] = have + got;
    return got;
  }

  function collect(st, b, now) {
    var out = { got: 0, lost: 0 };
    if (!isProd(b) || !okSt(st)) return out;
    now = T(now);
    var p = pending(st, b, now), k = b === 'bank' ? 'gold' : 'timber', r = rate(st, b);
    if (!st.prod) st.prod = {};
    if (p >= bucket(st, b)) st.prod[b] = now;            // full: the clock restarts now
    else st.prod[b] = num(st.prod[b], now) + (r ? p * HOUR / r : 0); // keep the fraction of the next unit
    if (st.prod[b] > now) st.prod[b] = now;
    out.got = addRes(st, k, p);
    out.lost = p - out.got;
    return out;
  }

  function finish(st, now) {
    var done = [];
    if (!okSt(st) || !st.job) return done;
    now = T(now);
    var j = st.job;
    if (!isB(j.b)) { st.job = null; return done; }
    if (now >= num(j.end, 0)) {
      var b = j.b;
      // keep what a producer already made: re-base its clock to the new rate
      var keep = isProd(b) ? Math.min(bucket(st, b), rawPend(st, b, now)) : 0;
      st.b[b] = Math.min(MAXLV, lvl(st, b) + 1);
      if (isProd(b)) st.prod[b] = now - keep * HOUR / rate(st, b);
      st.job = null;
      done.push(b);
    }
    return done;
  }

  function nextText(st, b, l) {
    if (l >= MAXLV) return 'Top level.';
    var n = l + 1;
    if (b === 'fort') return 'Storage ' + CAP_GT[n] + ' gold/timber, ' + CAP_C[n] + ' cattle. Other buildings can reach level ' + n + '.';
    if (b === 'barracks') {
      var u = BARRACKS_UNLOCK[n];
      return 'Cards can reach level ' + n + '.' + (u ? ' Unlocks ' + u.map(function (k) { return NAMES[k]; }).join(' and ') + '.' : '');
    }
    return (b === 'bank' ? 'Gold' : 'Timber') + ' ' + RATE[l] + ' -> ' + RATE[n] + ' an hour; holds ' + RATE[n] * BUCKET + '.';
  }

  function bInfo(st, b, now) {
    now = T(now);
    if (!isB(b)) return { lvl: 0, max: MAXLV, cost: { gold: 0, timber: 0 }, secs: 0, ok: false, why: 'Unknown building', next: '', job: null };
    var l = lvl(st, b), top = l >= MAXLV;
    var cost = top ? { gold: 0, timber: 0 } : { gold: UP_COST[b][l], timber: timberOf(UP_COST[b][l]) };
    var secs = top ? 0 : UP_SECS[l], job = null, why = '';
    if (okSt(st) && st.job && st.job.b === b) {
      var tot = Math.max(1, num(st.job.end, now) - num(st.job.start, now)), left = Math.max(0, num(st.job.end, now) - now);
      job = { left: Math.ceil(left / 1000), pct: clamp(Math.round(100 * (1 - left / tot)), 0, 100) };
    }
    if (!okSt(st)) why = 'No town';
    else if (top) why = 'Top level';
    else if (job) why = 'Upgrading';
    else if (st.job) why = 'Builder is busy on the ' + BUILD[st.job.b].name;
    else if (b !== 'fort' && l >= lvl(st, 'fort')) why = 'Upgrade the Fort to level ' + (l + 1) + ' first';
    else if (st.res.gold < cost.gold) why = 'Need ' + (cost.gold - int(st.res.gold, 0)) + ' more gold';
    else if (st.res.timber < cost.timber) why = 'Need ' + (cost.timber - int(st.res.timber, 0)) + ' more timber';
    return { lvl: l, max: MAXLV, cost: cost, secs: secs, time: fmt(secs), ok: !why, why: why, next: nextText(st, b, l), job: job };
  }

  function startUp(st, b, now) {
    now = T(now);
    if (okSt(st)) finish(st, now);
    var i = bInfo(st, b, now);
    if (!i.ok) return { ok: false, why: i.why };
    st.res.gold -= i.cost.gold; st.res.timber -= i.cost.timber;
    st.job = { b: b, start: now, end: now + i.secs * 1000 };
    return { ok: true, why: '' };
  }

  function unlocked(st) {
    var bl = lvl(st, 'barracks'), got = okSt(st) && Array.isArray(st.got) ? st.got : [];
    return CARDS.filter(function (k) {
      if (STARTER.indexOf(k) >= 0 || got.indexOf(k) >= 0) return true;
      for (var n = 2; n <= bl; n++) if (BARRACKS_UNLOCK[n] && BARRACKS_UNLOCK[n].indexOf(k) >= 0) return true;
      return false;
    });
  }
  function unlockText(k) {
    if (STARTER.indexOf(k) >= 0) return 'Starter card';
    var s = '';
    for (var n in BARRACKS_UNLOCK) if (BARRACKS_UNLOCK[n].indexOf(k) >= 0) s = 'Barracks ' + n;
    TERR.forEach(function (t) { if (t.unlock === k) s += (s ? ' or win ' : 'Win ') + t.n; });
    return s;
  }
  function cardLvl(st, k) { return okSt(st) && st.cards ? clamp(int(st.cards[k], 1), 1, MAXLV) : 1; }
  function levels(st) {
    var o = {};
    CARDS.forEach(function (k) { o[k] = cardLvl(st, k); });
    return o;
  }

  function cInfo(st, key) {
    if (CARDS.indexOf(key) < 0) return { lvl: 0, unlocked: false, unlockText: '', cost: { gold: 0, cattle: 0 }, ok: false, why: 'Unknown card', mul: 1, nextMul: 1 };
    var l = cardLvl(st, key), un = unlocked(st).indexOf(key) >= 0, top = l >= MAXLV;
    var cost = top ? { gold: 0, cattle: 0 } : { gold: CARD_GOLD[l], cattle: CARD_CATTLE[l] }, why = '';
    if (!okSt(st)) why = 'No town';
    else if (!un) why = 'Locked: ' + unlockText(key);
    else if (top) why = 'Top level';
    else if (l >= lvl(st, 'barracks')) why = 'Upgrade the Barracks to level ' + (l + 1) + ' first';
    else if (st.res.gold < cost.gold) why = 'Need ' + (cost.gold - int(st.res.gold, 0)) + ' more gold';
    else if (st.res.cattle < cost.cattle) why = 'Need ' + (cost.cattle - int(st.res.cattle, 0)) + ' more cattle';
    return { lvl: l, unlocked: un, unlockText: unlockText(key), cost: cost, ok: !why, why: why, mul: mulAt(l), nextMul: mulAt(top ? l : l + 1) };
  }

  function upCard(st, key) {
    var i = cInfo(st, key);
    if (!i.ok) return { ok: false, why: i.why };
    st.res.gold -= i.cost.gold; st.res.cattle -= i.cost.cattle;
    st.cards[key] = i.lvl + 1;
    return { ok: true, why: '' };
  }

  // ---- map ----
  function tIdx(i) { i = int(i, -1); return i >= 0 && i < TERR.length ? i : -1; }
  function tRec(st, i) { return okSt(st) && Array.isArray(st.terr) && st.terr[i] && typeof st.terr[i] === 'object' ? st.terr[i] : null; }
  function tOpen(st, i) {
    i = tIdx(i);
    if (i < 0 || !okSt(st)) return false;
    if (i === 0) return true;
    var p = tRec(st, i - 1);
    return !!(p && p.s > 0);
  }
  function tInfo(st, i, now) {
    i = tIdx(i);
    var r = i >= 0 ? tRec(st, i) : null, s = r ? clamp(int(r.s, 0), 0, 3) : 0;
    return { open: tOpen(st, i), held: s > 0, stars: s, firstWin: s > 0 ? int(r.at, 0) : 0 };
  }

  function addLoot(st, loot) {
    var got = zero(), lost = zero();
    if (!okSt(st) || !loot || typeof loot !== 'object') return { got: got, lost: lost };
    RES.forEach(function (k) {
      var a = Math.max(0, int(loot[k], 0));
      got[k] = addRes(st, k, a); lost[k] = a - got[k];
    });
    return { got: got, lost: lost };
  }

  function winT(st, i, stars, now) {
    now = T(now);
    i = tIdx(i);
    if (i < 0 || !tOpen(st, i)) return { loot: zero(), unlocked: null, got: zero(), lost: zero(), first: false };
    if (!Array.isArray(st.terr)) st.terr = [];
    var r = tRec(st, i) || (st.terr[i] = { s: 0, at: 0, pa: 0 });
    var t = TERR[i], first = !(r.s > 0), un = null;
    stars = clamp(int(stars, 1), 1, 3);
    if (first) {
      payT(st, now); // settle pay owed before this territory joins
      r.at = now; r.pa = now;
      if (t.unlock) {
        if (!Array.isArray(st.got)) st.got = [];
        var before = unlocked(st).indexOf(t.unlock) >= 0;
        if (st.got.indexOf(t.unlock) < 0) st.got.push(t.unlock);
        if (!before) un = t.unlock;
      }
    }
    r.s = Math.max(int(r.s, 0), stars);
    var loot = first ? t.loot : t.again, a = addLoot(st, loot);
    return { loot: { gold: loot.gold, timber: loot.timber, cattle: loot.cattle }, unlocked: un, got: a.got, lost: a.lost, first: first };
  }

  function payT(st, now) {
    var out = { gold: 0, cattle: 0 };
    if (!okSt(st) || !Array.isArray(st.terr)) return out;
    now = T(now);
    if (!st.payC || typeof st.payC !== 'object') st.payC = { gold: 0, cattle: 0 };
    var g = num(st.payC.gold, 0), c = num(st.payC.cattle, 0);
    for (var i = 0; i < TERR.length; i++) {
      var r = tRec(st, i);
      if (!r || !(r.s > 0)) continue;
      var pa = num(r.pa, now), dt = clamp(now - pa, 0, 2 * DAY);
      g += TERR[i].pay.gold * dt / DAY; c += TERR[i].pay.cattle * dt / DAY;
      r.pa = Math.max(pa, now);
    }
    out.gold = Math.floor(g); out.cattle = Math.floor(c);
    st.payC.gold = g - out.gold; st.payC.cattle = c - out.cattle;
    var a = addLoot(st, out);
    return { gold: a.got.gold, cattle: a.got.cattle, lost: { gold: a.lost.gold, cattle: a.lost.cattle } };
  }
  // pay waiting on the map right now (does not change anything)
  function payDue(st, now) {
    var g = 0, c = 0;
    if (!okSt(st) || !Array.isArray(st.terr)) return { gold: 0, cattle: 0 };
    now = T(now);
    for (var i = 0; i < TERR.length; i++) {
      var r = tRec(st, i);
      if (!r || !(r.s > 0)) continue;
      var dt = clamp(now - num(r.pa, now), 0, 2 * DAY);
      g += TERR[i].pay.gold * dt / DAY; c += TERR[i].pay.cattle * dt / DAY;
    }
    return { gold: Math.floor(g + num(st.payC && st.payC.gold, 0)), cattle: Math.floor(c + num(st.payC && st.payC.cattle, 0)) };
  }

  function quickLoot(won, now) { return won ? { gold: 60, timber: 40, cattle: 5 } : { gold: 15, timber: 10, cattle: 0 }; }

  // belt and braces: no exported function may throw, whatever it is given
  function safe(f, d) { return function () { try { return f.apply(null, arguments); } catch (e) { return typeof d === 'function' ? d() : d; } }; }
  var no = function () { return { ok: false, why: 'Something went wrong' }; };
  newTown = safe(newTown); load = safe(load, function () { return newTown(0); });
  caps = safe(caps, function () { return { gold: CAP_GT[1], timber: CAP_GT[1], cattle: CAP_C[1] }; });
  pending = safe(pending, 0); rate = safe(rate, 0); collect = safe(collect, function () { return { got: 0, lost: 0 }; });
  finish = safe(finish, function () { return []; }); startUp = safe(startUp, no); upCard = safe(upCard, no);
  bInfo = safe(bInfo, function () { return { lvl: 0, max: MAXLV, cost: { gold: 0, timber: 0 }, secs: 0, ok: false, why: 'Something went wrong', next: '', job: null }; });
  cInfo = safe(cInfo, function () { return { lvl: 0, unlocked: false, unlockText: '', cost: { gold: 0, cattle: 0 }, ok: false, why: 'Something went wrong', mul: 1, nextMul: 1 }; });
  unlocked = safe(unlocked, function () { return STARTER.slice(); }); levels = safe(levels, function () { return {}; });
  tOpen = safe(tOpen, false); tInfo = safe(tInfo, function () { return { open: false, held: false, stars: 0, firstWin: 0 }; });
  winT = safe(winT, function () { return { loot: zero(), unlocked: null, got: zero(), lost: zero(), first: false }; });
  payT = safe(payT, function () { return { gold: 0, cattle: 0 }; }); payDue = safe(payDue, function () { return { gold: 0, cattle: 0 }; });
  addLoot = safe(addLoot, function () { return { got: zero(), lost: zero() }; });

  return { V: V, RES: RES, BUILD: BUILD, LOTS: LOTS, TERR: TERR, CARDS: CARDS, STARTER: STARTER, BARRACKS_UNLOCK: BARRACKS_UNLOCK,
    UP_SECS: UP_SECS, UP_COST: UP_COST, timberOf: timberOf, RATE: RATE, CAP_GT: CAP_GT, CAP_C: CAP_C, CARD_GOLD: CARD_GOLD, CARD_CATTLE: CARD_CATTLE, START: START,
    newTown: newTown, load: load, caps: caps, pending: pending, rate: rate, collect: collect, finish: finish, bInfo: bInfo, startUp: startUp,
    cInfo: cInfo, upCard: upCard, unlocked: unlocked, levels: levels, mul: mulAt, tOpen: tOpen, tInfo: tInfo, winT: winT, payT: payT, payDue: payDue,
    quickLoot: quickLoot, addLoot: addLoot, fmt: fmt };
});

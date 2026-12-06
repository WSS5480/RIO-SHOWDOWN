// Rio Showdown (working title) — match engine + bots. Pure: no DOM, no clock, no network.
// The same file runs in the phone, in the tests and (later) on the server.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Game = factory();
})(this, function () {
  'use strict';
  var W = 18, H = 32, RIVER = 16, BR = [4.5, 13.5], DT = 0.1, BANK = 2.2, EDGE = BANK + 0.4;
  var MATCH = 180, OT = 60, EMAX = 10, ERATE = 0.5;

  // type: troop | spell | bldg
  var CARDS = {
    ranger:   { name: 'Ranger',        cost: 3, type: 'troop', n: 1, hp: 720,  dmg: 90,  hs: 1.1, range: 0.9, speed: 1.35, r: 0.55, desc: 'Tough lawman. Good in front.' },
    rifles:   { name: 'Riflemen',      cost: 3, type: 'troop', n: 2, hp: 150,  dmg: 48,  hs: 1.1, range: 5.0, speed: 1.3,  r: 0.42, desc: 'Two shooters. Keep them behind a tank.' },
    smith:    { name: 'Blacksmith',    cost: 5, type: 'troop', n: 1, hp: 2100, dmg: 140, hs: 1.5, range: 0.9, speed: 0.85, r: 0.75, bonly: 1, desc: 'Slow giant. Only attacks towers and buildings.' },
    bandits:  { name: 'Bandits',       cost: 2, type: 'troop', n: 3, hp: 95,   dmg: 42,  hs: 1.0, range: 0.8, speed: 2.0,  r: 0.38, desc: 'Three fast, cheap fighters.' },
    vaqueros: { name: 'Vaqueros',      cost: 4, type: 'troop', n: 1, hp: 640,  dmg: 115, hs: 1.3, range: 1.0, speed: 2.2,  r: 0.62, charge: 1, desc: 'Fast rider. First hit does double.' },
    doc:      { name: 'Snake-Oil Doc', cost: 5, type: 'troop', n: 1, hp: 330,  dmg: 115, hs: 1.6, range: 5.0, speed: 1.2,  r: 0.45, splash: 1.5, ft: 0.3, desc: 'Throws bottles that splash a crowd.' },
    dyna:     { name: 'Dynamiter',     cost: 4, type: 'troop', n: 1, hp: 260,  dmg: 135, hs: 1.9, range: 4.5, speed: 1.2,  r: 0.45, splash: 1.5, ft: 0.35, desc: 'Lobs dynamite. Slow, big splash.' },
    sawbones: { name: 'Sawbones',      cost: 4, type: 'troop', n: 1, hp: 420,  dmg: 32,  hs: 1.2, range: 3.0, speed: 1.3,  r: 0.45, heal: 45, desc: 'Heals friends around him.' },
    sharp:    { name: 'Sharpshooter',  cost: 5, type: 'troop', n: 1, hp: 230,  dmg: 210, hs: 2.6, range: 7.5, speed: 1.1,  r: 0.42, desc: 'Very long range. Slow, heavy shots.' },
    cannon:   { name: 'Field Cannon',  cost: 5, type: 'troop', n: 1, hp: 380,  dmg: 185, hs: 3.4, range: 9.5, speed: 0.75, r: 0.7,  splash: 1.6, ft: 0.7, desc: 'Artillery. Outranges towers. Slow and fragile.' },
    keg:      { name: 'Powder Keg',    cost: 4, type: 'spell', radius: 2.5, dmg: 360, tower: 0.35, desc: 'Big blast. Less damage to towers.' },
    volley:   { name: 'Volley',        cost: 3, type: 'spell', radius: 4.0, dmg: 115, tower: 0.35, desc: 'Wide, light damage. Clears swarms.' },
    norther:  { name: 'Blue Norther',  cost: 4, type: 'spell', radius: 3.0, freeze: 4, desc: 'Freezes everything in the area 4 seconds.' },
    stampede: { name: 'Stampede',      cost: 6, type: 'spell', radius: 1.6, dmg: 230, tower: 0.35, run: 13, desc: 'A herd runs up the lane and tramples.' },
    barrage:  { name: 'Artillery Barrage', cost: 5, type: 'spell', radius: 3.2, dmg: 120, tower: 0.35, shells: 6, splash: 1.5, desc: 'Six shells rain down over two seconds.' },
    gatling:  { name: 'Gatling Gun',   cost: 4, type: 'bldg', hp: 520, dmg: 30,  hs: 0.25, range: 5.5, r: 0.8, life: 30, desc: 'Fast-firing gun. Lasts 30 seconds.' },
    watch:    { name: 'Watchtower',    cost: 5, type: 'bldg', hp: 680, dmg: 115, hs: 1.2,  range: 7.5, r: 0.8, life: 35, desc: 'Long-range tower. Lasts 35 seconds.' },
    saloon:   { name: 'Saloon',        cost: 6, type: 'bldg', hp: 620, r: 0.9, life: 40, spawn: 4.5, desc: 'Sends out a Bandit every few seconds.' }
  };
  var KEYS = Object.keys(CARDS);
  var DEFAULT_DECK = ['ranger', 'rifles', 'smith', 'bandits', 'vaqueros', 'cannon', 'barrage', 'keg'];
  // heroes: a power on a cooldown, not a unit. opts.hero = [key|null, key|null]; no hero -> the match runs exactly as before.
  var HEROES = {
    rally: { name: 'Captain McNelly', power: 'Rally', side: 'Rangers', cd: 25, first: 8, radius: 3.5, dur: 6, as: 1.4, ms: 1.25,
      desc: 'Tap a spot: friendly soldiers there fight 40% faster and march 25% faster for 6 seconds.' },
    wagon: { name: 'El Coyote', power: 'Dynamite Wagon', side: 'Outlaws', cd: 30, first: 30, warn: 1.5, speed: 4.5, radius: 2.4, dmg: 420, tower: 0.4,
      desc: 'A burning wagon rolls down a lane and blows up on the first enemy it touches.' }
  };
  var TOWER = { hp: 1400, dmg: 60, hs: 0.8, range: 7.0, r: 1.1 };
  var KING = { hp: 2500, dmg: 65, hs: 1.0, range: 7.0, r: 1.4 };

  function rng(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shuffle(a, R) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function validDeck(d) {
    if (!Array.isArray(d) || d.length !== 8) return false;
    var seen = {};
    for (var i = 0; i < 8; i++) { if (!CARDS[d[i]] || seen[d[i]]) return false; seen[d[i]] = 1; }
    return true;
  }

  // card levels: opts.lv = [ {key: lvl}, {key: lvl} ] (either side may be missing). +6% a level over level 1.
  function lvMul(l) { l = Math.round(+l); if (!isFinite(l)) return 1; l = Math.max(1, Math.min(10, l)); return 1 + 0.06 * (l - 1); }
  function sideMul(s, side, key) { var o = s.lv && s.lv[side]; return o && typeof o === 'object' && o[key] != null ? lvMul(o[key]) : 1; }

  function newMatch(deck0, deck1, seed, opts) {
    opts = opts || {};
    var R = rng(seed || 1);
    var s = { t: 0, dur: MATCH, ot: false, over: false, winner: null, energy: [5, 5], ents: [], zones: [], pend: [], nid: 1, R: R,
      hand: [[], []], queue: [[], []], stats: [{ dmg: 0, cards: 0, by: {} }, { dmg: 0, cards: 0, by: {} }], erate: [1, opts.e1 || 1] };
    if (Array.isArray(opts.lv)) s.lv = [opts.lv[0] || null, opts.lv[1] || null];
    if (Array.isArray(opts.hero) && (HEROES[opts.hero[0]] || HEROES[opts.hero[1]])) {
      s.hero = [0, 1].map(function (sd) { var k = opts.hero[sd]; return HEROES[k] ? { k: k, ready: HEROES[k].first, uses: 0 } : null; });
      s.wag = [];
    }
    [deck0, deck1].forEach(function (d, side) {
      if (!validDeck(d)) d = DEFAULT_DECK;
      var q = shuffle(d, R);
      s.hand[side] = q.slice(0, 4); s.queue[side] = q.slice(4);
    });
    function tw(side, kind, x, y) {
      var b = kind === 'king' ? KING : TOWER;
      s.ents.push({ id: s.nid++, side: side, kind: kind, c: kind, x: x, y: y, hp: Math.round(b.hp * (side === 1 ? (opts.hp1 || 1) : 1)), max: Math.round(b.hp * (side === 1 ? (opts.hp1 || 1) : 1)), cd: 0, r: b.r, fz: 0, dep: 0 });
    }
    tw(0, 'tower', BR[0], 25.5); tw(0, 'tower', BR[1], 25.5); tw(0, 'king', 9, 29.4);
    tw(1, 'tower', BR[0], 6.5); tw(1, 'tower', BR[1], 6.5); tw(1, 'king', 9, 2.6);
    return s;
  }

  function canPlace(s, side, key, x, y) {
    var c = CARDS[key];
    if (!c || !(x >= 0.5 && x <= W - 0.5 && y >= 0.5 && y <= H - 0.5)) return false;
    if (c.type === 'spell') return true;
    return side === 0 ? y >= RIVER + EDGE : y <= RIVER - EDGE;
  }

  function spawn(s, side, key, x, y, m) {
    var c = CARDS[key];
    if (m === undefined) m = sideMul(s, side, key);
    var hp = m === 1 ? c.hp : Math.round(c.hp * m);
    var e = { id: s.nid++, side: side, kind: c.type === 'bldg' ? 'bldg' : 'unit', c: key, x: x, y: y, hp: hp, max: hp, m: m,
      cd: 0.4, r: c.r, fz: 0, dep: s.t + 0.8, life: c.life || 0, sp: c.spawn ? c.spawn * 0.6 : 0, ch: c.charge ? 1 : 0 };
    s.ents.push(e);
    return e;
  }

  function hurt(s, e, amt, side, ev, key) {
    if (e.hp <= 0) return;
    e.hp -= amt;
    if (side === 0 || side === 1) { var real = Math.min(amt, e.hp + amt); s.stats[side].dmg += real; if (key) s.stats[side].by[key] = (s.stats[side].by[key] || 0) + real; }
    if (e.hp <= 0) ev.push({ e: 'die', id: e.id, kind: e.kind, c: e.c, side: e.side, x: e.x, y: e.y });
  }

  function blast(s, side, c, x, y, ev, key, m) {
    for (var i = 0; i < s.ents.length; i++) {
      var e = s.ents[i];
      if (e.side === side || e.hp <= 0) continue;
      var d = Math.hypot(e.x - x, e.y - y) - e.r;
      if (d > c.radius) continue;
      if (c.freeze) e.fz = Math.max(e.fz, s.t + c.freeze);
      if (c.dmg) hurt(s, e, c.dmg * (m || 1) * ((e.kind === 'tower' || e.kind === 'king') ? c.tower : 1), side, ev, key);
    }
  }

  // play hand slot i at (x,y). Returns null on success or a reason string.
  function play(s, side, i, x, y, ev) {
    if (s.over) return 'over';
    var key = s.hand[side][i], c = CARDS[key];
    if (!c) return 'card';
    if (s.energy[side] < c.cost) return 'energy';
    if (!canPlace(s, side, key, x, y)) return 'place';
    s.energy[side] -= c.cost;
    s.stats[side].cards++;
    s.queue[side].push(key);
    s.hand[side][i] = s.queue[side].shift();
    ev = ev || [];
    ev.push({ e: 'play', side: side, c: key, x: x, y: y });
    var m = sideMul(s, side, key);
    if (c.type === 'troop') {
      for (var k = 0; k < c.n; k++) {
        var a = (k / c.n) * Math.PI * 2, o = c.n > 1 ? 0.6 : 0;
        spawn(s, side, key, x + Math.cos(a) * o, y + Math.sin(a) * o);
      }
    } else if (c.type === 'bldg') {
      spawn(s, side, key, x, y);
    } else if (c.shells) {
      for (var n = 0; n < c.shells; n++) {
        var sa = s.R() * Math.PI * 2, sd = Math.sqrt(s.R()) * c.radius * 0.75;
        var sh = { at: Math.round((s.t + 0.7 + n * 0.28) * 10) / 10, side: side, x: x + Math.cos(sa) * sd, y: y + Math.sin(sa) * sd, dmg: c.dmg * m, r: c.splash, tm: c.tower, c: key };
        s.pend.push(sh); ev.push({ e: 'shell', x: sh.x, y: sh.y, at: sh.at });
      }
    } else if (c.run) {
      s.zones.push({ side: side, c: key, x: x, y: y, vy: side === 0 ? -7 : 7, left: c.run, hit: {}, m: m });
    } else {
      blast(s, side, c, x, y, ev, key, m);
    }
    return null;
  }

  // hero power. Returns null on success or a reason string (none | over | cooldown | place).
  function heroReady(s, side) { var h = s.hero && s.hero[side]; return !!h && !s.over && h.ready <= s.t + 1e-9; }
  function heroUse(s, side, x, y, ev) {
    var h = s.hero && s.hero[side];
    if (!h) return 'none';
    if (s.over) return 'over';
    if (h.ready > s.t + 1e-9) return 'cooldown';
    if (!(x >= 0 && x <= W && y >= 0 && y <= H)) return 'place';
    var H0 = HEROES[h.k], i, e;
    ev = ev || [];
    h.ready = Math.round((s.t + H0.cd) * 10) / 10; h.uses++;
    if (h.k === 'rally') {
      var ids = [];
      for (i = 0; i < s.ents.length; i++) {
        e = s.ents[i];
        if (e.side === side && e.kind === 'unit' && e.hp > 0 && Math.hypot(e.x - x, e.y - y) <= H0.radius + e.r) { e.rl = s.t + H0.dur; ids.push(e.id); }
      }
      ev.push({ e: 'hero', k: 'rally', side: side, x: x, y: y, r: H0.radius, ids: ids, until: s.t + H0.dur });
    } else if (h.k === 'wagon') {
      var lane = x < W / 2 ? 0 : 1, wy = side === 1 ? 8.6 : H - 8.6;
      var w = { id: s.nid++, side: side, lane: lane, x: BR[lane], y: wy, vy: side === 1 ? H0.speed : -H0.speed, go: Math.round((s.t + H0.warn) * 10) / 10 };
      s.wag.push(w);
      ev.push({ e: 'hero', k: 'wagon', side: side, id: w.id, lane: lane, x: w.x, y: w.y, vy: w.vy, go: w.go });
    }
    return null;
  }
  function wagons(s, ev) {
    var H0 = HEROES.wagon, E = s.ents;
    for (var i = s.wag.length - 1; i >= 0; i--) {
      var w = s.wag[i];
      if (w.go > s.t) continue;
      w.y += w.vy * DT;
      var hit = w.y < 1 || w.y > H - 1;
      for (var j = 0; j < E.length && !hit; j++) { var o = E[j]; if (o.side !== w.side && o.hp > 0 && Math.hypot(o.x - w.x, o.y - w.y) - o.r <= 0.7) hit = true; }
      if (!hit) continue;
      s.wag.splice(i, 1);
      for (j = 0; j < E.length; j++) {
        var v = E[j];
        if (v.side !== w.side && v.hp > 0 && Math.hypot(v.x - w.x, v.y - w.y) - v.r <= H0.radius) hurt(s, v, H0.dmg * ((v.kind === 'tower' || v.kind === 'king') ? H0.tower : 1), w.side, ev, 'wagon');
      }
      ev.push({ e: 'boom', x: w.x, y: w.y, r: H0.radius, c: 'wagon', id: w.id });
    }
  }

  function steer(u, tx, ty) {
    var uTop = u.y < RIVER, tTop = ty < RIVER;
    if (uTop === tTop && Math.abs(u.y - RIVER) >= BANK) return [tx, ty];
    var b0 = Math.abs(u.x - BR[0]) + Math.abs(tx - BR[0]), b1 = Math.abs(u.x - BR[1]) + Math.abs(tx - BR[1]);
    var bx = b0 <= b1 ? BR[0] : BR[1];
    if (Math.abs(u.y - RIVER) < BANK) return [bx, tTop ? RIVER - BANK - 0.2 : RIVER + BANK + 0.2];
    var near = uTop ? RIVER - BANK : RIVER + BANK;
    if (Math.abs(u.x - bx) > 0.5) return [bx, near];
    return [bx, uTop ? RIVER + BANK + 0.2 : RIVER - BANK - 0.2];
  }

  function towers(s, side) {
    var n = 0;
    for (var i = 0; i < s.ents.length; i++) { var e = s.ents[i]; if (e.side === side && (e.kind === 'tower' || e.kind === 'king') && e.hp > 0) n++; }
    return n;
  }
  function lowTower(s, side) {
    var m = 1;
    for (var i = 0; i < s.ents.length; i++) { var e = s.ents[i]; if (e.side === side && (e.kind === 'tower' || e.kind === 'king')) m = Math.min(m, Math.max(0, e.hp) / e.max); }
    return m;
  }
  function finish(s, w, ev) { s.over = true; s.winner = w; ev.push({ e: 'over', winner: w }); }

  function step(s) {
    var ev = [];
    if (s.over) return ev;
    s.t = Math.round((s.t + DT) * 10) / 10;
    var rate = ERATE * ((s.ot || s.t >= s.dur - 60) ? 2 : 1);
    s.energy[0] = Math.min(EMAX, s.energy[0] + rate * DT);
    s.energy[1] = Math.min(EMAX, s.energy[1] + rate * DT * s.erate[1]);
    var E = s.ents, i, j, e, c;
    // shells and thrown things land
    for (i = s.pend.length - 1; i >= 0; i--) {
      var P = s.pend[i];
      if (P.at > s.t) continue;
      s.pend.splice(i, 1);
      for (j = 0; j < E.length; j++) {
        var v = E[j];
        if (v.side !== P.side && v.hp > 0 && Math.hypot(v.x - P.x, v.y - P.y) - v.r <= P.r) hurt(s, v, P.dmg * ((v.kind === 'tower' || v.kind === 'king') ? P.tm : 1), P.side, ev, P.c);
      }
      ev.push({ e: 'boom', x: P.x, y: P.y, r: P.r, c: P.c });
    }
    if (s.wag) wagons(s, ev);

    for (i = 0; i < E.length; i++) {
      e = E[i];
      if (e.hp <= 0) continue;
      var isT = e.kind === 'tower' || e.kind === 'king';
      c = isT ? (e.kind === 'king' ? KING : TOWER) : CARDS[e.c];
      if (e.kind === 'bldg') {
        e.life -= DT;
        if (e.life <= 0) { e.hp = 0; ev.push({ e: 'die', id: e.id, kind: 'bldg', c: e.c, side: e.side, x: e.x, y: e.y }); continue; }
      }
      if (e.dep > s.t || e.fz > s.t) continue;
      if (c.spawn) {
        e.sp -= DT;
        if (e.sp <= 0) { e.sp = c.spawn; spawn(s, e.side, 'bandits', e.x, e.y + (e.side === 0 ? -1.1 : 1.1), e.m === undefined ? 1 : e.m).dep = s.t + 0.3; }
        continue;
      }
      if (c.heal) {
        for (j = 0; j < E.length; j++) {
          var f = E[j];
          if (f !== e && f.side === e.side && f.kind === 'unit' && f.hp > 0 && f.hp < f.max && Math.hypot(f.x - e.x, f.y - e.y) < 3) f.hp = Math.min(f.max, f.hp + c.heal * (e.m === undefined ? 1 : e.m) * DT);
        }
      }
      // target: nearest enemy in sight
      var sight = e.kind === 'unit' ? Math.max(5.5, c.range) : c.range, best = null, bd = 1e9;
      for (j = 0; j < E.length; j++) {
        var o = E[j];
        if (o.side === e.side || o.hp <= 0) continue;
        if (c.bonly && o.kind === 'unit') continue;
        var d = Math.hypot(o.x - e.x, o.y - e.y) - o.r;
        if (d < bd) { bd = d; best = o; }
      }
      var inSight = best && bd <= sight;
      var rl = e.rl && e.rl > s.t ? HEROES.rally : null;
      if (inSight && bd <= c.range) {
        e.cd -= rl ? DT * rl.as : DT;
        if (e.cd <= 0) {
          e.cd = c.hs;
          var dmg = c.dmg * (e.m === undefined ? 1 : e.m) * (e.ch ? 2 : 1); e.ch = 0;
          ev.push({ e: 'atk', id: e.id, c: e.c, side: e.side, x: e.x, y: e.y, tx: best.x, ty: best.y, ft: c.ft || 0 });
          if (c.ft) s.pend.push({ at: Math.round((s.t + c.ft) * 10) / 10, side: e.side, x: best.x, y: best.y, dmg: dmg, r: c.splash, tm: 1, c: e.c });
          else hurt(s, best, dmg, e.side, ev, e.c);
        }
      } else if (e.kind === 'unit') {
        e.cd = Math.max(e.cd - DT, 0.35);
        var tx, ty;
        if (inSight) { tx = best.x; ty = best.y; }
        else {
          // walk the lane to the enemy corner tower, then the king
          var lane = e.x < W / 2 ? 0 : 1, goal = null, king = null;
          for (j = 0; j < E.length; j++) {
            var g = E[j];
            if (g.side === e.side || g.hp <= 0) continue;
            if (g.kind === 'king') king = g;
            if (g.kind === 'tower' && (g.x < W / 2 ? 0 : 1) === lane) goal = g;
          }
          goal = goal || king || best;
          if (!goal) continue;
          tx = goal.x; ty = goal.y;
        }
        var p = steer(e, tx, ty), dx = p[0] - e.x, dy = p[1] - e.y, L = Math.hypot(dx, dy) || 1, mv = c.speed * DT * (rl ? rl.ms : 1);
        e.x += dx / L * Math.min(mv, L); e.y += dy / L * Math.min(mv, L);
        e.dir = dx / L;
      }
    }

    // stampedes
    for (i = s.zones.length - 1; i >= 0; i--) {
      var z = s.zones[i], zc = CARDS[z.c], mvz = Math.abs(z.vy) * DT;
      z.y += z.vy * DT; z.left -= mvz;
      for (j = 0; j < E.length; j++) {
        var h = E[j];
        if (h.side === z.side || h.hp <= 0 || z.hit[h.id]) continue;
        if (Math.abs(h.x - z.x) - h.r <= zc.radius && Math.abs(h.y - z.y) - h.r <= 1) {
          z.hit[h.id] = 1;
          var tw2 = h.kind === 'tower' || h.kind === 'king';
          hurt(s, h, zc.dmg * (z.m === undefined ? 1 : z.m) * (tw2 ? zc.tower : 1), z.side, ev, z.c);
          if (h.kind === 'unit' && h.hp > 0) { h.y += z.vy > 0 ? 1.2 : -1.2; h.y = Math.max(0.5, Math.min(H - 0.5, h.y)); }
        }
      }
      if (z.left <= 0 || z.y < 0 || z.y > H) s.zones.splice(i, 1);
    }

    // keep units from stacking
    for (i = 0; i < E.length; i++) {
      var a = E[i];
      if (a.kind !== 'unit' || a.hp <= 0) continue;
      for (j = 0; j < E.length; j++) {
        var b = E[j];
        if (a === b || b.hp <= 0) continue;
        var ddx = a.x - b.x, ddy = a.y - b.y, dd = Math.hypot(ddx, ddy), min = a.r + b.r;
        if (dd < min && dd > 0.001) {
          var push = (min - dd) * (b.kind === 'unit' ? 0.5 : 1);
          a.x += ddx / dd * push; a.y += ddy / dd * push;
        } else if (dd <= 0.001) { a.x += (s.R() - 0.5) * 0.2; }
      }
      a.x = Math.max(0.4, Math.min(W - 0.4, a.x)); a.y = Math.max(0.4, Math.min(H - 0.4, a.y));
      if (Math.abs(a.y - RIVER) < BANK) { var nb = Math.abs(a.x - BR[0]) <= Math.abs(a.x - BR[1]) ? BR[0] : BR[1]; a.x = Math.max(nb - 0.45, Math.min(nb + 0.45, a.x)); }
    }

    // deaths
    var kingDown = [false, false], towerDown = false;
    for (i = E.length - 1; i >= 0; i--) {
      if (E[i].hp > 0) continue;
      if (E[i].kind === 'king') kingDown[E[i].side] = true;
      if (E[i].kind === 'tower' || E[i].kind === 'king') { towerDown = true; ev.push({ e: 'tower', side: E[i].side, kind: E[i].kind, x: E[i].x, y: E[i].y }); }
      E.splice(i, 1);
    }
    if (kingDown[0] || kingDown[1]) { finish(s, kingDown[0] && kingDown[1] ? -1 : (kingDown[0] ? 1 : 0), ev); return ev; }
    var t0 = towers(s, 0), t1 = towers(s, 1);
    if (s.ot && towerDown && t0 !== t1) { finish(s, t0 > t1 ? 0 : 1, ev); return ev; }
    if (s.t >= s.dur) {
      if (t0 !== t1) finish(s, t0 > t1 ? 0 : 1, ev);
      else if (!s.ot) { s.ot = true; s.dur += OT; ev.push({ e: 'ot' }); }
      else { var l0 = lowTower(s, 0), l1 = lowTower(s, 1); finish(s, Math.abs(l0 - l1) < 0.001 ? -1 : (l0 > l1 ? 0 : 1), ev); }
    }
    return ev;
  }

  // ---------- bots ----------
  var LEVEL = {
    easy: { wait: [2.4, 3.8], push: 9.5, defend: 0.45, spell: 0.2, smart: 0 },
    medium: { wait: [1.3, 2.2], push: 7.5, defend: 0.85, spell: 0.7, smart: 0.6 },
    hard: { wait: [0.6, 1.1], push: 6, defend: 1, spell: 1, smart: 1 }
  };
  function makeBot(level, side, seed) { return { L: LEVEL[level] || LEVEL.medium, side: side, next: 3, R: rng(seed || 7) }; }

  // bot hero: Dynamite Wagon down the lane with the most enemy soldiers (or the weaker tower); Rally on its biggest fight
  function botHero(b, s, ev) {
    var side = b.side, h = s.hero[side], i, e, fwd = side === 0 ? -1 : 1;
    if (h.k === 'wagon') {
      var cnt = [0, 0], th = [0, 0];
      for (i = 0; i < s.ents.length; i++) {
        e = s.ents[i];
        if (e.side === side) continue;
        if (e.kind === 'unit') cnt[e.x < W / 2 ? 0 : 1] += e.max >= 500 ? 2 : 1;
        if (e.kind === 'tower') th[e.x < W / 2 ? 0 : 1] = e.hp;
      }
      var late = s.t - h.ready > 4, lane = -1;
      if (cnt[0] + cnt[1] >= 2) lane = cnt[0] >= cnt[1] ? 0 : 1;
      else if (late) lane = th[0] === 0 ? 0 : th[1] === 0 ? 1 : th[0] <= th[1] ? 0 : 1;
      if (lane >= 0) heroUse(s, side, BR[lane], 8, ev);
    } else if (h.k === 'rally') {
      var best = null, bn = 0;
      for (i = 0; i < s.ents.length; i++) {
        e = s.ents[i];
        if (e.side !== side || e.kind !== 'unit') continue;
        var n = 0;
        for (var j = 0; j < s.ents.length; j++) { var f = s.ents[j]; if (f.side === side && f.kind === 'unit' && Math.hypot(f.x - e.x, f.y - e.y) < 3) n++; }
        if (n > bn) { bn = n; best = e; }
      }
      if (best && (bn >= 3 || (bn >= 2 && (best.y - RIVER) * fwd > 0))) heroUse(s, side, best.x, best.y, ev);
    }
  }

  function botStep(b, s, ev) {
    if (s.hero && heroReady(s, b.side)) botHero(b, s, ev);
    if (s.over || s.t < b.next) return;
    var L = b.L, R = b.R, side = b.side, en = s.energy[side], hand = s.hand[side];
    b.next = s.t + L.wait[0] + R() * (L.wait[1] - L.wait[0]);
    var mine = side === 0 ? function (y) { return y > RIVER; } : function (y) { return y < RIVER; };
    var fwd = side === 0 ? -1 : 1, baseY = side === 0 ? 25.5 : 6.5, kingY = side === 0 ? 29.4 : 2.6;
    function has(k) { var i = hand.indexOf(k); return i >= 0 && CARDS[k].cost <= en ? i : -1; }
    function go(i, x, y) {
      x = Math.max(0.6, Math.min(W - 0.6, x)); y = Math.max(0.6, Math.min(H - 0.6, y));
      var c = CARDS[hand[i]];
      if (c.type !== 'spell') y = side === 0 ? Math.max(RIVER + EDGE + 0.1, y) : Math.min(RIVER - EDGE - 0.1, y);
      return play(s, side, i, x, y, ev) === null;
    }
    var foes = [], friends = [], i, e;
    for (i = 0; i < s.ents.length; i++) { e = s.ents[i]; if (e.kind === 'tower' || e.kind === 'king') continue; (e.side === side ? friends : foes).push(e); }
    var threats = foes.filter(function (f) { return mine(f.y) || (f.c === 'cannon' && L.smart > 0); });

    // spells on clusters
    if (R() < L.spell) {
      var bestC = null, bestN = 0;
      foes.forEach(function (f) {
        var n = 0, hp = 0;
        foes.forEach(function (g) { if (Math.hypot(g.x - f.x, g.y - f.y) < 2.4) { n++; hp += g.hp; } });
        if (n > bestN || (n === bestN && bestC && hp > bestC.hp)) { bestN = n; bestC = { x: f.x, y: f.y, hp: hp, n: n }; }
      });
      if (bestC) {
        var k;
        if (bestC.n >= 3 && (k = has('volley')) >= 0 && bestC.hp / bestC.n < 200) { if (go(k, bestC.x, bestC.y)) return; }
        if (bestC.hp >= 500 && bestC.n >= 2 && (k = has('keg')) >= 0) { if (go(k, bestC.x, bestC.y)) return; }
        if (bestC.hp >= 600 && bestC.n >= 2 && (k = has('barrage')) >= 0) { if (go(k, bestC.x, bestC.y)) return; }
        if (bestC.hp >= 900 && mine(bestC.y) && (k = has('norther')) >= 0) { if (go(k, bestC.x, bestC.y)) return; }
        if (bestC.hp >= 700 && (k = has('stampede')) >= 0) { if (go(k, bestC.x, bestC.y - fwd * 3)) return; }
      }
      var gun = null;
      foes.forEach(function (f) { if (f.c === 'cannon') gun = f; });
      if (gun && L.smart) { var gk = has('keg'); if (gk < 0) gk = has('barrage'); if (gk >= 0 && go(gk, gun.x, gun.y)) return; }
      // finish a weak tower
      var kk = has('keg');
      if (kk >= 0 && L.smart) {
        for (i = 0; i < s.ents.length; i++) {
          e = s.ents[i];
          if (e.side !== side && (e.kind === 'tower' || e.kind === 'king') && e.hp <= CARDS.keg.dmg * CARDS.keg.tower) { if (go(kk, e.x, e.y)) return; }
        }
      }
    }

    function pick(pref, maxCost) {
      var bi = -1, bs = -1;
      for (var n = 0; n < 4; n++) {
        var c = CARDS[hand[n]];
        if (c.type === 'spell' || c.cost > en || c.cost > (maxCost || 99)) continue;
        var sc = (pref[hand[n]] || 1) + R() * (L.smart ? 0.4 : 3);
        if (sc > bs) { bs = sc; bi = n; }
      }
      return bi;
    }

    if (threats.length && R() < L.defend) {
      var hp = 0, cx = 0, cy = 0, small = 0, tank = 0;
      threats.forEach(function (f) { hp += f.hp; cx += f.x; cy += f.y; if (f.max < 200) small++; if (f.max > 1000) tank++; });
      cx /= threats.length; cy /= threats.length;
      var pref = small >= 2 ? { doc: 4, dyna: 4, gatling: 3, ranger: 2, vaqueros: 2 } :
        threats.some(function (f) { return f.c === 'cannon'; }) ? { vaqueros: 5, bandits: 5, ranger: 3, sharp: 4, cannon: 3 } :
        tank ? { bandits: 4, gatling: 4, ranger: 3, vaqueros: 3, sharp: 3, watch: 3, rifles: 2 } :
        { ranger: 3, vaqueros: 3, rifles: 3, gatling: 2, bandits: 2, doc: 2 };
      var di = pick(pref, hp > 600 ? 99 : 4);
      if (di >= 0) {
        var c2 = CARDS[hand[di]];
        var ranged = c2.range > 2 || c2.type === 'bldg';
        var px = c2.type === 'bldg' ? (cx < 9 ? 6.5 : 11.5) : cx + (R() - 0.5), py = ranged ? baseY + fwd * 1.5 : cy + fwd * -2;
        if (c2.type === 'bldg') py = baseY + fwd * 3;
        if (go(di, px, py)) return;
      }
    }

    if (en >= L.push) {
      // attack the lane with the weaker enemy tower (smart) or a random lane
      var lane = R() < 0.5 ? 0 : 1, th = [0, 0];
      for (i = 0; i < s.ents.length; i++) { e = s.ents[i]; if (e.side !== side && e.kind === 'tower') th[e.x < 9 ? 0 : 1] = e.hp; }
      if (R() < L.smart) lane = th[0] === th[1] ? lane : (th[0] === 0 ? 1 : th[1] === 0 ? 0 : (th[0] < th[1] ? 0 : 1));
      var lead = friends.filter(function (f) { return f.kind === 'unit' && (f.x < 9 ? 0 : 1) === lane; });
      var lx = BR[lane];
      var pref2 = lead.length ? { cannon: 4, rifles: 4, doc: 4, sharp: 4, sawbones: 4, dyna: 3, bandits: 3, vaqueros: 2, ranger: 2 } :
        { smith: 5, ranger: 4, vaqueros: 3, saloon: 3, watch: 2, gatling: 1, bandits: 2 };
      var pi = pick(pref2);
      if (pi >= 0) {
        var c3 = CARDS[hand[pi]], y3;
        if (c3.type === 'bldg') { if (go(pi, 9 + (lane ? 2.5 : -2.5), baseY + fwd * 4)) return; }
        else {
          if (lead.length) { var ly = lead[0].y; y3 = ly - fwd * 2; }
          else y3 = hand[pi] === 'smith' ? kingY - fwd * 0.5 : RIVER - fwd * 2.5;
          if (go(pi, lx + (R() - 0.5) * 1.5, y3)) return;
        }
      }
    }
  }

  return { W: W, H: H, RIVER: RIVER, BR: BR, DT: DT, BANK: BANK, EDGE: EDGE, CARDS: CARDS, KEYS: KEYS, DEFAULT_DECK: DEFAULT_DECK, TOWER: TOWER, KING: KING, HEROES: HEROES, heroUse: heroUse, heroReady: heroReady,
    rng: rng, lvMul: lvMul, validDeck: validDeck, newMatch: newMatch, canPlace: canPlace, play: play, step: step, towers: towers, makeBot: makeBot, botStep: botStep };
});

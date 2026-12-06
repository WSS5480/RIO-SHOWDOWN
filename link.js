// Rio Showdown — hand-off between the town/map (app.html at /) and the Phaser battle (/next). Pure: no DOM, no clock.
// app.html writes a match request to localStorage 'rio-match' and opens next/; the battle runs exactly that match,
// writes 'rio-result' and comes back. app.html pays out each result once (guarded by request id).
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.RioLink = factory();
})(this, function () {
  'use strict';
  var REQ = 'rio-match', RES = 'rio-result', DONE = 'rio-done';
  var LEVELS = { easy: 1, medium: 1, hard: 1 }, HEROES = { rally: 1, wagon: 1 };
  function num(v, lo, hi, def) { v = +v; if (!isFinite(v)) return def; return Math.max(lo, Math.min(hi, v)); }
  function int(v, lo, hi, def) { v = num(v, lo, hi, def); return v === def ? def : Math.round(v); }
  function str(v, max) { return typeof v === 'string' ? v.slice(0, max || 60) : ''; }
  function lvMap(o) { var r = {}; if (!o || typeof o !== 'object') return r; Object.keys(o).forEach(function (k) { if (/^[a-z]{2,12}$/.test(k)) r[k] = int(o[k], 1, 10, 1); }); return r; }
  function deckOk(d) { return Array.isArray(d) && d.length === 8 && d.every(function (k) { return typeof k === 'string' && /^[a-z]{2,12}$/.test(k); }) && new Set(d).size === 8; }

  // a fresh request id: caller passes something unique-ish (time + random), kept to a short safe string
  function makeRequest(f, id) {
    return validateRequest({ v: 1, id: String(id || ''), terr: f.terr, deck: f.deck, edeck: f.edeck, lv: f.lv, bot: f.bot, hp1: f.hp1, e1: f.e1, night: f.night,
      seed: f.seed, hero: f.hero, title: f.title, sub: f.sub, boss: f.boss });
  }
  // returns a clean request or null. Anything out of range is clamped; anything structurally wrong rejects the request.
  function validateRequest(r) {
    if (!r || typeof r !== 'object' || !/^[\w-]{4,40}$/.test(String(r.id || ''))) return null;
    if (!deckOk(r.deck) || !deckOk(r.edeck)) return null;
    var terr = r.terr === 'quick' ? 'quick' : int(r.terr, 0, 99, -1);
    if (terr === -1) return null;
    var hero = Array.isArray(r.hero) ? r.hero : [];
    return { v: 1, id: String(r.id), terr: terr, deck: r.deck.slice(), edeck: r.edeck.slice(),
      lv: [lvMap(r.lv && r.lv[0]), lvMap(r.lv && r.lv[1])], bot: LEVELS[r.bot] ? r.bot : 'medium',
      hp1: num(r.hp1, 0.5, 3, 1), e1: num(r.e1, 0.5, 3, 1), night: r.night ? 1 : 0, seed: int(r.seed, 1, 2147483646, 1),
      hero: [HEROES[hero[0]] ? hero[0] : null, HEROES[hero[1]] ? hero[1] : null], title: str(r.title), sub: str(r.sub), boss: str(r.boss) || null };
  }
  // engine options for Game.newMatch, the same ones the old canvas screen passed
  function matchOpts(r) { var o = { lv: r.lv, hero: r.hero }; if (r.hp1 !== 1) o.hp1 = r.hp1; if (r.e1 !== 1) o.e1 = r.e1; return o; }

  // result from a finished (or quit) engine state. Stars follow app.html: a win is 3 stars losing no tower, 2 losing one, 1 otherwise.
  function makeResult(req, s, G, quit) {
    var gone = function (side) { return !s.ents.some(function (e) { return e.kind === 'king' && e.side === side; }); };
    var took = gone(1) ? 3 : 3 - G.towers(s, 1), lost = gone(0) ? 3 : 3 - G.towers(s, 0), won = !quit && s.over && s.winner === 0;
    var by = s.stats[0].by || {}, top = Object.keys(by).filter(function (k) { return G.CARDS[k]; }).sort(function (a, b) { return by[b] - by[a]; }).slice(0, 4).map(function (k) { return [k, Math.round(by[k])]; });
    return validateResult({ v: 1, id: req.id, won: won, draw: !quit && s.over && s.winner === -1, quit: !!quit, took: took, lost: lost, stars: won ? (lost === 0 ? 3 : lost === 1 ? 2 : 1) : 0,
      t: Math.round(s.t * 10) / 10, ot: !!s.ot, dmg: Math.round(s.stats[0].dmg), taken: Math.round(s.stats[1].dmg), cards: s.stats[0].cards, top: top }, req);
  }
  // clean a result for the given request, or null when it does not belong to it. Values are clamped and made consistent:
  // won needs the enemy to have lost more towers than you (or its fort); stars follow the towers you lost.
  function validateResult(x, req) {
    if (!x || typeof x !== 'object' || !req || x.id !== req.id) return null;
    var took = int(x.took, 0, 3, 0), lost = int(x.lost, 0, 3, 0), quit = !!x.quit;
    var won = !!x.won && !quit && (took === 3 || took > lost) && lost < 3;
    var draw = !won && !quit && !!x.draw && took === lost;
    var stars = won ? (lost === 0 ? 3 : lost === 1 ? 2 : 1) : 0;
    var top = Array.isArray(x.top) ? x.top.filter(function (p) { return Array.isArray(p) && /^[a-z]{2,12}$/.test(p[0]); }).slice(0, 4).map(function (p) { return [p[0], int(p[1], 0, 1e7, 0)]; }) : [];
    return { v: 1, id: req.id, terr: req.terr, won: won, draw: draw, quit: quit, took: took, lost: lost, stars: stars, t: num(x.t, 0, 600, 0), ot: !!x.ot,
      dmg: int(x.dmg, 0, 1e7, 0), taken: int(x.taken, 0, 1e7, 0), cards: int(x.cards, 0, 999, 0), top: top };
  }
  // which result to pay: the stored result must match the stored request and not be in the paid list. Returns { res, req } or
  // { why } (none | bad | stale | paid). The caller pays, then records the id with markDone().
  function consume(reqRaw, resRaw, doneRaw) {
    var req = validateRequest(parse(reqRaw)), resP = parse(resRaw), done = parse(doneRaw);
    if (!resP) return { why: 'none' };
    if (!req) return { why: 'bad' };
    if (Array.isArray(done) && done.indexOf(resP.id) >= 0) return { why: 'paid' };
    var res = validateResult(resP, req);
    if (!res) return { why: resP.id !== req.id ? 'stale' : 'bad' };
    return { res: res, req: req };
  }
  function markDone(doneRaw, id) { var d = parse(doneRaw); d = Array.isArray(d) ? d : []; if (d.indexOf(id) < 0) d.push(id); return JSON.stringify(d.slice(-30)); }
  function parse(s) { if (s == null) return null; if (typeof s === 'object') return s; try { return JSON.parse(s); } catch (e) { return null; } }
  return { REQ: REQ, RES: RES, DONE: DONE, makeRequest: makeRequest, validateRequest: validateRequest, matchOpts: matchOpts, makeResult: makeResult,
    validateResult: validateResult, consume: consume, markDone: markDone, parse: parse };
});

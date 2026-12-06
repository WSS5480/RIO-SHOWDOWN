// Rio Showdown /next — animation layer. One Figure per unit/building on the field.
// Data-only sheet swap: drop art/anim/<unit>.png + <unit>.json and rebuild. JSON (all keys optional except frame size):
//   { "frameWidth": 128, "frameHeight": 128, "rows": ["walk","attack","die"], "frames": {"walk":8,"attack":6,"die":6},
//     "fps": {"walk":12,"attack":14,"die":10}, "faces": "down", "view": "top", "size": 2.2 }
//   rows may also be {"walk":0,"attack":1,"die":2}; frames may be one number for every row.
//   faces = which way the figure in the frame points (down|up|left|right); view "top" turns the figure to its heading,
//   view "side" mirrors it left/right. size = height on the field in tiles (defaults to the static art's size).
// Without a sheet the static art/units/<unit>.webp gets procedural life: stride-locked walk bob, sway, squash/stretch,
// lean into movement, attack lunge/recoil, hit flash, drop-in, death fall + fade.
(function () {
  var PI = Math.PI;
  // size on the field in tiles (long side of the art), from the Build 10 tuning
  var SIZE = { ranger: 2.25, rifles: 2.1, bandits: 1.85, smith: 3.0, vaqueros: 3.3, doc: 2.25, dyna: 2.15, sawbones: 2.25, sharp: 3.0, cannon: 3.2, gatling: 2.8, saloon: 3.4, watch: 2.9 };
  // group art cut into single figures (image px)
  var CUTS = { bandits: [[88, 0, 136, 142], [0, 124, 140, 174], [170, 124, 121, 176]], rifles: [[0, 0, 130, 233], [148, 0, 152, 233]] };
  var MACHINE = { cannon: 1, gatling: 1 }, FIXED = { saloon: 1, watch: 1 }, RIDER = { vaqueros: 1 };
  // building cards use the three-quarter paintings (art/battle/tower.webp, art/town/saloon.webp) standing on their tile
  var BSIZE = { watch: 3.9, saloon: 3.3 }, FIXEDOY = { watch: 0.95, saloon: 0.86 };
  function FIXEDTEX(sc, k) { var t = k === 'watch' ? 'b_tower' : 'b_saloon'; return sc.textures.exists(t) ? t : (k === 'watch' ? 'tower' : 'saloon'); }
  // hit flash: a brief additive copy of the figure at ~35%, never a solid white silhouette
  function flashOver(o, spr, k) {
    if (k <= 0) { if (o.fl) o.fl.setVisible(false); return; }
    if (!o.fl) { o.fl = o.sc.add.sprite(0, 0, spr.texture.key).setBlendMode(Phaser.BlendModes.ADD); o.sc.L.units.add(o.fl); }
    o.fl.setVisible(true).setTexture(spr.texture.key, spr.frame.name).setOrigin(spr.originX, spr.originY).setFlipX(spr.flipX)
      .setPosition(spr.x, spr.y).setScale(spr.scaleX, spr.scaleY).setRotation(spr.rotation).setDepth(spr.depth + 0.01).setTintFill(0xfff4e0).setAlpha(0.38 * k);
  }
  var RANGED = { rifles: 'gun', sharp: 'rifle', doc: 'throw', dyna: 'throw', sawbones: 'gun', cannon: 'cannon', gatling: 'gat', watch: 'gun' };

  function sheetRows(j) {
    var rows = j.rows || ['walk', 'attack', 'die'], o = {};
    if (Array.isArray(rows)) rows.forEach(function (r, i) { o[r] = i; }); else o = rows;
    return o;
  }
  function faceOff(f) { return f === 'up' ? PI / 2 : f === 'right' ? 0 : f === 'left' ? PI : -PI / 2; }

  var Anim = {
    SIZE: SIZE, CUTS: CUTS, RANGED: RANGED,
    // preload sheets that exist; static art is loaded by the scene
    preload: function (sc) {
      var A = window.ANIM || {};
      Object.keys(A).forEach(function (k) {
        var j = A[k], fw = j.frameWidth || j.frameW || j.w, fh = j.frameHeight || j.frameH || j.h;
        if (j.view === '3q') Object.keys(j.sheets).forEach(function (v) { sc.load.spritesheet('sh_' + k + '_' + v, 'art/anim/' + j.sheets[v], { frameWidth: fw, frameHeight: fh }); });
        else sc.load.spritesheet('sheet_' + k, 'art/anim/' + k + '.png', { frameWidth: fw, frameHeight: fh });
      });
    },
    // register cuts + sheet animations once textures are loaded
    setup: function (sc) {
      Object.keys(CUTS).forEach(function (k) { var t = sc.textures.get('u_' + k); if (!t || t.key === '__MISSING') return; CUTS[k].forEach(function (r, i) { t.add('f' + i, 0, r[0], r[1], r[2], r[3]); }); });
      var A = window.ANIM || {};
      // json "degreen": {"b":[8,9]} pulls a painted green glow out of those frames (alchemy sparks that read as bugs)
      Object.keys(A).forEach(function (k) {
        var j = A[k]; if (j.view !== '3q' || !j.degreen) return;
        Object.keys(j.degreen).forEach(function (v) {
          var key = 'sh_' + k + '_' + v; if (!sc.textures.exists(key)) return;
          var src = sc.textures.get(key).getSourceImage(), cv = document.createElement('canvas'); cv.width = src.width; cv.height = src.height;
          var c = cv.getContext('2d'); c.drawImage(src, 0, 0); var fw = j.frameWidth, fh = j.frameHeight, cols = j.cols || 4;
          j.degreen[v].forEach(function (f) {
            var x0 = (f % cols) * fw, y0 = Math.floor(f / cols) * fh, d = c.getImageData(x0, y0, fw, fh), p = d.data;
            for (var i = 0; i < p.length; i += 4) { var r = p[i], g = p[i + 1], b = p[i + 2]; if (g > r + 25 && g > b + 15) { var m = Math.min(70, (r + b) / 2 + 10); p[i] = m; p[i + 1] = m; p[i + 2] = m + 4; } }
            c.putImageData(d, x0, y0);
          });
          sc.textures.remove(key); sc.textures.addSpriteSheet(key, cv, { frameWidth: fw, frameHeight: fh });
        });
      });
      Object.keys(A).forEach(function (k) {
        if (A[k].view === '3q') return;
        var j = A[k], rows = sheetRows(j), tex = sc.textures.get('sheet_' + k); if (!tex || tex.key === '__MISSING') return;
        var cols = Math.max(1, Math.floor(tex.getSourceImage().width / (j.frameWidth || j.frameW || j.w)));
        Object.keys(rows).forEach(function (name) {
          var n = typeof j.frames === 'number' ? j.frames : (j.frames && j.frames[name]) || cols, r = rows[name], fr = [];
          for (var i = 0; i < n; i++) fr.push(r * cols + i);
          var fps = typeof j.fps === 'number' ? j.fps : (j.fps && j.fps[name]) || (name === 'walk' ? 12 : 14);
          sc.anims.create({ key: k + '_' + name, frames: sc.anims.generateFrameNumbers('sheet_' + k, { frames: fr }), frameRate: fps, repeat: name === 'walk' ? -1 : 0 });
        });
      });
    },
    hasSheet: function (sc, k) { return !!(window.ANIM && window.ANIM[k]) && window.ANIM[k].view !== '3q' && sc.textures.exists('sheet_' + k); },
    has3q: function (sc, k) { var j = window.ANIM && window.ANIM[k]; return !!j && j.view === '3q' && sc.textures.exists('sh_' + k + '_f') && sc.textures.exists('sh_' + k + '_b'); },
    // one still frame of a 3q sheet: texture, frame, origin and scale for a figure height of `px` screen pixels
    still: function (k, v, idx, px, flip) {
      var j = window.ANIM[k], V = j[v], fr = V.walk.concat(V.attack, V.die)[idx] , an = V.anchor[fr];
      return { tex: 'sh_' + k + '_' + v, frame: fr, ox: (flip ? j.frameWidth - an[0] : an[0]) / j.frameWidth, oy: an[1] / j.frameHeight, scale: px / V.height };
    }
  };

  // ---------------------------------------------------------------- Figure
  function Figure(sc, e, G) {
    if (Anim.has3q(sc, e.c)) return new Figure3Q(sc, e, G);
    this.sc = sc; this.G = G; this.id = e.id; this.c = e.c; this.side = e.side; this.kind = e.kind;
    var k = e.c, sheet = Anim.hasSheet(sc, k);
    this.sheet = sheet ? window.ANIM[k] : null;
    var tex = sheet ? 'sheet_' + k : (FIXED[k] ? FIXEDTEX(sc, k) : 'u_' + k);
    var frame = !sheet && CUTS[k] ? 'f' + (e.id % CUTS[k].length) : undefined;
    var spr = this.spr = sc.add.sprite(0, 0, tex, frame);
    sc.L.units.add(spr);
    var tiles = (this.sheet && this.sheet.size) || SIZE[k] || 2.2;
    var big = Math.max(spr.width, spr.height), px = tiles * G.ux;
    if (CUTS[k] && !sheet) px *= 0.8; // one figure out of the group art
    if (FIXED[k]) { px = BSIZE[k] * G.ux; big = spr.height; spr.setOrigin(0.5, FIXEDOY[k]); }
    this.base = px / big; spr.setScale(this.base);
    this.len = px; // long side in px
    this.off = sheet ? faceOff(this.sheet.faces) : MACHINE[k] ? PI / 2 : -PI / 2;
    this.side3 = sheet && this.sheet.view === 'side';
    this.tint = e.side === 1 ? 0xffd2c8 : 0xffffff;
    if (k === 'watch') this.tint = e.side === 1 ? 0xd8a890 : 0xc8b49a; // weathered, darker than the lane towers
    spr.setTint(this.tint);
    var foot = Math.min(spr.width, spr.height) * this.base;
    if (FIXED[k]) { foot = spr.width * this.base * 0.75; this.top = spr.height * this.base * FIXEDOY[k] + 4; }
    this.foot = foot;
    this.shadow = sc.add.image(0, 0, 'shadow').setDisplaySize(foot * 1.25, foot * 0.62).setAlpha(0.55); sc.L.ground.add(this.shadow); this.shB = [this.shadow.scaleX, this.shadow.scaleY];
    var col = e.side === 0 ? 0x4aa8ff : 0xff4a3a;
    this.ring = sc.add.image(0, 0, 'ringthin').setDisplaySize(foot * 1.05, foot * 0.62).setTint(col).setAlpha(0.85); sc.L.ground.add(this.ring);
    this.disc = sc.add.image(0, 0, 'soft').setDisplaySize(foot * 1.1, foot * 0.66).setTint(col).setAlpha(0.32); sc.L.ground.add(this.disc);
    this.aura = null;
    this.head = e.side === 0 ? -PI / 2 : PI / 2; this.want = this.head;
    this.phase = Math.random() * 2; this.mv = 0; this.atkT = 9; this.atkKind = null; this.flash = 0; this.dead = false;
    this.spawnT = 0; this.landed = false; this.lx = null; this.ly = null; this.rec = 0; this.cur = null; this.top = this.len * 0.52;
    if (FIXED[k] || MACHINE[k] && e.kind === 'bldg') this.head = e.side === 0 ? -PI / 2 : PI / 2;
    if (sheet) this.play('walk');
  }
  Figure.prototype.play = function (n) { if (!this.sheet || this.cur === n) return; var key = this.c + '_' + n; if (this.sc.anims.exists(key)) { this.spr.play(key, true); this.cur = n; } };
  // aim at a field point (screen coords)
  Figure.prototype.face = function (tx, ty) { if (this.x === undefined) return; this.want = Math.atan2(ty - this.y, tx - this.x); };
  Figure.prototype.attack = function (tx, ty) {
    this.face(tx, ty); this.atkT = 0; this.atkKind = RANGED[this.c] || 'melee';
    if (this.sheet) { this.play('attack'); var me = this; this.spr.once('animationcomplete', function () { if (!me.dead) { me.cur = null; me.play('walk'); } }); }
  };
  Figure.prototype.hit = function (amt) { this.flash = 0.09; this.rec = Math.min(1, (this.rec || 0) + amt / 300); };
  // muzzle point in screen space (front of the figure)
  Figure.prototype.muzzle = function () { var a = this.head, d = this.len * (MACHINE[this.c] ? 0.48 : 0.36); return { x: this.x + Math.cos(a) * d, y: this.y + Math.sin(a) * d, a: a }; };
  Figure.prototype.update = function (x, y, dt, st) {
    var spr = this.spr, k = this.c;
    this.spawnT += dt;
    // movement since last frame (screen px) drives the stride, so feet never slide
    var dx = this.lx === null ? 0 : x - this.lx, dy = this.ly === null ? 0 : y - this.ly, d = Math.hypot(dx, dy);
    this.lx = x; this.ly = y; this.x = x; this.y = y;
    var spd = dt > 0 ? d / dt : 0, moving = spd > this.G.ux * 0.25 && !st.frozen;
    this.mv += ((moving ? 1 : 0) - this.mv) * Math.min(1, dt * 10);
    if (moving && this.atkT > 0.5 && !FIXED[k] && this.kind === 'unit') this.want = Math.atan2(dy, dx);
    if (!FIXED[k]) { var df = Math.atan2(Math.sin(this.want - this.head), Math.cos(this.want - this.head)); this.head += df * Math.min(1, dt * (MACHINE[k] ? 6 : 13)); }
    var stride = this.len * (RIDER[k] ? 0.55 : MACHINE[k] ? 0.9 : 0.42);
    if (!st.frozen) this.phase += d / stride;
    this.atkT += dt; this.flash -= dt; this.rec = Math.max(0, (this.rec || 0) - dt * 4);
    var p = this.phase * PI, bob = 0, sway = 0, sx = 1, sy = 1, fwd = 0, lift = 0;
    if (!this.sheet && !FIXED[k]) {
      if (MACHINE[k]) { sway = Math.sin(p * 2) * 0.03 * this.mv; bob = Math.abs(Math.sin(p * 2)) * 0.012 * this.mv; }
      else if (RIDER[k]) { bob = Math.abs(Math.sin(p)) * 0.07 * this.mv; sway = Math.sin(p) * 0.05 * this.mv; sy = 1 + Math.sin(p * 2) * 0.05 * this.mv; sx = 1 - Math.sin(p * 2) * 0.03 * this.mv; }
      else {
        bob = Math.abs(Math.sin(p)) * 0.05 * this.mv; sway = Math.sin(p) * 0.11 * this.mv;
        var foot = Math.pow(Math.abs(Math.cos(p)), 6) * this.mv; sx = 1 + foot * 0.05; sy = 1 - foot * 0.04; // squash on each footfall
        // breathing when idle
        sx += Math.sin(this.spawnT * 2.2 + this.id) * 0.012 * (1 - this.mv); sy += Math.sin(this.spawnT * 2.2 + this.id + 1) * 0.012 * (1 - this.mv);
      }
      sy *= 1 + 0.05 * this.mv; sx *= 1 - 0.025 * this.mv; fwd += 0.04 * this.mv; // lean into the march
    }
    // attack: melee lunge, gun recoil, throw flick, cannon kick
    var t = this.atkT, kind = this.atkKind;
    if (kind && t < 0.5) {
      if (kind === 'melee') { var l = t < 0.07 ? t / 0.07 : Math.max(0, 1 - (t - 0.07) / 0.25); l = l * l * (3 - 2 * l); fwd += 0.3 * l; sy *= 1 + 0.12 * l; sx *= 1 + 0.06 * l; sway += (t < 0.1 ? 0.25 : 0.25 * Math.max(0, 1 - (t - 0.1) / 0.2)) * (this.id % 2 ? 1 : -1); }
      else if (kind === 'cannon') { var c = Math.exp(-t * 7); fwd -= 0.22 * c * (t < 0.03 ? t / 0.03 : 1); sx *= 1 + 0.08 * c; }
      else if (kind === 'throw') { var th = t < 0.12 ? t / 0.12 : Math.max(0, 1 - (t - 0.12) / 0.2); sway -= 0.45 * th; fwd += 0.08 * th; }
      else { var r = Math.exp(-t * 18); fwd -= (kind === 'gat' ? 0.03 : 0.1) * r; }
    }
    fwd -= this.rec * 0.08; // knocked back a touch by big hits
    // drop-in from the sky
    var fall = 0, k2 = Math.min(1, this.spawnT / 0.34);
    if (k2 < 1) { fall = (1 - k2 * k2) * this.G.ux * 3.2; } else if (!this.landed) { this.landed = true; this.sc.onLand(this); }
    var land = this.spawnT > 0.34 && this.spawnT < 0.5 ? Math.sin((this.spawnT - 0.34) / 0.16 * PI) : 0;
    sx *= 1 + land * 0.16; sy *= 1 - land * 0.12;
    var a = this.head, len = this.len;
    var ox = Math.cos(a) * fwd * len, oy = Math.sin(a) * fwd * len;
    lift = bob * len + fall;
    spr.setPosition(x + ox, y + oy - lift);
    if (this.side3) { spr.setFlipX(Math.cos(a) < 0 === (this.sheet.faces !== 'left')); spr.setRotation(sway * 0.3); }
    else if (!FIXED[k]) spr.setRotation(a + this.off + sway);
    var sc0 = this.base * (k2 < 1 ? 1 + (1 - k2) * 0.35 : 1);
    // sprite y axis points along the figure's facing for top-down art, so sy stretches along the heading
    spr.setScale(sc0 * sx, sc0 * sy);
    spr.setDepth(y);
    spr.setAlpha(k2 < 1 ? 0.4 + k2 * 0.6 : 1);
    var shK = 0.45 + 0.55 * k2, gy = y + this.foot * 0.1;
    this.shadow.setPosition(x + this.foot * 0.12 + lift * 0.5, gy + lift * 0.25).setScale(this.shB[0] * shK, this.shB[1] * shK);
    this.shadow.setAlpha(0.55 * (1 - Math.min(0.6, lift / (this.G.ux * 4))));
    this.ring.setPosition(x, gy).setAlpha(0.85 * k2); this.disc.setPosition(x, gy).setAlpha(0.3 * k2);
    // tints: hit flash > frozen > team
    flashOver(this, spr, this.flash / 0.09);
    if (st.frozen) spr.setTint(0x9fd4ff);
    else spr.setTint(this.tint);
    // Rally glow
    if (st.rally) {
      if (!this.aura) { this.aura = this.sc.add.image(x, y, 'glow').setBlendMode(Phaser.BlendModes.ADD).setTint(0xffc430); this.sc.L.ground.add(this.aura); }
      var pu = 0.75 + Math.sin(this.spawnT * 9) * 0.25;
      this.aura.setVisible(true).setPosition(x, gy - len * 0.1).setDisplaySize(len * 1.6 * pu, len * 1.2 * pu).setAlpha(0.55 + 0.25 * pu);
    } else if (this.aura) this.aura.setVisible(false);
  };
  Figure.prototype.die = function () {
    if (this.dead) return; this.dead = true; if (this.fl) this.fl.setVisible(false);
    var sc = this.sc, spr = this.spr, dir = this.id % 2 ? 1 : -1, back = this.head + PI, me = this;
    if (this.sheet && sc.anims.exists(this.c + '_die')) { this.play('die'); }
    spr.setTint(0x6a4a3a);
    sc.tweens.add({ targets: spr, rotation: spr.rotation + dir * (this.sheet ? 0 : 1.35), x: spr.x + Math.cos(back) * this.len * 0.25, y: spr.y + Math.sin(back) * this.len * 0.25, scaleX: spr.scaleX * 0.92, scaleY: spr.scaleY * 0.8, duration: 380, ease: 'Quad.easeOut' });
    sc.tweens.add({ targets: spr, alpha: 0, delay: 650, duration: 600, onComplete: function () { me.destroy(); } });
    sc.tweens.add({ targets: [this.shadow, this.ring, this.disc], alpha: 0, duration: 400 });
    if (this.aura) this.aura.setVisible(false);
  };
  Figure.prototype.destroy = function () { [this.spr, this.shadow, this.ring, this.disc, this.aura, this.fl].forEach(function (o) { if (o) o.destroy(); }); };
  // ---------------------------------------------------------------- Figure3Q: painted three-quarter sheets
  // Upright figures: the back sheet when heading up-screen, the front sheet when heading down; mirrored by the x of the
  // heading/aim; walk frames advance with distance walked (about 8 fps at the unit's normal speed); the FIRE frame lands
  // on the engine's attack event (wind-up and aim play in the run-up to the next shot); the last die frame is the corpse.
  var WAVE = 0.11; // seconds per attack frame
  function Figure3Q(sc, e, G) {
    var k = e.c, j = window.ANIM[k];
    this.sc = sc; this.G = G; this.j = j; this.id = e.id; this.c = k; this.side = e.side; this.kind = e.kind; this.q3 = true;
    this.C = window.Game.CARDS[k];
    this.view = e.side === 0 ? 'b' : 'f'; this.dirX = (e.id % 2) ? 1 : -1; this.flip = false;
    this.figH = j.size * 0.88 * G.ux; // on-screen figure height
    var spr = this.spr = sc.add.sprite(0, 0, 'sh_' + k + '_' + this.view, 0); sc.L.units.add(spr);
    this.tint = e.side === 1 ? 0xffe0d8 : 0xffffff;
    var w = this.figH * 0.62; this.foot = w; this.len = this.figH; this.top = this.figH + 2;
    this.shadow = sc.add.image(0, 0, 'shadow').setDisplaySize(w * 1.15, w * 0.42).setAlpha(0.6); sc.L.ground.add(this.shadow); this.shB = [this.shadow.scaleX, this.shadow.scaleY];
    var col = e.side === 0 ? 0x4aa8ff : 0xff4a3a;
    this.ring = sc.add.image(0, 0, 'ringthin').setDisplaySize(w * 0.95, w * 0.38).setTint(col).setAlpha(0.85); sc.L.ground.add(this.ring);
    this.disc = sc.add.image(0, 0, 'soft').setDisplaySize(w * 1.05, w * 0.42).setTint(col).setAlpha(0.3); sc.L.ground.add(this.disc);
    this.aura = null; this.phase = 0; this.mv = 0; this.atkT = 9; this.lastAtk = -9; this.flash = 0; this.dead = false; this.dieT = 0;
    this.spawnT = 0; this.landed = false; this.lx = null; this.ly = null; this.rec = 0; this.aimA = null; this.hd = e.side === 0 ? -PI / 2 : PI / 2;
  }
  Figure3Q.prototype.face = function (tx, ty) { if (this.x === undefined) return; this.aimA = Math.atan2(ty - this.y, tx - this.x); };
  Figure3Q.prototype.attack = function (tx, ty) { this.face(tx, ty); this.atkT = 0; this.lastAtk = this.spawnT; };
  Figure3Q.prototype.hit = function (amt) { this.flash = 0.09; this.rec = Math.min(1, this.rec + amt / 300); };
  Figure3Q.prototype.muzzle = function () {
    var a = this.aimA !== null ? this.aimA : this.hd, mach = this.c === 'cannon' || this.c === 'gatling';
    var my = this.y - this.figH * (mach ? 0.32 : 0.62);
    return { x: this.x + Math.cos(a) * this.figH * (mach ? 0.3 : 0.32), y: my + Math.sin(a) * this.figH * 0.15, a: a };
  };
  Figure3Q.prototype.pick = function (a) { // view + mirror from an angle, with hysteresis
    var sn = Math.sin(a), cs = Math.cos(a);
    if (sn < -0.22) this.view = 'b'; else if (sn > 0.22) this.view = 'f';
    if (Math.abs(cs) > 0.18) this.dirX = cs > 0 ? 1 : -1;
    var aim = this.j[this.view].aim; this.flip = aim !== 0 && this.dirX !== aim;
  };
  Figure3Q.prototype.update = function (x, y, dt, st) {
    var spr = this.spr, j = this.j, G = this.G;
    this.spawnT += dt;
    var dx = this.lx === null ? 0 : x - this.lx, dy = this.ly === null ? 0 : y - this.ly, d = Math.hypot(dx, dy);
    this.lx = x; this.ly = y; this.x = x; this.y = y;
    if (this.dead) { this.updDead(dt); return; }
    var moving = dt > 0 && d / dt > G.ux * 0.25 && !st.frozen;
    this.mv += ((moving ? 1 : 0) - this.mv) * Math.min(1, dt * 10);
    this.atkT += dt; this.flash -= dt; this.rec = Math.max(0, this.rec - dt * 4);
    var hs = this.C.hs / (st.rally ? 1.4 : 1), engaged = this.spawnT - this.lastAtk < hs + 0.5;
    if (moving && !engaged) this.hd = Math.atan2(dy, dx);
    this.pick(engaged && this.aimA !== null ? this.aimA : this.hd);
    var V = j[this.view], fire = V.fire, n = V.attack.length, fr;
    if (engaged) {
      var t = this.atkT, post = Math.floor(t / WAVE);
      if (fire + post < n) fr = V.attack[fire + post];                       // FIRE on the event, then recover
      else { var left = hs - t, pre = Math.ceil(left / WAVE);                  // wind-up and aim run into the next shot
        fr = pre <= fire && pre >= 1 ? V.attack[fire - pre] : V.attack[Math.max(0, fire - 1)]; }
    } else {
      if (!st.frozen) this.phase += d / Math.max(1, this.C.speed * G.ux / (j.walkFps || 8));
      fr = this.mv > 0.3 ? V.walk[Math.floor(this.phase) % V.walk.length] : V.walk[0];
    }
    spr.setTexture('sh_' + this.c + '_' + this.view, fr);
    var an = V.anchor[fr], sc0 = this.figH / V.height;
    spr.setOrigin((this.flip ? j.frameWidth - an[0] : an[0]) / j.frameWidth, an[1] / j.frameHeight).setFlipX(this.flip);
    // procedural layer: drop-in, landing squash, breathing, lean, recoil/lunge, knock-back
    var k2 = Math.min(1, this.spawnT / 0.34), fall = k2 < 1 ? (1 - k2 * k2) * G.ux * 3.2 : 0;
    if (k2 >= 1 && !this.landed) { this.landed = true; this.sc.onLand(this); }
    var land = this.spawnT > 0.34 && this.spawnT < 0.5 ? Math.sin((this.spawnT - 0.34) / 0.16 * PI) : 0;
    var sx = 1 + land * 0.14, sy = 1 - land * 0.12;
    sy += Math.sin(this.spawnT * 2.4 + this.id) * 0.012 * (1 - this.mv);
    var step = this.mv * Math.abs(Math.sin(this.phase * PI)) * 0.025; sy += step; // a little lift on each stride
    var aa = this.aimA !== null ? this.aimA : this.hd, ox = 0, oy = 0, t2 = this.atkT;
    if (engaged && t2 < 0.4) {
      var melee = !A_RANGED[this.c], mach = this.c === 'cannon';
      var kk = melee ? (t2 < 0.07 ? t2 / 0.07 : Math.max(0, 1 - (t2 - 0.07) / 0.22)) : -Math.exp(-t2 * (mach ? 7 : 16)) * (t2 < 0.02 ? t2 / 0.02 : 1);
      var amp = melee ? 0.28 : mach ? 0.3 : 0.08;
      ox = Math.cos(aa) * kk * amp * G.ux * 1.6; oy = Math.sin(aa) * kk * amp * G.ux;
      if (mach) { sx *= 1 + 0.06 * Math.max(0, -kk); sy *= 1 - 0.05 * Math.max(0, -kk); }
    }
    ox -= Math.cos(aa) * this.rec * G.ux * 0.15;
    var lean = this.mv * this.dirX * 0.05 * (this.c === 'cannon' || this.c === 'gatling' ? 0.3 : 1);
    spr.setPosition(x + ox, y + oy - fall).setRotation(lean).setScale(sc0 * sx * (k2 < 1 ? 1 + (1 - k2) * 0.3 : 1), sc0 * sy * (k2 < 1 ? 1 + (1 - k2) * 0.3 : 1));
    spr.setDepth(y).setAlpha(k2 < 1 ? 0.4 + k2 * 0.6 : 1);
    var shK = 0.45 + 0.55 * k2;
    this.shadow.setPosition(x + this.foot * 0.08, y + 1).setScale(this.shB[0] * shK, this.shB[1] * shK).setAlpha(0.6 * (1 - Math.min(0.6, fall / (G.ux * 4))));
    this.ring.setPosition(x, y).setAlpha(0.85 * k2); this.disc.setPosition(x, y).setAlpha(0.3 * k2);
    flashOver(this, spr, this.flash / 0.09);
    if (st.frozen) spr.setTint(0x9fd4ff); else spr.setTint(this.tint);
    if (st.rally) {
      if (!this.aura) { this.aura = this.sc.add.image(x, y, 'glow').setBlendMode(Phaser.BlendModes.ADD).setTint(0xffc430); this.sc.L.ground.add(this.aura); }
      var pu = 0.75 + Math.sin(this.spawnT * 9) * 0.25;
      this.aura.setVisible(true).setPosition(x, y - this.figH * 0.15).setDisplaySize(this.foot * 1.9 * pu, this.foot * 1.1 * pu).setAlpha(0.6 + 0.25 * pu);
    } else if (this.aura) this.aura.setVisible(false);
  };
  Figure3Q.prototype.die = function () {
    if (this.dead) return; this.dead = true; this.dieT = 0; if (this.fl) this.fl.setVisible(false);
    this.spr.setTint(this.tint); if (this.aura) this.aura.setVisible(false);
    this.sc.tweens.add({ targets: [this.ring, this.disc], alpha: 0, duration: 300 });
  };
  Figure3Q.prototype.updDead = function (dt) { // stagger, buckle, fall, lie as the corpse, then fade
    var V = this.j[this.view], j = this.j; this.dieT += dt;
    var i = Math.min(V.die.length - 1, Math.floor(this.dieT * 8)), fr = V.die[i], an = V.anchor[fr], sc0 = this.figH / V.height;
    this.spr.setTexture('sh_' + this.c + '_' + this.view, fr).setOrigin((this.flip ? j.frameWidth - an[0] : an[0]) / j.frameWidth, an[1] / j.frameHeight).setFlipX(this.flip)
      .setScale(sc0).setRotation(0).setPosition(this.x, this.y).setDepth(this.y - 400);
    var fade = this.dieT > 3 ? Math.max(0, 1 - (this.dieT - 3) / 1.2) : 1;
    this.spr.setAlpha(fade); this.shadow.setAlpha(0.45 * fade).setScale(this.shB[0] * 1.25, this.shB[1]);
    if (this.dieT < 0.5) this.spr.setTint(0xffffff); else this.spr.setTint(0xb8a898);
    if (fade <= 0) this.destroy();
  };
  Figure3Q.prototype.destroy = function () { if (this.gone) return; this.gone = true; [this.spr, this.shadow, this.ring, this.disc, this.aura, this.fl].forEach(function (o) { if (o) o.destroy(); }); };
  var A_RANGED = RANGED;
  Anim.flashOver = flashOver;
  Anim.Figure = Figure;
  window.ANIMLAYER = Anim;
})();

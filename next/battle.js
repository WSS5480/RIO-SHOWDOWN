// Rio Showdown /next — Phaser battle scene. game.js is the simulation (fixed 0.1 s tick); this file renders it at 60 fps,
// interpolating between ticks, and turns engine events into animation, particles, camera and sound.
(function () {
  'use strict';
  var G = window.Game, A = window.ANIMLAYER, SFX = window.SFX, TEX = window.TEX;
  var PI = Math.PI, TAU = PI * 2, DT = G.DT;
  var Q = Math.min(window.devicePixelRatio || 1, 2);
  // big screens: cap the drawn pixels (~2.3 MP) so a computer's GPU keeps a steady 60 fps instead of stuttering
  (function () { var w = window.innerWidth || 800, h = window.innerHeight || 800, cap = Math.sqrt(2.3e6 / Math.max(1, w * h)); if (w * h * Q * Q > 2.3e6) Q = Math.max(1, Math.min(Q, cap)); })();
  if (/[?&]q=([\d.]+)/.test(location.search)) Q = +RegExp.$1;
  var FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
  var WEST = '"Rockwell Extra Bold", Rockwell, "Bookman Old Style", Georgia, "Times New Roman", serif';
  var QS = new URLSearchParams(location.search);
  var PLAYER_DECK = G.DEFAULT_DECK.slice();
  var BOT_DECK = ['ranger', 'bandits', 'doc', 'dyna', 'gatling', 'sharp', 'volley', 'vaqueros'];
  var BLUE = 0x3fa2ff, RED = 0xff3d33, GOLD = 0xffc53a;
  // A match request from the town (app.html at /): run exactly that match and hand the result back. Without one, /next is
  // the standalone slice with its own FIGHT screen. A request whose result is already written is not replayed (back button).
  var LINK = window.RioLink, REQ = null, BACK = '../';
  try {
    REQ = LINK.validateRequest(LINK.parse(localStorage.getItem(LINK.REQ)));
    var oldRes = LINK.parse(localStorage.getItem(LINK.RES));
    if (REQ && oldRes && oldRes.id === REQ.id) { REQ = null; location.replace(BACK); }
  } catch (e) { REQ = null; }
  if (QS.has('standalone')) REQ = null;
  if (REQ) { PLAYER_DECK = REQ.deck.slice(); BOT_DECK = REQ.edeck.slice(); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function hexLerp(c1, c2, t) { var r = lerp(c1 >> 16 & 255, c2 >> 16 & 255, t), g = lerp(c1 >> 8 & 255, c2 >> 8 & 255, t), b = lerp(c1 & 255, c2 & 255, t); return (r << 16) | (g << 8) | (b | 0); }
  function txt(sc, x, y, s, size, o) {
    o = o || {};
    var t = sc.add.text(x, y, s, { fontFamily: o.font || FONT, fontSize: size + 'px', fontStyle: o.style || '900', color: o.color || '#fff', stroke: o.stroke || '#1a0d05', strokeThickness: o.st === undefined ? Math.max(2, size / 6) : o.st, align: 'center', resolution: Q * (o.res || 1),
      shadow: o.shadow === false ? undefined : { offsetX: 0, offsetY: Math.max(1, size / 12), color: 'rgba(0,0,0,0.6)', blur: 0, fill: true, stroke: true } });
    t.setOrigin(o.ox === undefined ? 0.5 : o.ox, o.oy === undefined ? 0.5 : o.oy);
    return t;
  }

  // ======================================================================= scene
  var Battle = new Phaser.Class({
    Extends: Phaser.Scene,
    initialize: function () { Phaser.Scene.call(this, { key: 'battle' }); },

    preload: function () {
      var L = this.load;
      L.image('field', 'art/field.jpg'); L.image('tower', 'art/tower.webp'); L.image('fort', 'art/fort.webp'); L.image('saloon', 'art/saloon.webp');
      Object.keys(G.CARDS).forEach(function (k) { if (G.CARDS[k].type === 'troop' || k === 'gatling') L.image('u_' + k, 'art/units/' + k + '.webp'); });
      (window.BART || []).forEach(function (f) { L.image('b_' + f.replace(/\.[^.]+$/, ''), 'art/battle/' + f); });
      L.image('b_saloon', 'art/town/saloon.webp');
      A.preload(this);
    },
    // painted props in art/battle replace the code-drawn ones by name (wagon.webp -> 'wagon', icon_keg.webp -> 'ic_keg' ...)
    swapProps: function () {
      var sc = this, MAP = { dynamite: 'dstick', cannonball: 'ball' };
      (window.BART || []).forEach(function (f) {
        var n = f.replace(/\.[^.]+$/, ''), key = MAP[n] || n.replace(/^icon_/, 'ic_');
        if (/^(tower|fort)(_ruin)?$/.test(n) || !sc.textures.exists(key) || !sc.textures.exists('b_' + n)) return;
        sc.textures.remove(key); sc.textures.renameTexture('b_' + n, key);
      });
    },
    // fit a prop to a size in screen px by its long side, whatever the art's resolution
    fitPx: function (o, px) { var t = o.frame; o.setScale(px / Math.max(t.width, t.height)); return o; },
    // fort.webp flies a painted Texas flag: paint it out (our animated team flag goes on the same pole)
    cleanFort: function () {
      if (!this.textures.exists('b_fort')) return;
      var src = this.textures.get('b_fort').getSourceImage(), W = src.width, H = src.height;
      TEX.mk(this, 'b_fort_clean', W, H, function (c) {
        c.drawImage(src, 0, 0);
        var x0 = Math.round(W * 0.68), x1 = Math.round(W * 0.82), y1 = Math.round(H * 0.18), d = c.getImageData(x0, 0, x1 - x0, y1), p = d.data, w = x1 - x0;
        for (var i = 0; i < p.length; i += 4) {
          var r = p[i], g = p[i + 1], b = p[i + 2], y = (i / 4 / w) | 0, cloth = (r > 120 && g < 90 && b < 90) || (b > r + 20 && b > 60) || (r > 170 && g > 160 && b > 140);
          if (!cloth && !(y < H * 0.115 && (i / 4) % w > W * 0.008)) continue;
          if (y < H * 0.115) p[i + 3] = 0; else { p[i] = 112; p[i + 1] = 78; p[i + 2] = 46; } // sky -> clear, over the palisade -> stake brown
        }
        c.putImageData(d, x0, 0);
      });
    },

    create: function () {
      var sc = this;
      document.getElementById('boot').className = 'off';
      this.VW = this.scale.width / Q; this.VH = this.scale.height / Q;
      TEX.make(this); this.swapProps(); this.cleanFort(); A.setup(this);
      this.makeFieldTex();
      // layers: world (shaken) and ui (steady)
      var L = this.L = {};
      ['back', 'field', 'ground', 'units', 'smoke', 'shade', 'fx', 'sky', 'bars', 'ui'].forEach(function (k, i) { L[k] = sc.add.layer(); L[k].setDepth(i * 10); });
      var cam = this.cam = this.cameras.main; cam.setZoom(Q); cam.centerOn(this.VW / 2, this.VH / 2); cam.setBackgroundColor('#120a05');
      this.ucam = this.cameras.add(0, 0, this.scale.width, this.scale.height); this.ucam.setZoom(Q); this.ucam.centerOn(this.VW / 2, this.VH / 2);
      Object.keys(L).forEach(function (k) { if (k === 'ui') cam.ignore(L[k]); else sc.ucam.ignore(L[k]); });
      this.layout();
      this.buildField();
      this.buildFx();
      this.buildAmbient();
      this.buildHud();
      this.setupInput();
      this.pool = {}; this.txtPool = []; this.fxk = 1; this.qLevel = 0; this.qT = { n: 0, sum: 0, bad: 0, t0: 0, last: 0, cool: 0 };
      this.phase = 'title'; this.speed = 1; this.freeze = 0; this.simAcc = 0; this.gt = 0; this.diff = QS.get('bot') || 'medium';
      this.attract = !QS.has('noattract') && !REQ; // a bot-vs-bot battle plays behind the title
      if (REQ) { this.diff = REQ.bot; SFX.unlock(); this.newMatch(); this.startMatch(); }
      else { this.newMatch(); this.showTitle(); }
      this.fpsT = txt(this, 4, this.VH - 4, '', 10, { ox: 0, oy: 1, st: 2 }).setVisible(QS.has('fps')); this.L.ui.add(this.fpsT);
      window.__rs = this.debugApi();
      // FIT letterboxes small size changes (phone address bar); only a real rotation outside a match relays out the page
      var w0 = window.innerWidth;
      this.scale.on('resize', function () { if (!sc.resizing && sc.phase !== 'play' && Math.abs(window.innerWidth - w0) > w0 * 0.25) location.reload(); });
    },

    // ------------------------------------------------------------------ geometry
    layout: function () {
      var VW = this.VW, VH = this.VH;
      this.TOP = clamp(Math.round(VH * 0.062), 44, 58);
      this.BOT = clamp(Math.round(VH * 0.19), 128, 166);
      var avH = VH - this.TOP - this.BOT;
      var uy = Math.min(avH / 32, VW / 18), ux = Math.min(VW / 18, uy / 0.82);
      this.ux = ux; this.uy = uy; this.fw = ux * 18; this.fh = uy * 32;
      this.fx0 = (VW - this.fw) / 2; this.fy0 = this.TOP + (avH - this.fh) / 2;
      this.geo = { ux: ux, uy: uy };
    },
    X: function (x) { return this.fx0 + x * this.ux; },
    Y: function (y) { return this.fy0 + y * this.uy; },
    toField: function (px, py) { return { x: (px - this.fx0) / this.ux, y: (py - this.fy0) / this.uy }; },

    // sharper ground: upscale the painting once with high-quality smoothing, add fine grain + baked shade
    makeFieldTex: function () {
      var src = this.textures.get('field').getSourceImage(), w = Math.round(this.VW * Q), h = Math.round(this.VH * Q);
      TEX.mk(this, 'field2', Math.min(1400, Math.round(src.width * 2.6)), Math.min(2800, Math.round(src.height * 2.6)), function (c, W, H) {
        c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(src, 0, 0, W, H);
        var R = G.rng(3);
        for (var i = 0; i < 2600; i++) { var x = R() * W, y = R() * H, r = 0.6 + R() * 1.6; c.fillStyle = R() < 0.5 ? 'rgba(60,35,15,' + (0.08 + R() * 0.18) + ')' : 'rgba(255,235,200,' + (0.05 + R() * 0.12) + ')'; c.fillRect(x, y, r, r); }
        var g = c.createLinearGradient(0, 0, W, 0); g.addColorStop(0, 'rgba(20,10,0,0.28)'); g.addColorStop(0.18, 'rgba(0,0,0,0)'); g.addColorStop(0.82, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(20,10,0,0.28)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      });
      TEX.mk(this, 'backdrop', Math.round(w / 3), Math.round(h / 3), function (c, W, H) {
        c.filter = 'blur(5px) brightness(0.55) saturate(0.8)'; c.drawImage(src, -W * 0.15, -H * 0.05, W * 1.3, H * 1.1); c.filter = 'none';
      });
      TEX.mk(this, 'px', 4, 4, function (c) { c.fillStyle = '#fff'; c.fillRect(0, 0, 4, 4); });
    },

    buildField: function () {
      var L = this.L, sc = this;
      L.back.add(this.add.image(this.VW / 2, this.VH / 2, 'backdrop').setDisplaySize(this.VW * 1.3, this.VH * 1.2));
      L.back.add(this.add.image(this.fx0 + this.fw / 2, this.fy0 + this.fh / 2, 'field2').setDisplaySize(this.fw * 1.1, this.fh * 1.04).setTint(0x8a7a6a));
      L.back.add(this.add.image(this.VW / 2, this.fy0 + this.fh / 2, 'glow').setDisplaySize(this.fw * 1.5, this.fh * 1.15).setTint(0x000000).setAlpha(0.7));
      this.fieldImg = this.add.image(this.fx0, this.fy0, 'field2').setOrigin(0).setDisplaySize(this.fw, this.fh); L.field.add(this.fieldImg);
      // river shimmer: drifting caustics between the bridges + glints
      var y0 = this.Y(G.RIVER - 1.85), y1 = this.Y(G.RIVER + 1.75);
      this.caus = [];
      [[0, 3.75], [5.4, 12.6], [14.4, 18]].forEach(function (s, i) {
        var t = sc.add.tileSprite(sc.X(s[0]), y0, (s[1] - s[0]) * sc.ux, y1 - y0, 'caustic').setOrigin(0).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0.28).setTint(0xc8f4ff);
        var t2 = sc.add.tileSprite(sc.X(s[0]), y0, (s[1] - s[0]) * sc.ux, y1 - y0, 'caustic').setOrigin(0).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0.18).setTint(0xffffff);
        t2.tileScaleX = 1.6; t2.tileScaleY = 1.3; L.field.add(t); L.field.add(t2); sc.caus.push(t, t2);
      });
      this.riverZone = [y0, y1];
      this.decals = [];
      // zone highlight for drag-to-deploy (own half valid, enemy half red)
      var edgeY = this.Y(G.RIVER + G.EDGE);
      this.zoneOk = this.add.image(this.fx0, edgeY, 'px').setOrigin(0).setDisplaySize(this.fw, this.fy0 + this.fh - edgeY).setTint(0x7dff9a).setAlpha(0); L.ground.add(this.zoneOk);
      this.zoneBad = this.add.image(this.fx0, this.fy0, 'px').setOrigin(0).setDisplaySize(this.fw, edgeY - this.fy0).setTint(0xff2a1a).setAlpha(0); L.ground.add(this.zoneBad);
      this.zoneLine = this.add.tileSprite(this.fx0, edgeY, this.fw, 6, 'px').setOrigin(0, 0.5).setTint(0xb8ffc8).setAlpha(0); L.ground.add(this.zoneLine);
      // day -> golden hour -> night: one multiply wash over the world, plus warm/cool light
      this.shade = this.add.image(0, 0, 'px').setOrigin(0).setDisplaySize(this.VW, this.VH).setBlendMode(Phaser.BlendModes.MULTIPLY); L.shade.add(this.shade);
      this.sun = this.add.image(this.VW * 0.9, this.VH * 0.05, 'glow').setDisplaySize(this.VW * 1.8, this.VW * 1.8).setBlendMode(Phaser.BlendModes.ADD).setTint(0xffb060).setAlpha(0); L.shade.add(this.sun);
      TEX.vignette(this, 'vig', this.VW, this.VH, '15,6,0', 0.6);
      L.shade.add(this.add.image(0, 0, 'vig').setOrigin(0).setAlpha(0.55));
    },

    // ------------------------------------------------------------------ particles
    buildFx: function () {
      var sc = this, ADD = Phaser.BlendModes.ADD, L = this.L;
      function em(layer, tex, cfg) { var e = sc.add.particles(0, 0, tex, Object.assign({ emitting: false }, cfg)); layer.add(e); return e; }
      var velRot = { onEmit: function (p) { return Phaser.Math.RadToDeg(Math.atan2(p.velocityY, p.velocityX)); }, onUpdate: function (p) { return Phaser.Math.RadToDeg(Math.atan2(p.velocityY, p.velocityX)); } };
      this.P = {
        spark: em(L.fx, 'spark', { lifespan: { min: 180, max: 480 }, speed: { min: 140, max: 420 }, angle: { min: 0, max: 360 }, scaleX: { start: 0.9, end: 0.1 }, scaleY: { start: 0.8, end: 0.3 }, rotate: velRot, gravityY: 260, tint: [0xfff1b0, 0xffc040, 0xff8a20, 0xffffff], blendMode: ADD, maxParticles: 260 }),
        ember: em(L.fx, 'dot', { lifespan: { min: 500, max: 1300 }, speed: { min: 50, max: 210 }, angle: { min: 0, max: 360 }, gravityY: -40, scale: { start: 0.55, end: 0 }, tint: [0xffc040, 0xff8a20, 0xffe080], blendMode: ADD, maxParticles: 160 }),
        fire: em(L.fx, 'soft', { lifespan: { min: 280, max: 620 }, speedY: { min: -70, max: -30 }, speedX: { min: -12, max: 12 }, scale: { start: 0.55, end: 0.05 }, alpha: { start: 0.9, end: 0 }, tint: [0xffd36a, 0xff8a24, 0xff5a10], blendMode: ADD, maxParticles: 260 }),
        smoke: em(L.smoke, 'smoke', { lifespan: { min: 1200, max: 2600 }, speed: { min: 6, max: 30 }, angle: { min: 200, max: 340 }, scale: { start: 0.35, end: 1.25 }, alpha: { start: 0.55, end: 0 }, rotate: { min: 0, max: 360 }, tint: [0x2c2622, 0x4a4038, 0x5e544a], maxParticles: 170 }),
        dust: em(L.smoke, 'smoke', { lifespan: { min: 500, max: 1100 }, speed: { min: 20, max: 90 }, angle: { min: 0, max: 360 }, scale: { start: 0.18, end: 0.6 }, alpha: { start: 0.55, end: 0 }, rotate: { min: 0, max: 360 }, tint: [0xc9a46c, 0xb08a58, 0xd8bb88], maxParticles: 220 }),
        debris: em(L.fx, 'debris', { frame: [0, 1, 2, 3], lifespan: { min: 500, max: 1000 }, speed: { min: 170, max: 380 }, angle: { min: 0, max: 360 }, gravityY: 420, rotate: { start: 0, end: 720 }, scale: { min: 0.7, max: 1.4 }, alpha: { start: 1, end: 0.6 }, maxParticles: 160 }),
        glint: em(L.field, 'glint', { lifespan: { min: 300, max: 800 }, scale: { start: 0, end: 0.5, ease: 'Sine.easeInOut', yoyo: true }, alpha: { start: 1, end: 0 }, blendMode: ADD, maxParticles: 40, tint: 0xeaffff }),
        gold: em(L.fx, 'glint', { lifespan: { min: 500, max: 1000 }, speedY: { min: -70, max: -25 }, speedX: { min: -20, max: 20 }, scale: { start: 0.6, end: 0 }, rotate: { min: 0, max: 180 }, tint: [0xffe27a, 0xffc230, 0xffffff], blendMode: ADD, maxParticles: 160 }),
        frost: em(L.fx, 'hex', { lifespan: { min: 600, max: 1300 }, speed: { min: 30, max: 160 }, angle: { min: 0, max: 360 }, scale: { start: 0.6, end: 0 }, rotate: { start: 0, end: 200 }, tint: [0xdff6ff, 0x9fd8ff, 0xffffff], blendMode: ADD, maxParticles: 120 }),
        green: em(L.fx, 'dot', { lifespan: { min: 300, max: 700 }, speed: { min: 60, max: 200 }, angle: { min: 0, max: 360 }, gravityY: 200, scale: { start: 1, end: 0.2 }, tint: [0x8cff5a, 0x4ccf2a, 0xd8ffb0], blendMode: ADD, maxParticles: 120 })
      };
      this.P.glint.addEmitZone({ type: 'random', source: new Phaser.Geom.Rectangle(this.fx0, this.riverZone[0], this.fw, this.riverZone[1] - this.riverZone[0]) });
      this.P.glint.frequency = 70; this.P.glint.emitting = true; this.P.glint.start();
      this.bars = this.add.graphics(); L.bars.add(this.bars);
      this.fires = [];
    },
    // particle burst scaled by the quality level (fxk 1 -> 0.5 -> 0.35)
    burst: function (k, n, x, y) { n = Math.max(1, Math.round(n * this.fxk)); this.P[k].explode(n, x, y); },
    img: function (layer, tex) {
      var p = this.pool[tex] || (this.pool[tex] = []), o = null;
      for (var i = 0; i < p.length; i++) if (!p[i].visible) { o = p[i]; break; }
      if (!o) { if (p.length > 60) { o = p[0]; this.tweens.killTweensOf(o); } else { o = this.add.image(0, 0, tex); p.push(o); } }
      if (o.parentContainer || o.displayList !== layer) layer.add(o);
      o.setVisible(true).setAlpha(1).setScale(1).setRotation(0).setTint(0xffffff).setBlendMode(Phaser.BlendModes.NORMAL).setOrigin(0.5).setDepth(0);
      return o;
    },
    // one tween for a whole effect life: props ease to their targets while alpha rises to a peak then falls
    life: function (o, dur, to, peak, fin, delay, ease) {
      var from = {}, ks = Object.keys(to), E = Phaser.Tweens.Builders.GetEaseFunction(ease || 'Cubic.easeOut');
      o.setAlpha(0);
      this.tweens.addCounter({ from: 0, to: 1, duration: dur, delay: delay || 0,
        onStart: function () { ks.forEach(function (k) { from[k] = o[k]; }); },
        onUpdate: function (tw) { var t = tw.getValue(), e = E(t); ks.forEach(function (k) { o[k] = from[k] + (to[k] - from[k]) * e; }); o.setAlpha(peak * (t < fin ? t / fin : 1 - (t - fin) / (1 - fin))); },
        onComplete: function () { o.setVisible(false); } });
    },
    fadeOut: function (o, props) { var sc = this; props.targets = o; props.onComplete = function () { o.setVisible(false); }; sc.tweens.add(props); },

    // ------------------------------------------------------------------ ambient life
    buildAmbient: function () {
      var sc = this;
      this.clouds = [0, 1, 2].map(function (i) {
        var c = sc.add.image(Math.random() * sc.VW, Math.random() * sc.VH, 'cloud').setAlpha(0.16).setScale(2.2 + Math.random(), 2 + Math.random()); sc.L.shade.add(c); return c;
      });
      this.dustDrift = this.add.particles(0, 0, 'smoke', { lifespan: 9000, speedX: { min: 14, max: 30 }, speedY: { min: -3, max: 3 }, scale: { start: 0.8, end: 1.8 }, alpha: { start: 0, end: 0, ease: function (t) { return Math.sin(t * PI) * 0.25; } }, tint: 0xd9b98a, frequency: 900, maxParticles: 14,
        emitZone: { type: 'random', source: new Phaser.Geom.Rectangle(-60, this.fy0, 40, this.fh) } });
      this.dustDrift.alpha = 1; this.L.sky.add(this.dustDrift);
      this.birds = []; this.nextBirds = 3; this.weeds = []; this.nextWeed = 6;
      // flags on towers are built with the towers
    },
    spawnBirds: function () {
      var sc = this, n = 3 + (Math.random() * 3 | 0), fromL = Math.random() < 0.5, y = this.fy0 + Math.random() * this.fh, vy = (Math.random() - 0.5) * 30, vx = (fromL ? 1 : -1) * (55 + Math.random() * 25);
      for (var i = 0; i < n; i++) {
        var b = this.add.sprite(fromL ? -30 - i * 18 : this.VW + 30 + i * 18, y + (i % 2 ? 1 : -1) * i * 9, 'bird', 0).setScale(0.9).setAlpha(0.9);
        var s = this.add.image(b.x + 34, b.y + 58, 'shadow').setDisplaySize(14, 6).setAlpha(0.22);
        if (!fromL) { b.setFlipX(true); s.setFlipX(true); }
        this.L.sky.add(b); this.L.ground.add(s); this.birds.push({ b: b, s: s, vx: vx, vy: vy, ph: Math.random() * 6 });
      }
    },
    spawnWeed: function () {
      var fromL = Math.random() < 0.5, y = this.Y(19 + Math.random() * 11);
      var w = this.add.image(fromL ? -20 : this.VW + 20, y, 'tumble').setScale(0.55 + Math.random() * 0.25), s = this.add.image(w.x, y + 8, 'shadow').setDisplaySize(26, 9).setAlpha(0.4);
      this.L.units.add(w); this.L.ground.add(s); this.weeds.push({ w: w, s: s, vx: (fromL ? 1 : -1) * (40 + Math.random() * 30), y: y, ph: 0 });
    },
    ambient: function (dt) {
      var sc = this;
      this.caus.forEach(function (t, i) { t.tilePositionX += dt * (i % 2 ? -9 : 14); t.tilePositionY += dt * (i % 2 ? 2 : -1.5); });
      this.clouds.forEach(function (c, i) { c.x += dt * (7 + i * 2); c.y += dt * 2.5; if (c.x - c.displayWidth / 2 > sc.VW) { c.x = -c.displayWidth / 2; c.y = Math.random() * sc.VH; } });
      this.nextBirds -= dt; if (this.nextBirds < 0) { this.spawnBirds(); this.nextBirds = 9 + Math.random() * 10; }
      for (var i = this.birds.length - 1; i >= 0; i--) {
        var B = this.birds[i]; B.ph += dt; B.b.x += B.vx * dt; B.b.y += B.vy * dt; B.b.setFrame(Math.floor(B.ph * 7 + i) % 2); B.s.setPosition(B.b.x + 34, B.b.y + 58);
        if (B.b.x < -80 || B.b.x > this.VW + 80) { B.b.destroy(); B.s.destroy(); this.birds.splice(i, 1); }
      }
      if (this.phase === 'play') { this.nextWeed -= dt; if (this.nextWeed < 0) { this.spawnWeed(); this.nextWeed = 12 + Math.random() * 12; } }
      for (i = this.weeds.length - 1; i >= 0; i--) {
        var W = this.weeds[i]; W.ph += dt; W.w.x += W.vx * dt; var hop = Math.abs(Math.sin(W.ph * 4.2)) * 12;
        W.w.y = W.y - hop; W.w.rotation += W.vx * dt / 14; W.w.setDepth(W.y); W.s.setPosition(W.w.x, W.y + 9).setAlpha(0.4 - hop / 60);
        if (W.w.x < -40 || W.w.x > this.VW + 40) { W.w.destroy(); W.s.destroy(); this.weeds.splice(i, 1); }
      }
      // flags
      var t = this.gt;
      (this.towersV || []).forEach(function (tv) {
        if (!tv.flag || tv.down) return; var pts = tv.flag.points, n = pts.length;
        for (var k = 0; k < n; k++) pts[k].y = Math.sin(t * 7 + k * 0.9 + tv.e.id) * (k / (n - 1)) * 3.2;
        tv.flag.setDirty();
      });
      // day -> golden hour -> night
      var s = this.s, p = s ? clamp(s.t / 180, 0, 1) : 0, col, sun;
      if (s && s.ot) { col = hexLerp(0xb894a4, 0x7480b8, clamp((s.t - 180) / 30, 0, 1)); sun = 0.05; }
      else if (p < 0.45) { col = hexLerp(0xffffff, 0xfff0dc, p / 0.45); sun = 0.04 * p / 0.45; }
      else if (p < 0.82) { col = hexLerp(0xfff0dc, 0xffc894, (p - 0.45) / 0.37); sun = 0.04 + 0.12 * (p - 0.45) / 0.37; }
      else { col = hexLerp(0xffc894, 0xb894a4, (p - 0.82) / 0.18); sun = 0.16 - 0.1 * (p - 0.82) / 0.18; }
      if (this.nightMode) { col = hexLerp(0x6470b0, 0x58629e, p); sun = 0; } // night territory: moonlight all match, lamps lit
      this.shade.setTint(col); this.sun.setAlpha(sun);
      this.night = this.nightMode ? 1 : s && s.ot ? clamp((s.t - 180) / 30, 0, 1) : clamp((p - 0.85) / 0.15, 0, 1) * 0.5;
    },

    // ------------------------------------------------------------------ match
    newMatch: function () {
      var sc = this, seed = REQ ? REQ.seed : (Date.now() & 0xffff) + 1;
      if (QS.get('seed')) seed = +QS.get('seed');
      // clear old
      (this.vis ? Array.from(this.vis.values()) : []).forEach(function (v) { v.fig && v.fig.destroy(); });
      (this.towersV || []).forEach(function (t) { t.destroy(); });
      (this.projs || []).forEach(function (p) { p.img.destroy(); p.sh && p.sh.destroy(); });
      (this.wagV || []).forEach(function (w) { w.destroy(); });
      (this.herds || []).forEach(function (h) { h.cows.forEach(function (c) { c.destroy(); }); });
      this.fires.forEach(function (f) { f.fire.destroy(); f.smoke.destroy(); }); this.fires = [];
      this.decals.forEach(function (d) { d.destroy(); }); this.decals = [];
      Object.keys(this.P).forEach(function (k) { if (k !== 'glint') sc.P[k].killAll(); });
      this.s = G.newMatch(PLAYER_DECK, BOT_DECK, seed, REQ ? LINK.matchOpts(REQ) : { hero: ['rally', 'wagon'] });
      this.nightMode = !!(REQ && REQ.night); this.resultSent = false;
      if (this.ehero) this.ehero.setVisible(!!this.s.hero[1]);
      this.bot = G.makeBot(this.diff, 1, seed * 7 + 3);
      this.bot0 = this.attract ? G.makeBot('hard', 0, seed * 5 + 1) : null;
      (this.corpses || []).forEach(function (f) { f.destroy(); }); this.corpses = [];
      this.vis = new Map(); this.towersV = []; this.projs = []; this.wagV = new Map(); this.herds = []; this.crowns = [0, 0];
      this.s.ents.forEach(function (e) { sc.towersV.push(new TowerView(sc, e)); });
      this.energyShow = this.s.energy[0]; this.lastSec = -1; this.sel = -1; this.heroArm = false; this.result = null; this.vigT = 0;
      this.slowT = 0; this.speed = 1; this.simAcc = 0;
      this.refreshHand(true);
    },
    startMatch: function () {
      var sc = this; this.phase = 'count'; if (this.titleO) this.hideTitle();
      if (REQ) this.intro();
      var n = 3, big = txt(this, this.VW / 2, this.VH * 0.42, '', 96, { font: WEST, color: '#ffe9b0', st: 10 }); this.L.ui.add(big);
      function beat() {
        if (n > 0) { big.setText(String(n)); SFX.play('countdown', false); } else { big.setText('DRAW!').setColor('#ffcf4a'); SFX.play('countdown', true); SFX.say('start'); }
        big.setScale(2.2).setAlpha(0); sc.tweens.add({ targets: big, scale: 1, alpha: 1, duration: 260, ease: 'Back.easeOut' });
        sc.tweens.add({ targets: big, alpha: 0, scale: 0.8, delay: 600, duration: 200 });
        if (n === 0) { sc.time.delayedCall(350, function () { sc.phase = 'play'; }); sc.time.delayedCall(900, function () { big.destroy(); }); return; }
        n--; sc.time.delayedCall(800, beat);
      }
      beat();
    },

    // territory name, and the boss by name with his portrait, as the match opens
    intro: function () {
      var sc = this, VW = this.VW, o = this.add.container(0, 0); this.L.ui.add(o);
      var y = this.Y(8.5), boss = REQ.boss;
      var plate = this.add.graphics(); plate.fillStyle(0x140a04, 0.78); plate.fillRoundedRect(VW / 2 - 160, y - 46, 320, boss ? 128 : 84, 14); plate.lineStyle(2, boss ? 0xff5a3a : 0xc89a50, 1); plate.strokeRoundedRect(VW / 2 - 160, y - 46, 320, boss ? 128 : 84, 14);
      o.add(plate);
      o.add(txt(this, VW / 2, y - 18, REQ.title.toUpperCase(), 26, { font: WEST, color: '#ffe0a0', st: 5 }));
      o.add(txt(this, VW / 2, y + 12, (REQ.sub || '') + (REQ.night ? '  ·  NIGHT' : '') + (REQ.hp1 > 1 ? '  ·  THICK WALLS' : ''), 13, { color: '#e8cf9a', st: 3 }));
      if (boss) {
        var pr = this.add.image(VW / 2 - 110, y + 54, 'bossPortrait').setDisplaySize(52, 52); o.add(pr);
        o.add(txt(this, VW / 2 + 22, y + 46, 'BOSS: ' + boss, 17, { color: '#ff8a6a', st: 4 }));
        o.add(txt(this, VW / 2 + 22, y + 68, 'calls the Dynamite Wagon', 11, { color: '#e8cf9a', st: 2 }));
        this.time.delayedCall(300, function () { SFX.play('alarm'); });
      }
      o.setAlpha(0); o.y = -20;
      this.tweens.add({ targets: o, alpha: 1, y: 0, duration: 350, ease: 'Back.easeOut' });
      this.tweens.add({ targets: o, alpha: 0, delay: 2700, duration: 400, onComplete: function () { o.destroy(); } });
    },
    // write the result for the town (once) and, when asked, ride back
    sendResult: function (quit) {
      if (!REQ || this.resultSent) return; this.resultSent = true;
      var r = LINK.makeResult(REQ, this.s, G, quit);
      try { localStorage.setItem(LINK.RES, JSON.stringify(r)); } catch (e) {}
      return r;
    },
    goBack: function () {
      var b = document.getElementById('boot'); b.querySelector('b').textContent = 'RETURNING TO TOWN…'; b.className = '';
      setTimeout(function () { location.replace(BACK); }, 120);
    },

    tick: function () {
      var s = this.s, sc = this, ev = [];
      this.vis.forEach(function (v) { v.px = v.cx; v.py = v.cy; v.lastHp = v.e.hp; });
      this.towersV.forEach(function (t) { t.lastHp = t.e.hp; });
      G.botStep(this.bot, s, ev);
      if (this.bot0) G.botStep(this.bot0, s, ev);
      ev = ev.concat(G.step(s));
      // new entities
      s.ents.forEach(function (e) {
        if (e.kind === 'tower' || e.kind === 'king') return;
        var v = sc.vis.get(e.id);
        if (!v) { v = { e: e, fig: new A.Figure(sc, e, sc.geo), px: e.x, py: e.y, cx: e.x, cy: e.y, lastHp: e.hp, hpShow: e.hp, hpLag: e.hp, hitT: 9 }; sc.vis.set(e.id, v); }
        v.cx = e.x; v.cy = e.y;
      });
      // damage dealt this tick: numbers, flashes, shake, hit-stop
      var big = 0;
      this.vis.forEach(function (v) {
        var d = v.lastHp - Math.max(0, v.e.hp);
        if (d > 0.5) { v.fig.hit(d); v.hitT = 0; if (d >= 100) sc.dmgNum(sc.X(v.cx), sc.Y(v.cy) - v.fig.top * 0.9, d, v.e.side); big = Math.max(big, d); }
      });
      this.towersV.forEach(function (t) {
        var d = t.lastHp - Math.max(0, t.e.hp);
        if (d > 0.5) { t.hit(d); sc.dmgNum(t.x, t.y - t.h * 0.55, d, t.e.side, true); big = Math.max(big, d * 0.8); if (t.e.side === 0) sc.vignette(d); }
      });
      if (big >= 170) { this.hitStop(0.06); this.shake(120, Math.min(0.006, big / 50000)); }
      for (var i = 0; i < ev.length; i++) this.onEvent(ev[i]);
      // removed without a die event
      this.vis.forEach(function (v, id) { if (v.e.hp <= 0 || s.ents.indexOf(v.e) < 0) { if (!v.fig.dead) sc.unitDie(v); sc.vis.delete(id); } });
      // zones (stampede herds) and wagons
      this.syncHerds(); this.syncWagons();
      // timer cues
      var left = Math.ceil(s.dur - s.t);
      if (this.phase === 'play' && !s.ot && left === 60 && this.lastSec !== 60) { SFX.say('min'); this.banner('2X ENERGY', '#ffcf4a'); }
      if (left <= 10 && left !== this.lastSec && left > 0) SFX.play('tick');
      this.lastSec = left;
    },

    onEvent: function (e) {
      var sc = this, v, s = this.s, ec = this.evc || (this.evc = {}), key = e.e + (e.c ? ':' + e.c : '') + (e.k ? ':' + e.k : '');
      ec[e.e] = (ec[e.e] || 0) + 1; ec[key] = (ec[key] || 0) + 1;
      switch (e.e) {
        case 'play': this.onPlay(e); break;
        case 'atk': this.onAtk(e); break;
        case 'boom':
          if (e.c === 'doc') this.splash(this.X(e.x), this.Y(e.y), e.r);
          else if (e.c === 'wagon') { var wv = this.wagV.get(e.id); if (wv) { wv.destroy(); this.wagV.delete(e.id); } this.explode(this.X(e.x), this.Y(e.y), e.r * 1.3, 2.4); }
          else this.explode(this.X(e.x), this.Y(e.y), e.r, e.c === 'cannon' ? 1.3 : e.c === 'barrage' ? 1.1 : 1);
          break;
        case 'shell': this.incoming(e); break;
        case 'die':
          v = this.vis.get(e.id);
          if (v) { this.unitDie(v); this.vis.delete(e.id); }
          break;
        case 'tower': this.towerFall(e); break;
        case 'ot': this.banner('OVERTIME', '#ff8a4a', true); SFX.say('ot'); SFX.play('alarm'); break;
        case 'over': this.onOver(e); break;
        case 'hero': this.onHero(e); break;
      }
    },

    // ------------------------------------------------------------------ event visuals
    onPlay: function (e) {
      var x = this.X(e.x), y = this.Y(e.y), C = G.CARDS[e.c], sc = this;
      if (C.type !== 'spell') {
        var col = e.side === 0 ? 0x7cc4ff : 0xff7a60, bm = this.img(this.L.fx, 'beam').setOrigin(0.5, 1).setPosition(x, y + 4).setBlendMode(Phaser.BlendModes.ADD).setTint(col).setDisplaySize(this.ux * 1.6, this.ux * 5).setAlpha(0.9);
        this.fadeOut(bm, { displayWidth: this.ux * 0.3, alpha: 0, duration: 420, ease: 'Quad.easeIn' });
        var gl = this.img(this.L.ground, 'glow').setPosition(x, y).setBlendMode(Phaser.BlendModes.ADD).setTint(col).setDisplaySize(this.ux * 3, this.ux * 2).setAlpha(0.8);
        this.fadeOut(gl, { alpha: 0, duration: 600 });
      }
      if (C.type === 'spell') {
        if (e.c === 'keg') {
          var k = this.fitPx(this.img(this.L.fx, 'keg').setPosition(x, y - 120), this.ux * 2.4);
          this.tweens.add({ targets: k, y: y, scale: k.scale * 0.75, duration: 170, ease: 'Quad.easeIn', onComplete: function () { k.setVisible(false); sc.explode(x, y, C.radius, 1.6); } });
          SFX.play('whistle');
        } else if (e.c === 'volley') this.volley(x, y, C.radius, e.side);
        else if (e.c === 'norther') this.norther(x, y, C.radius);
        else if (e.c === 'stampede') SFX.play('herd');
        else if (e.c === 'barrage') SFX.play('cannon');
      }
      if (e.side === 0) SFX.play('drop');
    },
    onLand: function (fig) { // a figure touched the ground after its drop-in
      var x = fig.x, y = fig.y, r = fig.foot;
      var ring = this.img(this.L.ground, 'ring').setPosition(x, y + r * 0.1).setTint(0xe8c890).setAlpha(0.8);
      ring.setDisplaySize(r * 0.6, r * 0.36);
      this.fadeOut(ring, { displayWidth: r * 2.6, displayHeight: r * 1.5, alpha: 0, duration: 380, ease: 'Cubic.easeOut' });
      this.burst('dust', 5 + (r / 8 | 0), x, y + r * 0.1);
      if ({ smith: 1, cannon: 1, gatling: 1, vaqueros: 1 }[fig.c]) this.shake(90, 0.0025);
      SFX.play('drop');
    },
    onAtk: function (e) {
      var sc = this, tx = this.X(e.tx), ty = this.Y(e.ty), v = this.vis.get(e.id), from, ang;
      if (e.c === 'tower' || e.c === 'king') {
        var tv = this.towersV.find(function (t) { return t.e.id === e.id; }); if (!tv) return;
        from = { x: tv.x, y: tv.y - tv.h * 0.42 }; ang = Math.atan2(ty - from.y, tx - from.x);
        this.muzzle(from.x + Math.cos(ang) * 8, from.y + Math.sin(ang) * 8, ang, 0.8); this.tracer(from.x, from.y, tx, ty); this.impact(tx, ty, 0.6); SFX.play('shot', 0.7);
        tv.kick = 1;
        return;
      }
      if (!v) return;
      v.fig.attack(tx, ty);
      var kind = A.RANGED[e.c];
      if (!kind) { // melee
        this.time.delayedCall(70, function () { sc.impact(tx, ty, e.c === 'smith' ? 1.4 : e.c === 'vaqueros' ? 1.1 : 0.7, true); SFX.play('melee'); if (e.c === 'smith') sc.shake(90, 0.003); });
        return;
      }
      var m = v.fig.muzzle();
      if (e.ft) {
        var tex = e.c === 'doc' ? 'bottle' : e.c === 'dyna' ? 'dstick' : 'ball', h = e.c === 'cannon' ? 3.4 : 2.2;
        this.proj(tex, m.x, m.y, tx, ty, e.ft, h * this.ux, e.c);
        if (e.c === 'cannon') { this.muzzle(m.x, m.y, m.a, 2.2); this.burst('smoke', 4, m.x, m.y); this.burst('dust', 4, v.fig.x, v.fig.y); this.shake(110, 0.003); SFX.play('cannon'); }
        else SFX.play('throw');
        return;
      }
      this.muzzle(m.x, m.y, m.a, kind === 'rifle' ? 1.5 : kind === 'gat' ? 0.8 : 1);
      this.tracer(m.x, m.y, tx, ty, kind === 'rifle' ? 2 : 1);
      this.time.delayedCall(40, function () { sc.impact(tx, ty, kind === 'rifle' ? 1 : 0.55); });
      SFX.play(kind === 'rifle' ? 'rifle' : kind === 'gat' ? 'gat' : 'shot');
    },
    muzzle: function (x, y, a, s) {
      var m = this.img(this.L.fx, 'muzzle').setOrigin(0.1, 0.5).setPosition(x, y).setRotation(a).setBlendMode(Phaser.BlendModes.ADD).setScale(0.35 * s, 0.4 * s);
      this.fadeOut(m, { alpha: 0, scaleX: 0.5 * s, duration: 90 });
      var g = this.img(this.L.fx, 'glow').setPosition(x, y).setBlendMode(Phaser.BlendModes.ADD).setTint(0xffb050).setScale(0.28 * s).setAlpha(0.8);
      this.fadeOut(g, { alpha: 0, duration: 120 });
    },
    tracer: function (x0, y0, x1, y1, w) {
      var d = Math.hypot(x1 - x0, y1 - y0), t = this.img(this.L.fx, 'tracer').setOrigin(1, 0.5).setBlendMode(Phaser.BlendModes.ADD);
      t.setPosition(x0, y0).setRotation(Math.atan2(y1 - y0, x1 - x0)).setDisplaySize(Math.min(d, 46), 2.2 * (w || 1));
      this.fadeOut(t, { x: x1, y: y1, duration: Math.max(50, d * 0.35), onCompleteParams: [] });
      this.tweens.add({ targets: t, alpha: 0, delay: Math.max(50, d * 0.35) - 30, duration: 40 });
    },
    impact: function (x, y, s, melee) {
      this.burst('spark', melee ? 4 : 3 + (s * 3 | 0), x, y);
      this.burst('dust', melee ? 3 : 2, x, y);
      var f = this.img(this.L.fx, 'flash').setPosition(x, y).setBlendMode(Phaser.BlendModes.ADD).setScale(0.12 * s).setAlpha(0.9).setRotation(Math.random() * TAU);
      this.fadeOut(f, { scale: 0.28 * s, alpha: 0, duration: 110 });
    },
    proj: function (tex, x0, y0, x1, y1, ft, h, c) {
      var img = this.img(this.L.fx, tex).setDepth(1), sh = this.img(this.L.ground, 'shadow').setAlpha(0.4).setDisplaySize(14, 6);
      this.fitPx(img, tex === 'ball' ? this.ux * 0.75 : this.ux * 1.15);
      var simT = this.s.t;
      this.projs.push({ img: img, sh: sh, x0: x0, y0: y0, x1: x1, y1: y1, t0: simT, t1: simT + ft, h: h, c: c, spin: (Math.random() < 0.5 ? -1 : 1) * 14 });
    },
    incoming: function (e) { // barrage shell: target marker + shell falling from the sky
      var x = this.X(e.x), y = this.Y(e.y), sc = this;
      var mk = this.img(this.L.ground, 'ringthin').setPosition(x, y).setTint(0xff4a2a).setAlpha(0.9).setDisplaySize(this.ux * 2.4, this.ux * 1.5);
      this.tweens.add({ targets: mk, displayWidth: this.ux * 1.2, displayHeight: this.ux * 0.75, duration: Math.max(200, (e.at - this.s.t) * 1000), onComplete: function () { mk.setVisible(false); } });
      var img = this.fitPx(this.img(this.L.fx, 'ball'), this.ux * 0.75), sh = this.img(this.L.ground, 'shadow').setAlpha(0.35);
      var sx = x + (this.s.t % 2 ? 1 : -1) * this.ux * 2;
      this.projs.push({ bs: img.scale, img: img, sh: sh, x0: sx, y0: y + this.VH * 0.55 * (e.y > G.RIVER ? 1 : -1), x1: x, y1: y, t0: this.s.t, t1: e.at, h: this.ux * 7, c: 'barrage', spin: 0, sky: 1 });
      SFX.play('whistle');
    },
    updProjs: function (simT) {
      for (var i = this.projs.length - 1; i >= 0; i--) {
        var p = this.projs[i], k = clamp((simT - p.t0) / Math.max(0.05, p.t1 - p.t0), 0, 1);
        var x = lerp(p.x0, p.x1, k), y = lerp(p.y0, p.y1, k), z = Math.sin(k * PI) * p.h;
        if (p.sky) { z = (1 - k) * p.h; y = lerp(p.y0, p.y1, Math.pow(k, 0.35)); }
        p.img.setPosition(x, y - z).setRotation(p.img.rotation + p.spin * 0.016);
        if (p.sky) p.img.setScale(p.bs * (0.9 + (1 - k) * 1.2));
        p.sh.setPosition(x, y + 3).setDisplaySize(10 + 10 * (1 - z / (p.h + 1)), 5 + 4 * (1 - z / (p.h + 1))).setAlpha(0.15 + 0.35 * k);
        if (p.c === 'cannon' || p.c === 'barrage') { if (Math.random() < 0.6) this.P.smoke.emitParticleAt(x, y - z, 1); }
        if (p.c === 'dyna' && Math.random() < 0.7) this.P.spark.emitParticleAt(x, y - z, 1);
        if (k >= 1) { p.img.setVisible(false); p.sh.setVisible(false); this.projs.splice(i, 1); }
      }
    },
    explode: function (x, y, r, power) {
      var sc = this, R = r * this.ux, ADD = Phaser.BlendModes.ADD, i;
      // 1 flash
      var fl = this.img(this.L.fx, 'glow').setPosition(x, y).setBlendMode(ADD).setTint(0xfff6d8).setDisplaySize(R * 1.2, R * 1.1);
      this.fadeOut(fl, { displayWidth: R * 4, displayHeight: R * 3.4, alpha: 0, duration: 200, ease: 'Quad.easeOut' });
      var fl2 = this.img(this.L.fx, 'flash').setPosition(x, y).setBlendMode(ADD).setTint(0xffe6a0).setDisplaySize(R * 1.5, R * 1.5).setRotation(Math.random() * TAU);
      this.fadeOut(fl2, { displayWidth: R * 3.2, displayHeight: R * 3.2, alpha: 0, duration: 160 });
      // 2 fireball: solid billows that swell, cool to red-brown and lift
      var nb = Math.max(3, Math.round((power > 2 ? 9 : power > 1.2 ? 7 : 5) * this.fxk));
      for (i = 0; i < nb; i++) {
        var a = Math.random() * TAU, d = (0.25 + Math.random() * 0.6) * R * (i ? 1 : 0), sz = R * (i ? 0.7 + Math.random() * 0.6 : 1.3);
        var f = this.img(this.L.fx, 'fireball').setPosition(x + Math.cos(a) * d * 0.5, y + Math.sin(a) * d * 0.4).setRotation(Math.random() * TAU).setDisplaySize(sz * 0.25, sz * 0.25).setDepth(2);
        var dl = i * 22;
        this.tweens.add({ targets: f, displayWidth: sz * 1.25, displayHeight: sz * 1.15, x: x + Math.cos(a) * d, y: y + Math.sin(a) * d * 0.8 - R * 0.15, duration: 170, delay: dl, ease: 'Cubic.easeOut' });
        this.tweens.addCounter({ from: 0, to: 1, duration: 520, delay: dl + 90, onUpdate: (function (f) { return function (tw) { var k = tw.getValue(); f.setTint(hexLerp(0xffffff, 0x4a2412, k)); }; })(f) });
        this.fadeOut(f, { alpha: 0, y: f.y - R * 0.55, displayWidth: sz * 1.5, displayHeight: sz * 1.35, duration: 560, delay: dl + 170, ease: 'Quad.easeIn' });
      }
      var core = this.img(this.L.fx, 'glow').setPosition(x, y).setBlendMode(ADD).setTint(0xffb040).setDisplaySize(R * 2.4, R * 2).setAlpha(0.9).setDepth(3);
      this.fadeOut(core, { alpha: 0, duration: 420, delay: 60 });
      // 3 shockwave: bright ring in the air + dust ring on the ground
      var ring = this.img(this.L.fx, 'ring').setPosition(x, y).setTint(0xfff4dc).setAlpha(1).setDisplaySize(R * 0.4, R * 0.28).setDepth(4);
      this.fadeOut(ring, { displayWidth: R * 3.4, displayHeight: R * 2.3, alpha: 0, duration: 380, ease: 'Cubic.easeOut' });
      var ring2 = this.img(this.L.ground, 'ring').setPosition(x, y + R * 0.1).setTint(0xb89060).setAlpha(0.85).setDisplaySize(R * 0.6, R * 0.38);
      this.fadeOut(ring2, { displayWidth: R * 4.4, displayHeight: R * 2.8, alpha: 0, duration: 700, ease: 'Cubic.easeOut' });
      // 4 sparks, debris, embers, dust
      this.burst('spark', Math.round(16 * power + 8), x, y);
      this.burst('debris', Math.round(8 * power + 4), x, y);
      this.burst('ember', Math.round(6 * power), x, y);
      this.burst('dust', Math.round(10 * power), x, y + R * 0.2);
      // 5 thick smoke that billows up after the fire
      var np = Math.max(2, Math.round((power > 2 ? 7 : power > 1.2 ? 5 : 3) * this.fxk));
      for (i = 0; i < np; i++) {
        var pa = Math.random() * TAU, pd = Math.random() * R * 0.6, ps = R * (1 + Math.random() * 0.8);
        var pf = this.img(this.L.smoke, 'puff').setPosition(x + Math.cos(pa) * pd, y + Math.sin(pa) * pd * 0.7).setRotation(Math.random() * TAU).setDisplaySize(ps * 0.4, ps * 0.4).setAlpha(0);
        this.life(pf, 1900 + Math.random() * 900, { displayWidth: ps * 1.9, displayHeight: ps * 1.7, y: pf.y - R * (0.9 + Math.random() * 0.6), x: pf.x + R * 0.3, rotation: pf.rotation + 0.6 }, 0.85, 0.12, 110 + i * 40, 'Sine.easeOut');
      }
      this.decal('crater', x, y, R * 1.8, R * 1.2);
      this.shake(170 + power * 150, Math.min(0.01, 0.0035 * power));
      if (power >= 1.2) this.hitStop(0.06 + (power > 2 ? 0.05 : 0));
      if (power >= 2) { this.flash.setAlpha(0.22); this.tweens.add({ targets: this.flash, alpha: 0, duration: 220 }); }
      SFX.play('boom', Math.min(1.7, 0.7 + power * 0.3));
    },
    splash: function (x, y, r) { // snake-oil bottle
      var R = r * this.ux, g = this.img(this.L.fx, 'glow').setPosition(x, y).setBlendMode(Phaser.BlendModes.ADD).setTint(0x7cff4a).setDisplaySize(R * 0.5, R * 0.4);
      this.fadeOut(g, { displayWidth: R * 2.4, displayHeight: R * 1.8, alpha: 0, duration: 380 });
      var ring = this.img(this.L.fx, 'ring').setPosition(x, y).setTint(0xb0ff80).setAlpha(0.8).setDisplaySize(R * 0.3, R * 0.2);
      this.fadeOut(ring, { displayWidth: R * 2.2, displayHeight: R * 1.4, alpha: 0, duration: 360 });
      this.burst('green', 18, x, y); this.burst('smoke', 2, x, y);
      var st = this.decal('stain', x, y, R * 1.6, R * 1); st.setTint(0x3a8a20);
      SFX.play('glass'); this.shake(80, 0.0018);
    },
    volley: function (x, y, r, side) {
      var sc = this, R = r * this.ux;
      for (var i = 0; i < 22; i++) (function (i) {
        sc.time.delayedCall(i * 16 + Math.random() * 40, function () {
          var a = Math.random() * TAU, d = Math.sqrt(Math.random()) * R, px = x + Math.cos(a) * d, py = y + Math.sin(a) * d * 0.85;
          var sy = side === 0 ? sc.VH + 20 : -20; sc.tracer(px - (px - x) * 0.3 + (Math.random() - 0.5) * 60, sy, px, py, 1.4);
          sc.time.delayedCall(70, function () { sc.burst('dust', 2, px, py); sc.burst('spark', 2, px, py); });
        });
      })(i);
      this.time.delayedCall(140, function () { sc.shake(160, 0.003); });
      SFX.play('volley');
    },
    norther: function (x, y, r) {
      var R = r * this.ux, ADD = Phaser.BlendModes.ADD;
      var g = this.img(this.L.fx, 'glow').setPosition(x, y).setBlendMode(ADD).setTint(0x9fdcff).setDisplaySize(R * 0.5, R * 0.4);
      this.fadeOut(g, { displayWidth: R * 2.6, displayHeight: R * 2.1, alpha: 0, duration: 600 });
      var ring = this.img(this.L.fx, 'ring').setPosition(x, y).setTint(0xdff4ff).setDisplaySize(R * 0.2, R * 0.15);
      this.fadeOut(ring, { displayWidth: R * 2.3, displayHeight: R * 1.6, alpha: 0, duration: 520 });
      this.burst('frost', 36, x, y);
      var ic = this.decal('ice', x, y, R * 1.8, R * 1.3); ic.setAlpha(0.5).setBlendMode(ADD).setTint(0xcfefff);
      this.time.delayedCall(3800, function () { ic.setVisible(false); });
      SFX.play('ice'); this.shake(120, 0.002);
    },
    decal: function (tex, x, y, w, h) {
      var d = this.add.image(x, y, tex).setDisplaySize(w, h).setAlpha(0); this.L.field.add(d); this.decals.push(d);
      this.tweens.add({ targets: d, alpha: 0.9, duration: 120 });
      this.tweens.add({ targets: d, alpha: 0, delay: 14000, duration: 4000 });
      if (this.decals.length > 40) this.decals.shift().destroy();
      return d;
    },
    unitDie: function (v) {
      var f = v.fig, x = f.x === undefined ? this.X(v.cx) : f.x, y = f.y === undefined ? this.Y(v.cy) : f.y;
      f.die(); if (f.q3) this.corpses.push(f);
      this.burst('dust', 6, x, y);
      if (v.e.kind === 'bldg') { this.explode(x, y, 1.2, 0.9); this.burst('debris', 10, x, y); }
      else {
        this.decal('stain', x, y, f.foot * 1.2, f.foot * 0.7); SFX.play('hit');
        if (!f.q3 && !{ cannon: 1, gatling: 1, smith: 1 }[v.e.c]) { // the hat goes flying
          var hat = this.img(this.L.fx, 'hat').setPosition(x, y - f.len * 0.2).setDisplaySize(f.foot * 0.55, f.foot * 0.55).setDepth(8), dir = Math.random() < 0.5 ? -1 : 1, hx = x + dir * (14 + Math.random() * 16);
          var hs = this.img(this.L.ground, 'shadow').setPosition(x, y).setDisplaySize(12, 5).setAlpha(0.35);
          this.tweens.add({ targets: hat, x: hx, duration: 620, ease: 'Linear' });
          this.tweens.add({ targets: hat, y: y - f.len * 0.85, duration: 260, ease: 'Quad.easeOut', yoyo: true, hold: 0, onComplete: function () { hat.y = y + 4; } });
          this.tweens.add({ targets: hat, rotation: dir * 7, duration: 620, ease: 'Quad.easeOut' });
          this.tweens.add({ targets: hs, x: hx, duration: 620 });
          this.fadeOut(hat, { alpha: 0, delay: 1800, duration: 500 }); this.fadeOut(hs, { alpha: 0, delay: 1800, duration: 500 });
        }
      }
    },
    dmgNum: function (x, y, d, side, tower) {
      if (d < 20) return;
      var t = null;
      for (var i = 0; i < this.txtPool.length; i++) if (!this.txtPool[i].visible) { t = this.txtPool[i]; break; }
      if (!t) { if (this.txtPool.length >= 26) return; t = txt(this, 0, 0, '', 14, { st: 3.5 }); this.L.bars.add(t); this.txtPool.push(t); }
      var crit = d >= 200, s = crit ? 1.2 : d >= 100 ? 1 : 0.85;
      var k = Math.round(x / 20) + ':' + Math.round(y / 20), now = this.gt, st = this.numStack || (this.numStack = {}); if (!st[k] || now - st[k].t > 0.35) st[k] = { t: now, n: 0 }; st[k].n++; st[k].t = now; y -= (st[k].n - 1) % 4 * 13;
      t.setText(String(Math.round(d))).setVisible(true).setAlpha(1).setPosition(x + (Math.random() - 0.5) * 16, y).setScale(s * 1.7)
        .setColor(side === 1 ? (crit ? '#ffd23a' : '#ffffff') : (crit ? '#ff6a3a' : '#ffb0a0'));
      this.tweens.add({ targets: t, scale: s, duration: 140, ease: 'Back.easeOut' });
      this.tweens.add({ targets: t, y: y - 26 - (crit ? 10 : 0), duration: 700, ease: 'Cubic.easeOut' });
      this.tweens.add({ targets: t, alpha: 0, delay: 450, duration: 300, onComplete: function () { t.setVisible(false); } });
    },
    shake: function (ms, k) { if (this.cam.shakeEffect.isRunning && this.cam.shakeEffect.intensity.x > k) return; this.cam.shake(ms, k, true); },
    hitStop: function (s) { this.freeze = Math.max(this.freeze, s); },
    vignette: function (d) {
      if (this.gt - this.vigT < 0.5) return; this.vigT = this.gt;
      this.vigImg.setAlpha(Math.min(0.75, 0.4 + d / 300));
      this.tweens.killTweensOf(this.vigImg); this.tweens.add({ targets: this.vigImg, alpha: 0, duration: 650, ease: 'Quad.easeIn' });
    },
    banner: function (s, col, big) {
      if (this.phase === 'title') return;
      var sc = this, live = (this.banners || (this.banners = [])).filter(function (o) { return o.active; }); this.banners = live;
      var y0 = this.Y(16) + live.length * (big ? 50 : 40);
      var b = txt(this, this.VW / 2, y0, s, big ? 44 : 30, { font: WEST, color: col || '#fff', st: 7 }); this.L.ui.add(b); live.push(b);
      b.setScale(0.3).setAlpha(0);
      this.tweens.add({ targets: b, scale: 1, alpha: 1, duration: 300, ease: 'Back.easeOut' });
      this.tweens.add({ targets: b, alpha: 0, y: b.y - 30, delay: 1300, duration: 400, onComplete: function () { b.destroy(); } });
    },

    // ---------------------------------------------------------- tower falls: slow motion, zoom, rubble + fire
    towerFall: function (e) {
      var sc = this, tv = this.towersV.find(function (t) { return t.e.x === e.x && t.e.y === e.y && t.e.side === e.side; });
      if (!tv || tv.down) return;
      this.crowns[1 - e.side]++;
      this.updCrowns(true);
      var x = tv.x, y = tv.y, last = e.kind === 'king';
      this.slowT = last ? 2.2 : 1.3; this.speed = 0.2;
      var Z = 1.2, hw = this.VW / 2 / Z, hh = this.VH / 2 / Z; this.cam.pan(clamp(x, hw, this.VW - hw), clamp(y, hh + 10, this.VH - hh - 10), 380, 'Sine.easeOut', true); this.cam.zoomTo(Q * Z, 380, 'Sine.easeOut', true);
      this.time.delayedCall(last ? 2000 : 1150, function () { if (sc.phase === 'result') return; sc.cam.pan(sc.VW / 2, sc.VH / 2, 500, 'Sine.easeInOut', true); sc.cam.zoomTo(Q, 500, 'Sine.easeInOut', true); });
      this.explode(x, y - tv.h * 0.2, 2.2, 2.6);
      for (var i = 1; i <= 4; i++) (function (i) { sc.time.delayedCall(140 * i, function () { sc.explode(x + (Math.random() - 0.5) * tv.w * 0.8, y + (Math.random() - 0.6) * tv.h * 0.5, 1.2, 1.2); }); })(i);
      this.burst('debris', 30, x, y); this.burst('smoke', 18, x, y);
      this.flash.setAlpha(0.55); this.tweens.add({ targets: this.flash, alpha: 0, duration: 260, ease: 'Quad.easeOut' });
      this.shake(900, 0.009);
      SFX.play('collapse'); SFX.play('big'); buzz(e.side === 0 ? [60, 40, 120] : [30, 30, 70]); this.time.delayedCall(500, function () { SFX.say('tower'); });
      tv.fall();
      this.banner(e.side === 1 ? 'TOWER DOWN!' : 'TOWER LOST!', e.side === 1 ? '#ffd24a' : '#ff6a5a', true);
    },
    onOver: function (e) {
      var sc = this; this.over = e; this.sendResult(false);
      if (this.phase === 'title') { this.time.delayedCall(2500, function () { if (sc.phase === 'title') sc.newMatch(); }); return; }
      this.time.delayedCall(this.slowT > 0 ? 2300 : 1200, function () { sc.showResult(); });
    },

    // ---------------------------------------------------------- heroes
    onHero: function (e) {
      var sc = this, x = this.X(e.x), y = this.Y(e.y);
      if (e.k === 'rally') {
        var R = e.r * this.ux, ADD = Phaser.BlendModes.ADD, ry = this.uy / this.ux;
        // light pillar + gold burst
        var beam = this.img(this.L.fx, 'beam').setOrigin(0.5, 1).setPosition(x, y + 6).setBlendMode(ADD).setTint(0xffd450).setDisplaySize(R * 0.9, R * 3.2).setAlpha(0.95).setDepth(5);
        this.fadeOut(beam, { displayWidth: R * 0.2, alpha: 0, duration: 700, ease: 'Quad.easeIn' });
        var g = this.img(this.L.fx, 'glow').setPosition(x, y).setBlendMode(ADD).setTint(0xffc430).setDisplaySize(R * 0.6, R * 0.5);
        this.fadeOut(g, { displayWidth: R * 3, displayHeight: R * 2.4, alpha: 0, duration: 650 });
        var rays = this.img(this.L.fx, 'flash').setPosition(x, y).setBlendMode(ADD).setTint(0xffd060).setDisplaySize(R * 0.5, R * 0.5);
        this.fadeOut(rays, { displayWidth: R * 2.6, displayHeight: R * 2.6, rotation: 1.2, alpha: 0, duration: 800, ease: 'Cubic.easeOut' });
        // the rally circle on the ground fills in, then two gold shockwaves sweep out to its edge
        var disc = this.img(this.L.ground, 'glow').setPosition(x, y).setBlendMode(ADD).setTint(0xffc020).setDisplaySize(R * 2.6, R * 2.6 * ry);
        this.life(disc, 1500, { displayWidth: R * 2.3, displayHeight: R * 2.3 * ry }, 0.8, 0.1);
        var edge = this.img(this.L.ground, 'ringthick').setPosition(x, y).setDisplaySize(R * 2, R * 2 * ry);
        this.life(edge, 1300, { displayWidth: R * 2.1, displayHeight: R * 2.1 * ry }, 0.9, 0.15, 150);
        [0, 160, 320].forEach(function (dl, i) {
          var ring = sc.img(sc.L.fx, 'ringthick').setPosition(x, y).setDisplaySize(R * 0.3, R * 0.3 * ry).setDepth(6);
          sc.life(ring, 650, { displayWidth: R * 2.2, displayHeight: R * 2.2 * ry }, 1, 0.08, dl);
        });
        var bd = this.img(this.L.fx, 'badge').setPosition(x, y - 10).setDisplaySize(10, 10).setDepth(7);
        this.tweens.add({ targets: bd, displayWidth: 74, displayHeight: 74, y: y - 30, duration: 300, ease: 'Back.easeOut' });
        this.fadeOut(bd, { alpha: 0, y: y - 60, displayWidth: 40, displayHeight: 40, delay: 650, duration: 350, ease: 'Quad.easeIn' });
        this.burst('gold', 50, x, y);
        // each rallied soldier gets a pop of gold
        (e.ids || []).forEach(function (id) { var v = sc.vis.get(id); if (!v) return; var fx = v.fig.x || sc.X(v.cx), fy = v.fig.y || sc.Y(v.cy); sc.burst('gold', 10, fx, fy); var ch = sc.img(sc.L.fx, 'chev').setPosition(fx, fy - v.fig.len * 0.5).setScale(0.6); sc.fadeOut(ch, { y: fy - v.fig.len * 1.1, scale: 1, alpha: 0, duration: 700, ease: 'Cubic.easeOut' }); });
        this.shake(260, 0.005); this.hitStop(0.06);
        SFX.play('bugle'); SFX.play('rally'); if (e.side === 0) buzz(20);
        if (e.side === 0) this.banner('RALLY!', '#ffd24a');
      } else if (e.k === 'wagon') {
        this.wagV.set(e.id, new WagonView(this, e));
        if (e.side === 1) { this.banner('DYNAMITE WAGON!', '#ff5a3a'); SFX.play('alarm'); }
        SFX.play('fuse');
      }
    },
    syncWagons: function () {
      var sc = this, live = {};
      (this.s.wag || []).forEach(function (w) { live[w.id] = 1; var v = sc.wagV.get(w.id); if (v) { v.px = v.cx; v.py = v.cy; v.cx = w.x; v.cy = w.y; v.go = w.go; } });
      this.wagV.forEach(function (v, id) { if (!live[id]) { v.destroy(); sc.wagV.delete(id); } });
    },
    syncHerds: function () {
      var sc = this, zs = this.s.zones;
      zs.forEach(function (z) { if (!z._h) { z._h = { z: z, cows: [], px: z.y, cy: z.y }; for (var i = 0; i < 6; i++) { var c = sc.add.image(0, 0, 'cow').setScale(sc.ux * 1.25 / 34); c.ox = (i % 3 - 1) * sc.ux * 1.0 + (Math.random() - 0.5) * 6; c.oy = (i / 3 | 0) * sc.ux * 1.2 + Math.random() * 6; c.ph = Math.random() * 6; sc.L.units.add(c); z._h.cows.push(c); } sc.herds.push(z._h); } z._h.px = z._h.cy; z._h.cy = z.y; });
      for (var i = this.herds.length - 1; i >= 0; i--) { var h = this.herds[i]; if (zs.indexOf(h.z) < 0) { h.cows.forEach(function (c) { sc.tweens.add({ targets: c, alpha: 0, duration: 300, onComplete: function () { c.destroy(); } }); }); this.herds.splice(i, 1); } }
    },

    // ------------------------------------------------------------------ frame
    update: function (time, delta) {
      var dt = Math.min(delta / 1000, 0.1), s = this.s, sc = this;
      this.gt += dt; if (this.phase === 'play') this.quality(delta);
      if (this.freeze > 0) { this.freeze -= dt; dt *= 0.02; }
      if (this.slowT > 0) { this.slowT -= delta / 1000; if (this.slowT <= 0) this.speed = 1; else if (this.slowT < 0.4) this.speed = lerp(1, 0.2, this.slowT / 0.4); }
      var sdt = dt * this.speed;
      if (this.autoOn && this.phase === 'play') this.autoplay(dt);
      if (this.phase === 'play' || (this.phase === 'title' && this.attract) || (this.phase === 'result' && !s.over)) {
        this.simAcc += sdt; var n = 0;
        while (this.simAcc >= DT && n++ < 4) { this.tick(); this.simAcc -= DT; }
      }
      var alpha = clamp(this.simAcc / DT, 0, 1), simT = s.t + alpha * DT - DT;
      this.ambient(dt);
      // figures
      var bars = this.bars; bars.clear();
      this.spread(dt, alpha);
      this.vis.forEach(function (v) {
        var x = v.bx + v.ox, y = v.by + v.oy, e = v.e;
        v.fig.update(x, y, sdt, { frozen: e.fz > s.t, rally: e.rl > s.t });
        if (e.rl > s.t) { if (Math.random() < 0.2) sc.P.gold.emitParticleAt(x + (Math.random() - 0.5) * v.fig.foot, y - v.fig.len * 0.2, 1); v.chT = (v.chT || 0) - dt; if (v.chT <= 0) { v.chT = 0.45; var ch = sc.img(sc.L.fx, 'chev').setPosition(x, y - v.fig.len * 0.3).setScale(0.45).setAlpha(0.95); sc.fadeOut(ch, { y: y - v.fig.len * 0.95, alpha: 0, duration: 520 }); } }
        if (e.fz > s.t && Math.random() < 0.05) sc.P.frost.emitParticleAt(x, y - v.fig.len * 0.2, 1);
        v.hpShow = lerp(v.hpShow, Math.max(0, e.hp), Math.min(1, dt * 14)); v.hpLag = v.hpLag > v.hpShow ? lerp(v.hpLag, v.hpShow, Math.min(1, dt * 3)) : v.hpShow; v.hitT += dt;
        if (e.hp < e.max - 0.5) sc.hpBar(bars, x, y - v.fig.top - 3, Math.max(16, Math.min(24, v.fig.foot * 0.75)), 3, v.hpShow / e.max, v.hpLag / e.max, e.side, e.kind === 'bldg' ? e.life / G.CARDS[e.c].life : -1);
      });
      for (var ci = this.corpses.length - 1; ci >= 0; ci--) { var cf = this.corpses[ci]; if (cf.gone) this.corpses.splice(ci, 1); else cf.update(cf.x, cf.y, sdt, {}); }
      this.towersV.forEach(function (t) { t.update(dt); if (!t.down) sc.hpBar(bars, t.x, t.barY, t.e.kind === 'king' ? 62 : 48, 7, t.hpShow / t.e.max, t.hpLag / t.e.max, t.e.side); });
      this.wagV.forEach(function (w) { w.update(dt, alpha, simT); });
      this.herds.forEach(function (h) {
        var zy = sc.Y(lerp(h.px, h.cy, alpha)), zx = sc.X(h.z.x), dir = h.z.vy > 0 ? 1 : -1;
        h.cows.forEach(function (c) { c.ph += dt * 16; c.setPosition(zx + c.ox + Math.sin(c.ph * 0.5) * 2, zy - dir * c.oy - Math.abs(Math.sin(c.ph)) * 3).setRotation(dir > 0 ? 0 : PI).setDepth(c.y); if (Math.random() < 0.25) sc.P.dust.emitParticleAt(c.x, c.y + dir * -8, 1); });
      });
      this.updProjs(simT);
      this.updHud(dt);
      if (this.fpsT.visible) this.fpsT.setText(Math.round(this.game.loop.actualFps) + ' fps  ' + this.vis.size + ' units');
    },
    // render-only separation: figures dropped on one spot drift apart into a loose formation. Engine state is untouched;
    // each figure carries a small screen offset that eases toward "not overlapping my friends" and relaxes back to zero.
    spread: function (dt, alpha) {
      var arr = [], sc = this, R = this.ux * 1.25, k = Math.min(1, dt * 7), relax = Math.min(1, dt * 0.8), lim = this.ux * 1.3;
      this.vis.forEach(function (v) {
        v.bx = sc.X(lerp(v.px, v.cx, alpha)); v.by = sc.Y(lerp(v.py, v.cy, alpha)); if (v.ox === undefined) { v.ox = 0; v.oy = 0; }
        if (v.e.kind === 'unit' && !v.fig.dead) arr.push(v);
      });
      for (var i = 0; i < arr.length; i++) for (var j = i + 1; j < arr.length; j++) {
        var a = arr[i], b = arr[j]; if (a.e.side !== b.e.side) continue;
        var dx = (a.bx + a.ox) - (b.bx + b.ox), dy = ((a.by + a.oy) - (b.by + b.oy)) * 1.7, d = Math.hypot(dx, dy);
        if (d >= R) continue;
        if (d < 0.01) { var ang = ((a.e.id * 7 + b.e.id * 3) % 12) / 12 * TAU; dx = Math.cos(ang); dy = Math.sin(ang); d = 0.01; } else { dx /= d; dy /= d; }
        var push = (R - d) * 0.5 * k; a.ox += dx * push; a.oy += dy * push / 1.7; b.ox -= dx * push; b.oy -= dy * push / 1.7;
      }
      arr.forEach(function (v) { v.ox = clamp(v.ox * (1 - relax), -lim, lim); v.oy = clamp(v.oy * (1 - relax), -lim * 0.6, lim * 0.6); });
    },
    // automatic quality: watch real frame time; on a slow phone cut effects, then resolution. Nothing is shown to the player.
    quality: function (delta) {
      if (this.game.__manual || this.qLevel >= 3) return;
      var q = this.qT, now = performance.now(); q.cool -= delta;
      if (delta > 250) return; // tab switch or a hitch, not a trend
      q.n++; q.sum += delta;
      if (q.n < 90 && q.sum < 1500) return; // judge every ~1.5 s (or 90 frames)
      var avg = q.sum / q.n; q.n = 0; q.sum = 0;
      if (avg > 24 && q.cool <= 0) { q.bad++; if (q.bad >= (this.qLevel ? 2 : 1)) { q.bad = 0; q.cool = 2500; this.stepDown(); } } else if (avg <= 24) q.bad = 0;
    },
    stepDown: function () {
      var sc = this; this.qLevel++;
      if (this.qLevel === 1) { // fewer particles, no cloud shadows / drifting dust / river glints
        this.fxk = 0.5; Object.keys(this.P).forEach(function (k) { sc.P[k].maxParticles = Math.max(20, Math.round((sc.P[k].maxParticles || 100) * 0.5)); });
        this.clouds.forEach(function (c) { c.setVisible(false); }); this.dustDrift.stop(); this.P.glint.stop(); this.caus.forEach(function (t, i) { if (i % 2) t.setVisible(false); });
      } else this.setRes(this.qLevel === 2 ? 1.5 : 1);
      if (this.qLevel >= 2) this.fxk = 0.35;
      window.__rsQ = this.qLevel;
    },
    setRes: function (q) {
      if (Q <= q) return; Q = q; this.resizing = true;
      this.scale.resize(Math.round(this.VW * Q), Math.round(this.VH * Q));
      [this.cam, this.ucam].forEach(function (c) { c.setSize(Math.round(this.VW * Q), Math.round(this.VH * Q)); c.setZoom(Q); c.centerOn(this.VW / 2, this.VH / 2); }, this);
      this.resizing = false;
    },
    hpBar: function (g, x, y, w, h, k, lag, side, life) {
      x = Math.round(x - w / 2); y = Math.round(y);
      g.fillStyle(0x140a04, 0.85); g.fillRect(x - 1.5, y - 1.5, w + 3, h + 3);
      if (lag > k) { g.fillStyle(0xfff0d0, 0.9); g.fillRect(x, y, w * clamp(lag, 0, 1), h); }
      var col = side === 0 ? BLUE : RED; if (k < 0.3) col = side === 0 ? 0x6fd0ff : 0xff7a3a;
      g.fillStyle(col, 1); g.fillRect(x, y, w * clamp(k, 0, 1), h);
      g.fillStyle(0xffffff, 0.35); g.fillRect(x, y, w * clamp(k, 0, 1), Math.max(1, h * 0.35));
      if (life >= 0) { g.fillStyle(0xffd27a, 0.9); g.fillRect(x, y + h + 1.5, w * clamp(life, 0, 1), 1.5); }
    },

    // ------------------------------------------------------------------ HUD
    buildHud: function () {
      var sc = this, L = this.L.ui, VW = this.VW, VH = this.VH, T = this.TOP;
      function portrait(key, unit, ring) {
        var J = window.ANIM && window.ANIM[unit], src, cb;
        if (A.has3q(sc, unit)) { src = sc.textures.get('sh_' + unit + '_f').getSourceImage(); cb = J.f.card; } else { src = sc.textures.get('u_ranger').getSourceImage(); cb = [0, 0, src.width, src.height * 0.6]; }
        TEX.mk(sc, key, 128, 128, function (c) {
          c.save(); c.beginPath(); c.arc(64, 64, 62, 0, TAU); c.clip();
          var g = c.createRadialGradient(64, 50, 10, 64, 64, 70); g.addColorStop(0, ring[0]); g.addColorStop(1, ring[1]); c.fillStyle = g; c.fillRect(0, 0, 128, 128);
          // head and shoulders: the top ~45% of the figure, filling the circle
          var hw = cb[2] * 0.9, hh = cb[3] * 0.48, k = 124 / Math.max(hw, hh), cx = cb[0] + cb[2] / 2;
          c.drawImage(src, cx - hw / 2, cb[1] - 4, hw, hh, 64 - hw * k / 2, 6, hw * k, hh * k); c.restore();
          if (key === 'heroPortrait') c.drawImage(sc.textures.get('badge').getSourceImage(), 80, 80, 44, 44);
        });
      }
      portrait('heroPortrait', 'ranger', ['#e6c07a', '#5a3412']); portrait('bossPortrait', 'bandits', ['#a0402a', '#2a0c06']);
      TEX.vignette(this, 'vigRed', VW, VH, '255,24,0', 0.55);
      this.vigImg = this.add.image(0, 0, 'vigRed').setOrigin(0).setAlpha(0); L.add(this.vigImg);
      // top bar
      var top = this.add.graphics(); top.fillGradientStyle(0x1a0d05, 0x1a0d05, 0x1a0d05, 0x1a0d05, 0.96, 0.96, 0.0, 0.0); top.fillRect(0, 0, VW, T + 16); L.add(top);
      this.pauseBtn = this.btn(Math.max(28, this.fx0 - 40), T / 2 + 1, 44, 44, 'II', 0x3a2414, 18); L.add(this.pauseBtn);
      this.timerBg = this.add.graphics(); L.add(this.timerBg);
      this.timerT = txt(this, VW / 2, T / 2 - 4, '3:00', 26, { st: 5 }); L.add(this.timerT);
      this.timerS = txt(this, VW / 2, T / 2 + 15, 'TIME LEFT', 9, { color: '#e8cf9a', st: 2 }); L.add(this.timerS);
      // crowns: you (blue) vs them (red)
      this.crownT = []; [0, 1].forEach(function (i) {
        var x = Math.min(VW - 92, sc.fx0 + sc.fw + 6) + i * 50, c = sc.add.image(x, T / 2, 'badge').setDisplaySize(26, 26).setTint(i === 0 ? 0x9fd2ff : 0xffa090); L.add(c);
        var t = txt(sc, x + 19, T / 2, '0', 20, { st: 4, color: i === 0 ? '#bfe2ff' : '#ffb8a8' }); L.add(t); sc.crownT.push(t);
      });
      // enemy hero: wagon timer
      this.ehero = this.add.container(this.fx0 + this.fw - 24, T + 26); L.add(this.ehero);
      var eg = this.add.graphics(); eg.fillStyle(0x1a0d05, 0.85); eg.fillCircle(0, 0, 19); eg.lineStyle(2, RED, 1); eg.strokeCircle(0, 0, 19);
      var ei = this.add.image(0, 0, 'bossPortrait').setDisplaySize(34, 34);
      this.eheroCd = this.add.graphics(); this.ehero.add([eg, ei, this.eheroCd]);
      // bottom hand
      var hy = VH - this.BOT; this.handY = hy;
      var hb = this.add.graphics(); hb.fillGradientStyle(0x2a170a, 0x2a170a, 0x140a04, 0x140a04, 1); hb.fillRect(0, hy, VW, this.BOT);
      hb.fillStyle(0x6a4524, 1); hb.fillRect(0, hy, VW, 3); hb.fillStyle(0x000000, 0.35); hb.fillRect(0, hy + 3, VW, 2); L.add(hb);
      // on a computer the hand would stretch across the whole window (and the NEXT card ran off the bottom): keep it
      // phone-proportioned and centred under the arena
      var HW = Math.min(VW, Math.max(this.fw * 1.35, 460)), HX = (VW - HW) / 2;
      var pad = 8, nextW = Math.min(Math.round(HW * 0.12), Math.round((this.BOT - 34) / 1.26)), gap = 6, cw = Math.floor((HW - pad * 2 - nextW - gap * 4) / 4), ch = Math.round(cw * 1.26);
      var ebH = 20, cy = hy + 10;
      ch = Math.min(ch, this.BOT - ebH - 30); cw = Math.min(cw, Math.round(ch / 1.2));
      this.cw = cw; this.ch = ch;
      var x0 = HX + pad + nextW + gap + (HW - pad * 2 - nextW - gap * 4 - cw * 4) / 2;
      this.slots = [0, 1, 2, 3].map(function (i) { return { x: x0 + i * (cw + gap) + cw / 2, y: cy + ch / 2 }; });
      PLAYER_DECK.concat(BOT_DECK).forEach(function (k) { if (!sc.textures.exists('card_' + k)) TEX.card(sc, k, G.CARDS[k], sc.cardArt(k), cw, ch, Q * 1.25); });
      this.cards = this.slots.map(function (p, i) {
        var c = sc.add.image(p.x, p.y, '__DEFAULT').setDisplaySize(cw, ch); L.add(c); return c;
      });
      TEX.mk(this, 'selframe', Math.round((cw + 8) * Q), Math.round((ch + 8) * Q), function (c, w, h) { c.strokeStyle = '#ffe08a'; c.lineWidth = 3 * Q; TEX.rr(c, 2 * Q, 2 * Q, w - 4 * Q, h - 4 * Q, 9 * Q); c.stroke(); });
      // card level badge (from the town's Army), shown when the match came from the town
      this.cardLv = this.slots.map(function (p) { var t = txt(sc, p.x, p.y, '', 10, { st: 3, color: '#fff3c0' }).setOrigin(1, 1).setVisible(!!REQ); L.add(t); return t; });
      this.cardDim = this.slots.map(function (p) { var o = sc.add.image(p.x, p.y, 'px').setOrigin(0.5, 0).setTint(0x000000).setAlpha(0.45).setVisible(false); L.add(o); return o; });
      this.selF = this.add.image(0, 0, 'selframe').setDisplaySize(cw + 8, ch + 8).setVisible(false); L.add(this.selF);
      this.nextLbl = txt(this, HX + pad + nextW / 2, cy + 6, 'NEXT', 9, { color: '#e8cf9a', st: 2 }); L.add(this.nextLbl);
      this.nextCard = this.add.image(HX + pad + nextW / 2, cy + 14 + nextW * 0.63, '__DEFAULT').setDisplaySize(nextW, nextW * 1.26); L.add(this.nextCard); this.nextW = nextW;
      // energy bar
      this.eb = { x: HX + pad + nextW + gap + 24, y: cy + ch + 9, w: HW - pad * 2 - nextW - gap - 30, h: ebH - 4 };
      var eb0 = this.eb, ebg = this.add.graphics(); L.add(ebg);
      ebg.fillStyle(0x000000, 0.6); ebg.fillRoundedRect(eb0.x - 2, eb0.y - 2, eb0.w + 4, eb0.h + 4, 7); ebg.fillStyle(0x2a1608, 1); ebg.fillRoundedRect(eb0.x, eb0.y, eb0.w, eb0.h, 6);
      TEX.mk(this, 'ebfill', 8, 32, function (c) { var g = c.createLinearGradient(0, 0, 0, 32); g.addColorStop(0, '#ffe07a'); g.addColorStop(0.5, '#ffb030'); g.addColorStop(1, '#c8660a'); c.fillStyle = g; c.fillRect(0, 0, 8, 32); });
      this.ebI = { fill: this.add.image(eb0.x, eb0.y, 'ebfill').setOrigin(0), gloss: this.add.image(eb0.x + 3, eb0.y + 2, 'px').setOrigin(0), next: this.add.image(eb0.x, eb0.y, 'px').setOrigin(0).setTint(0xfff6c0).setAlpha(0.55), flash: this.add.image(eb0.x, eb0.y, 'px').setOrigin(0).setDisplaySize(eb0.w, eb0.h).setTint(0xff2a1a).setVisible(false) };
      [this.ebI.fill, this.ebI.gloss, this.ebI.next, this.ebI.flash].forEach(function (o) { L.add(o); });
      var ticks = this.add.graphics(); ticks.fillStyle(0x000000, 0.45); for (var ti = 1; ti < 10; ti++) ticks.fillRect(eb0.x + eb0.w * ti / 10 - 1, eb0.y + 1, 2, eb0.h - 2); L.add(ticks);
      this.ebDrop = this.add.image(this.eb.x - 4, this.eb.y + this.eb.h / 2, 'glow').setDisplaySize(40, 40).setTint(0xffa020).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0.5); L.add(this.ebDrop);
      this.ebT = txt(this, this.eb.x - 4, this.eb.y + this.eb.h / 2, '5', 20, { st: 4, color: '#fff3c0' }); L.add(this.ebT);
      // hero button (Rally)
      var hx = Math.min(VW - 38, this.fx0 + this.fw + 52), hyy = hy - 40; // beside the arena on a wide screen, not at the far edge
      this.heroB = this.add.container(hx, hyy); L.add(this.heroB);
      this.heroPulse = this.add.image(0, 0, 'glow').setDisplaySize(96, 96).setTint(GOLD).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0);
      var hg = this.add.graphics(); hg.fillStyle(0x1a0d05, 0.95); hg.fillCircle(0, 0, 31); hg.lineStyle(3, GOLD, 1); hg.strokeCircle(0, 0, 31);
      // portrait: Captain McNelly (the Ranger art, hat and shoulders) in a gold ring, with his star
      this.heroImg = this.add.image(0, -2, 'heroPortrait').setDisplaySize(56, 56);
      this.heroCd = this.add.graphics();
      this.heroLbl = txt(this, 0, 25, 'RALLY', 11, { st: 3, color: '#ffe08a' });
      this.heroB.add([this.heroPulse, hg, this.heroImg, this.heroCd, this.heroLbl]);
      this.heroHint = txt(this, VW / 2, this.Y(24), 'Tap where to RALLY', 18, { color: '#ffe08a', st: 4 }).setVisible(false); L.add(this.heroHint);
      // drag ghost (world layer)
      this.ghost = this.add.container(0, 0).setVisible(false); this.L.fx.add(this.ghost);
      this.ghostRange = this.add.graphics(); this.ghost.add(this.ghostRange);
      this.ghostImgs = [0, 1, 2].map(function () { var g = sc.add.image(0, 0, 'u_ranger').setAlpha(0.65); sc.ghost.add(g); return g; });
      this.heroRing = this.add.image(0, 0, 'ring').setTint(GOLD).setBlendMode(Phaser.BlendModes.ADD).setVisible(false); this.L.fx.add(this.heroRing);
      // screen flash + red vignette
      this.flash = this.add.image(0, 0, 'px').setOrigin(0).setDisplaySize(VW, VH).setAlpha(0); L.add(this.flash);
      this.updCrowns();
    },
    cardArt: function (k) {
      var C = G.CARDS[k];
      if (C.type === 'spell' || k === 'watch') return this.textures.get('ic_' + k).getSourceImage();
      if (k === 'saloon') return this.textures.get(this.textures.exists('b_saloon') ? 'b_saloon' : 'saloon').getSourceImage();
      if (A.has3q(this, k)) { var J = window.ANIM[k], cb = J.f.card, si = this.textures.get('sh_' + k + '_f').getSourceImage(), cv = document.createElement('canvas'); cv.width = cb[2]; cv.height = cb[3]; cv.getContext('2d').drawImage(si, cb[0], cb[1], cb[2], cb[3], 0, 0, cb[2], cb[3]); return cv; }
      var t = this.textures.get('u_' + k); if (!t || t.key === '__MISSING') return null;
      var im = t.getSourceImage();
      if (A.CUTS[k]) return im;
      return im;
    },
    btn: function (x, y, w, h, label, col, fs) {
      var c = this.add.container(x, y), g = this.add.graphics();
      g.fillStyle(0x000000, 0.4); g.fillRoundedRect(-w / 2, -h / 2 + 3, w, h, 10);
      g.fillStyle(col, 1); g.fillRoundedRect(-w / 2, -h / 2, w, h, 10); g.fillStyle(0xffffff, 0.14); g.fillRoundedRect(-w / 2 + 3, -h / 2 + 3, w - 6, h * 0.42, 7);
      g.lineStyle(2, 0x000000, 0.5); g.strokeRoundedRect(-w / 2, -h / 2, w, h, 10);
      c.add([g, txt(this, 0, 0, label, fs || 18, { st: 4 })]); c.w = w; c.h = h; return c;
    },
    hitBtn: function (b, x, y) { return b && b.visible !== false && Math.abs(x - b.x) <= Math.max(22, b.w / 2) && Math.abs(y - b.y) <= Math.max(22, b.h / 2); },
    refreshHand: function (instant) {
      var sc = this, s = this.s; if (!this.cards) return;
      this.cards.forEach(function (c, i) {
        var k = s.hand[0][i]; if (REQ && sc.cardLv) sc.cardLv[i].setText('Lv ' + ((REQ.lv[0] || {})[k] || 1));
        if (c.ck !== k || instant) { c.ck = k; sc.tweens.killTweensOf(c); c.shaking = false; c.setTexture('card_' + k).setDisplaySize(sc.cw, sc.ch); c.bsx = c.scaleX; c.bsy = c.scaleY; }
      });
      this.nextCard.setTexture('card_' + s.queue[0][0]).setDisplaySize(this.nextW, this.nextW * 1.26);
    },
    updCrowns: function (pop) {
      var sc = this; this.crownT.forEach(function (t, i) { var v = String(sc.crowns ? sc.crowns[i] : 0); if (t.text !== v) { t.setText(v); if (pop) { t.setScale(2.2); sc.tweens.add({ targets: t, scale: 1, duration: 400, ease: 'Back.easeOut' }); } } });
    },
    updHud: function (dt) {
      var s = this.s, sc = this, VW = this.VW, T = this.TOP;
      // timer
      var left = Math.max(0, Math.ceil(s.dur - s.t)), str = Math.floor(left / 60) + ':' + ('0' + left % 60).slice(-2);
      if (this.timerT.text !== str) this.timerT.setText(str);
      var late = s.ot || left <= 60;
      var tc = s.ot ? '#ff9a5a' : left <= 10 ? '#ff5a4a' : late ? '#ffd24a' : '#ffffff'; if (this.timerC !== tc) { this.timerC = tc; this.timerT.setColor(tc); }
      if (left <= 10 && this.phase === 'play') this.timerT.setScale(1 + Math.max(0, 0.25 - (s.t % 1) * 0.5)); else this.timerT.setScale(1);
      this.timerS.setText(s.ot ? 'OVERTIME' : late ? '2X ENERGY' : 'TIME LEFT');
      if (this.timerL !== late) { this.timerL = late; this.timerBg.clear(); this.timerBg.fillStyle(0x000000, 0.5); this.timerBg.fillRoundedRect(VW / 2 - 50, 4, 100, T - 6, 12); this.timerBg.lineStyle(2, late ? 0xffb030 : 0x8a6a40, 0.9); this.timerBg.strokeRoundedRect(VW / 2 - 50, 4, 100, T - 6, 12); }
      // energy: eased fill, segment ticks, gloss, pulse at full
      var en = s.energy[0]; this.energyShow = lerp(this.energyShow, en, Math.min(1, dt * 10)); if (Math.abs(this.energyShow - en) > 3) this.energyShow = en;
      var eb = this.eb, E = this.ebI, k = this.energyShow / 10, fw = eb.w * k, pulse = en >= 10 ? 0.5 + 0.5 * Math.sin(this.gt * 8) : 0;
      E.fill.setVisible(fw > 2).setDisplaySize(Math.max(1, fw), eb.h);
      E.gloss.setVisible(fw > 8).setDisplaySize(Math.max(1, fw - 6), eb.h * 0.3).setAlpha(0.3 + pulse * 0.3);
      E.next.setVisible(en < 10).setPosition(eb.x + eb.w * Math.floor(en) / 10, eb.y).setDisplaySize(Math.max(0.01, eb.w / 10 * (en % 1)), eb.h);
      if (this.ebFlash > 0) { this.ebFlash -= dt; E.flash.setVisible(true).setAlpha(Math.max(0, this.ebFlash * 2)); } else E.flash.setVisible(false);
      var es = String(Math.floor(en)); if (this.ebT.text !== es) { this.ebT.setText(es); this.ebT.setScale(1.5); this.tweens.add({ targets: this.ebT, scale: 1, duration: 200, ease: 'Back.easeOut' }); }
      this.ebDrop.setAlpha(0.35 + pulse * 0.4);
      // cards: dim the ones you can't afford, fill rising toward the cost
      this.selF.setVisible(false);
      this.cards.forEach(function (c, i) {
        var C = G.CARDS[s.hand[0][i]], ok = en >= C.cost, p = sc.slots[i];
        if (c.flying) return;
        var lift = sc.sel === i ? -12 : 0;
        var riding = sc.dragging && sc.sel === i && sc.dragMoved && !sc.dragOnField;
        if (!riding) { c.y = lerp(c.y, p.y + lift, Math.min(1, dt * 18)); if (!c.shaking) c.x = lerp(c.x, p.x, Math.min(1, dt * 18)); }
        if (sc.dragging && sc.sel === i && sc.dragOnField) c.setAlpha(0.25); else c.setAlpha(1);
        var dim = sc.cardDim[i]; if (!ok) dim.setVisible(true).setPosition(c.x, c.y - sc.ch / 2).setDisplaySize(sc.cw - 2, Math.max(0.01, sc.ch * (1 - en / C.cost))); else dim.setVisible(false);
        if (!ok) c.setTint(0x8a8a8a);
        else { c.setTint(0xffffff); if (c.wasOff) { c.wasOff = false; sc.tweens.killTweensOf(c); c.shaking = false; c.setScale(c.bsx * 1.14, c.bsy * 1.14); sc.tweens.add({ targets: c, scaleX: c.bsx, scaleY: c.bsy, duration: 200, ease: 'Back.easeOut' }); } }
        if (!ok) c.wasOff = true;
        if (sc.sel === i) sc.selF.setVisible(true).setPosition(c.x, c.y);
        if (sc.cardLv) sc.cardLv[i].setPosition(c.x + sc.cw / 2 - 4, c.y + sc.ch / 2 - 15).setAlpha(c.alpha);
      });
      // hero button
      var h = s.hero[0], cd = HEROCD(h, s.t, G.HEROES.rally.cd), ready = cd <= 0 && this.phase === 'play';
      var cdq = Math.round(cd * 240); if (this.cdq !== cdq) { this.cdq = cdq; this.heroCd.clear(); if (cd > 0) { this.heroCd.fillStyle(0x000000, 0.62); this.heroCd.slice(0, 0, 30, -PI / 2, -PI / 2 + TAU * cd, false); this.heroCd.fillPath(); } }
      if (cd > 0) { this.heroImg.setTint(0x9a9a9a); this.heroLbl.setText(Math.ceil(cd * G.HEROES.rally.cd) + 's'); }
      else { this.heroImg.setTint(0xffffff); this.heroLbl.setText('RALLY'); }
      this.heroPulse.setAlpha(ready ? 0.35 + 0.3 * Math.sin(this.gt * 6) : 0);
      this.heroB.setScale(ready ? 1 + 0.05 * Math.sin(this.gt * 6) : 1);
      if (ready && !this.heroWasReady) { this.heroB.setScale(1.4); this.tweens.add({ targets: this.heroB, scale: 1, duration: 300, ease: 'Back.easeOut' }); SFX.play('star', 2); }
      this.heroWasReady = ready;
      this.heroHint.setVisible(this.heroArm); this.heroHint.setAlpha(0.7 + 0.3 * Math.sin(this.gt * 6));
      // enemy hero
      var eh = s.hero[1], ecd = HEROCD(eh, s.t, G.HEROES.wagon.cd), eq = ecd > 0 ? Math.round(ecd * 120) : -1 - (Math.round(this.gt * 15) % 8);
      if (this.eq !== eq) {
        this.eq = eq; this.eheroCd.clear();
        if (ecd > 0) { this.eheroCd.fillStyle(0x000000, 0.6); this.eheroCd.slice(0, 0, 18, -PI / 2, -PI / 2 + TAU * ecd, false); this.eheroCd.fillPath(); }
        else { this.eheroCd.lineStyle(3, RED, 0.5 + 0.5 * Math.sin(this.gt * 10)); this.eheroCd.strokeCircle(0, 0, 22); }
      }
    },

    // ------------------------------------------------------------------ input: drag-to-deploy, tap-to-place, hero
    setupInput: function () {
      var sc = this;
      this.input.addPointer(1);
      // a finger hides what is under it: on touch the ghost and the drop point sit above the thumb
      this.input.on('pointerdown', function (p) { sc.lift = p.wasTouch ? 52 : 0; sc.pDown(p.x / Q, p.y / Q); });
      this.input.on('pointermove', function (p) { if (p.isDown) sc.pMove(p.x / Q, p.y / Q); else if (sc.heroArm) sc.pHover(p.x / Q, p.y / Q); });
      this.input.on('pointerup', function (p) { sc.pUp(p.x / Q, p.y / Q); });
    },
    cardAt: function (x, y) { for (var i = 0; i < 4; i++) { var p = this.slots[i]; if (Math.abs(x - p.x) <= this.cw / 2 + 3 && Math.abs(y - p.y) <= this.ch / 2 + 6) return i; } return -1; },
    inField: function (x, y) { return y < this.handY - 2 && y > this.TOP && x > this.fx0 - 10 && x < this.fx0 + this.fw + 10; },
    pDown: function (x, y) {
      if (this.phase !== 'title') SFX.unlock();
      if (this.phase === 'title') return this.titleTap(x, y);
      if (this.phase === 'result') return this.resultTap(x, y);
      if (this.phase === 'paused') return this.pauseTap(x, y);
      if (this.phase !== 'play') return;
      if (this.hitBtn(this.pauseBtn, x, y)) return this.pause();
      if (Math.hypot(x - this.heroB.x, y - this.heroB.y) < 36) {
        if (G.heroReady(this.s, 0)) { this.heroArm = !this.heroArm; this.sel = -1; SFX.play('pick'); if (this.heroArm) this.pHover(this.VW / 2, this.Y(24)); else this.heroRing.setVisible(false); }
        else { this.shakeObj(this.heroB); SFX.play('no'); }
        return;
      }
      if (this.heroArm && this.inField(x, y)) { var f = this.toField(x, y); if (G.heroUse(this.s, 0, f.x, f.y, this.pend = []) === null) { this.pend.forEach(this.onEvent, this); } this.heroArm = false; this.heroRing.setVisible(false); return; }
      var i = this.cardAt(x, y);
      if (i >= 0) {
        var C = G.CARDS[this.s.hand[0][i]];
        this.heroArm = false; this.heroRing.setVisible(false);
        if (this.s.energy[0] < C.cost) { this.shakeObj(this.cards[i]); this.ebFlash = 0.5; SFX.play('no'); this.sel = -1; return; }
        this.sel = i; this.dragging = true; this.dragOnField = false; this.downX = x; this.downY = y; SFX.play('pick'); buzz(6);
        var cd = this.cards[i]; this.tweens.killTweensOf(cd); cd.shaking = false; cd.setScale(cd.bsx * 1.15, cd.bsy * 1.15); // picked up at once, on touchstart
        return;
      }
      if (this.sel >= 0 && this.inField(x, y)) { this.tryPlay(this.sel, x, y); return; }
    },
    pMove: function (x, y) {
      if (this.phase !== 'play') return;
      if (this.heroArm) return this.pHover(x, y);
      if (!this.dragging || this.sel < 0) return;
      var gy = y - (this.lift || 0), on = this.inField(x, gy), c = this.cards[this.sel]; this.dragOnField = on;
      if (Math.hypot(x - this.downX, y - this.downY) > 6) this.dragMoved = true;
      if (!on) { this.ghost.setVisible(false); this.zone(false); if (this.dragMoved) { c.x = x; c.y = y - 18; } return; } // the card rides the finger
      this.showGhost(this.sel, x, gy);
    },
    pHover: function (x, y) {
      if (!this.inField(x, y)) return; var R = G.HEROES.rally.radius * this.ux;
      this.heroRing.setVisible(true).setPosition(x, y).setDisplaySize(R * 2.3, R * 2.3 * this.uy / this.ux).setAlpha(0.8);
    },
    pUp: function (x, y) {
      if (this.phase !== 'play' || !this.dragging) return;
      this.dragging = false; this.dragMoved = false; this.ghost.setVisible(false); this.zone(false);
      var c = this.sel >= 0 ? this.cards[this.sel] : null; if (c && !c.shaking) { this.tweens.killTweensOf(c); c.setScale(c.bsx, c.bsy); }
      var gy = y - (this.lift || 0);
      if (this.sel >= 0 && this.inField(x, gy)) this.tryPlay(this.sel, x, gy);
      // released on the hand: stays selected for tap-to-place
    },
    snapSpot: function (key, x, y) {
      var f = this.toField(x, y), C = G.CARDS[key];
      f.x = clamp(f.x, 0.6, G.W - 0.6); f.y = clamp(f.y, 0.6, G.H - 0.6);
      return { x: f.x, y: f.y, ok: G.canPlace(this.s, 0, key, f.x, f.y) };
    },
    showGhost: function (i, x, y) {
      var key = this.s.hand[0][i], C = G.CARDS[key], f = this.snapSpot(key, x, y), sx = this.X(f.x), sy = this.Y(f.y), sc = this;
      this.ghost.setVisible(true).setPosition(sx, sy);
      var gr = this.ghostRange; gr.clear();
      var col = f.ok ? 0xffffff : 0xff3a2a;
      if (C.type === 'spell') {
        var R = C.radius * this.ux; gr.fillStyle(col, 0.18); gr.fillEllipse(0, 0, R * 2, R * 2 * this.uy / this.ux); gr.lineStyle(2.5, col, 0.9); gr.strokeEllipse(0, 0, R * 2, R * 2 * this.uy / this.ux);
        this.ghostImgs.forEach(function (g) { g.setVisible(false); });
      } else {
        if (C.range && C.range > 2) { var rr = C.range * this.ux; gr.lineStyle(2, col, 0.55); gr.strokeEllipse(0, 0, rr * 2, rr * 2 * this.uy / this.ux); gr.fillStyle(col, 0.06); gr.fillEllipse(0, 0, rr * 2, rr * 2 * this.uy / this.ux); }
        var n = C.type === 'troop' ? C.n : 1, tex = C.type === 'bldg' ? (key === 'watch' ? 'b_tower' : key === 'saloon' ? 'b_saloon' : 'u_' + key) : 'u_' + key;
        this.ghostImgs.forEach(function (g, j) {
          if (j >= n) return g.setVisible(false);
          var a = (j / n) * TAU, o = n > 1 ? 0.6 * sc.ux : 0;
          if (A.has3q(sc, key)) { // upright back view, as your soldier will walk away up the field
            var q = A.still(key, 'b', 0, window.ANIM[key].size * 0.88 * sc.ux, j % 2 === 1);
            g.setVisible(true).setTexture(q.tex, q.frame).setOrigin(q.ox, q.oy).setFlipX(j % 2 === 1).setScale(q.scale).setRotation(0).setPosition(Math.cos(a) * o, Math.sin(a) * o * sc.uy / sc.ux).setTint(f.ok ? 0xffffff : 0xff6050).setAlpha(0.7);
            return;
          }
          g.setVisible(true).setTexture(tex, A.CUTS[key] ? 'f' + (j % A.CUTS[key].length) : undefined).setOrigin(0.5).setFlipX(false);
          if (C.type === 'bldg') { g.setOrigin(0.5, 0.92); g.setScale((key === 'watch' ? 3.9 : 3.3) * sc.ux / (key === 'watch' ? g.height : g.width)).setPosition(0, 0).setRotation(0).setTint(f.ok ? (key === 'watch' ? 0xc8b49a : 0xffffff) : 0xff6050).setAlpha(0.7); return; }
          var big = Math.max(g.width, g.height), px = (A.SIZE[key] || 2.2) * sc.ux * (A.CUTS[key] ? 0.8 : 1);
          g.setScale(px / big).setPosition(Math.cos(a) * o, Math.sin(a) * o * sc.uy / sc.ux).setRotation(key === 'cannon' || key === 'gatling' ? 0 : C.type === 'bldg' ? 0 : PI).setTint(f.ok ? 0xffffff : 0xff6050).setAlpha(0.7);
        });
      }
      if (C.type !== 'spell') this.zone(true, f.ok);
    },
    zone: function (on, ok) {
      this.zoneOk.setAlpha(on ? 0.10 + 0.04 * Math.sin(this.gt * 8) : 0); this.zoneBad.setAlpha(on ? (ok ? 0.12 : 0.26) : 0); this.zoneLine.setAlpha(on ? 0.9 : 0);
    },
    tryPlay: function (i, x, y) {
      var key = this.s.hand[0][i], f = this.snapSpot(key, x, y), sc = this, ev = [];
      if (!f.ok) { this.shakeObj(this.cards[i]); SFX.play('no'); this.flashZone(); return; }
      var r = G.play(this.s, 0, i, f.x, f.y, ev);
      if (r === 'energy') { this.shakeObj(this.cards[i]); this.ebFlash = 0.5; SFX.play('no'); return; }
      if (r) { SFX.play('no'); return; }
      // the card pops and flies to the spot
      var c = this.cards[i], fly = this.add.image(c.x, c.y, 'card_' + key).setDisplaySize(this.cw, this.ch); this.L.ui.add(fly);
      var tx = this.X(f.x), ty = this.Y(f.y);
      this.tweens.add({ targets: fly, scaleX: fly.scaleX * 1.25, scaleY: fly.scaleY * 1.25, duration: 90, yoyo: false, ease: 'Quad.easeOut', onComplete: function () {
        sc.tweens.add({ targets: fly, x: tx, y: ty, scaleX: fly.scaleX * 0.25, scaleY: fly.scaleY * 0.25, rotation: (tx < sc.VW / 2 ? -1 : 1) * 0.5, alpha: 0.2, duration: 200, ease: 'Cubic.easeIn', onComplete: function () { fly.destroy(); } }); } });
      SFX.play('card'); buzz(14);
      // new card slides up into the slot
      this.sel = -1; this.refreshHand();
      c.y = this.slots[i].y + this.ch; c.setScale(c.bsx * 0.7, c.bsy * 0.7); this.tweens.add({ targets: c, scaleX: c.bsx, scaleY: c.bsy, duration: 260, ease: 'Back.easeOut' });
      ev.forEach(this.onEvent, this);
      var spot = this.img(this.L.ground, 'ringthin').setPosition(tx, ty).setTint(0xffffff).setAlpha(0.9).setDisplaySize(this.ux * 3, this.ux * 1.8);
      this.fadeOut(spot, { displayWidth: this.ux * 1, displayHeight: this.ux * 0.6, alpha: 0, duration: 300 });
    },
    flashZone: function () { var sc = this; this.zoneBad.setAlpha(0.45); this.tweens.add({ targets: this.zoneBad, alpha: 0, duration: 450 }); },
    shakeObj: function (o) {
      if (o.shaking) return; o.shaking = true; var x0 = o.x;
      this.tweens.add({ targets: o, x: x0 + 7, duration: 45, yoyo: true, repeat: 3, ease: 'Sine.easeInOut', onComplete: function () { o.x = x0; o.shaking = false; } });
    },

    // scripted player for demo/capture: real drag gestures through the same input code a finger uses
    autoplay: function (dt) {
      var s = this.s, a = this.ap || (this.ap = { next: this.gt + 1.5, drag: null, hero: 0 });
      if (a.drag) {
        var d = a.drag; d.k = Math.min(1, d.k + dt / 0.42); var e = d.k * d.k * (3 - 2 * d.k);
        this.pMove(lerp(d.x0, d.x1, e), lerp(d.y0, d.y1, e) - Math.sin(d.k * PI) * 30);
        if (d.k >= 1) { d.hold = (d.hold || 0) + dt; if (d.hold > 0.12) { this.pUp(d.x1, d.y1); a.drag = null; } }
        return;
      }
      if (a.hero) { a.hero -= dt; if (a.hero <= 0) { this.pDown(a.hx, a.hy); a.hero = 0; } return; }
      if (this.gt < a.next) return;
      a.next = this.gt + 0.9 + Math.random() * 1.6;
      var mine = s.ents.filter(function (e) { return e.side === 0 && e.kind === 'unit'; }), foes = s.ents.filter(function (e) { return e.side === 1 && e.kind === 'unit'; });
      if (G.heroReady(s, 0) && mine.length >= 2) {
        var lead = mine.reduce(function (m, e) { return e.y < m.y ? e : m; }, mine[0]);
        this.pDown(this.heroB.x, this.heroB.y); a.hero = 0.45; a.hx = this.X(lead.x); a.hy = this.Y(lead.y + 0.6); return;
      }
      var want = 6 + Math.random() * 4;
      if (s.energy[0] < Math.min(want, 9.6)) return;
      var opts = [];
      for (var i = 0; i < 4; i++) { var C = G.CARDS[s.hand[0][i]]; if (C.cost <= s.energy[0]) opts.push(i); }
      if (!opts.length) return;
      var i2 = opts[Math.random() * opts.length | 0], k = s.hand[0][i2], C2 = G.CARDS[k], tx, ty;
      if (C2.type === 'spell') {
        if (!foes.length) { if (Math.random() < 0.7) return; var tw = s.ents.filter(function (e) { return e.side === 1 && (e.kind === 'tower'); })[0]; if (!tw) return; tx = tw.x; ty = tw.y; }
        else { var f = foes.reduce(function (m, e) { return e.y > m.y ? e : m; }, foes[0]); tx = f.x; ty = f.y; }
      } else {
        var threat = foes.filter(function (e) { return e.y > G.RIVER; });
        if (threat.length) { tx = threat[0].x + (Math.random() - 0.5) * 2; ty = Math.max(G.RIVER + G.EDGE + 0.3, threat[0].y + 2.5); }
        else { a.lane = a.lane ? 0 : 1; tx = G.BR[a.lane] + (Math.random() - 0.5) * 2.5; ty = k === 'smith' || k === 'cannon' ? 26.5 : 19.5 + Math.random() * 3; }
      }
      var c = this.slots[i2]; this.pDown(c.x, c.y);
      a.drag = { k: 0, x0: c.x, y0: c.y, x1: this.X(tx), y1: this.Y(ty) };
    },

    // ------------------------------------------------------------------ screens
    showTitle: function () {
      var sc = this, VW = this.VW, VH = this.VH, L = this.L.ui, o = this.titleO = this.add.container(0, 0); L.add(o);
      var dim = this.add.image(0, 0, 'px').setOrigin(0).setDisplaySize(VW, VH).setTint(0x0e0703).setAlpha(0.62);
      var logo1 = txt(this, VW / 2, VH * 0.24, 'RIO', 64, { font: WEST, color: '#ffd77a', st: 9 });
      var logo2 = txt(this, VW / 2, VH * 0.24 + 58, 'SHOWDOWN', 46, { font: WEST, color: '#ffe9b8', st: 8 });
      var sub = txt(this, VW / 2, VH * 0.24 + 104, 'RANGERS  vs  OUTLAWS', 14, { color: '#e8c890', st: 3 });
      this.fightB = this.btn(VW / 2, VH * 0.58, Math.min(260, VW * 0.66), 78, 'FIGHT!', 0xd9861a, 38);
      var lv = ['easy', 'medium', 'hard'], lbl = ['EASY', 'NORMAL', 'HARD'];
      this.diffB = lv.map(function (k, i) { var b = sc.btn(VW / 2 + (i - 1) * 104, VH * 0.58 + 84, 96, 46, lbl[i], k === sc.diff ? 0x2f6fb0 : 0x3a2414, 15); b.k = k; return b; });
      var tip = txt(this, VW / 2, VH * 0.86, 'Drag a card onto your side of the river.\nTap the star for the Captain\'s RALLY.', 13, { color: '#e8d4ae', st: 3 });
      o.add([dim, logo1, logo2, sub, this.fightB, tip].concat(this.diffB));
      [logo1, logo2].forEach(function (t, i) { t.setScale(0.2).setAlpha(0); sc.tweens.add({ targets: t, scale: 1, alpha: 1, duration: 600, delay: 150 + i * 160, ease: 'Back.easeOut' }); });
      this.tweens.add({ targets: this.fightB, scale: 1.06, duration: 620, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      this.cam.setZoom(Q * 1.08); this.cam.zoomTo(Q, 2400, 'Sine.easeOut');
    },
    hideTitle: function () { var o = this.titleO; this.tweens.add({ targets: o, alpha: 0, duration: 300, onComplete: function () { o.destroy(); } }); },
    titleTap: function (x, y) {
      var sc = this;
      for (var i = 0; i < 3; i++) { var b = this.diffB[i]; if (this.hitBtn(b, x, y)) { this.diff = b.k; this.titleO.destroy(); this.showTitle(); this.bot = G.makeBot(this.diff, 1, 99); SFX.play('pick'); return; } }
      if (this.hitBtn(this.fightB, x, y)) { SFX.unlock(); SFX.play('card'); this.attract = false; this.cam.pan(this.VW / 2, this.VH / 2, 1, 'Linear', true); this.cam.setZoom(Q); this.newMatch(); this.startMatch(); }
    },
    pause: function () {
      var sc = this, VW = this.VW, VH = this.VH; this.phase = 'paused';
      var o = this.pauseO = this.add.container(0, 0); this.L.ui.add(o);
      o.add(this.add.image(0, 0, 'px').setOrigin(0).setDisplaySize(VW, VH).setTint(0x000000).setAlpha(0.6));
      o.add(txt(this, VW / 2, VH * 0.3, 'PAUSED', 44, { font: WEST, color: '#ffe0a0', st: 7 }));
      this.pRes = this.btn(VW / 2, VH * 0.45, 220, 60, 'RESUME', 0xd9861a, 24); this.pRe = this.btn(VW / 2, VH * 0.45 + 74, 220, 54, REQ ? 'QUIT (LOSS)' : 'RESTART', 0x3a2414, 20);
      this.pSnd = this.btn(VW / 2, VH * 0.45 + 140, 220, 50, SFX.muted ? 'SOUND: OFF' : 'SOUND: ON', 0x3a2414, 17);
      o.add([this.pRes, this.pRe, this.pSnd]);
    },
    pauseTap: function (x, y) {
      if (this.hitBtn(this.pRes, x, y)) { this.pauseO.destroy(); this.phase = 'play'; }
      else if (this.hitBtn(this.pRe, x, y)) { this.pauseO.destroy(); if (REQ) { this.phase = 'result'; this.sendResult(true); this.goBack(); return; } this.newMatch(); this.startMatch(); }
      else if (this.hitBtn(this.pSnd, x, y)) { SFX.mute(!SFX.muted); this.pauseO.destroy(); this.pause(); }
    },
    showResult: function () {
      var sc = this, s = this.s, VW = this.VW, VH = this.VH, win = s.winner === 0, draw = s.winner === -1;
      this.phase = 'result'; this.heroArm = false; this.sel = -1;
      var o = this.resO = this.add.container(0, 0); this.L.ui.add(o);
      var dim = this.add.image(0, 0, 'px').setOrigin(0).setDisplaySize(VW, VH).setTint(0x0c0603).setAlpha(0); o.add(dim);
      this.tweens.add({ targets: dim, alpha: 0.72, duration: 400 });
      var rays = this.add.image(VW / 2, VH * 0.22, 'flash').setDisplaySize(VW * 1.4, VW * 1.4).setTint(win ? 0xffc030 : 0x8090b0).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0); o.add(rays);
      this.tweens.add({ targets: rays, alpha: 0.5, duration: 600 }); this.tweens.add({ targets: rays, rotation: TAU, duration: 24000, repeat: -1 });
      var title = txt(this, VW / 2, VH * 0.2, draw ? 'DRAW' : win ? 'VICTORY!' : 'DEFEAT', 54, { font: WEST, color: win ? '#ffd24a' : draw ? '#e0e0e0' : '#c8b8b0', st: 9 }); o.add(title);
      title.setScale(3).setAlpha(0); this.tweens.add({ targets: title, scale: 1, alpha: 1, duration: 450, ease: 'Bounce.easeOut' });
      SFX.play('fanfare', win); this.time.delayedCall(300, function () { SFX.say(draw ? 'tie' : win ? 'win' : 'lose'); });
      // stars as the town counts them: a win is 3 stars losing no tower, 2 losing one, 1 otherwise
      var R = LINK.makeResult(REQ || { id: 'local' }, s, G, false), stars = R.stars;
      for (var i = 0; i < 3; i++) (function (i) {
        var x = VW / 2 + (i - 1) * 78, y = VH * 0.34 - (i === 1 ? 12 : 0), sz = i === 1 ? 74 : 60;
        var slot = sc.add.image(x, y, 'badge').setDisplaySize(sz, sz).setTint(0x3a3028).setAlpha(0.9); o.add(slot);
        if (i < stars) {
          var st = sc.add.image(x, y, 'badge').setDisplaySize(sz, sz).setScale(0); o.add(st);
          sc.tweens.add({ targets: st, displayWidth: sz, displayHeight: sz, duration: 380, delay: 700 + i * 380, ease: 'Back.easeOut', onStart: function () { st.setDisplaySize(sz * 2.5, sz * 2.5); }, onComplete: function () { SFX.play('star', i); sc.uiBurst(x, y); } });
        }
      })(i);
      // top guns
      var by = s.stats[0].by, top = Object.keys(by).filter(function (k) { return G.CARDS[k]; }).sort(function (a, b) { return by[b] - by[a]; }).slice(0, 3), mx = top.length ? by[top[0]] : 1;
      var py = VH * 0.46; o.add(txt(this, VW / 2, py, 'TOP GUNS', 18, { color: '#ffe0a0', st: 4 }));
      top.forEach(function (k, i) {
        var y = py + 34 + i * 52, cx = VW / 2 - 120;
        if (!sc.textures.exists('card_' + k)) TEX.card(sc, k, G.CARDS[k], sc.cardArt(k), sc.cw, sc.ch, Q * 1.25);
        var cd = sc.add.image(cx, y, 'card_' + k).setDisplaySize(38, 48); o.add(cd);
        var bg = sc.add.graphics(); o.add(bg);
        var nm = txt(sc, cx + 28, y - 10, G.CARDS[k].name, 14, { ox: 0, st: 3 }); o.add(nm);
        var val = txt(sc, VW / 2 + 140, y - 10, '0', 14, { ox: 1, st: 3, color: '#ffd24a' }); o.add(val);
        var w = 240 * by[k] / mx, cnt = { v: 0 };
        sc.tweens.add({ targets: cnt, v: 1, duration: 800, delay: 1500 + i * 200, ease: 'Cubic.easeOut', onUpdate: function () { bg.clear(); bg.fillStyle(0x000000, 0.5); bg.fillRoundedRect(cx + 28, y + 4, 240, 9, 4); bg.fillStyle(0xffb030, 1); bg.fillRoundedRect(cx + 28, y + 4, Math.max(4, w * cnt.v), 9, 4); val.setText(Math.round(by[k] * cnt.v) + ' dmg'); } });
        [cd, nm, val].forEach(function (q) { q.setAlpha(0); sc.tweens.add({ targets: q, alpha: 1, duration: 300, delay: 1400 + i * 200 }); });
      });
      this.reB = this.btn(VW / 2, VH * 0.84, Math.min(270, VW * 0.7), 66, REQ ? 'COLLECT LOOT' : 'REMATCH', 0xd9861a, REQ ? 24 : 28); o.add(this.reB);
      this.reB.setScale(0); this.tweens.add({ targets: this.reB, scale: 1, duration: 400, delay: 2100, ease: 'Back.easeOut' });
      if (win) this.time.addEvent({ delay: 260, repeat: 10, callback: function () { sc.uiBurst(Math.random() * VW, VH * (0.1 + Math.random() * 0.4)); } });
      window.__rs.done = true;
    },
    uiBurst: function (x, y) {
      if (!this.uiP) { this.uiP = this.add.particles(0, 0, 'glint', { emitting: false, lifespan: 900, speed: { min: 80, max: 260 }, angle: { min: 0, max: 360 }, gravityY: 240, scale: { start: 0.9, end: 0 }, rotate: { min: 0, max: 360 }, tint: [0xffe27a, 0xffffff, 0xffb030, 0x9fd2ff], blendMode: 'ADD', maxParticles: 200 }); this.L.ui.add(this.uiP); }
      this.L.ui.bringToTop(this.uiP); this.uiP.explode(24, x, y);
    },
    resultTap: function (x, y) {
      if (REQ && this.resO && this.hitBtn(this.reB, x, y) && this.reB.scale > 0.5) { this.sendResult(false); this.goBack(); return; }
      if (this.resO && this.hitBtn(this.reB, x, y) && this.reB.scale > 0.5) { this.resO.destroy(); this.resO = null; this.newMatch(); this.startMatch(); }
    },

    debugApi: function () {
      var sc = this;
      return {
        scene: sc, get s() { return sc.s; },
        start: function () { if (sc.phase === 'title') { sc.attract = false; sc.newMatch(); sc.startMatch(); } },
        fps: function () { return sc.game.loop.actualFps; },
        measure: function (ms) { return new Promise(function (ok) { var n = 0, t0 = performance.now(); function f() { n++; if (performance.now() - t0 < ms) requestAnimationFrame(f); else ok(n * 1000 / (performance.now() - t0)); } requestAnimationFrame(f); }); },
        fill: function (n) { var s = sc.s, ks = ['ranger', 'rifles', 'bandits', 'vaqueros', 'smith', 'doc', 'dyna', 'sharp', 'cannon', 'sawbones'], keep = [s.hand.map(function (h) { return h.slice(); }), s.queue.map(function (q) { return q.slice(); }), s.energy.slice(), s.stats.map(function (t) { return t.cards; })]; for (var i = 0; i < n; i++) { var side = i % 2, k = ks[i % ks.length]; s.energy[side] = 10; s.hand[side][0] = k; G.play(s, side, 0, 2 + (i * 3.7) % 14, side ? 4 + (i % 7) : 20 + (i % 9), []); } s.hand = keep[0]; s.queue = keep[1]; s.energy = keep[2]; s.stats.forEach(function (t, j) { t.cards = keep[3][j]; }); },
        rally: function () { sc.s.hero[0].ready = 0; },
        wagon: function () { sc.s.hero[1].ready = 0; },
        heroAt: function (x, y) { var ev = []; sc.s.hero[0].ready = 0; G.heroUse(sc.s, 0, x, y, ev); ev.forEach(sc.onEvent, sc); },
        hurt: function (side, kind, frac) { var e = sc.s.ents.find(function (q) { return q.side === side && q.kind === kind && q.hp > 0; }); if (e) e.hp = Math.max(1, Math.round(e.max * frac)); },
        energy: function (v) { sc.s.energy[0] = v; },
        cardXY: function (i) { var p = sc.slots[i]; return { x: p.x, y: p.y }; },
        fieldXY: function (x, y) { return { x: sc.X(x), y: sc.Y(y) }; },
        heroXY: function () { return { x: sc.heroB.x, y: sc.heroB.y }; },
        phase: function () { return sc.phase; },
        evc: function () { return Object.assign({}, sc.evc || {}); },
        layer: function (k, v) { sc.L[k].setVisible(v); },
        // frame-stepped capture: stop the real loop and advance a fixed time per frame (smooth video on a slow machine)
        advance: function (frames, ms, skip) { var g = sc.game; ms = ms || 1000 / 30; if (!g.__manual) { g.loop.sleep(); g.__manual = true; g.__t = performance.now(); sc.tweens.getDelta = function () { return ms * sc.tweens.timeScale; }; } for (var i = 0; i < frames; i++) { g.__t += ms; if (skip && i < frames - 1) g.headlessStep(g.__t, ms); else g.step(g.__t, ms); } },
        auto: function (on) { sc.autoOn = on !== false; },
        // capture n frames: step 1/30 s and grab the canvas right after it renders (no compositor round trip)
        grab: function (n, q) { var out = [], cv = sc.game.canvas; for (var i = 0; i < n; i++) { this.advance(1); out.push(cv.toDataURL('image/jpeg', q || 0.85)); } return out; },
        cpu: function () { var g = sc.game; if (!g.__cpu) { g.__cpu = { ms: 0, n: 0, t: 0 }; g.events.on('prestep', function () { g.__cpu.t = performance.now(); }); g.events.on('postrender', function () { if (g.__cpu.t) { g.__cpu.ms += performance.now() - g.__cpu.t; g.__cpu.n++; } }); } var r = g.__cpu.n ? g.__cpu.ms / g.__cpu.n : 0; g.__cpu.ms = 0; g.__cpu.n = 0; return r; },
        tap: function (x, y) { sc.pDown(x, y); sc.pUp(x, y); }
      };
    }
  });
  function buzz(p) { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) {} }
  function HEROCD(h, t, cd) { if (!h) return 0; return Math.max(0, h.ready - t) / (cd || 1); }

  // ======================================================================= towers
  // Three-quarter towers and forts (art/battle): the art stands on its tile, base anchored, y-sorted with the soldiers.
  // On a fall: shudder, sink and crumble, then the ruin painting fades in under fire and smoke.
  var BLD = {
    tower: { tex: 'b_tower', ruin: 'b_tower_ruin', w: 2.55, oy: 0.95, base: 0.75, flag: [0.5, 0.0] },
    king: { tex: 'b_fort_clean', ruin: 'b_fort_ruin', w: 6.2, oy: 0.6, base: 0.5, flagBox: [0.683, 0.012, 0.135, 0.16] }
  };
  function TowerView(sc, e) {
    this.sc = sc; this.e = e; var king = e.kind === 'king', B = this.B = BLD[king ? 'king' : 'tower'];
    var tex = sc.textures.exists(B.tex) ? B.tex : (king ? 'fort' : 'tower');
    var src = sc.textures.get(tex).getSourceImage(), s = B.w * sc.ux / src.width, w = src.width * s, h = src.height * s;
    this.s = s; this.w = w; this.h = h; this.x = sc.X(e.x); this.by = sc.Y(e.y + B.base);
    this.top = this.by - h * B.oy; this.y = this.top + h * 0.5;
    var col = e.side === 0 ? BLUE : RED, fw = king ? w * 0.95 : w * 0.85;
    this.shadow = sc.add.image(this.x + w * 0.1, this.by - (king ? h * 0.1 : 2), 'shadow').setDisplaySize(fw * 1.25, fw * 0.5).setAlpha(0.65); sc.L.ground.add(this.shadow);
    this.base = sc.add.image(this.x, this.by - (king ? h * 0.12 : 0), 'soft').setDisplaySize(fw * 1.2, fw * 0.55).setTint(col).setAlpha(0.4); sc.L.ground.add(this.base);
    this.img = sc.add.image(this.x, this.by, tex).setOrigin(0.5, B.oy).setScale(s).setDepth(this.by); sc.L.units.add(this.img);
    this.tint = e.side === 1 ? 0xffe4da : 0xffffff; this.img.setTint(this.tint);
    this.lamp = sc.add.image(this.x, this.y, 'glow').setDisplaySize(w * 2, w * 1.6).setBlendMode(Phaser.BlendModes.ADD).setTint(0xffa040).setAlpha(0); sc.L.fx.add(this.lamp);
    // animated team flag: on the fort's painted pole (covering the old flag), on a short pole above the tower roof
    if (sc.game.renderer.type === Phaser.WEBGL) {
      var ft = 'flag' + e.side;
      if (!sc.textures.exists(ft)) TEX.mk(sc, ft, 48, 36, function (c) {
        var g = c.createLinearGradient(0, 0, 0, 36); g.addColorStop(0, e.side === 0 ? '#2f74c8' : '#c42a20'); g.addColorStop(1, e.side === 0 ? '#174a90' : '#7c1610');
        c.fillStyle = g; c.fillRect(0, 0, 48, 36); c.fillStyle = 'rgba(255,255,255,0.16)'; c.fillRect(0, 0, 48, 5); c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(0, 32, 48, 4);
        c.fillStyle = '#fff'; if (e.side === 0) { TEX.star(c, 22, 18, 12, 5, 5); c.fill(); } else { c.font = 'bold 26px serif'; c.textAlign = 'center'; c.fillText('☠', 23, 28); }
      });
      var fx, fy, fwid, fh;
      if (king) { var fb = B.flagBox, il = this.x - w / 2; fx = il + fb[0] * w; fy = this.top + fb[1] * h; fwid = fb[2] * w * 1.12; fh = fb[3] * h * 1.12; }
      else { fx = this.x + 1; fy = this.top - 15; fwid = 15; fh = 11; this.pole = sc.add.rectangle(this.x, this.top + 4, 1.8, 20, 0x2a1a0e).setOrigin(0.5, 1).setDepth(this.by + 0.1); sc.L.units.add(this.pole); }
      this.flag = sc.add.rope(fx + fwid / 2, fy + fh / 2, ft, null, 8, true); this.flag.setScale(fwid / 48, fh / 36).setDepth(this.by + 0.2); sc.L.units.add(this.flag);
    }
    this.hpShow = e.hp; this.hpLag = e.hp; this.kick = 0; this.flashT = 0; this.down = false; this.smoke = 0;
    this.barY = king && e.side === 1 ? this.by + h * (1 - B.oy) + 4 : this.top - 6; // the enemy fort's bar sits under it, clear of the timer
    this.hpT = txt(sc, this.x, king && e.side === 1 ? this.barY + 16 : this.barY - 10, String(e.hp), 10, { st: 3 }); sc.L.bars.add(this.hpT);
  }
  TowerView.prototype.hit = function (d) { this.flashT = 0.08; this.shk = Math.min(1, d / 200); };
  TowerView.prototype.update = function (dt) {
    var sc = this.sc, e = this.e;
    if (this.down) return;
    this.hpShow = lerp(this.hpShow, Math.max(0, e.hp), Math.min(1, dt * 12)); this.hpLag = this.hpLag > this.hpShow ? lerp(this.hpLag, this.hpShow, Math.min(1, dt * 2.5)) : this.hpShow;
    var s = String(Math.max(0, Math.round(e.hp))); if (this.hpT.text !== s) this.hpT.setText(s);
    this.kick = Math.max(0, this.kick - dt * 8); this.flashT -= dt; this.shk = Math.max(0, (this.shk || 0) - dt * 5);
    var j = this.shk * 2.5;
    this.img.setPosition(this.x + (Math.random() - 0.5) * j, this.by + (Math.random() - 0.5) * j * 0.4).setScale(this.s * (1 + this.kick * 0.015), this.s * (1 - this.kick * 0.012));
    var k = e.hp / e.max; this.img.setTint(k < 0.3 ? 0xd0a898 : this.tint);
    A.flashOver(this, this.img, Math.max(0, this.flashT / 0.08) * 0.8);
    this.lamp.setAlpha((sc.night || 0) * 0.5);
    // damaged towers smoke, badly damaged burn
    if (k < 0.6 && Math.random() < dt * (k < 0.3 ? 9 : 3)) sc.P.smoke.emitParticleAt(this.x + (Math.random() - 0.5) * this.w * 0.5, this.top + this.h * 0.25, 1);
    if (k < 0.3 && Math.random() < dt * 14 * sc.fxk) sc.P.fire.emitParticleAt(this.x + (Math.random() - 0.5) * this.w * 0.5, this.top + this.h * (0.2 + Math.random() * 0.4), 1);
  };
  TowerView.prototype.fall = function () {
    var sc = this.sc, me = this, B = this.B; this.down = true; this.hpT.setVisible(false); if (this.fl) this.fl.setVisible(false);
    // shudder, then sink and crumble
    sc.tweens.add({ targets: this.img, x: this.x + 3, duration: 40, yoyo: true, repeat: 4 });
    sc.tweens.add({ targets: this.img, scaleY: this.s * 0.55, scaleX: this.s * 1.06, rotation: (this.e.id % 2 ? 1 : -1) * 0.06, delay: 200, duration: 420, ease: 'Quad.easeIn' });
    sc.tweens.add({ targets: this.img, alpha: 0, delay: 460, duration: 220 });
    this.img.setTint(0x6a4a38);
    if (this.flag) sc.tweens.add({ targets: [this.flag, this.pole].filter(Boolean), alpha: 0, y: '+=12', duration: 500 });
    sc.time.delayedCall(220, function () { sc.burst('dust', 24, me.x, me.by - 4); sc.burst('debris', 16, me.x, me.y); });
    // the ruin
    if (sc.textures.exists(B.ruin)) {
      var rs = sc.textures.get(B.ruin).getSourceImage(), src = this.img.texture.getSourceImage();
      var sr = this.s * src.width / rs.width * (this.e.kind === 'king' ? 1 : 1.25), below = src.height * (1 - B.oy) * this.s; // keep the ground line
      var rub = sc.add.image(this.x, this.by, B.ruin).setOrigin(0.5, Math.min(1, (rs.height - below / sr) / rs.height)).setScale(sr).setAlpha(0).setDepth(this.by).setTint(this.tint);
      sc.L.units.add(rub); this.rub = rub;
      sc.tweens.add({ targets: rub, alpha: 1, delay: 480, duration: 380 });
    }
    sc.decal('crater', this.x, this.by - 2, this.w * 1.5, this.w * 0.7);
    // fire and a smoke column that keep going, on the wreck
    var fy = this.e.kind === 'king' ? this.by - this.h * 0.35 : this.by - this.h * 0.3;
    var fire = sc.add.particles(this.x, fy, 'soft', { lifespan: { min: 250, max: 550 }, speedY: { min: -45, max: -18 }, speedX: { min: -6, max: 6 }, scaleX: { start: 0.34, end: 0.03 }, scaleY: { start: 0.55, end: 0.05 }, alpha: { start: 0.95, end: 0 }, tint: [0xffe08a, 0xff9a30, 0xff5a10], blendMode: 'ADD', frequency: 28 / sc.fxk, quantity: 1, maxParticles: Math.round(50 * sc.fxk),
      emitZone: { type: 'random', source: new Phaser.Geom.Ellipse(0, 0, this.w * 0.8, this.w * 0.35) } });
    var smoke = sc.add.particles(this.x, fy - 6, 'smoke', { lifespan: { min: 2000, max: 3400 }, speedY: { min: -38, max: -18 }, speedX: { min: 4, max: 14 }, scale: { start: 0.5, end: 2 }, alpha: { start: 0.55, end: 0 }, rotate: { min: 0, max: 360 }, tint: [0x2a2420, 0x3e3630], frequency: 160, maxParticles: 24 });
    fire.setDepth(this.by + 1); sc.L.units.add(fire); sc.L.smoke.add(smoke); sc.fires.push({ fire: fire, smoke: smoke });
    sc.tweens.add({ targets: [this.base, this.shadow], alpha: 0.15, duration: 600 });
    this.lamp.setVisible(false);
  };
  TowerView.prototype.destroy = function () { [this.img, this.shadow, this.base, this.lamp, this.flag, this.pole, this.hpT, this.rub, this.fl].forEach(function (o) { if (o) o.destroy(); }); };

  // ======================================================================= Dynamite Wagon
  function WagonView(sc, e) {
    this.sc = sc; this.e = e; this.cx = this.px = e.x; this.cy = this.py = e.y; this.go = e.go; this.t = 0;
    var dir = e.vy > 0 ? 1 : -1; this.dir = dir;
    this.img = sc.add.image(sc.X(e.x), sc.Y(e.y), 'wagon').setOrigin(0.5, 0.86); sc.fitPx(this.img, sc.ux * 2.9); if (dir < 0) this.img.setFlipY(false); sc.L.units.add(this.img); this.bs = this.img.scale;
    this.sh = sc.add.image(0, 0, 'shadow').setDisplaySize(sc.ux * 2.2, sc.ux * 1.1).setAlpha(0.5); sc.L.ground.add(this.sh);
    // telegraph: red lane strip with marching arrows
    var x = sc.X(e.x), y0 = sc.Y(e.y), y1 = dir > 0 ? sc.Y(G.H - 1) : sc.Y(1);
    this.strip = sc.add.image(x, Math.min(y0, y1), 'px').setOrigin(0.5, 0).setDisplaySize(sc.ux * 1.6, Math.abs(y1 - y0)).setTint(0xff2a10).setAlpha(0.0); sc.L.ground.add(this.strip);
    this.arrows = [];
    for (var i = 0; i < 6; i++) { var a = sc.add.image(x, y0, 'arrow').setDisplaySize(sc.ux * 1.1, sc.ux * 1.1).setRotation(dir > 0 ? 0 : PI).setAlpha(0.8).setBlendMode(Phaser.BlendModes.ADD); sc.L.ground.add(a); this.arrows.push(a); }
    this.y0 = y0; this.y1 = y1;
  }
  WagonView.prototype.update = function (dt, alpha, simT) {
    var sc = this.sc; this.t += dt;
    var waiting = simT < this.go, x = sc.X(lerp(this.px, this.cx, alpha)), y = sc.Y(lerp(this.py, this.cy, alpha));
    var j = waiting ? 1.5 : 0.6;
    var bob = waiting ? 0 : Math.abs(Math.sin(this.t * 14)) * 1.6; // wheels over ruts
    this.img.setPosition(x + (Math.random() - 0.5) * j, y + (Math.random() - 0.5) * j - bob).setDepth(y).setRotation(waiting ? 0 : Math.sin(this.t * 9) * 0.03);
    this.sh.setPosition(x + 6, y + 8);
    var bl = 0.5 + 0.5 * Math.sin(this.t * 18);
    this.strip.setAlpha(waiting ? 0.12 + 0.12 * bl : 0.08);
    var me = this, L = this.y1 - this.y0;
    this.arrows.forEach(function (a, i) { var k = ((me.t * 0.9 + i / 6) % 1); a.setPosition(x, me.y0 + L * k).setAlpha((waiting ? 0.9 : 0.4) * Math.sin(k * PI)); });
    // lit fuse: sparks + smoke, dust under the wheels once rolling
    var fz = { x: x + this.img.displayWidth * 0.2, y: y - this.img.displayHeight * 0.72 };
    if (Math.random() < 0.8) sc.P.spark.emitParticleAt(fz.x, fz.y, 1);
    if (Math.random() < 0.3) sc.P.smoke.emitParticleAt(fz.x, fz.y, 1);
    if (!waiting && Math.random() < 0.7) sc.P.dust.emitParticleAt(x + (Math.random() - 0.5) * sc.ux * 1.4, y - this.dir * sc.ux, 1);
  };
  WagonView.prototype.destroy = function () { [this.img, this.sh, this.strip].concat(this.arrows).forEach(function (o) { o.destroy(); }); };

  // ======================================================================= boot
  function boot() {
    var el = document.getElementById('game'), r = el.getBoundingClientRect(), VW = Math.max(320, r.width), VH = Math.max(480, r.height);
    new Phaser.Game({
      type: Phaser.AUTO, parent: 'game', width: Math.round(VW * Q), height: Math.round(VH * Q), backgroundColor: '#120a05',
      scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
      render: { antialias: true, powerPreference: 'high-performance', roundPixels: false },
      input: { activePointers: 2 }, disableContextMenu: true, banner: false, fps: { target: 60 },
      scene: [Battle]
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

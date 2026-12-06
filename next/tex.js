// Rio Showdown /next — procedural textures (particles, decals, props, card icons). Drawn once at boot into canvas textures.
(function () {
  var PI = Math.PI, TAU = Math.PI * 2;
  function mk(sc, key, w, h, fn) { if (sc.textures.exists(key)) sc.textures.remove(key); var t = sc.textures.createCanvas(key, w, h), c = t.getContext(); fn(c, w, h); t.refresh(); return t; }
  function rnd(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function radial(c, x, y, r, stops) { var g = c.createRadialGradient(x, y, 0, x, y, r); stops.forEach(function (s) { g.addColorStop(s[0], s[1]); }); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function star(c, x, y, r, r2, n) { c.beginPath(); for (var i = 0; i < n * 2; i++) { var a = -Math.PI / 2 + i * Math.PI / n, q = i % 2 ? r2 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); }

  function make(sc) {
    var R = rnd(7);
    mk(sc, 'soft', 64, 64, function (c) { radial(c, 32, 32, 32, [[0, 'rgba(255,255,255,1)'], [0.35, 'rgba(255,255,255,0.6)'], [1, 'rgba(255,255,255,0)']]); });
    mk(sc, 'glow', 128, 128, function (c) { radial(c, 64, 64, 64, [[0, 'rgba(255,255,255,1)'], [0.2, 'rgba(255,255,255,0.75)'], [0.5, 'rgba(255,255,255,0.22)'], [1, 'rgba(255,255,255,0)']]); });
    mk(sc, 'smoke', 96, 96, function (c) {
      for (var i = 0; i < 14; i++) { var a = R() * TAU, d = R() * 22, r = 14 + R() * 16; radial(c, 48 + Math.cos(a) * d, 48 + Math.sin(a) * d, r, [[0, 'rgba(255,255,255,0.55)'], [0.6, 'rgba(255,255,255,0.25)'], [1, 'rgba(255,255,255,0)']]); }
    });
    mk(sc, 'spark', 32, 6, function (c) { var g = c.createLinearGradient(0, 0, 32, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.7, 'rgba(255,255,255,0.9)'); g.addColorStop(1, 'rgba(255,255,255,1)'); c.fillStyle = g; rr(c, 0, 1, 32, 4, 2); c.fill(); });
    mk(sc, 'dot', 12, 12, function (c) { radial(c, 6, 6, 6, [[0, '#fff'], [0.6, 'rgba(255,255,255,0.9)'], [1, 'rgba(255,255,255,0)']]); });
    mk(sc, 'ring', 128, 128, function (c) { var g = c.createRadialGradient(64, 64, 40, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.72, 'rgba(255,255,255,0.15)'); g.addColorStop(0.88, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
    mk(sc, 'ringthin', 128, 128, function (c) { c.strokeStyle = '#fff'; c.lineWidth = 5; c.beginPath(); c.arc(64, 64, 60, 0, TAU); c.stroke(); });
    mk(sc, 'flash', 128, 128, function (c) {
      radial(c, 64, 64, 64, [[0, 'rgba(255,255,255,1)'], [0.25, 'rgba(255,250,220,0.8)'], [1, 'rgba(255,240,200,0)']]);
      c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,255,230,0.6)';
      for (var i = 0; i < 10; i++) { var a = i / 10 * TAU + R() * 0.3, l = 40 + R() * 24; c.beginPath(); c.moveTo(64 + Math.cos(a + 0.12) * 8, 64 + Math.sin(a + 0.12) * 8); c.lineTo(64 + Math.cos(a) * l, 64 + Math.sin(a) * l); c.lineTo(64 + Math.cos(a - 0.12) * 8, 64 + Math.sin(a - 0.12) * 8); c.fill(); }
    });
    mk(sc, 'muzzle', 48, 32, function (c) {
      c.globalCompositeOperation = 'lighter'; radial(c, 8, 16, 14, [[0, 'rgba(255,255,255,1)'], [1, 'rgba(255,200,80,0)']]);
      c.fillStyle = 'rgba(255,230,140,0.95)'; c.beginPath(); c.moveTo(4, 10); c.lineTo(48, 16); c.lineTo(4, 22); c.fill();
      c.fillStyle = 'rgba(255,170,60,0.8)'; c.beginPath(); c.moveTo(6, 4); c.lineTo(30, 16); c.lineTo(6, 28); c.fill();
    });
    mk(sc, 'tracer', 64, 4, function (c) { var g = c.createLinearGradient(0, 0, 64, 0); g.addColorStop(0, 'rgba(255,220,140,0)'); g.addColorStop(0.8, 'rgba(255,240,190,0.9)'); g.addColorStop(1, 'rgba(255,255,255,1)'); c.fillStyle = g; c.fillRect(0, 0, 64, 4); });
    mk(sc, 'ember', 16, 16, function (c) { radial(c, 8, 8, 8, [[0, 'rgba(255,255,220,1)'], [0.4, 'rgba(255,170,40,0.9)'], [1, 'rgba(255,80,0,0)']]); });
    mk(sc, 'glint', 24, 24, function (c) { c.fillStyle = '#fff'; star(c, 12, 12, 12, 1.6, 4); c.fill(); radial(c, 12, 12, 5, [[0, '#fff'], [1, 'rgba(255,255,255,0)']]); });
    mk(sc, 'shadow', 64, 32, function (c) { c.save(); c.scale(1, 0.5); radial(c, 32, 32, 32, [[0, 'rgba(0,0,0,0.75)'], [0.55, 'rgba(0,0,0,0.45)'], [1, 'rgba(0,0,0,0)']]); c.restore(); });
    mk(sc, 'cloud', 256, 160, function (c) { c.save(); c.scale(1, 160 / 256); for (var i = 0; i < 9; i++) { var x = 60 + R() * 136, y = 70 + R() * 116, r = 40 + R() * 40; radial(c, x, y, r, [[0, 'rgba(0,0,0,0.6)'], [1, 'rgba(0,0,0,0)']]); } c.restore(); });
    mk(sc, 'crater', 96, 64, function (c) {
      c.save(); c.scale(1, 64 / 96); radial(c, 48, 48, 48, [[0, 'rgba(20,12,6,0.85)'], [0.45, 'rgba(40,24,12,0.6)'], [0.8, 'rgba(60,40,20,0.18)'], [1, 'rgba(0,0,0,0)']]);
      for (var i = 0; i < 18; i++) { var a = R() * TAU, d = 20 + R() * 24; c.fillStyle = 'rgba(25,15,8,' + (0.3 + R() * 0.4) + ')'; c.beginPath(); c.arc(48 + Math.cos(a) * d, 48 + Math.sin(a) * d, 1.5 + R() * 3, 0, TAU); c.fill(); }
      c.restore();
    });
    // fireball: turbulent hot core -> orange -> deep red edge (normal blend so it reads on bright sand)
    mk(sc, 'fireball', 128, 128, function (c) {
      for (var i = 0; i < 22; i++) { var a = R() * TAU, d = R() * 30, r = 18 + R() * 22; radial(c, 64 + Math.cos(a) * d, 64 + Math.sin(a) * d, r, [[0, 'rgba(255,170,60,0.9)'], [0.6, 'rgba(220,70,10,0.75)'], [1, 'rgba(120,20,0,0)']]); }
      for (i = 0; i < 10; i++) { var a2 = R() * TAU, d2 = R() * 16, r2 = 10 + R() * 14; radial(c, 64 + Math.cos(a2) * d2, 64 + Math.sin(a2) * d2, r2, [[0, 'rgba(255,250,210,1)'], [0.5, 'rgba(255,210,90,0.85)'], [1, 'rgba(255,140,30,0)']]); }
    });
    mk(sc, 'puff', 128, 128, function (c) { // dense billowing smoke
      for (var i = 0; i < 18; i++) { var a = R() * TAU, d = R() * 30, r = 16 + R() * 20, g = 40 + R() * 40 | 0; radial(c, 64 + Math.cos(a) * d, 64 + Math.sin(a) * d, r, [[0, 'rgba(' + g + ',' + (g - 4) + ',' + (g - 8) + ',0.85)'], [0.7, 'rgba(' + g + ',' + g + ',' + g + ',0.45)'], [1, 'rgba(0,0,0,0)']]); }
      for (i = 0; i < 8; i++) { var a3 = -PI * 0.75 + R() * 0.8, d3 = 10 + R() * 20; radial(c, 64 + Math.cos(a3) * d3, 64 + Math.sin(a3) * d3, 10 + R() * 8, [[0, 'rgba(140,130,120,0.5)'], [1, 'rgba(140,130,120,0)']]); }
    });
    mk(sc, 'ringthick', 160, 160, function (c) { c.lineWidth = 12; c.strokeStyle = 'rgba(60,30,0,0.55)'; c.beginPath(); c.arc(80, 82, 70, 0, TAU); c.stroke(); var g = c.createLinearGradient(0, 0, 0, 160); g.addColorStop(0, '#fff3b0'); g.addColorStop(1, '#e09a18'); c.strokeStyle = g; c.lineWidth = 8; c.beginPath(); c.arc(80, 80, 70, 0, TAU); c.stroke(); });
    mk(sc, 'chev', 32, 24, function (c) { c.fillStyle = 'rgba(70,40,0,0.6)'; c.beginPath(); c.moveTo(2, 22); c.lineTo(16, 6); c.lineTo(30, 22); c.lineTo(24, 22); c.lineTo(16, 13); c.lineTo(8, 22); c.fill(); c.fillStyle = '#ffd84a'; c.beginPath(); c.moveTo(2, 19); c.lineTo(16, 3); c.lineTo(30, 19); c.lineTo(24, 19); c.lineTo(16, 10); c.lineTo(8, 19); c.fill(); });
    mk(sc, 'hat', 40, 40, function (c) { // cowboy hat seen from above
      c.fillStyle = 'rgba(0,0,0,0.25)'; c.beginPath(); c.ellipse(21, 22, 18, 15, 0, 0, TAU); c.fill();
      radial(c, 20, 20, 18, [[0, '#8a6038'], [0.75, '#6b4626'], [1, '#3e2814']]);
      radial(c, 20, 19, 9, [[0, '#a8794a'], [0.8, '#7a5230'], [1, '#4a3018']]);
      c.strokeStyle = '#2a1a0c'; c.lineWidth = 1.5; c.beginPath(); c.arc(20, 19, 9.5, 0, TAU); c.stroke(); c.beginPath(); c.moveTo(20, 11); c.lineTo(20, 27); c.stroke();
    });
    mk(sc, 'beam', 64, 256, function (c) { var g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.6, 'rgba(255,255,255,0.55)'); g.addColorStop(1, 'rgba(255,255,255,0.9)'); c.fillStyle = g; var h = c.createLinearGradient(0, 0, 64, 0); c.fillRect(0, 0, 64, 256); c.globalCompositeOperation = 'destination-in'; h.addColorStop(0, 'rgba(0,0,0,0)'); h.addColorStop(0.5, 'rgba(0,0,0,1)'); h.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = h; c.fillRect(0, 0, 64, 256); });
    mk(sc, 'stain', 64, 40, function (c) { c.save(); c.scale(1, 40 / 64); radial(c, 32, 32, 30, [[0, 'rgba(50,25,10,0.5)'], [1, 'rgba(0,0,0,0)']]); c.restore(); });
    // debris frames: wood splinters, stones
    mk(sc, 'debris', 48, 12, function (c) {
      c.fillStyle = '#6b4a2b'; c.fillRect(1, 4, 10, 4); c.fillStyle = '#8a6a44'; c.fillRect(1, 4, 10, 1.5);
      c.fillStyle = '#7d7468'; c.beginPath(); c.moveTo(14, 2); c.lineTo(22, 4); c.lineTo(20, 10); c.lineTo(13, 9); c.fill();
      c.fillStyle = '#5a4030'; c.beginPath(); c.moveTo(26, 3); c.lineTo(34, 6); c.lineTo(28, 10); c.fill();
      c.fillStyle = '#9b8f7d'; c.beginPath(); c.arc(41, 6, 4, 0, TAU); c.fill();
    });
    var dt = sc.textures.get('debris'); for (var i = 0; i < 4; i++) dt.add(i, 0, i * 12, 0, 12, 12);
    mk(sc, 'chunk', 16, 16, function (c) { c.fillStyle = '#5b4632'; c.beginPath(); c.moveTo(2, 4); c.lineTo(12, 1); c.lineTo(15, 10); c.lineTo(6, 15); c.fill(); c.fillStyle = 'rgba(255,255,255,0.25)'; c.beginPath(); c.moveTo(2, 4); c.lineTo(12, 1); c.lineTo(9, 6); c.fill(); });
    // birds: wings up/down
    mk(sc, 'bird', 48, 14, function (c) {
      c.strokeStyle = '#1a1410'; c.lineWidth = 2.2; c.lineCap = 'round';
      c.beginPath(); c.moveTo(1, 3); c.quadraticCurveTo(7, 9, 12, 9); c.quadraticCurveTo(17, 9, 23, 3); c.stroke();
      c.beginPath(); c.moveTo(25, 11); c.quadraticCurveTo(30, 6, 36, 7); c.quadraticCurveTo(42, 6, 47, 11); c.stroke();
    });
    var bt = sc.textures.get('bird'); bt.add(0, 0, 0, 0, 24, 14); bt.add(1, 0, 24, 0, 24, 14);
    mk(sc, 'tumble', 48, 48, function (c) {
      c.strokeStyle = 'rgba(120,88,48,0.95)'; c.lineWidth = 1.4;
      for (var i = 0; i < 46; i++) { var a = R() * TAU, b = a + 1 + R() * 2.5, r = 8 + R() * 14; c.beginPath(); c.arc(24 + (R() - 0.5) * 6, 24 + (R() - 0.5) * 6, r, a, b); c.stroke(); }
      c.strokeStyle = 'rgba(70,50,25,0.9)'; for (i = 0; i < 18; i++) { var a2 = R() * TAU, r2 = 4 + R() * 18; c.beginPath(); c.arc(24, 24, r2, a2, a2 + 1.2); c.stroke(); }
    });
    // Dynamite Wagon (top-down, faces down)
    mk(sc, 'wagon', 72, 112, function (c) {
      c.fillStyle = '#1b130c'; [[6, 18], [56, 18], [6, 78], [56, 78]].forEach(function (p) { rr(c, p[0], p[1], 10, 22, 3); c.fill(); });
      c.fillStyle = '#3a2717'; rr(c, 14, 10, 44, 86, 5); c.fill();
      for (var i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#6f4b2a' : '#7d5532'; c.fillRect(17, 13 + i * 13.5, 38, 12); }
      c.fillStyle = '#5a3c22'; c.fillRect(33, 96, 6, 16);
      // barrels + dynamite crates
      [[26, 28], [46, 28]].forEach(function (p) { radial(c, p[0], p[1], 9, [[0, '#9a6b3c'], [0.8, '#5d3b1d'], [1, '#2a1a0c']]); c.strokeStyle = '#2b2b2b'; c.lineWidth = 1.5; c.beginPath(); c.arc(p[0], p[1], 6, 0, TAU); c.stroke(); });
      c.fillStyle = '#b8261b'; for (i = 0; i < 6; i++) { rr(c, 19 + i * 6, 46, 5, 22, 2); c.fill(); }
      c.fillStyle = '#e0d2b0'; c.fillRect(19, 54, 35, 4); c.fillStyle = '#b8261b'; for (i = 0; i < 6; i++) { rr(c, 19 + i * 6, 72, 5, 18, 2); c.fill(); }
      c.fillStyle = '#e8d8a8'; c.font = 'bold 9px sans-serif'; c.fillText('TNT', 26, 85);
      c.strokeStyle = '#2a1c10'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(36, 46); c.quadraticCurveTo(44, 38, 40, 30); c.stroke();
    });
    mk(sc, 'bottle', 14, 26, function (c) { c.fillStyle = '#58c43c'; rr(c, 2, 9, 10, 16, 4); c.fill(); c.fillStyle = '#3e8a2a'; c.fillRect(5, 2, 4, 8); c.fillStyle = '#8b5a2b'; c.fillRect(5, 0, 4, 3); c.fillStyle = 'rgba(255,255,255,0.6)'; c.fillRect(4, 11, 2, 10); });
    mk(sc, 'dstick', 10, 26, function (c) { c.fillStyle = '#c42a1c'; rr(c, 1, 6, 8, 20, 3); c.fill(); c.fillStyle = '#e8d9b0'; c.fillRect(1, 13, 8, 3); c.strokeStyle = '#222'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(5, 6); c.lineTo(6, 0); c.stroke(); });
    mk(sc, 'ball', 20, 20, function (c) { radial(c, 10, 10, 10, [[0, '#6d6d6d'], [0.35, '#3a3a3a'], [1, '#0d0d0d']]); c.fillStyle = 'rgba(255,255,255,0.5)'; c.beginPath(); c.arc(7, 7, 2.5, 0, TAU); c.fill(); });
    mk(sc, 'keg', 30, 30, function (c) { radial(c, 15, 15, 14, [[0, '#b07a44'], [0.75, '#6a4220'], [1, '#2b1a0b']]); c.strokeStyle = '#2b2b2b'; c.lineWidth = 2; c.beginPath(); c.arc(15, 15, 9, 0, TAU); c.stroke(); c.fillStyle = '#e8d9b0'; c.font = 'bold 8px sans-serif'; c.fillText('XXX', 8, 18); });
    // cattle (top-down, faces down)
    mk(sc, 'cow', 34, 56, function (c) {
      c.fillStyle = '#4b2e1a'; c.beginPath(); c.ellipse(17, 26, 12, 20, 0, 0, TAU); c.fill();
      c.fillStyle = '#efe6d6'; c.beginPath(); c.ellipse(13, 22, 5, 7, 0.4, 0, TAU); c.fill(); c.beginPath(); c.ellipse(21, 33, 4, 5, -0.3, 0, TAU); c.fill();
      c.fillStyle = '#3a2214'; c.beginPath(); c.ellipse(17, 47, 7, 7, 0, 0, TAU); c.fill();
      c.strokeStyle = '#e9dcc0'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(3, 41); c.quadraticCurveTo(10, 48, 17, 45); c.quadraticCurveTo(24, 48, 31, 41); c.stroke();
    });
    mk(sc, 'rubble', 128, 112, function (c) {
      c.save(); c.scale(1, 0.85); radial(c, 64, 70, 62, [[0, 'rgba(20,12,6,0.85)'], [0.7, 'rgba(40,26,14,0.5)'], [1, 'rgba(0,0,0,0)']]); c.restore();
      for (var i = 0; i < 70; i++) {
        var a = R() * TAU, d = Math.pow(R(), 0.7) * 46, x = 64 + Math.cos(a) * d, y = 58 + Math.sin(a) * d * 0.8, s = 3 + R() * 9, g = 70 + R() * 70 | 0;
        c.fillStyle = R() < 0.45 ? 'rgb(' + (g + 30) + ',' + (g * 0.7 | 0) + ',' + (g * 0.45 | 0) + ')' : 'rgb(' + g + ',' + (g - 6) + ',' + (g - 14) + ')';
        c.save(); c.translate(x, y); c.rotate(R() * TAU); c.fillRect(-s / 2, -s / 3, s, s * 0.66); c.fillStyle = 'rgba(0,0,0,0.35)'; c.fillRect(-s / 2, s / 6, s, s * 0.16); c.restore();
      }
      c.strokeStyle = '#2d1e12'; c.lineWidth = 3; for (i = 0; i < 6; i++) { var a3 = R() * TAU, d3 = 10 + R() * 30; c.beginPath(); c.moveTo(64 + Math.cos(a3) * d3, 58 + Math.sin(a3) * d3 * 0.8); c.lineTo(64 + Math.cos(a3 + 0.5) * (d3 + 16), 58 + Math.sin(a3 + 0.5) * (d3 + 16) * 0.8); c.stroke(); }
    });
    mk(sc, 'ice', 64, 64, function (c) { c.strokeStyle = 'rgba(220,245,255,0.95)'; c.lineWidth = 3; for (var i = 0; i < 6; i++) { var a = i / 6 * TAU; c.beginPath(); c.moveTo(32, 32); c.lineTo(32 + Math.cos(a) * 28, 32 + Math.sin(a) * 28); c.stroke(); c.beginPath(); c.moveTo(32 + Math.cos(a) * 16, 32 + Math.sin(a) * 16); c.lineTo(32 + Math.cos(a + 0.4) * 22, 32 + Math.sin(a + 0.4) * 22); c.moveTo(32 + Math.cos(a) * 16, 32 + Math.sin(a) * 16); c.lineTo(32 + Math.cos(a - 0.4) * 22, 32 + Math.sin(a - 0.4) * 22); c.stroke(); } });
    mk(sc, 'badge', 128, 128, function (c) { // Ranger star badge
      radial(c, 64, 64, 60, [[0, '#fff3c4'], [0.6, '#e2b24a'], [1, '#8a5b14']]);
      c.fillStyle = '#5a3a0c'; star(c, 64, 66, 46, 19, 5); c.fill();
      var g = c.createLinearGradient(30, 20, 100, 110); g.addColorStop(0, '#fff6cf'); g.addColorStop(0.5, '#e8b649'); g.addColorStop(1, '#a8701c'); c.fillStyle = g; star(c, 64, 63, 42, 17, 5); c.fill();
      c.fillStyle = '#7a4e10'; c.beginPath(); c.arc(64, 63, 10, 0, TAU); c.fill(); c.fillStyle = '#ffe9a8'; c.beginPath(); c.arc(62, 61, 7, 0, TAU); c.fill();
    });
    mk(sc, 'caustic', 128, 64, function (c) {
      c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = 1.2;
      for (var i = 0; i < 26; i++) { var y = R() * 64, x = R() * 128, l = 10 + R() * 22; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + l / 2, y - 2 - R() * 2, x + l, y); c.stroke(); if (x + l > 128) { c.beginPath(); c.moveTo(x - 128, y); c.quadraticCurveTo(x - 128 + l / 2, y - 3, x - 128 + l, y); c.stroke(); } }
    });
    mk(sc, 'grain', 128, 128, function (c) { var d = c.createImageData(128, 128); for (var i = 0; i < d.data.length; i += 4) { var v = R() * 255 | 0; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 22; } c.putImageData(d, 0, 0); });
    mk(sc, 'arrow', 48, 48, function (c) { c.fillStyle = 'rgba(255,60,40,0.95)'; c.beginPath(); c.moveTo(24, 46); c.lineTo(4, 22); c.lineTo(15, 22); c.lineTo(15, 2); c.lineTo(33, 2); c.lineTo(33, 22); c.lineTo(44, 22); c.closePath(); c.fill(); });
    mk(sc, 'hex', 32, 32, function (c) { c.fillStyle = 'rgba(255,255,255,0.9)'; star(c, 16, 16, 15, 6, 6); c.fill(); });
    // spell / building card icons
    function icon(key, fn) { mk(sc, 'ic_' + key, 160, 160, fn); }
    icon('keg', function (c) {
      radial(c, 80, 90, 70, [[0, 'rgba(255,170,60,0.5)'], [1, 'rgba(255,120,0,0)']]);
      c.fillStyle = '#6a4220'; c.beginPath(); c.ellipse(80, 90, 40, 52, 0, 0, TAU); c.fill();
      var g = c.createLinearGradient(40, 0, 120, 0); g.addColorStop(0, '#5a3618'); g.addColorStop(0.5, '#b8824a'); g.addColorStop(1, '#4a2c12'); c.fillStyle = g; c.beginPath(); c.ellipse(80, 90, 37, 50, 0, 0, TAU); c.fill();
      c.strokeStyle = '#2b2b2b'; c.lineWidth = 6; [60, 120].forEach(function (y) { c.beginPath(); c.ellipse(80, y, 38, 8, 0, 0, Math.PI); c.stroke(); });
      c.fillStyle = '#efe0b8'; c.font = 'bold 26px Georgia, serif'; c.textAlign = 'center'; c.fillText('XXX', 80, 99);
      c.strokeStyle = '#333'; c.lineWidth = 3; c.beginPath(); c.moveTo(80, 40); c.quadraticCurveTo(96, 24, 110, 28); c.stroke();
      radial(c, 112, 27, 14, [[0, '#fff'], [0.4, '#ffd060'], [1, 'rgba(255,90,0,0)']]);
    });
    icon('volley', function (c) {
      for (var i = 0; i < 7; i++) { var x = 26 + i * 18, y = 20 + (i % 2) * 22; c.strokeStyle = '#3b2a1a'; c.lineWidth = 4; c.beginPath(); c.moveTo(x - 18, y - 10); c.lineTo(x + 10, y + 80); c.stroke(); c.fillStyle = '#9aa0a6'; c.beginPath(); c.moveTo(x + 14, y + 96); c.lineTo(x + 2, y + 76); c.lineTo(x + 18, y + 74); c.fill(); }
      radial(c, 80, 130, 40, [[0, 'rgba(255,220,140,0.6)'], [1, 'rgba(255,200,100,0)']]);
    });
    icon('norther', function (c) { radial(c, 80, 80, 74, [[0, 'rgba(200,240,255,0.9)'], [0.5, 'rgba(90,170,255,0.6)'], [1, 'rgba(40,90,200,0)']]); c.save(); c.translate(80, 80); c.scale(1.9, 1.9); c.translate(-32, -32); c.drawImage(sc.textures.get('ice').getSourceImage(), 0, 0); c.restore(); });
    icon('stampede', function (c) { c.save(); c.translate(80, 80); c.rotate(Math.PI); var im = sc.textures.get('cow').getSourceImage(); c.drawImage(im, -50, -60, 46, 76); c.drawImage(im, 4, -40, 46, 76); c.drawImage(im, -22, 2, 46, 76); c.restore(); });
    icon('barrage', function (c) {
      radial(c, 80, 110, 60, [[0, 'rgba(255,200,80,0.8)'], [0.4, 'rgba(255,110,20,0.5)'], [1, 'rgba(120,20,0,0)']]);
      var im = sc.textures.get('ball').getSourceImage();
      [[40, 30], [90, 18], [120, 50], [62, 62]].forEach(function (p) { c.strokeStyle = 'rgba(255,255,255,0.45)'; c.lineWidth = 6; c.beginPath(); c.moveTo(p[0] - 22, p[1] - 30); c.lineTo(p[0], p[1]); c.stroke(); c.drawImage(im, p[0] - 14, p[1] - 14, 28, 28); });
    });
    icon('watch', function (c) { var t = sc.textures.exists('b_tower') ? 'b_tower' : 'tower', im = sc.textures.get(t).getSourceImage(), k = 150 / im.height; c.drawImage(im, 80 - im.width * k / 2, 5, im.width * k, im.height * k); });
    props(sc);
  }

  // ---- props drawn in code, shaded like the paintings (three-quarter, light from the upper left) ----
  // Each is replaced by art/battle/<name>.webp when that file exists (see swap() in battle.js).
  function lin(c, x0, y0, x1, y1, stops) { var g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach(function (s) { g.addColorStop(s[0], s[1]); }); return g; }
  function barrel(c, cx, top, w, h, wood) {
    var rx = w / 2, ry = w * 0.22, bot = top + h;
    c.fillStyle = 'rgba(0,0,0,0.35)'; c.beginPath(); c.ellipse(cx + 3, bot + 2, rx * 1.05, ry * 1.1, 0, 0, TAU); c.fill();
    // bulging body
    c.fillStyle = lin(c, cx - rx, 0, cx + rx, 0, [[0, '#3a210e'], [0.25, wood[1]], [0.45, wood[2]], [0.75, wood[0]], [1, '#24140a']]);
    c.beginPath(); c.moveTo(cx - rx, top); c.bezierCurveTo(cx - rx * 1.14, top + h * 0.35, cx - rx * 1.14, top + h * 0.65, cx - rx, bot);
    c.ellipse(cx, bot, rx, ry, 0, PI, 0, true); c.bezierCurveTo(cx + rx * 1.14, top + h * 0.65, cx + rx * 1.14, top + h * 0.35, cx + rx, top); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(30,15,5,0.55)'; c.lineWidth = 1; for (var i = 1; i < 6; i++) { var sx = cx - rx + (w * i / 6); c.beginPath(); c.moveTo(sx, top + ry * 0.6); c.quadraticCurveTo(sx + (sx - cx) * 0.12, top + h / 2, sx, bot + ry * 0.6); c.stroke(); }
    // iron hoops
    [0.14, 0.38, 0.62, 0.86].forEach(function (f) { var y = top + h * f, bul = 1 + 0.12 * Math.sin(f * PI); c.strokeStyle = '#1b1b1d'; c.lineWidth = Math.max(2, w * 0.06); c.beginPath(); c.ellipse(cx, y, rx * bul, ry, 0, 0, PI); c.stroke(); c.strokeStyle = 'rgba(200,200,210,0.45)'; c.lineWidth = 1; c.beginPath(); c.ellipse(cx, y - 1, rx * bul, ry, 0, PI * 0.15, PI * 0.45); c.stroke(); });
    // lid
    c.fillStyle = lin(c, cx - rx, top - ry, cx + rx, top + ry, [[0, wood[2]], [1, wood[0]]]); c.beginPath(); c.ellipse(cx, top, rx, ry, 0, 0, TAU); c.fill();
    c.strokeStyle = '#1b1b1d'; c.lineWidth = Math.max(2, w * 0.05); c.stroke();
    c.strokeStyle = 'rgba(40,20,5,0.5)'; c.lineWidth = 1; for (i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(cx + i * rx * 0.33, top - ry * 0.9); c.lineTo(cx + i * rx * 0.33, top + ry * 0.9); c.stroke(); }
    // gloss
    c.fillStyle = 'rgba(255,235,200,0.18)'; c.beginPath(); c.ellipse(cx - rx * 0.45, top + h * 0.5, rx * 0.16, h * 0.36, 0, 0, TAU); c.fill();
  }
  function fuse(c, x0, y0, x1, y1, spark) {
    c.strokeStyle = '#2a2018'; c.lineWidth = 2.2; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2 + 6, (y0 + y1) / 2 - 6, x1, y1); c.stroke();
    if (spark) { radial(c, x1, y1, spark, [[0, 'rgba(255,255,240,1)'], [0.3, 'rgba(255,210,90,0.9)'], [1, 'rgba(255,120,0,0)']]); c.fillStyle = '#fff'; star(c, x1, y1, spark * 0.9, spark * 0.2, 4); c.fill(); }
  }
  function props(sc) {
    // powder keg (three-quarter): 64x76
    mk(sc, 'keg', 64, 76, function (c) {
      barrel(c, 32, 22, 42, 44, ['#6a3e1a', '#a8703c', '#c88a4c']);
      c.fillStyle = 'rgba(25,12,4,0.85)'; c.font = '900 13px Georgia, serif'; c.textAlign = 'center'; c.fillText('XXX', 31, 52);
      c.fillStyle = 'rgba(240,220,180,0.9)'; c.fillText('XXX', 30, 51);
      fuse(c, 32, 21, 46, 6, 7);
    });
    // snake-oil bottle: 28x54
    mk(sc, 'bottle', 28, 54, function (c) {
      c.fillStyle = lin(c, 4, 0, 24, 0, [[0, '#1d5a12'], [0.35, '#5fd43a'], [0.55, '#8cf05c'], [1, '#1a4a10']]);
      rr(c, 4, 20, 20, 32, 7); c.fill();
      c.beginPath(); c.moveTo(9, 22); c.quadraticCurveTo(10, 12, 11, 8); c.lineTo(17, 8); c.quadraticCurveTo(18, 12, 19, 22); c.fill();
      c.fillStyle = '#e8dcb8'; c.fillRect(5, 30, 18, 11); c.fillStyle = '#7a2a1a'; c.font = 'bold 6px serif'; c.textAlign = 'center'; c.fillText('ELIXIR', 14, 38);
      c.fillStyle = '#6b4424'; rr(c, 10, 1, 8, 8, 2); c.fill(); c.fillStyle = 'rgba(255,255,255,0.75)'; c.fillRect(7, 22, 2.5, 22); c.fillRect(12, 10, 1.5, 9);
      c.strokeStyle = 'rgba(0,0,0,0.5)'; c.lineWidth = 1; rr(c, 4, 20, 20, 32, 7); c.stroke();
    });
    // dynamite bundle: 26x54
    mk(sc, 'dstick', 26, 54, function (c) {
      for (var i = 0; i < 3; i++) { var x = 3 + i * 7; c.fillStyle = lin(c, x, 0, x + 7, 0, [[0, '#6e120c'], [0.4, '#e2432e'], [1, '#7a160e']]); rr(c, x, 14, 7, 38, 3); c.fill(); }
      c.fillStyle = '#d8c79a'; c.fillRect(2, 26, 22, 5); c.fillRect(2, 40, 22, 5); c.fillStyle = 'rgba(0,0,0,0.3)'; c.fillRect(2, 30, 22, 1);
      c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(4.5, 16, 1.5, 34);
      fuse(c, 13, 14, 18, 3, 6);
    });
    // cannonball: 40x40 iron with rim light
    mk(sc, 'ball', 40, 40, function (c) {
      radial(c, 15, 14, 22, [[0, '#8a8a8e'], [0.35, '#3c3c40'], [0.85, '#121214'], [1, '#050506']]);
      c.strokeStyle = 'rgba(255,200,140,0.35)'; c.lineWidth = 2; c.beginPath(); c.arc(20, 20, 17, 0.2, 1.6); c.stroke();
      c.fillStyle = 'rgba(255,255,255,0.7)'; c.beginPath(); c.ellipse(13, 12, 4, 2.6, -0.6, 0, TAU); c.fill();
    });
    // Dynamite Wagon, three-quarter, rolling toward the viewer: 160x176
    mk(sc, 'wagon', 160, 176, function (c) {
      c.fillStyle = 'rgba(0,0,0,0.35)'; c.beginPath(); c.ellipse(82, 160, 70, 14, 0, 0, TAU); c.fill();
      function wheel(x, y, rx, ry) {
        c.fillStyle = '#20140a'; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fill();
        c.strokeStyle = '#7a5530'; c.lineWidth = 4; c.beginPath(); c.ellipse(x, y, rx - 3, ry - 3, 0, 0, TAU); c.stroke();
        c.strokeStyle = '#5c3e20'; c.lineWidth = 2.5; for (var i = 0; i < 8; i++) { var a = i / 8 * TAU; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * (rx - 4), y + Math.sin(a) * (ry - 4)); c.stroke(); }
        c.fillStyle = '#3a3a3e'; c.beginPath(); c.ellipse(x, y, rx * 0.22, ry * 0.22, 0, 0, TAU); c.fill();
        c.strokeStyle = 'rgba(210,210,220,0.5)'; c.lineWidth = 1.5; c.beginPath(); c.ellipse(x, y, rx - 1, ry - 1, 0, PI * 1.05, PI * 1.5); c.stroke();
      }
      // rear wheels (behind)
      wheel(32, 104, 13, 26); wheel(132, 104, 13, 26);
      // bed: top face then front face
      c.fillStyle = lin(c, 0, 44, 0, 110, [[0, '#8a5e34'], [1, '#5e3c1e']]); c.beginPath(); c.moveTo(34, 44); c.lineTo(130, 44); c.lineTo(142, 110); c.lineTo(22, 110); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(30,15,5,0.6)'; c.lineWidth = 1.2; for (var i = 1; i < 7; i++) { var f = i / 7; c.beginPath(); c.moveTo(34 + (22 - 34) * 0 + f * 96, 44); c.lineTo(22 + f * 120, 110); c.stroke(); }
      c.fillStyle = lin(c, 0, 110, 0, 140, [[0, '#6b4524'], [1, '#3e2612']]); c.fillRect(22, 110, 120, 28);
      c.strokeStyle = '#1b1b1d'; c.lineWidth = 3; c.strokeRect(22, 110, 120, 28); c.beginPath(); c.moveTo(22, 124); c.lineTo(142, 124); c.stroke();
      // cargo: barrels and red crates
      barrel(c, 56, 44, 30, 36, ['#5e3618', '#9a6434', '#b8804a']); barrel(c, 104, 40, 30, 38, ['#5e3618', '#9a6434', '#b8804a']);
      [[28, 84, 50, 26], [80, 80, 52, 30]].forEach(function (b) {
        c.fillStyle = lin(c, 0, b[1], 0, b[1] + b[3], [[0, '#c23a26'], [1, '#7a1a10']]); c.fillRect(b[0], b[1], b[2], b[3]);
        c.fillStyle = 'rgba(255,200,170,0.25)'; c.fillRect(b[0], b[1], b[2], 3);
        c.strokeStyle = '#3a0c06'; c.lineWidth = 2; c.strokeRect(b[0], b[1], b[2], b[3]);
        c.fillStyle = '#f0e2b8'; c.font = '900 13px Georgia, serif'; c.textAlign = 'center'; c.fillText('TNT', b[0] + b[2] / 2, b[1] + b[3] / 2 + 5);
      });
      // front wheels
      wheel(20, 136, 16, 30); wheel(144, 136, 16, 30);
      // tongue toward viewer
      c.fillStyle = '#4a2e16'; c.beginPath(); c.moveTo(76, 138); c.lineTo(88, 138); c.lineTo(86, 172); c.lineTo(78, 172); c.closePath(); c.fill();
      fuse(c, 90, 82, 112, 26, 10);
    });
    // Powder Keg card icon from the keg
    mk(sc, 'ic_keg', 160, 160, function (c) {
      radial(c, 80, 96, 76, [[0, 'rgba(255,190,80,0.6)'], [1, 'rgba(255,120,0,0)']]);
      c.save(); c.translate(14, 10); c.scale(2.05, 1.85); c.drawImage(sc.textures.get('keg').getSourceImage(), 0, 0); c.restore();
    });
  }


  // red edge vignette (your tower is hit) and dark vignette, sized to the screen
  function vignette(sc, key, w, h, rgb, inner) {
    mk(sc, key, Math.ceil(w), Math.ceil(h), function (c) {
      // elliptical: scale a circle to the screen so the edges darken evenly
      c.save(); c.translate(w / 2, h / 2); c.scale(w / h, 1);
      var r = h * 0.5 * 1.42, g = c.createRadialGradient(0, 0, r * (inner || 0.5), 0, 0, r);
      g.addColorStop(0, 'rgba(' + rgb + ',0)'); g.addColorStop(0.55, 'rgba(' + rgb + ',0.28)'); g.addColorStop(1, 'rgba(' + rgb + ',1)'); c.fillStyle = g; c.fillRect(-r * 2, -r, r * 4, r * 2); c.restore();
    });
  }
  // a card face: art + frame + cost; drawn at k x resolution so it stays crisp
  function card(sc, key, C, art, w, h, k) {
    return mk(sc, 'card_' + key, Math.round(w * k), Math.round(h * k), function (c) {
      c.scale(k, k);
      var col = C.type === 'spell' ? ['#3b2560', '#7a4fc0'] : C.type === 'bldg' ? ['#3c2a12', '#a87a2e'] : ['#2a3a1c', '#7a9a3a'];
      c.fillStyle = '#120a05'; rr(c, 0, 0, w, h, 9); c.fill();
      var g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, col[1]); g.addColorStop(1, col[0]); c.fillStyle = g; rr(c, 2, 2, w - 4, h - 4, 8); c.fill();
      var g2 = c.createRadialGradient(w / 2, h * 0.42, 4, w / 2, h * 0.42, w * 0.7); g2.addColorStop(0, 'rgba(255,240,200,0.55)'); g2.addColorStop(1, 'rgba(255,240,200,0)'); c.fillStyle = g2; c.fillRect(2, 2, w - 4, h - 4);
      if (art) {
        var iw = art.width, ih = art.height, s = Math.min((w - 8) / iw, (h - 22) / ih) * 1.08, dw = iw * s, dh = ih * s;
        c.save(); rr(c, 4, 4, w - 8, h - 22, 6); c.clip(); c.shadowColor = 'rgba(0,0,0,0.6)'; c.shadowBlur = 6; c.shadowOffsetY = 3;
        c.drawImage(art, (w - dw) / 2, 4 + (h - 22 - dh) / 2, dw, dh); c.restore();
      }
      c.fillStyle = 'rgba(0,0,0,0.55)'; rr(c, 4, h - 19, w - 8, 15, 4); c.fill();
      c.fillStyle = '#f6e7c4'; c.font = '800 10px system-ui, -apple-system, Segoe UI, Roboto, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      var nm = C.name.replace('Artillery ', '').replace('Snake-Oil ', '').replace('Field ', ''); c.fillText(nm.toUpperCase(), w / 2, h - 11.5, w - 10);
      c.strokeStyle = 'rgba(255,230,170,0.65)'; c.lineWidth = 1.5; rr(c, 2.5, 2.5, w - 5, h - 5, 8); c.stroke();
      // cost drop
      var cx = 13, cy = 13; c.fillStyle = '#1a0f05'; c.beginPath(); c.arc(cx, cy, 12, 0, TAU); c.fill();
      var g3 = c.createRadialGradient(cx - 3, cy - 4, 1, cx, cy, 11); g3.addColorStop(0, '#ffe69a'); g3.addColorStop(0.5, '#f0a32a'); g3.addColorStop(1, '#a85a08'); c.fillStyle = g3; c.beginPath(); c.arc(cx, cy, 10.5, 0, TAU); c.fill();
      c.fillStyle = '#2a1404'; c.font = '900 14px system-ui, sans-serif'; c.fillText(String(C.cost), cx, cy + 1);
    });
  }
  window.TEX = { make: make, vignette: vignette, card: card, mk: mk, rr: rr, radial: radial, star: star };
})();

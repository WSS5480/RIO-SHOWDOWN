// Buzz Bites — tap a hive, its bees fly out and eat the blocks of their colour. Five spots on the shelf: don't fill them with hives that can't eat.
// Our own game: own name, art, shapes and code (Dec 10 2026, built for Steve).
import * as THREE from './three.module.min.js';
import { PAL, makeLevel, D6 } from './levels.js';

const $ = id => document.getElementById(id);
const store = { get(k, d) { try { const v = localStorage.getItem('bb-' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('bb-' + k, JSON.stringify(v)); } catch (e) {} } };
const S = { level: store.get('level', 1), coins: store.get('coins', 300), speed: 1, mode: 'home' };
const COST = { slot: 60, glove: 40, helper: 80 };

// ---------- sound (tiny WebAudio blips) ----------
let AC = null; const snd = (f, d, type, vol) => { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const o = AC.createOscillator(), g = AC.createGain(); o.type = type || 'sine'; o.frequency.value = f; g.gain.value = vol || 0.05; g.gain.exponentialRampToValueAtTime(0.0001, AC.currentTime + d); o.connect(g).connect(AC.destination); o.start(); o.stop(AC.currentTime + d); } catch (e) {} };
let lastPop = 0; const pop = () => { const t = performance.now(); if (t - lastPop < 35) return; lastPop = t; snd(500 + Math.random() * 400, 0.06, 'triangle', 0.03); };

// ---------- three.js scene ----------
const canvas = $('c'), renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(38, 1, 0.1, 400);
scene.add(new THREE.HemisphereLight(0xffffff, 0x8a6a4a, 1.25)); const sun = new THREE.DirectionalLight(0xffffff, 1.5); sun.position.set(6, 12, 9); scene.add(sun);
const model = new THREE.Group(); scene.add(model);
let camD = 30, radius = 8;
// frame the shape in the band between the top bar and the shelf: distance fits the shape, a view offset moves it up
function frameCam() { const w = innerWidth, h = innerHeight, pl = document.getElementById('play'), top = 118, bot = Math.max(top + 120, (pl && pl.offsetHeight ? pl.getBoundingClientRect().top : h * 0.55) - 8), band = bot - top;
  camD = (radius * 1.85 * h / band) / (2 * Math.tan(THREE.MathUtils.degToRad(19))); camera.position.set(0, radius * 0.25, camD); camera.lookAt(0, 0, 0);
  camera.setViewOffset(w, h, 0, h / 2 - (top + bot) / 2, w, h); camera.updateProjectionMatrix(); }
function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); if (window.__lvReady) frameCam(); }
addEventListener('resize', resize); resize();

// bees: striped body (instance colour x white/black stripe texture) + two wings
const stripe = (() => { const c = document.createElement('canvas'); c.width = 4; c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 4, 64); g.fillStyle = '#1b1b1f'; [10, 26, 42].forEach(y => g.fillRect(0, y, 4, 7)); g.fillRect(0, 56, 4, 8); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const MAXB = 500, beeGeo = new THREE.SphereGeometry(0.42, 12, 10); beeGeo.scale(0.9, 1.3, 0.9); beeGeo.rotateX(Math.PI / 2);
const beeMesh = new THREE.InstancedMesh(beeGeo, new THREE.MeshLambertMaterial({ map: stripe }), MAXB); beeMesh.count = 0; beeMesh.frustumCulled = false; scene.add(beeMesh);
const wingGeo = new THREE.CircleGeometry(0.3, 12); wingGeo.scale(1, 0.62, 1); wingGeo.translate(0.3, 0, 0); wingGeo.rotateX(-Math.PI / 2);
const wingMesh = new THREE.InstancedMesh(wingGeo, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.75, side: THREE.DoubleSide, depthWrite: false }), MAXB * 2); wingMesh.count = 0; wingMesh.frustumCulled = false; scene.add(wingMesh);
beeMesh.setColorAt(0, new THREE.Color());
let cubeMesh = null;
const bevel = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 64, 64);
  const gr = g.createLinearGradient(0, 0, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,0.0)'); gr.addColorStop(1, 'rgba(0,0,0,0.10)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  g.strokeStyle = 'rgba(0,0,0,0.30)'; g.lineWidth = 5; g.strokeRect(2.5, 2.5, 59, 59); g.strokeStyle = 'rgba(255,255,255,0.45)'; g.lineWidth = 3; g.beginPath(); g.moveTo(6, 58); g.lineTo(6, 6); g.lineTo(58, 6); g.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
// bee heads, crumbs, the shadow under the shape
const headMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(0.27, 10, 8), new THREE.MeshLambertMaterial({ color: 0x1d1d22 }), MAXB); headMesh.count = 0; headMesh.frustumCulled = false; scene.add(headMesh);
const MAXC = 700, crumbMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(0.3, 0.3, 0.3), new THREE.MeshLambertMaterial(), MAXC); crumbMesh.count = 0; crumbMesh.frustumCulled = false; crumbMesh.setColorAt(0, new THREE.Color()); scene.add(crumbMesh);
const shadow = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 4, 64, 64, 64); gr.addColorStop(0, 'rgba(60,30,10,0.45)'); gr.addColorStop(1, 'rgba(60,30,10,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; scene.add(m); return m; })();
let crumbs = [];
const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), V2 = new THREE.Vector3(), SC = new THREE.Vector3(), COL = new THREE.Color(), UP = new THREE.Vector3(0, 1, 0), FWD = new THREE.Vector3(0, 0, 1);

// ---------- level state ----------
let LV, cubes, grid, alive, reserved, avail, center, columns, slots, nSlots, bees, dying, glove, stuckT, eatenN, ended, extraUsed;
const K = (x, y, z) => ((x + 64) << 14) | ((y + 64) << 7) | (z + 64);
function isExposed(i) { const c = cubes[i]; return D6.some(d => { const j = grid.get(K(c.x + d[0], c.y + d[1], c.z + d[2])); return j === undefined || !alive[j]; }); }
function startLevel() {
  LV = makeLevel(S.level); cubes = LV.cubes; grid = new Map(); cubes.forEach((c, i) => grid.set(K(c.x, c.y, c.z), i));
  alive = cubes.map(() => true); reserved = cubes.map(() => false); avail = {}; LV.colors.forEach(c => avail[c] = new Set());
  cubes.forEach((c, i) => { if (isExposed(i)) avail[c.c].add(i); });
  let mn = [99, 99, 99], mx = [-99, -99, -99]; cubes.forEach(c => { ['x', 'y', 'z'].forEach((k, a) => { mn[a] = Math.min(mn[a], c[k]); mx[a] = Math.max(mx[a], c[k]); }); });
  center = mn.map((v, a) => (v + mx[a]) / 2); const size = Math.max(...mx.map((v, a) => v - mn[a])) + 1;
  if (cubeMesh) { model.remove(cubeMesh); cubeMesh.geometry.dispose(); }
  const g = new THREE.BoxGeometry(0.97, 0.97, 0.97); cubeMesh = new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial({ map: bevel }), cubes.length);
  cubes.forEach((c, i) => { M4.makeTranslation(c.x - center[0], c.y - center[1], c.z - center[2]); cubeMesh.setMatrixAt(i, M4); COL.set(PAL[c.c]); COL.offsetHSL(0, 0, ((c.x * 7 + c.y * 13 + c.z * 5) % 5 - 2) * 0.012); cubeMesh.setColorAt(i, COL); });
  model.add(cubeMesh); model.rotation.set(0.12, 0.5, 0); crumbs = [];
  const minY = Math.min(...cubes.map(c => c.y)) - center[1]; shadow.position.set(0, minY - 0.7, 0); const span = Math.max(mx[0] - mn[0], mx[2] - mn[2]) + 6; shadow.scale.set(span, span, 1);
  radius = cubes.reduce((m, c) => Math.max(m, Math.hypot(c.x - center[0], c.y - center[1], c.z - center[2])), 1) + 0.8;
  columns = LV.columns.map(col => col.map(h => ({ c: h.c, n: h.n, out: 0 }))); nSlots = LV.spec.slots; slots = new Array(6).fill(null);
  bees = []; dying = []; glove = false; stuckT = 0; eatenN = 0; ended = false; extraUsed = false;
  drawShelf(); drawHud(); $('prog').style.width = '0%'; window.__lvReady = 1; frameCam();
}

// ---------- DOM: hives, slots, columns ----------
// a woven skep hive drawn in SVG: five stacked rings, a dark door, a highlight
const RINGS = [[46, 30, 12], [35, 28, 12], [25, 24, 11], [16, 18, 10], [8, 11, 9]];
const SKEP = `<svg viewBox="0 0 64 60" aria-hidden="true">${RINGS.map(([y, w, h]) => `<rect x="${32 - w}" y="${y}" width="${w * 2}" height="${h}" rx="${h / 2}" style="fill:var(--c)" stroke="rgba(0,0,0,.3)" stroke-width="1.4"/><rect x="${34 - w}" y="${y + 1.5}" width="${w * 2 - 6}" height="${h * 0.35}" rx="${h * 0.18}" fill="#fff" opacity=".28"/>`).join('')}<path d="M26 58 v-5 a6 6 0 0 1 12 0 v5z" fill="rgba(0,0,0,.55)"/><ellipse cx="22" cy="20" rx="5" ry="2.5" fill="#fff" opacity=".35"/></svg>`;
const hiveHTML = (h, cls, label) => `<div class="hive ${cls || ''}" style="--c:${h ? PAL[h.c] : '#a3a9b1'}">${SKEP}<b>${label}</b></div>`;
function drawShelf() {
  $('slots').innerHTML = slots.slice(0, 6).map((h, i) => i >= nSlots ? '' : h ? `<div class="slot" data-s="${i}">${hiveHTML(h, 'inslot', h.n + h.out)}</div>` : `<div class="slot empty" data-s="${i}"></div>`).join('');
  $('cols').innerHTML = columns.map((col, ci) => `<div class="col">` + col.slice(0, 4).map((h, k) => {
    const open = k === 0 || glove, hid = k >= 2 && LV.spec.hidden && !glove, cls = k === 0 ? 'top' : hid ? 'mystery' : 'next';
    return `<div class="cell ${open ? 'tap' : ''}" data-c="${ci}" data-k="${k}">${hiveHTML(hid ? null : h, cls + (glove ? ' glow' : ''), hid ? '?' : h.n)}</div>`; }).join('') + `</div>`).join('');
}
function updateSlotNumbers() { document.querySelectorAll('#slots .slot').forEach(el => { const h = slots[+el.dataset.s]; if (h) { const b = el.querySelector('b'), v = h.n + h.out; if (b && b.textContent != v) b.textContent = v; } }); }
$('cols').addEventListener('click', e => { const cell = e.target.closest('.cell'); if (!cell || S.mode !== 'play' || ended) return; const ci = +cell.dataset.c, k = +cell.dataset.k; if (k > 0 && !glove) { shake(cell); return; }
  const free = slots.findIndex((s, i) => i < nSlots && !s); if (free < 0) { shake($('slots')); snd(140, 0.2, 'square', 0.04); return; }
  const h = columns[ci].splice(k, 1)[0]; slots[free] = h; if (glove) { glove = false; }
  snd(660, 0.08, 'triangle', 0.05); stuckT = 0; drawShelf(); });
const shake = el => { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); };
function slotPoint(i) { const el = document.querySelector(`#slots .slot[data-s="${i}"]`); if (!el) return V.set(0, -20, 0); const r = el.getBoundingClientRect();
  V.set(((r.left + r.width / 2) / innerWidth) * 2 - 1, -((r.top + r.height * 0.35) / innerHeight) * 2 + 1, 0.5).unproject(camera).sub(camera.position).normalize();
  return V.multiplyScalar(camD * 0.55).add(camera.position).clone(); }
let TP = new THREE.Vector3(), tpAt = 0; function treePoint() { const now = performance.now(); if (now - tpAt > 500) { tpAt = now; const el = $('tree'), r = el ? el.getBoundingClientRect() : { left: innerWidth / 2, width: 0, top: 0, height: 60 };
  V.set(((r.left + r.width / 2) / innerWidth) * 2 - 1, -((r.top + r.height * 0.75) / innerHeight) * 2 + 1, 0.5).unproject(camera).sub(camera.position).normalize(); TP = V.multiplyScalar(camD * 0.7).add(camera.position).clone(); } return TP; }
function cubeWorld(i, out) { const c = cubes[i]; return out.set(c.x - center[0], c.y - center[1], c.z - center[2]).applyMatrix4(model.matrixWorld); }

// pick an available cube of a colour, favouring ones that face the camera so the eating is visible
function pickCube(col) { const set = avail[col]; if (!set || !set.size) return -1; let best = -1, bs = -1e9, n = 0; const camL = model.worldToLocal(camera.position.clone());
  for (const i of set) { const c = cubes[i]; const s = (c.x - center[0]) * camL.x + (c.y - center[1]) * camL.y + (c.z - center[2]) * camL.z + Math.random() * 20; if (s > bs) { bs = s; best = i; } if (++n > 60) break; }
  return best; }
function launch(h, si, target, col) { reserved[target] = true; avail[cubes[target].c].delete(target); const from = si >= 0 ? slotPoint(si) : V2.set((Math.random() - 0.5) * 10, camD * 0.35, camD * 0.3).clone();
  bees.push({ h, from, t: 0, dur: 0.7 + Math.random() * 0.35, target, col, wob: Math.random() * 6.28, phase: 'go', pos: from.clone() }); if (h) h.out++; }
function eat(i) { alive[i] = false; eatenN++; dying.push({ i, t: 0 }); pop(); if (crumbs.length < MAXC - 3) { const w = cubeWorld(i, new THREE.Vector3()); for (let k = 0; k < 3; k++) crumbs.push({ p: w.clone(), v: new THREE.Vector3((Math.random() - 0.5) * 6, Math.random() * 4 + 1, (Math.random() - 0.5) * 6), t: 0, c: cubes[i].c }); }
  const c = cubes[i]; D6.forEach(d => { const j = grid.get(K(c.x + d[0], c.y + d[1], c.z + d[2])); if (j !== undefined && alive[j] && !reserved[j]) avail[cubes[j].c].add(j); }); }

// helper bee power-up: eats any colour; take the eaten count off the deepest hive of that colour so the level still balances
function deduct(col) { for (let ci = 0; ci < columns.length; ci++) for (let k = columns[ci].length - 1; k >= 1; k--) { const h = columns[ci][k]; if (h.c === col && h.n > 0) { h.n--; if (h.n <= 0) columns[ci].splice(k, 1); return true; } }
  for (let ci = 0; ci < columns.length; ci++) { const h = columns[ci][0]; if (h && h.c === col && h.n > 0) { h.n--; if (h.n <= 0) columns[ci].splice(0, 1); return true; } }
  for (let s = 0; s < 6; s++) { const h = slots[s]; if (h && h.c === col && h.n > 0) { h.n--; return true; } } return false; }
function helper() { let sent = 0; const cols = LV.colors.filter(c => avail[c].size); for (let k = 0; k < 18 && cols.length; k++) { const col = cols[k % cols.length], i = pickCube(col); if (i < 0) continue; if (!deduct(col)) continue; launch(null, -1, i, col); sent++; } drawShelf(); return sent; }

// ---------- main loop ----------
let last = performance.now(), cool = new Array(6).fill(0), drag = null, spin = 0.25;
function frame(now) { requestAnimationFrame(frame); const raw = Math.min(0.05, (now - last) / 1000); last = now; if (S.mode !== 'play' || !LV) { renderer.render(scene, camera); return; }
  const dt = raw * S.speed;
  if (!drag) model.rotation.y += raw * spin; model.updateMatrixWorld();
  // send bees
  for (let s = 0; s < nSlots; s++) { const h = slots[s]; if (!h) continue; cool[s] -= dt; if (h.n > 0 && cool[s] <= 0) { const i = pickCube(h.c); if (i >= 0) { h.n--; launch(h, s, i, h.c); cool[s] = 0.05; } }
    if (h.n <= 0 && h.out <= 0) { slots[s] = null; drawShelf(); snd(880, 0.12, 'sine', 0.05); } }
  updateSlotNumbers();
  // fly bees
  let nb = 0, nw = 0; const flap = Math.sin(now * 0.06);
  for (let b = bees.length - 1; b >= 0; b--) { const B = bees[b]; B.t += dt / B.dur;
    if (B.phase === 'go') { const end = cubeWorld(B.target, V2); const t = Math.min(1, B.t), e = t * t * (3 - 2 * t);
      V.copy(B.from).lerp(end, e); V.y += Math.sin(t * Math.PI) * 2.2; V.x += Math.sin(t * 9 + B.wob) * 0.35 * (1 - t);
      if (t >= 1) { eat(B.target); if (B.h) B.h.out--; B.phase = 'away'; B.t = 0; B.dur = 1.3 + Math.random() * 0.5; B.from = end.clone(); B.a0 = Math.atan2(end.z, end.x); B.r0 = Math.hypot(end.x, end.z) + 1.2; B.y0 = end.y; } }
    else { const t = B.t; if (t >= 1) { bees.splice(b, 1); continue; }
      if (t < 0.55) { const a = B.a0 + t * 4.5 * (B.wob > 3 ? 1 : -1); V.set(Math.cos(a) * B.r0, B.y0 + Math.sin(t * 12 + B.wob) * 0.6, Math.sin(a) * B.r0); if (!B.mid) B.mid = new THREE.Vector3(); B.mid.copy(V); }
      else { const u = (t - 0.55) / 0.45, e = u * u; V.copy(B.mid).lerp(treePoint(), e); } }
    const prev = B.pos.clone(); B.pos.copy(V); const dir = V2.copy(B.pos).sub(prev); if (dir.lengthSq() > 1e-6) Q.setFromUnitVectors(FWD, dir.normalize());
    const s = B.phase === 'away' && B.t > 0.85 ? (1 - B.t) / 0.15 : 1; SC.set(s, s, s); M4.compose(B.pos, Q, SC); if (nb < MAXB) { beeMesh.setMatrixAt(nb, M4); COL.set(PAL[B.col]); beeMesh.setColorAt(nb, COL); M4.compose(V2.copy(FWD).applyQuaternion(Q).multiplyScalar(0.46 * s).add(B.pos), Q, SC); headMesh.setMatrixAt(nb, M4); nb++;
      for (const sd of [-1, 1]) { const wq = Q.clone().multiply(new THREE.Quaternion().setFromAxisAngle(FWD, sd * (0.5 + flap * 0.6))); const wm = new THREE.Matrix4().compose(V.copy(B.pos).addScaledVector(UP.clone().applyQuaternion(Q), 0.22 * s), wq, new THREE.Vector3(sd * s, s, s)); wingMesh.setMatrixAt(nw++, wm); } } }
  beeMesh.count = nb; headMesh.count = nb; headMesh.instanceMatrix.needsUpdate = true; wingMesh.count = nw;
  let nc = 0; for (let k = crumbs.length - 1; k >= 0; k--) { const C = crumbs[k]; C.t += dt; if (C.t > 0.9) { crumbs.splice(k, 1); continue; } C.v.y -= 14 * dt; C.p.addScaledVector(C.v, dt); const s = 1 - C.t / 0.9; M4.makeScale(s, s, s).setPosition(C.p); crumbMesh.setMatrixAt(nc, M4); COL.set(PAL[C.c]); crumbMesh.setColorAt(nc, COL); nc++; }
  crumbMesh.count = nc; crumbMesh.instanceMatrix.needsUpdate = true; if (crumbMesh.instanceColor) crumbMesh.instanceColor.needsUpdate = true; beeMesh.instanceMatrix.needsUpdate = true; if (beeMesh.instanceColor) beeMesh.instanceColor.needsUpdate = true; wingMesh.instanceMatrix.needsUpdate = true;
  // eaten cubes pop and vanish
  for (let d = dying.length - 1; d >= 0; d--) { const D = dying[d]; D.t += dt * 6; const c = cubes[D.i], s = D.t < 0.4 ? 1 + D.t * 0.6 : Math.max(0, 1.24 * (1 - (D.t - 0.4) / 0.6));
    M4.makeScale(s, s, s).setPosition(c.x - center[0], c.y - center[1], c.z - center[2]); cubeMesh.setMatrixAt(D.i, M4); if (D.t >= 1) { M4.makeScale(0, 0, 0); cubeMesh.setMatrixAt(D.i, M4); dying.splice(d, 1); } }
  cubeMesh.instanceMatrix.needsUpdate = true; $('prog').style.width = (100 * eatenN / LV.total).toFixed(1) + '%';
  // win / stuck
  if (!ended && eatenN >= LV.total && !dying.length) { ended = true; setTimeout(win, 500); }
  const full = slots.slice(0, nSlots).every(Boolean), canEat = slots.some(h => h && h.n > 0 && avail[h.c].size);
  if (!ended && full && !canEat && !bees.length) { stuckT += raw; if (stuckT > 1.2) { ended = true; lose(); } } else stuckT = 0;
  renderer.render(scene, camera);
}
requestAnimationFrame(frame);

// drag to spin the model
canvas.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY }; canvas.setPointerCapture(e.pointerId); });
canvas.addEventListener('pointermove', e => { if (!drag) return; model.rotation.y += (e.clientX - drag.x) * 0.01; model.rotation.x = Math.max(-0.9, Math.min(0.9, model.rotation.x + (e.clientY - drag.y) * 0.006)); drag = { x: e.clientX, y: e.clientY }; });
addEventListener('pointerup', () => { drag = null; });

// ---------- HUD, power-ups, popups ----------
function drawHud() { $('lvl').textContent = 'Level ' + S.level; document.querySelectorAll('.coins b').forEach(b => b.textContent = S.coins); $('potL').textContent = S.level; $('speed').classList.toggle('on', S.speed > 1);
  $('pSlot').classList.toggle('used', !!extraUsed); }
function spend(n) { if (S.coins < n) { popup('Not enough coins', `You need ${n} coins. Win levels to earn more.`, [['OK', closePop]]); return false; } S.coins -= n; store.set('coins', S.coins); drawHud(); return true; }
$('speed').onclick = () => { S.speed = S.speed > 1 ? 1 : 2; drawHud(); };
$('pSlot').onclick = () => { if (ended || extraUsed) return; if (!spend(COST.slot)) return; extraUsed = true; nSlots = 6; drawShelf(); drawHud(); snd(990, 0.15); };
$('pGlove').onclick = () => { if (ended || glove) return; if (!spend(COST.glove)) return; glove = true; drawShelf(); toast('Pick any hive'); };
$('pHelp').onclick = () => { if (ended) return; if (!LV.colors.some(c => avail[c].size)) return; if (!spend(COST.helper)) return; helper(); toast('Helper bees!'); };
$('pMenu').onclick = () => popup('Paused', 'Back to the home screen or restart this level?', [['Restart', () => { closePop(); startLevel(); }], ['Home', () => { closePop(); home(); }], ['Keep playing', closePop]]);
function toast(t) { const el = $('toast'); el.textContent = t; el.classList.remove('show'); void el.offsetWidth; el.classList.add('show'); }
function popup(h, t, btns) { $('popH').textContent = h; $('popT').innerHTML = t; $('popB').innerHTML = ''; btns.forEach(([l, f, cls]) => { const b = document.createElement('button'); b.className = 'btn ' + (cls || ''); b.textContent = l; b.onclick = f; $('popB').appendChild(b); }); $('pop').classList.add('show'); }
function closePop() { $('pop').classList.remove('show'); }
function win() { const prize = 25 + Math.min(25, S.level); S.coins += prize; S.level++; store.set('coins', S.coins); store.set('level', S.level); snd(660, 0.15); setTimeout(() => snd(990, 0.25), 150);
  popup('Level complete!', `The bees ate every block. <b>+${prize}</b> coins.`, [['Next level', () => { closePop(); startLevel(); }, 'go'], ['Home', () => { closePop(); home(); }]]); }
function lose() { snd(160, 0.4, 'sawtooth', 0.04); const btns = []; if (!extraUsed) btns.push([`+1 spot (${COST.slot} coins)`, () => { if (S.coins < COST.slot) return; closePop(); ended = false; S.coins -= COST.slot; store.set('coins', S.coins); extraUsed = true; nSlots = 6; drawShelf(); drawHud(); }, 'go']);
  btns.push(['Try again', () => { closePop(); startLevel(); }]); popup('Out of room!', 'Every spot holds a hive with nothing to eat. Tip: before you tap, check that its colour is showing on the outside.', btns); }
function home() { S.mode = 'home'; document.body.dataset.mode = 'home'; drawHud(); }
function play() { snd(520, 0.1); S.mode = 'play'; document.body.dataset.mode = 'play'; startLevel();
  if (!store.get('howto', 0)) { store.set('howto', 1); howto(); } }
function howto() { popup('How to play', `<ol><li><b>Tap a hive</b> at the top of a row. It moves up to a spot.</li><li>Its <b>bees fly out and eat blocks of their colour</b> that are on the outside.</li><li>When a hive is empty it leaves and frees the spot.</li><li><b>Don't fill all 5 spots</b> with hives that have nothing to eat.</li><li>Gray <b>?</b> hives show their colour when they reach the top.</li></ol><div class="pw">✚ extra spot · ✋ pick any hive · 🐝 helper bees eat any colour · 2x faster · drag the shape to spin it</div>`, [['Got it', closePop, 'go']]); }
$('playBtn').onclick = play; $('helpBtn').onclick = howto;
window.__bb = { S, startLevel, play, get: () => ({ LV, slots, columns, bees, eatenN, ended, nSlots }), tap: (ci, k) => { const el = document.querySelector(`.cell[data-c="${ci}"][data-k="${k || 0}"]`); if (el) el.click(); } };
home();

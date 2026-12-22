// FRONTIER CRAPS · LIVE — 3D table (Dec 21 2026). Source; build with:  esbuild craps.src.js --bundle --minify --format=iife --outfile=craps.js
// (three + cannon-es from npm, see HANDOFF). Steve: "Build me a craps game with the thrower grabs and throws" → "Live craps" → "Need the whole
// table. Dice real" → "Turn phone sideways". Landscape: the whole table seen from the players' rail, her camera on top (stickman calls),
// real 3D dice thrown with physics. The server rolls (/casino/crt); the throw is simulated ahead, then the dice faces are set so the
// die that ends on top shows the server's number. Play money only until David Solis clears craps for cash.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import * as CANNON from 'cannon-es';
import CR from './craps-rules.js'; // a copy of server/casino-craps.js (LONE-STAR-LINKS) for FREE PLAY; keep the two in step

const API = location.hostname === 'localhost' || location.hostname.endsWith('.local') ? (window.__API || '') : 'https://games-server-g12o.onrender.com';
const $ = id => document.getElementById(id), sleep = ms => new Promise(r => setTimeout(r, ms));
const fmt = c => '$' + (c / 100).toLocaleString(undefined, { minimumFractionDigits: c % 100 ? 2 : 0, maximumFractionDigits: 2 });
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const CASH = localStorage.getItem('sg-mode') === 'cash';
const st = { free: false, t: localStorage.getItem('sg-t') || '', code: '', v: null, ver: 0, me: -1, mine: {}, chip: 500, sendT: 0, sending: false, rolling: false, lastN: -1 };

// ---------------------------------------------------------------- the layout (felt texture, 2048 x 900 px)
const W = 2048, H = 900, FW = 4.2, FH = FW * H / W;   // felt size in world units
const REG = [];   // {k, x, y, w, h, end}  end: 0 = left (mine), 1 = right (friends), 2 = center
function reg(k, x, y, w, h, end, label) { REG.push({ k, x, y, w, h, end, label }); }
const NUMS = [4, 5, 6, 8, 9, 10];
for (const end of [0, 1]) { const X = (x, w) => end ? W - x - w : x;
  reg('dc', X(110, 90), 40, 90, 170, end); NUMS.forEach((n, i) => reg('p' + n, X(200 + i * 98, 98), 40, 98, 170, end));
  reg('come', X(110, 678), 220, 678, 160, end); reg('field', X(110, 678), 390, 678, 140, end); reg('dp', X(110, 678), 540, 678, 70, end);
  reg('pass', X(110, 678), 620, 678, 140, end); reg('pass', X(30, 70), 40, 70, 720, end); }
reg('any7', 830, 40, 388, 70, 2); reg('h6', 830, 120, 194, 140, 2); reg('h10', 1024, 120, 194, 140, 2); reg('h8', 830, 260, 194, 140, 2); reg('h4', 1024, 260, 194, 140, 2);
reg('two', 830, 410, 129, 110, 2); reg('three', 959, 410, 130, 110, 2); reg('twelve', 1089, 410, 129, 110, 2); reg('yo', 830, 530, 388, 110, 2); reg('anyc', 830, 650, 388, 110, 2);

function pipsOn(c, cx, cy, s, n, col) { const P = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
  c.fillStyle = '#c4141e'; c.strokeStyle = col; c.lineWidth = 2; rr(c, cx - s / 2, cy - s / 2, s, s, s * .18); c.fill(); c.stroke(); c.fillStyle = '#fff'; for (const [a, b] of P[n]) { c.beginPath(); c.arc(cx + a * s * .27, cy + b * s * .27, s * .09, 0, 7); c.fill(); } }
function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function drawFelt() { const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
  const g = c.createRadialGradient(W / 2, H * .45, 100, W / 2, H / 2, W * .62); g.addColorStop(0, '#1a8a4c'); g.addColorStop(.7, '#0f6a38'); g.addColorStop(1, '#0a4d28'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  const id = c.getImageData(0, 0, W, H), d = id.data; for (let i = 0; i < d.length; i += 4) { const n = (Math.random() - .5) * 14; d[i] += n; d[i + 1] += n; d[i + 2] += n; } c.putImageData(id, 0, 0); // felt grain
  const LINE = '#f4e6bd', GOLD = '#f0c860', txt = (s, x, y, px, col, f) => { c.fillStyle = col || LINE; c.font = (f || 'italic 700 ') + px + 'px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y); };
  c.lineWidth = 5; c.strokeStyle = LINE; c.lineJoin = 'round';
  for (const r of REG) { if (r.k === 'pass' && r.w === 70) continue; c.strokeRect(r.x, r.y, r.w, r.h); }
  // the Pass Line wraps around the end: one outline
  for (const end of [0, 1]) { const X = x => end ? W - x : x; c.beginPath(); c.moveTo(X(788), 760); c.lineTo(X(30), 760); c.lineTo(X(30), 40); c.lineTo(X(100), 40); c.lineTo(X(100), 620); c.lineTo(X(788), 620); c.stroke();
    c.save(); c.translate(X(65), 330); c.rotate(end ? Math.PI / 2 : -Math.PI / 2); txt('PASS LINE', 0, 0, 44, LINE); c.restore(); }
  for (const r of REG) { const cx = r.x + r.w / 2, cy = r.y + r.h / 2;
    if (r.k[0] === 'p' && r.k !== 'pass' && r.end !== 2) { const n = +r.k.slice(1); txt(n === 6 ? 'SIX' : n === 9 ? 'NINE' : String(n), cx, cy - 18, n === 6 || n === 9 ? 34 : 70, LINE, '900 '); txt(n === 6 || n === 8 ? '7 to 6' : n === 5 || n === 9 ? '7 to 5' : '9 to 5', cx, cy + 50, 22, GOLD, '700 '); }
    if (r.k === 'come') txt('COME', cx, cy, 104, '#ff4a4a', 'italic 900 ');
    if (r.k === 'dc') { c.save(); c.translate(cx, cy); c.rotate(r.end ? Math.PI / 2 : -Math.PI / 2); txt("DON'T COME", 0, -14, 30, LINE); txt('BAR ⚀⚀', 0, 22, 26, LINE); c.restore(); }
    if (r.k === 'field') { txt('2 · 3 · 4 · 9 · 10 · 11 · 12', cx, cy - 22, 52, LINE, '900 '); txt('FIELD', cx, cy + 38, 54, GOLD, 'italic 900 '); for (const [s, dx] of [['2', -268], ['12', 278]]) { c.beginPath(); c.arc(cx + dx, cy - 22, 36, 0, 7); c.strokeStyle = GOLD; c.lineWidth = 4; c.stroke(); } c.strokeStyle = LINE; c.lineWidth = 5; txt('pays double', cx - 200, cy + 44, 20, GOLD); txt('pays triple', cx + 200, cy + 44, 20, GOLD); }
    if (r.k === 'dp') txt("DON'T PASS BAR  ⚀⚀", cx, cy + 2, 38, LINE);
    if (r.k === 'pass' && r.w > 100) txt('PASS LINE', cx, cy, 92, LINE, 'italic 900 '); }
  // center: proposition bets
  c.strokeStyle = GOLD; c.lineWidth = 6; c.strokeRect(822, 32, 404, 736); c.strokeStyle = LINE; c.lineWidth = 4;
  txt('SEVEN  4 to 1', 1024, 75, 40, '#ff5a5a', '900 ');
  for (const [k, n, pay] of [['h6', 3, '9 to 1'], ['h10', 5, '7 to 1'], ['h8', 4, '9 to 1'], ['h4', 2, '7 to 1']]) { const r = REG.find(q => q.k === k); pipsOn(c, r.x + r.w / 2 - 30, r.y + 56, 50, n, '#000'); pipsOn(c, r.x + r.w / 2 + 30, r.y + 56, 50, n, '#000'); txt(pay, r.x + r.w / 2, r.y + 112, 26, GOLD, '700 '); }
  for (const [k, a, b, pay] of [['two', 1, 1, '30 to 1'], ['three', 1, 2, '15 to 1'], ['twelve', 6, 6, '30 to 1']]) { const r = REG.find(q => q.k === k); pipsOn(c, r.x + r.w / 2 - 24, r.y + 42, 40, a, '#000'); pipsOn(c, r.x + r.w / 2 + 24, r.y + 42, 40, b, '#000'); txt(pay, r.x + r.w / 2, r.y + 88, 22, GOLD, '700 '); }
  { const r = REG.find(q => q.k === 'yo'); pipsOn(c, r.x + 70, r.y + 55, 48, 5, '#000'); pipsOn(c, r.x + 124, r.y + 55, 48, 6, '#000'); txt('YO 11', r.x + 250, r.y + 40, 44, LINE, 'italic 900 '); txt('15 to 1', r.x + 250, r.y + 82, 24, GOLD, '700 '); }
  { const r = REG.find(q => q.k === 'anyc'); txt('ANY CRAPS  7 to 1', r.x + r.w / 2, r.y + r.h / 2, 40, '#ff5a5a', '900 '); }
  txt('FRONTIER CRAPS', 1024, 835, 40, GOLD, 'italic 900 '); txt('Frontier Casino · play money', 420, 835, 26, 'rgba(244,230,189,.7)'); txt('Frontier Casino · play money', W - 420, 835, 26, 'rgba(244,230,189,.7)');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; return tex; }
const pxToWorld = (x, y) => new THREE.Vector3((x / W - .5) * FW, 0, (y / H - .5) * FH);
const center = r => pxToWorld(r.x + r.w / 2, r.y + r.h / 2);

// ---------------------------------------------------------------- the scene
const canvas = $('gl'), renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(2, devicePixelRatio)); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
const scene = new THREE.Scene(); scene.background = new THREE.Color('#07040a');
const camera = new THREE.PerspectiveCamera(34, 2, .1, 50);
scene.add(new THREE.HemisphereLight('#fff6e0', '#1a0f08', .9));
const key = new THREE.DirectionalLight('#fff1d6', 2.2); key.position.set(-1.2, 5, 2.4); key.castShadow = true; key.shadow.mapSize.set(1024, 512);
Object.assign(key.shadow.camera, { left: -2.6, right: 2.6, top: 1.6, bottom: -1.6, near: 1, far: 10 }); key.shadow.bias = -.0005; scene.add(key);
const spot = new THREE.PointLight('#ffcf80', 1.2, 8); spot.position.set(0, 2.2, -1.6); scene.add(spot);
const felt = new THREE.Mesh(new THREE.PlaneGeometry(FW, FH), new THREE.MeshStandardMaterial({ map: drawFelt(), roughness: .95 })); felt.rotation.x = -Math.PI / 2; felt.receiveShadow = true; scene.add(felt);
// the tub wall with pyramid rubber, the padded rail and the wood trim
function pyramidTex() { const cv = document.createElement('canvas'); cv.width = 256; cv.height = 64; const c = cv.getContext('2d'); c.fillStyle = '#1b1b1d'; c.fillRect(0, 0, 256, 64);
  for (let x = 0; x < 256; x += 16) for (let y = 0; y < 64; y += 16) { const g = c.createLinearGradient(x, y, x + 16, y + 16); g.addColorStop(0, '#4a4a50'); g.addColorStop(.5, '#26262a'); g.addColorStop(1, '#0c0c0e'); c.fillStyle = g; c.beginPath(); c.moveTo(x + 8, y + 1); c.lineTo(x + 15, y + 8); c.lineTo(x + 8, y + 15); c.lineTo(x + 1, y + 8); c.fill(); }
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t; }
const WALL_H = .16, pt = pyramidTex();
for (const [w, x, z, ry] of [[FW, 0, -FH / 2, 0], [FW, 0, FH / 2, Math.PI], [FH, -FW / 2, 0, Math.PI / 2], [FH, FW / 2, 0, -Math.PI / 2]]) { const t = pt.clone(); t.needsUpdate = true; t.repeat.set(w / .16 / 4, 1);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, WALL_H), new THREE.MeshStandardMaterial({ map: t, roughness: .7 })); m.position.set(x, WALL_H / 2, z); m.rotation.y = ry; m.receiveShadow = true; scene.add(m); }
function ring(w, h, r, iw, ih, ir, depth, y, mat, bevel) { const s = new THREE.Shape(), hole = new THREE.Path(); const R = (p, x, y, w, h, r) => { p.moveTo(x + r, y); p.lineTo(x + w - r, y); p.quadraticCurveTo(x + w, y, x + w, y + r); p.lineTo(x + w, y + h - r); p.quadraticCurveTo(x + w, y + h, x + w - r, y + h); p.lineTo(x + r, y + h); p.quadraticCurveTo(x, y + h, x, y + h - r); p.lineTo(x, y + r); p.quadraticCurveTo(x, y, x + r, y); };
  R(s, -w / 2, -h / 2, w, h, r); R(hole, -iw / 2, -ih / 2, iw, ih, ir); s.holes.push(hole);
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: !!bevel, bevelThickness: bevel || 0, bevelSize: bevel || 0, bevelSegments: 6, curveSegments: 20 }); const m = new THREE.Mesh(g, mat); m.rotation.x = -Math.PI / 2; m.position.y = y; m.castShadow = true; m.receiveShadow = true; scene.add(m); return m; }
ring(FW + .7, FH + .7, .42, FW + .02, FH + .02, .04, .1, WALL_H - .02, new THREE.MeshStandardMaterial({ color: '#2a1408', roughness: .45, metalness: .1 }), .045);   // padded leather rail
ring(FW + .86, FH + .86, .48, FW + .66, FH + .66, .4, .05, WALL_H - .07, new THREE.MeshStandardMaterial({ color: '#6b3a16', roughness: .35, metalness: .15 }), .02);   // wood trim
ring(FW + .9, FH + .9, .5, FW - .2, FH - .2, .1, .9, -.85, new THREE.MeshStandardMaterial({ color: '#120a06', roughness: .9 }), 0); // the tub body
const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshStandardMaterial({ color: '#050307', roughness: 1 })); floor.rotation.x = -Math.PI / 2; floor.position.y = -.9; scene.add(floor);

// camera: from the players' rail, the whole table in frame, room on top for her camera
function fit() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h;
  const land = w >= h, A = w / h; // fit the felt plus a little rail to the width; leave the top third for her camera
  camera.fov = land ? 34 : 46; const pitch = land ? .98 : .9, dist = (FW + .75) / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * A) + .9;
  camera.position.set(0, dist * Math.sin(pitch), dist * Math.cos(pitch) - .1); camera.lookAt(0, 0, land ? -.5 : -.1);
  camera.updateProjectionMatrix(); $('rot').style.display = !land && w < 700 ? 'flex' : 'none'; }
addEventListener('resize', fit); fit();

// ---------------------------------------------------------------- dice: rounded cubes, red with white pips, faces set per throw
const FACE_TEX = {}; for (let n = 1; n <= 6; n++) { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d'); c.fillStyle = '#b8000f'; c.fillRect(0, 0, 128, 128);
  const g = c.createRadialGradient(46, 40, 6, 64, 64, 90); g.addColorStop(0, 'rgba(255,120,120,.35)'); g.addColorStop(1, 'rgba(60,0,0,.25)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128);
  const P = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] }[n];
  for (const [a, b] of P) { c.fillStyle = '#ddd'; c.beginPath(); c.arc(64 + a * 33, 64 + b * 33, 12, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(63 + a * 33, 63 + b * 33, 10, 0, 7); c.fill(); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; FACE_TEX[n] = t; }
const DS = .16;   // die size (bigger than life so it reads on a phone)
const dieGeo = new RoundedBoxGeometry(DS, DS, DS, 4, DS * .14);
function dieMats(map) { return map.map(n => new THREE.MeshPhysicalMaterial({ map: FACE_TEX[n], roughness: .18, clearcoat: 1, clearcoatRoughness: .08, sheen: 0 })); }
const BASE = [3, 4, 5, 2, 1, 6]; // +x -x +y -y +z -z  (opposites add to 7)
const dice = [0, 1].map(() => { const m = new THREE.Mesh(dieGeo, dieMats(BASE)); m.castShadow = true; scene.add(m); return m; });
function setFaces(m, map) { m.material.forEach((mt, i) => { mt.map = FACE_TEX[map[i]]; mt.needsUpdate = true; }); m.userData.map = map; }
dice.forEach(d => setFaces(d, BASE));
const AX = [new THREE.Vector3(1, 0, 0), new THREE.Vector3(-1, 0, 0), new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, -1, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 0, -1)];
function topFace(q) { let best = 0, bi = 0; AX.forEach((a, i) => { const y = a.clone().applyQuaternion(q).y; if (y > best) { best = y; bi = i; } }); return { i: bi, flat: best }; }
function mapFor(ti, want) { const map = Array(6); map[ti] = want; map[ti ^ 1] = 7 - want;
  const rest = [1, 2, 3, 4, 5, 6].filter(n => n !== want && n !== 7 - want).filter(n => n < 7 - n); // the two other pairs, small face first
  [0, 2, 4].filter(x => x !== (ti & ~1)).forEach((x, j) => { map[x] = rest[j]; map[x + 1] = 7 - rest[j]; }); return map; }
// resting spot: the dice wait in the boat at the near center rail
const BOAT = pxToWorld(1024, 835);
function restDice() { dice.forEach((d, i) => { d.position.set(BOAT.x + (i ? .1 : -.1), DS / 2, BOAT.z - .02); d.quaternion.setFromEuler(new THREE.Euler(0, i ? .3 : -.2, 0)); }); }
restDice();

// physics: the throw is simulated first (fixed steps), the frames are played back
function simulate(p0, v0) { const world = new CANNON.World({ gravity: new CANNON.Vec3(0, -14, 0) }); world.allowSleep = false;
  const mFelt = new CANNON.Material('felt'), mDie = new CANNON.Material('die'), mWall = new CANNON.Material('wall');
  world.addContactMaterial(new CANNON.ContactMaterial(mFelt, mDie, { friction: .32, restitution: .35 })); world.addContactMaterial(new CANNON.ContactMaterial(mWall, mDie, { friction: .1, restitution: .62 })); world.addContactMaterial(new CANNON.ContactMaterial(mDie, mDie, { friction: .2, restitution: .5 }));
  const ground = new CANNON.Body({ mass: 0, material: mFelt, shape: new CANNON.Plane() }); ground.quaternion.setFromEuler(-Math.PI / 2, 0, 0); world.addBody(ground);
  let hitBack = false; const T = .5;
  const walls = [[0, -FH / 2 - T, FW / 2 + T, T, 'back'], [0, FH / 2 + T, FW / 2 + T, T], [-FW / 2 - T, 0, T, FH / 2 + T], [FW / 2 + T, 0, T, FH / 2 + T]];
  for (const [x, z, hx, hz, tag] of walls) { const b = new CANNON.Body({ mass: 0, material: mWall, shape: new CANNON.Box(new CANNON.Vec3(hx, 1, hz)) }); b.position.set(x, 1 - .02, z); if (tag) b.addEventListener('collide', () => { hitBack = true; }); world.addBody(b); }
  const bodies = [0, 1].map(i => { const b = new CANNON.Body({ mass: 1, material: mDie, shape: new CANNON.Box(new CANNON.Vec3(DS / 2, DS / 2, DS / 2)), linearDamping: .12, angularDamping: .12 });
    b.position.set(p0[i].x, p0[i].y, p0[i].z); b.quaternion.set(...p0[i].q); b.velocity.set(v0[i].x, v0[i].y, v0[i].z); b.angularVelocity.set(...v0[i].w); world.addBody(b); return b; });
  const frames = []; let calm = 0;
  for (let s = 0; s < 120 * 6; s++) { world.step(1 / 120); if (s % 2 === 0) frames.push(bodies.map(b => [b.position.x, b.position.y, b.position.z, b.quaternion.x, b.quaternion.y, b.quaternion.z, b.quaternion.w]));
    const still = bodies.every(b => b.velocity.length() < .03 && b.angularVelocity.length() < .08); calm = still ? calm + 1 : 0; if (calm > 30 && hitBack) break; }
  const tops = bodies.map(b => topFace(new THREE.Quaternion(b.quaternion.x, b.quaternion.y, b.quaternion.z, b.quaternion.w)));
  const seen = bodies.every(b => b.position.z < FH / 2 - .4 && Math.abs(b.position.x) < FW / 2 - .15); // stops where the rail doesn't hide it
  return { frames, tops, hitBack, flat: tops.every(t => t.flat > .96) && seen }; }
function planThrow(pos, vel) { // re-roll the physics (not the numbers) until both dice hit the back wall and lie flat
  for (let k = 0; k < 14; k++) { const p0 = pos.map((p, i) => ({ x: p.x, y: p.y, z: p.z, q: new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.random() * 6, Math.random() * 6, Math.random() * 6)).toArray() }));
    const v0 = [0, 1].map(i => ({ x: vel.x * (1 + (i ? .06 : -.06)) + (Math.random() - .5) * .3, y: vel.y, z: vel.z * (1 + (i ? -.04 : .04)) * (1 + k * .06), w: [(Math.random() - .5) * 40, (Math.random() - .5) * 40, (Math.random() - .5) * 40] }));
    const r = simulate(p0, v0); if (r.hitBack && r.flat) return r; if (k === 13) return r; } }
let play = null;   // {frames, i, done}
function playThrow(plan) { return new Promise(res => { play = { plan, i: 0, res, t0: performance.now() }; }); }

// ---------------------------------------------------------------- chips and pucks on the felt
const chipGroup = new THREE.Group(); scene.add(chipGroup);
const CHIPCOL = [[10000, '#111', '#e9c56a'], [2500, '#138a3a', '#fff'], [500, '#c8141e', '#fff'], [100, '#e9e9e9', '#1c62d6']];
const chipTexCache = {};
function chipTex(amt, base, edge) { const k = amt + base; if (chipTexCache[k]) return chipTexCache[k]; const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d');
  c.fillStyle = base; c.beginPath(); c.arc(64, 64, 63, 0, 7); c.fill(); c.strokeStyle = edge; c.lineWidth = 12; c.setLineDash([16, 14]); c.beginPath(); c.arc(64, 64, 56, 0, 7); c.stroke(); c.setLineDash([]);
  c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.arc(64, 64, 38, 0, 7); c.fill(); c.fillStyle = '#111'; c.font = '900 ' + (fmt(amt).length > 4 ? 26 : 32) + 'px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(fmt(amt), 64, 66);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return chipTexCache[k] = t; }
function chip(amt, pos, small) { const [, base, edge] = CHIPCOL.find(c => amt >= c[0]) || CHIPCOL[3]; const r = small ? .045 : .07, h = small ? .02 : .028 + Math.min(.05, Math.log10(amt / 100 + 1) * .02);
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 28), [new THREE.MeshStandardMaterial({ color: base, roughness: .5 }), new THREE.MeshStandardMaterial({ map: small ? null : chipTex(amt, base, edge), color: small ? '#e9c56a' : '#fff', roughness: .5 }), new THREE.MeshStandardMaterial({ color: base })]);
  m.position.set(pos.x, h / 2 + .001, pos.z); m.castShadow = true; chipGroup.add(m); return m; }
function puck(on, pos) { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d'); c.fillStyle = on ? '#fff' : '#111'; c.beginPath(); c.arc(64, 64, 63, 0, 7); c.fill(); c.fillStyle = on ? '#111' : '#fff'; c.font = '900 46px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(on ? 'ON' : 'OFF', 64, 66);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, .03, 32), [new THREE.MeshStandardMaterial({ color: on ? '#eee' : '#111' }), new THREE.MeshStandardMaterial({ map: t }), new THREE.MeshStandardMaterial()]); m.position.set(pos.x, .016, pos.z); m.castShadow = true; chipGroup.add(m); }
const spotOf = (k, end) => REG.find(r => r.k === k && r.w > 100 && (r.end === end || r.end === 2)) || REG.find(r => r.k === k);
function drawChips() { chipGroup.children.slice().forEach(m => { chipGroup.remove(m); m.geometry.dispose(); }); if (!st.v) return;
  for (const [k, v] of Object.entries(st.mine)) { if (!v) continue; let r, off = new THREE.Vector3();
    const nb = /^[codl](\d+)$/.exec(k); if (nb) { r = spotOf('p' + nb[1], 0); off.set({ c: -.035, o: .055, d: -.035, l: .055 }[k[0]], 0, k[0] === 'c' || k[0] === 'o' ? -.075 : .005); } else if (k === 'podds') { r = spotOf('pass', 0); off.set(.16, 0, -.07); } else if (k === 'dodds') { r = spotOf('dp', 0); off.set(.16, 0, 0); } else r = spotOf(k, 0);
    if (!r) continue; const p = center(r).add(off); if (/^p\d+$/.test(k)) p.z += .1; chip(v, p); }
  // friends: small gold chips on the far end, one per bet
  st.v.seats.forEach((s, i) => { if (!s || i === st.me) return; let j = 0; for (const k of Object.keys(s.bets || {})) { const kk = /^[codl]\d+$/.test(k) ? 'p' + k.slice(1) : k === 'podds' ? 'pass' : k === 'dodds' ? 'dp' : k; const r = spotOf(kk, 1); if (!r) continue; const p = center(r); p.x += ((i * 3 + j++) % 5 - 2) * .05; p.z += .05; chip(100, p, true); } });
  const P = st.v.point; for (const end of [0, 1]) { if (P) puck(true, center(spotOf('p' + P, end)).add(new THREE.Vector3(0, 0, -.16))); else { const r = spotOf('p4', end); puck(false, center(r).add(new THREE.Vector3(end ? .2 : -.2, 0, 0)).setX(end ? (FW / 2 - .12) : (-FW / 2 + .12)).setZ(center(r).z - .05)); } } }
// win / lose glow on a spot
const glows = [];
function glow(k, win) { for (const end of [0, 2]) { const r = REG.find(q => q.k === k && (q.end === end)); if (!r) continue; const m = new THREE.Mesh(new THREE.PlaneGeometry(r.w / W * FW, r.h / H * FH), new THREE.MeshBasicMaterial({ color: win ? '#ffd23a' : '#ff1a1a', transparent: true, opacity: .55, blending: THREE.AdditiveBlending, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; const c = center(r); m.position.set(c.x, .004, c.z); scene.add(m); glows.push({ m, t0: performance.now() }); } }

// ---------------------------------------------------------------- render loop
const _q = new THREE.Quaternion();
function frame(now) { requestAnimationFrame(frame);
  if (play) { const F = play.plan.frames, i = Math.max(0, Math.min(F.length - 1, Math.floor((now - play.t0) / (1000 / 60)))); F[i].forEach((f, j) => { dice[j].position.set(f[0], f[1], f[2]); dice[j].quaternion.set(f[3], f[4], f[5], f[6]); });
    if (i > 0 && i % 6 === 0 && i !== play.last) { play.last = i; const a = F[i], b = F[i - 6]; for (let j = 0; j < 2; j++) { const dz = Math.abs(a[j][2] - b[j][2]) + Math.abs(a[j][0] - b[j][0]), hy = a[j][1]; if (dz > .05 && hy < DS * .8) clack(.03); } }
    if (i >= F.length - 1) { const r = play.res; play = null; r(); } }
  if (held) { dice.forEach((d, i) => { d.position.lerp(held.target.clone().add(new THREE.Vector3(i ? .07 : -.07, 0, 0)), .5); _q.setFromEuler(new THREE.Euler(now / 300 + i, now / 410, 0)); d.quaternion.slerp(_q, .2); }); }
  for (let k = glows.length - 1; k >= 0; k--) { const g = glows[k], t = (now - g.t0) / 1700; if (t >= 1) { scene.remove(g.m); g.m.geometry.dispose(); glows.splice(k, 1); } else g.m.material.opacity = .55 * (1 - t) * (.6 + .4 * Math.sin(t * 20)); }
  renderer.render(scene, camera); }
requestAnimationFrame(frame);

// ---------------------------------------------------------------- sound: her voice through Web Audio (videos stay muted so phones autoplay them)
let AC = null; const BUF = {};
function ac() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { AC = null; } } return AC; }
addEventListener('pointerdown', () => { const C = ac(); if (C && C.state !== 'running') C.resume().catch(() => {}); if ($('vIdle').paused && !document.hidden) $('vIdle').play().catch(() => {}); }, { passive: true });
function buf(f) { if (BUF[f]) return BUF[f]; return BUF[f] = fetch('art/craps/' + f + '.mp3?v=1').then(r => r.arrayBuffer()).then(a => new Promise((res, rej) => ac().decodeAudioData(a, res, rej))).catch(() => null); }
function tone(f, d, v, type) { const C = ac(); if (!C || C.state !== 'running') return; const o = C.createOscillator(), g = C.createGain(); o.type = type || 'square'; o.frequency.value = f; g.gain.setValueAtTime(v || .05, C.currentTime); g.gain.exponentialRampToValueAtTime(.0001, C.currentTime + d); o.connect(g).connect(C.destination); o.start(); o.stop(C.currentTime + d); }
function clack(v) { const C = ac(); if (!C || C.state !== 'running') return; const n = C.createBufferSource(), b = C.createBuffer(1, 1200, C.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / 140); n.buffer = b; const f = C.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 2200 + Math.random() * 1400; f.Q.value = 2; const g = C.createGain(); g.gain.value = (v || .05) * 6; n.connect(f).connect(g).connect(C.destination); n.start(); }

// her camera
const vI = $('vIdle'), vA = $('vAct'); vI.src = 'art/craps/idle.mp4?v=1'; vI.play().catch(() => {});
document.addEventListener('visibilitychange', () => { if (document.hidden) { vI.pause(); vA.pause(); } else vI.play().catch(() => {}); });
let saying = Promise.resolve();
function say(clip) { saying = saying.then(() => new Promise(res => { const end = () => { vA.classList.remove('on'); vA.onended = null; res(); };
  vA.src = 'art/craps/' + clip + '.mp4?v=1'; vA.currentTime = 0; vA.onended = end; setTimeout(end, 4000);
  vA.play().then(() => { vA.classList.add('on'); const C = ac(); if (C && C.state === 'running') buf(clip).then(b => { if (!b) return; const s = C.createBufferSource(); s.buffer = b; s.connect(C.destination); s.start(); }); }).catch(end); })); }
function call(text, ms) { const c = $('call'); c.textContent = text; c.classList.add('on'); clearTimeout(call.t); call.t = setTimeout(() => c.classList.remove('on'), ms || 3400); }

// ---------------------------------------------------------------- talking to the table
// FREE PLAY (Dec 21 2026, Steve: "Make it also free to play"): no sign-in, no casino balance. $1,000 practice chips kept on this phone,
// you are the shooter, the dice are rolled here with the same rules as the live table. Refill any time.
const FREE_KEY = 'cr-free', FREE_START = 100000;
function freeLoad() { try { const j = JSON.parse(localStorage.getItem(FREE_KEY) || 'null'); if (j && typeof j.bal === 'number') return j; } catch (e) {} return { bal: FREE_START, bets: {}, point: null, n: 0, hist: [], last: null, net: 0 }; }
function freeSave(F) { try { localStorage.setItem(FREE_KEY, JSON.stringify(F)); } catch (e) {} }
function freeView(F) { return { code: 'FREE', ver: F.n * 2 + 1, you: 0, host: true, point: F.point, shooter: 0, n: F.n, hist: F.hist, last: F.last, free: true,
  seats: [{ name: 'You', bets: F.bets, net: F.net, away: false, me: true }], feed: [], limits: CR.LIMITS, oddsMax: CR.ODDS_MAX, balance: F.bal }; }
function freeApi(body) { const F = freeLoad(), a = body.a || 'state', view = () => Object.assign(freeView(F), { status: 200 });
  const setBets = want => { const c = CR.check({ point: F.point, bets: F.bets }, want || {}); if (c.error) return c.error; const d = Object.values(c.want).reduce((x, y) => x + y, 0) - Object.values(F.bets).reduce((x, y) => x + y, 0);
    if (d > F.bal) return 'Not enough practice chips — tap MENU → Refill.'; F.bal -= d; F.bets = c.want; return null; };
  if (a === 'bets') { const e = setBets(body.bets); freeSave(F); return e ? Object.assign(view(), { error: e, status: 400 }) : view(); }
  if (a === 'roll') { const e = body.bets ? setBets(body.bets) : null; if (e) return Object.assign(view(), { error: e, status: 400 });
    if (!F.point && !F.bets.pass && !F.bets.dp) return Object.assign(view(), { error: "Bet the Pass Line (or Don't Pass) to come out.", status: 400 });
    const rnd = () => { const u = new Uint32Array(1); crypto.getRandomValues(u); return 1 + u[0] % 6; }, d1 = rnd(), d2 = rnd(), P = F.point, had = Object.values(F.bets).reduce((x, y) => x + y, 0);
    const R = CR.resolve({ point: P, bets: F.bets }, d1, d2); F.bets = R.bets; F.bal += R.paid; F.net += R.paid - (had - Object.values(R.bets).reduce((x, y) => x + y, 0)); F.point = R.point; F.n++; F.hist = [[d1, d2]].concat(F.hist).slice(0, 12);
    F.last = { n: F.n, dice: [d1, d2], sum: R.sum, hard: R.hard, call: R.call, shooter: 0, per: R.res.length ? { 0: { res: R.res, paid: R.paid } } : {}, sevenOut: !!(P && R.sum === 7), madePoint: !!(P && R.sum === P), comeOut: !P };
    freeSave(F); return view(); }
  if (a === 'leave' || a === 'pass') return Object.assign(view(), { error: a === 'pass' ? 'Free play is just you — you keep the dice.' : null });
  return view(); }
async function api(body) { if (st.free) return freeApi(body); try { const r = await fetch(API + '/casino/crt', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(Object.assign({ t: st.t, code: st.code }, body)) });
    const j = await r.json().catch(() => ({})); j.status = r.status; return j; } catch (e) { return { status: 0, error: 'Could not reach the casino — check your signal.' }; } }
function toast(html, ms) { const t = $('toast'); t.innerHTML = html; t.classList.add('on'); t.classList.add('fresh'); clearTimeout(toast.f); toast.f = setTimeout(() => t.classList.remove('fresh'), 450); /* the tap that opened it can't press its buttons */ clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), ms || 3200); }
window.__betPass = () => { $('toast').classList.remove('on'); bet('pass'); };
window.__betK = k => { $('toast').classList.remove('on'); bet(k); };
function msg(s, ms) { $('msg').textContent = s || ''; clearTimeout(msg.t); if (s && ms !== 0) msg.t = setTimeout(() => { $('msg').textContent = ''; }, ms || 3500); }
function modal(h) { $('modal').innerHTML = `<div class="card">${h}</div>`; $('modal').className = 'show'; }
window.closeModal = () => { $('modal').className = ''; };
$('modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });
document.querySelectorAll('#chips .ck').forEach(c => c.onclick = () => { document.querySelectorAll('#chips .ck').forEach(x => x.classList.remove('on')); c.classList.add('on'); st.chip = +c.dataset.v * 100; });
$('clr').onclick = () => { if (st.rolling) return; const keep = {}; for (const [k, v] of Object.entries(st.mine)) if (/^[cd]\d+$/.test(k) || (st.v && st.v.point && (k === 'pass' || k === 'dp'))) keep[k] = v; st.mine = keep; drawChips(); queueSend(); };

function bet(k) { if (!st.v || st.me < 0) return; if (st.rolling) return toast('<b>No more bets</b><span>The dice are rolling.</span>', 1500);
  const P = st.v.point;
  if (P && k === 'pass') { if (!st.mine.pass) return toast(`<b>The point is ${P}</b><span>The Pass Line is for the come-out roll. Tap COME — it works the same way now.</span>`); k = 'podds'; }
  else if (P && k === 'dp') { if (!st.mine.dp) return toast(`<b>The point is ${P}</b><span>Don't Pass is for the come-out roll. Bet against the dice now with DON'T COME, then lay odds on it.</span><button onclick="__betK('dc')">Bet ${fmt(st.chip)} on Don't Come</button>`, 6000); k = 'dodds'; }
  else if (!P && k === 'dc') { k = 'dp'; toast(`<b>Don't Come on the come-out = Don't Pass</b><span>No point yet, so your ${fmt(st.chip)} went on Don't Pass — it's the same bet.</span>`, 3800); }
  else if (!P && k === 'come') { k = 'pass'; toast(`<b>Come bet on the come-out = Pass Line</b><span>No point yet, so your ${fmt(st.chip)} went on the Pass Line — it's the same bet. Once a point is set, COME takes chips.</span>`, 3800); }
  st.mine[k] = (st.mine[k] || 0) + st.chip; tone(1300, .03, .04, 'triangle'); drawChips(); queueSend();
  if (k === 'podds' || k === 'dodds') msg(k === 'podds' ? 'Odds behind the Pass Line (true odds, no house edge).' : "Lay odds behind Don't Pass.", 2200); }
function queueSend() { clearTimeout(st.sendT); st.sendT = setTimeout(sendBets, 350); }
async function sendBets() { if (st.rolling) return; st.sending = true; const r = await api({ a: 'bets', bets: st.mine }); st.sending = false; if (r.error) toast(`<b>Bet not taken</b><span>${esc(r.error)}</span>`, 4000); if (r.code) apply(r, true); }

function drawSeats() { const v = st.v; if (!v) return; $('seats').innerHTML = v.seats.map((s, i) => s ? `<div class="${i === v.shooter ? 'sh' : ''} ${s.me ? 'me' : ''} ${s.away ? 'away' : ''}">${i === v.shooter ? '&#127922; ' : ''}${esc(s.name)}${s.me ? ' (you)' : ''} <span style="color:${s.net >= 0 ? '#8aff9a' : '#ff9a8a'}">${s.net >= 0 ? '+' : '−'}${fmt(Math.abs(s.net))}</span></div>` : '').join(''); }
function drawTip() { const v = st.v; if (!v) return; const mine = v.shooter === st.me;
  $('tip').textContent = st.rolling ? '' : mine ? (v.point ? `Point is ${v.point}. Grab the dice and throw them at the far wall` : 'Coming out! Bet the Pass Line, then grab the dice and throw') : `${v.seats[v.shooter] ? v.seats[v.shooter].name : 'The shooter'} has the dice — place your bets`; }

// ---------------------------------------------------------------- touch: tap a spot to bet, grab the dice to throw
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), liftPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -.3);
let held = null;
function hit(e) { const r = canvas.getBoundingClientRect(); ndc.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, camera); }
canvas.addEventListener('pointerdown', e => { if (!st.v) return; hit(e); rings.forEach(r => { r.visible = false; });
  const dh = ray.intersectObjects(dice)[0], fh = ray.intersectObject(felt)[0];
  const nearDice = dh || (fh && dice.some(d => d.position.distanceTo(fh.point) < .2));
  if (nearDice && !play) { const v = st.v; if (v.shooter !== st.me) return msg(`${v.seats[v.shooter] ? v.seats[v.shooter].name : 'The shooter'} has the dice.`);
    if (st.rolling) return; if (!v.point && !st.mine.pass && !st.mine.dp) return msg("Bet the Pass Line (or Don't Pass) to come out.");
    canvas.setPointerCapture(e.pointerId); const p = new THREE.Vector3(); ray.ray.intersectPlane(liftPlane, p); held = { target: p, pts: [{ x: e.clientX, y: e.clientY, t: performance.now() }] }; tone(260, .05, .05); return; }
  if (fh) { const u = fh.uv, x = u.x * W, y = (1 - u.y) * H; const r = REG.find(q => x >= q.x && x <= q.x + q.w && y >= q.y && y <= q.y + q.h); if (r) { const m = /^p(\d+)$/.exec(r.k), n = m && +m[1];
      if (n && (st.mine['c' + n] || st.mine['d' + n]) && !st.rolling) return toast(`<b>The ${n}</b><span>Where does your ${fmt(st.chip)} go?</span>${st.mine['c' + n] ? `<button onclick="__betK('o${n}')">Odds on my Come ${n}</button>` : ''}${st.mine['d' + n] ? `<button onclick="__betK('l${n}')">Lay odds on my Don't Come ${n}</button>` : ''}<button class="alt" onclick="__betK('p${n}')">Place the ${n}</button>`, 7000);
      bet(r.k); } } });
canvas.addEventListener('pointermove', e => { if (!held) return; hit(e); const p = new THREE.Vector3(); if (ray.ray.intersectPlane(liftPlane, p)) { p.x = THREE.MathUtils.clamp(p.x, -FW / 2 + .1, FW / 2 - .1); p.z = THREE.MathUtils.clamp(p.z, -FH / 2 + .1, FH / 2 + .1); held.target.copy(p); }
  held.pts.push({ x: e.clientX, y: e.clientY, t: performance.now() }); if (held.pts.length > 10) held.pts.shift(); });
canvas.addEventListener('pointerup', release); canvas.addEventListener('pointercancel', () => { held = null; restDice(); });
function release(e) { if (!held) return; const pts = held.pts, b = pts[pts.length - 1], a = pts.find(p => b.t - p.t <= 140 && p !== b) || pts[Math.max(0, pts.length - 2)], dt = Math.max(16, b.t - a.t); const vxs = (b.x - a.x) / dt, vys = (b.y - a.y) / dt; // px per ms
  const from = dice.map(d => d.position.clone()); held = null;
  if (window.__dbg) console.log('flick', vxs, vys, dt, JSON.stringify(pts));
  if (vys > -.25) { msg('Throw harder — flick the dice up the table so they hit the far wall.'); restDice(); return; }
  const scale = 4.2 / innerWidth * 1000; // screen px/ms → world units/s
  const vel = { x: THREE.MathUtils.clamp(vxs * scale * .5, -2.5, 2.5), y: 1.4, z: -THREE.MathUtils.clamp(-vys * scale * .55, 3.2, 7.5) };
  throwDice(from, vel, true); }

async function throwDice(from, vel, mine) { st.rolling = true; drawTip(); let result = null, err = null;
  const req = mine ? api({ a: 'roll', bets: st.mine }).then(r => { if (r.error) err = r; else result = r; }) : Promise.resolve();
  const plan = planThrow(from, vel);
  const target = mine ? null : st.v.last.dice; if (target) dice.forEach((d, i) => setFaces(d, mapFor(plan.tops[i].i, target[i])));
  const anim = playThrow(plan);
  if (mine) { // the result comes back while the dice are still spinning; put the right numbers on them then
    const t0 = performance.now(); while (!result && !err && performance.now() - t0 < 8000) await sleep(30);
    if (err || !result) { await anim; st.rolling = false; msg((err && err.error) || 'The roll did not go through — throw again.'); restDice(); if (err && err.code) apply(err, true); drawTip(); return; }
    dice.forEach((d, i) => setFaces(d, mapFor(plan.tops[i].i, result.last.dice[i]))); }
  await anim; const L = mine ? result.last : st.v.last; if (mine) apply(result, true);
  await showResult(L); st.rolling = false; drawTip(); }

const ringMat = new THREE.MeshBasicMaterial({ color: '#ffe27a', transparent: true, opacity: .9, depthWrite: false }); const rings = dice.map(() => { const m = new THREE.Mesh(new THREE.RingGeometry(DS * .85, DS * 1.05, 40), ringMat); m.rotation.x = -Math.PI / 2; m.visible = false; scene.add(m); return m; });
function readout(d) { const pip = n => { const P = { 1: [5], 2: [3, 7], 3: [3, 5, 7], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] }[n]; return `<i class="d2">${Array.from({ length: 9 }, (_, i) => P.includes(i + 1) ? '<b></b>' : '<span></span>').join('')}</i>`; };
  const el = $('roll'); el.innerHTML = pip(d[0]) + pip(d[1]) + `<em>${d[0] + d[1]}</em>`; el.classList.add('on'); clearTimeout(readout.t); readout.t = setTimeout(() => el.classList.remove('on'), 5000);
  dice.forEach((m, i) => { rings[i].position.set(m.position.x, .003, m.position.z); rings[i].visible = true; }); clearTimeout(readout.r); readout.r = setTimeout(() => rings.forEach(r => { r.visible = false; }), 5000); }
async function showResult(L) { const sum = L.sum, mine = L.per && L.per[st.me]; readout(L.dice);
  if (L.comeOut && sum === 7) say('win7'); else if (sum === 11) say('yo'); else if (L.comeOut && (sum === 2 || sum === 3 || sum === 12)) say('craps'); else if (L.sevenOut) say('sevenout');
  call(L.call, 3600);
  if (mine) { let won = 0, lost = 0; for (const r of mine.res) { const k = r.k === 'podds' ? 'pass' : r.k === 'dodds' ? 'dp' : /^[codl]\d+$/.test(r.k) ? 'p' + r.k.slice(1) : r.k;
      if (r.r === 'move') { glow('p' + r.to, true); const dc = r.k === 'dc'; setTimeout(() => toast(dc ? `<b>Don't Come moved to ${r.to}</b><span>It wins if a 7 rolls before ${r.to}. Tap the ${r.to} box to lay odds on it.</span>` : `<b>Come bet moved to ${r.to}</b><span>It wins if ${r.to} rolls again before a 7. Tap the ${r.to} box to put odds on it.</span>`, 3200), 900); }
      if (r.r === 'win') { won += r.pay; glow(k, true); } else if (r.r === 'lose') { lost += r.stake; glow(k, false); } }
    if (won) { msg(`You win ${fmt(won)}` + (lost ? ` · lost ${fmt(lost)}` : ''), 4200); [660, 880, 1100].forEach((f, i) => setTimeout(() => tone(f, .12, .05, 'triangle'), i * 90)); }
    else if (lost) msg(`Lost ${fmt(lost)}`, 3500); }
  if (L.madePoint || L.sevenOut) setTimeout(() => say('out'), 1800);
  await sleep(600); }

function apply(v, force) { if (!v || !v.code) return; st.v = v; st.ver = v.ver; st.me = v.you; st.code = v.code;
  $('codeP').textContent = v.code === 'FREE' ? 'FREE PLAY' : (v.free ? 'FREE TABLE ' : 'TABLE ') + v.code; if (v.code !== 'FREE' && !v.free) localStorage.setItem('cr-code', v.code); $('wagB').style.display = v.code === 'FREE' ? 'none' : ''; if (v.balance != null) $('bal').textContent = fmt(v.balance);
  const seat = v.seats[st.me]; if (seat && !st.sending && (!st.rolling || force)) st.mine = Object.assign({}, seat.bets);
  drawChips(); drawSeats(); if (!st.rolling) drawTip();
  const n = v.last ? v.last.n : 0; if (st.lastN < 0) { st.lastN = n; if (v.last) dice.forEach((d, i) => { /* show the last roll on the felt */ }); }
  else if (n > st.lastN) { st.lastN = n; if (v.last.shooter !== st.me && !st.rolling) { const from = [new THREE.Vector3(BOAT.x - .08, .3, BOAT.z - .1), new THREE.Vector3(BOAT.x + .08, .3, BOAT.z - .1)];
      throwDice(from, { x: (Math.random() - .5) * 1.6, y: 1.4, z: -(4.4 + Math.random() * 1.6) }, false); } } }
async function poll() { if (st.free || !st.code || document.hidden || st.rolling) return; const r = await api({ a: 'state', v: st.ver }); if (r.same) return; if (r.status === 404) { st.code = ''; localStorage.removeItem('cr-code'); return start(); } if (r.code) apply(r); }
setInterval(poll, 1000);

async function start(code) { code = (code || '').toUpperCase().replace(/[^A-Z]/g, '');
  if (code) { st.code = code; const r = await api({ a: 'join' }); if (r.code) { st.lastN = -1; apply(r); return true; } msg(r.error || 'Could not join that table.'); if (r.status !== 404) return false; }
  const r = await api({ a: 'create', code: '' }); if (r.code) { st.lastN = -1; apply(r); say('out'); return true; } msg(r.error || 'Could not open a table — check your signal.', 0); return false; }

// ---------------------------------------------------------------- menu
$('menuB').onclick = () => { const v = st.v; if (st.free) return modal(`<h2>Free Play</h2><p style="text-align:center">Practice chips on this phone — no sign-in, no casino balance.</p>
  <button class="gbtn" id="mFriends">Play free with friends (wagers like golf)</button><button class="gbtn alt" id="mJoin">Join a friend's table</button><button class="gbtn alt" id="mRefill">Refill to $1,000</button>${localStorage.getItem('sg-t') && !CASH ? '<button class="gbtn alt" id="mLive">Play with your casino balance</button>' : '<a class="gbtn alt" href="./">Sign in to play with your casino balance</a>'}
  <button class="gbtn alt" id="mHelp">How to play</button><a class="gbtn alt" href="./">Back to the casino lobby</a>`) || freeMenu();
  modal(`<h2>Frontier Craps</h2>
  ${v ? `<p style="text-align:center;margin:0">Your table code</p><div class="bigcode">${v.code}</div>` : ''}
  <button class="gbtn" id="mInv">Invite friends (up to 8 at the table)</button>
  <button class="gbtn alt" id="mJoin">Join a friend's table</button>
  ${v && v.shooter === st.me && !v.point ? '<button class="gbtn alt" id="mPass">Pass the dice to the next player</button>' : ''}
  <button class="gbtn alt" id="mWag">Wagers with friends</button>
  ${v && v.free ? '<button class="gbtn alt" id="mRef">Refill my practice chips</button>' : ''}
  <button class="gbtn alt" id="mNewF">Open a new free table for friends</button>
  ${localStorage.getItem('sg-t') && !CASH ? '<button class="gbtn alt" id="mNew">Open a new table with my casino balance</button>' : ''}
  <button class="gbtn alt" id="mFree">Practice alone (free)</button>
  <button class="gbtn alt" id="mHelp">How to play</button>
  <a class="gbtn alt" href="./">Back to the casino lobby</a>`);
  $('mInv').onclick = invite; $('mJoin').onclick = joinBox; const leaveThen = async fn => { closeModal(); const r = await api({ a: 'leave' }); if (r.error) return msg(r.error); localStorage.removeItem('cr-code'); fn(); };
  if ($('mNew')) $('mNew').onclick = () => leaveThen(() => goTable('', false)); $('mNewF').onclick = () => leaveThen(() => goTable('', true)); $('mWag').onclick = wagers;
  if ($('mRef')) $('mRef').onclick = async () => { closeModal(); const r = await api({ a: 'refill' }); if (r.error) msg(r.error); if (r.code) apply(r, true); };
  $('mFree').onclick = () => leaveThen(goFree); $('mHelp').onclick = help; if ($('mPass')) $('mPass').onclick = async () => { closeModal(); const r = await api({ a: 'pass' }); if (r.error) msg(r.error); if (r.code) apply(r); }; };
function freeMenu() { $('mRefill').onclick = async () => { closeModal(); const F = freeLoad(); F.bal = FREE_START; F.net = 0; F.bets = {}; F.point = null; freeSave(F); st.lastN = -1; apply(await api({ a: 'state' }), true); msg('Practice chips refilled: $1,000'); };
  if ($('mLive')) $('mLive').onclick = () => { closeModal(); goLive(); }; $('mHelp').onclick = help; $('mFriends').onclick = () => { closeModal(); goTable('', true); }; $('mJoin').onclick = joinBox; }
function wagers() { const v = st.v; if (!v || v.code === 'FREE') return; const nm = i => v.seats[i] ? esc(v.seats[i].name) : '';
  const T = v.tally || { lines: [], seats: [] }, ln = id => (T.lines.find(l => l.id === id) || {}).s || '';
  modal(`<h2>Wagers</h2><p style="text-align:center;margin:0 0 6px">Side bets between friends, tracked here — no money moves (like golf).</p>
  ${(v.wagers || []).length ? (v.wagers).map(w => `<div style="display:flex;gap:8px;align-items:center;padding:6px 0;border-bottom:1px solid rgba(233,197,106,.3)"><div style="flex:1"><b>$${w.amt}</b> · ${esc(w.label)}<br><small style="opacity:.75">by ${esc(w.by)} · ${esc(ln(w.id))}</small></div>${w.mine || v.host ? `<button class="pill" data-del="${w.id}">✕</button>` : ''}</div>`).join('') : '<p style="text-align:center;opacity:.8">No wagers yet.</p>'}
  <h2 style="font-size:17px;margin-top:10px">Who's up</h2>${v.seats.map((s, i) => s ? `<div style="display:flex;justify-content:space-between"><span>${nm(i)}${s.me ? ' (you)' : ''}</span><b style="color:${(T.seats[i] || 0) >= 0 ? '#8aff9a' : '#ff9a8a'}">${(T.seats[i] || 0) >= 0 ? '+' : '−'}$${Math.abs(T.seats[i] || 0).toFixed(2)}</b></div>` : '').join('')}
  <h2 style="font-size:17px;margin-top:10px">Add a wager</h2><select id="wT" style="width:100%;padding:10px;border-radius:10px;background:#071a0f;color:#fff;border:2px solid #e9c56a;font:700 14px system-ui">${Object.entries(v.wtypes || {}).map(([k, l]) => `<option value="${k}">${esc(l)}</option>`).join('')}</select>
  <input id="wA" inputmode="decimal" placeholder="Amount $" style="margin-top:6px;width:100%;padding:10px;border-radius:10px;background:#071a0f;color:#fff;border:2px solid #e9c56a;font:800 16px system-ui"><button class="gbtn" id="wGo">Add wager</button><button class="gbtn alt" onclick="closeModal()">Done</button>`);
  $('wGo').onclick = async () => { const r = await api({ a: 'wager_add', type: $('wT').value, amt: +String($('wA').value).replace(/[^0-9.]/g, '') }); if (r.code) apply(r, true); if (r.error) return msg(r.error); wagers(); };
  document.querySelectorAll('[data-del]').forEach(b => b.onclick = async () => { const r = await api({ a: 'wager_del', id: +b.dataset.del }); if (r.code) apply(r, true); if (r.error) msg(r.error); wagers(); }); }
function invite() { const v = st.v; if (!v) return; const url = location.origin + location.pathname + '?table=' + v.code, text = v.free ? `Shoot craps with me — free table ${v.code} (practice chips, side wagers like golf)` : `Shoot craps with me at Frontier Casino — table ${v.code}`;
  if (navigator.share) navigator.share({ title: 'Frontier Craps', text, url }).catch(() => {}); else { try { navigator.clipboard.writeText(text + ' ' + url); } catch (e) {} modal(`<h2>Invite friends</h2><div class="bigcode">${v.code}</div><p style="text-align:center;word-break:break-all">${url}</p><p style="text-align:center">Link copied. Send it in a text.</p><button class="gbtn" onclick="closeModal()">Done</button>`); } }
function joinBox() { modal(`<h2>Join a table</h2><input id="codeIn" maxlength="5" autocomplete="off" placeholder="CODE"><button class="gbtn" id="jGo">Join</button>`); $('codeIn').focus();
  $('jGo').onclick = async () => { const c = $('codeIn').value; closeModal(); if (!st.free) { const r = await api({ a: 'leave' }); if (r.error && r.status !== 404) return msg(r.error); } goTable(c.toUpperCase()); }; }
function help() { modal(`<h2>How to play</h2><ul>
  <li><b>The shooter</b> holds the dice. Grab them at the near rail, drag and flick them up the table so they hit the far wall. Everybody's bets ride on that roll. After a seven-out the dice go to the next player.</li>
  <li><b>Coming out:</b> Pass Line wins on 7 or 11 and loses on 2, 3 or 12. Any other number becomes <b>the point</b> (the ON puck).</li>
  <li><b>Point on:</b> Pass Line wins if the point rolls again before a 7. A 7 first is a <b>seven-out</b>. Don't Pass is the opposite (12 on the come-out is a push).</li>
  <li><b>Odds:</b> once a point is on, tap the Pass Line again to put odds behind it (true odds: 2 to 1 on 4/10, 3 to 2 on 5/9, 6 to 5 on 6/8, up to 3-4-5x). Tap Don't Pass for lay odds (up to 6x).</li>
  <li><b>Come</b> works like a new Pass Line once a point is on; it moves to the next number rolled (your chip sits at the top of that number box). Tap that number to put <b>odds</b> on it (true odds, up to 3-4-5x; off on the come-out roll).</li><li><b>Don't Come</b> is the opposite (12 pushes): it moves to the number and wins if a 7 rolls first. Tap the number to <b>lay odds</b> on it (up to 6x).</li>
  <li><b>Place</b> a number (4 5 6 8 9 10): wins every time it rolls before a 7. Pays 9 to 5 (4, 10), 7 to 5 (5, 9), 7 to 6 (6, 8). Off on the come-out.</li>
  <li><b>Field</b> is one roll: 2, 3, 4, 9, 10, 11, 12 win; 2 pays double, 12 triple.</li>
  <li><b>Center of the table:</b> hardways and one-roll bets (Any 7, Any Craps, Yo 11, 2, 3, 12).</li>
  <li>Your chips go on the left end of the table; friends' chips (small gold) show on the right end. CLEAR takes down every bet that can come down.</li>
  <li>Play money only. Bets $1 to $500 ($100 on one-roll bets).</li></ul><button class="gbtn" onclick="closeModal()">Got it</button>`); }

// ---------------------------------------------------------------- go
// who am I at a table: the casino sign-in, or a guest name for free tables (no casino balance)
async function guestToken() { const g = localStorage.getItem('cr-gt'); if (g) return g;
  const name = await new Promise(res => { modal(`<h2>Your name at the table</h2><p style="text-align:center">Free tables use practice chips — no sign-in needed.</p><input id="codeIn" maxlength="18" style="letter-spacing:1px;text-transform:none" placeholder="Name"><button class="gbtn" id="gGo">Sit down</button>`);
    $('codeIn').focus(); $('gGo').onclick = () => { const v = $('codeIn').value.trim(); if (v) { closeModal(); res(v); } }; });
  const r = await fetch(API + '/casino/join', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name }) }).then(x => x.json()).catch(() => ({}));
  if (r.t) { localStorage.setItem('cr-gt', r.t); return r.t; } msg('Could not reach the casino — check your signal.', 0); return ''; }
async function goTable(code, free) { const t = (!CASH && localStorage.getItem('sg-t')) || await guestToken(); if (!t) return;
  st.t = t; st.free = false; localStorage.removeItem('cr-mode'); st.code = ''; st.lastN = -1;
  if (code) return start(code);
  const r = await api({ a: 'create', code: '', free: !!free }); if (r.code) { apply(r); say('out'); if (free) setTimeout(invite, 600); } else msg(r.error || 'Could not open a table.', 0); }
(async () => { const want = new URLSearchParams(location.search).get('table');
  if (want) { history.replaceState(null, '', location.pathname); return goTable(want.toUpperCase()); }
  const pend = localStorage.getItem('cr-join'); localStorage.removeItem('cr-join'); if (pend) return goTable(pend);
  if (!localStorage.getItem('cr-seen2')) { localStorage.setItem('cr-seen2', '1'); setTimeout(help, 400); }
  if (CASH || !st.t || localStorage.getItem('cr-mode') === 'free') return goFree();
  await start(localStorage.getItem('cr-code') || ''); })();
async function goFree() { st.free = true; st.code = 'FREE'; localStorage.setItem('cr-mode', 'free'); st.lastN = -1; apply(await api({ a: 'state' })); }
async function goLive() { localStorage.removeItem('cr-mode'); st.free = false; st.t = localStorage.getItem('sg-t') || ''; st.lastN = -1; if (!st.t) return; start(localStorage.getItem('cr-code') || ''); }
$('wagB').onclick = () => wagers();
window.__goFree = () => { closeModal(); goFree(); };
window.__craps = { scene, renderer, st, dice, camera, REG, center, W, H, shown: () => dice.map(d => d.userData.map[topFace(d.quaternion).i]), throwTest: v => throwDice(dice.map(d => d.position.clone().setY(.3)), v, true) }; // test hook

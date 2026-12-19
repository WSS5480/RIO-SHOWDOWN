// Gulf Siege (Dec 19 2026; working title) — Steve sent a phone-game clip and said "Build me this game." Our own version: you man a cannon on
// your tower; across the bay an enemy castle stands on an island with its defenders on the walls. Touch to scope in, drag the crosshair, read
// the wind, let go to fire. Blast walls to bring the castle down (its %), hit defenders to take them out; each defender left fires back at your
// tower after your shot. Win by wrecking the castle or clearing the defenders. Everything is drawn in code (three.js) — no outside art or names.
import * as THREE from './three.module.min.js';

// ------------------------------------------------------------------ save, rng, audio
const SAVE_K = 'gs-save'; let save = { level: 1, coins: 0, trophies: 0, snd: true, mus: true };
try { Object.assign(save, JSON.parse(localStorage.getItem(SAVE_K) || '{}')); } catch (e) {}
const persist = () => { try { localStorage.setItem(SAVE_K, JSON.stringify(save)); } catch (e) {} };
function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; }; }
const $ = id => document.getElementById(id), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;

let AC = null, master = null, musGain = null;
function audio() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); master = AC.createGain(); master.gain.value = 0.8; master.connect(AC.destination); musGain = AC.createGain(); musGain.gain.value = save.mus ? 0.11 : 0; musGain.connect(AC.destination); } catch (e) {} } if (AC && AC.state === 'suspended') AC.resume(); return AC; }
function noiseBuf(sec) { const b = AC.createBuffer(1, AC.sampleRate * sec, AC.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; }
function sfx(kind, vol = 1) {
  if (!save.snd || !audio()) return; const t = AC.currentTime, g = AC.createGain(); g.connect(master);
  const noise = (dur, f0, f1, q, v) => { const s = AC.createBufferSource(); s.buffer = noiseBuf(dur); const f = AC.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur); f.Q.value = q || 0.7; const gg = AC.createGain(); gg.gain.setValueAtTime(v * vol, t); gg.gain.exponentialRampToValueAtTime(0.001, t + dur); s.connect(f); f.connect(gg); gg.connect(master); s.start(t); s.stop(t + dur); };
  const tone = (type, f0, f1, dur, v, at = 0) => { const o = AC.createOscillator(), gg = AC.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t + at); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + at + dur); gg.gain.setValueAtTime(0.0001, t + at); gg.gain.linearRampToValueAtTime(v * vol, t + at + 0.01); gg.gain.exponentialRampToValueAtTime(0.0001, t + at + dur); o.connect(gg); gg.connect(master); o.start(t + at); o.stop(t + at + dur + 0.05); };
  if (kind === 'boom') { noise(0.9, 1800, 80, 0.8, 0.9); tone('sine', 120, 38, 0.6, 0.9); }
  else if (kind === 'blast') { noise(1.4, 2400, 60, 0.6, 1); tone('sine', 90, 30, 0.9, 0.8); noise(0.5, 5000, 800, 0.5, 0.25); }
  else if (kind === 'splash') { noise(0.8, 3200, 300, 1.2, 0.55); tone('sine', 300, 90, 0.3, 0.15); }
  else if (kind === 'crumble') { for (let k = 0; k < 6; k++) tone('square', 90 + Math.random() * 60, 50, 0.12, 0.08, k * 0.07); noise(0.9, 900, 120, 0.5, 0.35); }
  else if (kind === 'kill') { tone('triangle', 660, 660, 0.12, 0.25); tone('triangle', 990, 990, 0.2, 0.25, 0.1); }
  else if (kind === 'whistle') { tone('sine', 1500, 600, 1.3, 0.05); }
  else if (kind === 'hurt') { noise(0.9, 1600, 70, 0.7, 0.9); tone('sawtooth', 160, 50, 0.4, 0.2); }
  else if (kind === 'win') [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone('triangle', f, f, 0.22, 0.22, i * 0.13));
  else if (kind === 'lose') [392, 330, 262, 196].forEach((f, i) => tone('sawtooth', f, f * 0.98, 0.32, 0.12, i * 0.22));
  else if (kind === 'tick') tone('square', 1200, 1200, 0.03, 0.05);
}
// background music: a short sea-shanty loop (triangle melody + soft bass), on its own gain so the toggle is instant
let musT = 0, musOn = false; const MEL = [62, 66, 69, 71, 69, 66, 64, 66, 62, 64, 66, 69, 67, 66, 64, 62], BAS = [38, 38, 45, 45, 43, 43, 45, 45];
function musicTick() { if (!AC || !musOn) return; const beat = 60 / 112 / 2; while (musT < AC.currentTime + 0.4) { const i = Math.round(musT / beat) % 16, f = 440 * Math.pow(2, (MEL[i] - 69) / 12);
    const o = AC.createOscillator(), g = AC.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, musT); g.gain.linearRampToValueAtTime(0.5, musT + 0.02); g.gain.exponentialRampToValueAtTime(0.001, musT + beat * 0.95); o.connect(g); g.connect(musGain); o.start(musT); o.stop(musT + beat);
    if (i % 2 === 0) { const b = AC.createOscillator(), bg = AC.createGain(); b.type = 'sine'; b.frequency.value = 440 * Math.pow(2, (BAS[(i / 2) | 0] - 69) / 12); bg.gain.setValueAtTime(0.0001, musT); bg.gain.linearRampToValueAtTime(0.7, musT + 0.02); bg.gain.exponentialRampToValueAtTime(0.001, musT + beat * 1.9); b.connect(bg); bg.connect(musGain); b.start(musT); b.stop(musT + beat * 2); }
    musT += beat; } }
function startMusic() { if (!audio()) return; if (!musOn) { musOn = true; musT = AC.currentTime + 0.1; } }

// ------------------------------------------------------------------ renderer, scene, camera
const canvas = $('gl'), renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05; renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xbfe0f5, 380, 1100);
const camera = new THREE.PerspectiveCamera(55, 1, 0.3, 3000);
function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();

const hemi = new THREE.HemisphereLight(0xcfe9ff, 0x5a6b4a, 1.15); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff1d6, 2.4); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.04;
Object.assign(sun.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45, near: 10, far: 300 }); scene.add(sun, sun.target);

// sky dome: vertical gradient
const sky = new THREE.Mesh(new THREE.SphereGeometry(1500, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: 'varying vec3 vP; void main(){ float h = clamp(vP.y, 0.0, 1.0); vec3 c = mix(vec3(0.80,0.91,0.98), vec3(0.24,0.56,0.88), pow(h, 0.55)); gl_FragColor = vec4(c, 1.0); }' }));
scene.add(sky);

// canvas textures: brick, roof tiles, sand, grass, wood, cloud puff
function canvasTex(w, h, draw, rep) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; if (rep) t.repeat.set(rep[0], rep[1]); t.anisotropy = 4; return t; }
const R0 = rng(7);
const brickTex = canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#efe6d8'; x.fillRect(0, 0, w, h); const bh = 32, bw = 64;
  for (let r = 0; r < h / bh; r++) for (let c = -1; c < w / bw + 1; c++) { const ox = (r % 2) * bw / 2, l = 225 + R0() * 25 | 0; x.fillStyle = `rgb(${l},${l - 8},${l - 22})`; x.fillRect(c * bw + ox + 2, r * bh + 2, bw - 4, bh - 4); }
  x.strokeStyle = 'rgba(120,100,80,.35)'; x.lineWidth = 3; for (let r = 0; r <= h / bh; r++) { x.beginPath(); x.moveTo(0, r * bh); x.lineTo(w, r * bh); x.stroke(); } });
// Dec 19 2026 (Steve: "Make damage more evident"): cracked and burnt versions of the walls, a blast-scorch decal, fire
function crackOver(x, w, h, n, dark) { for (let k = 0; k < n; k++) { let px = R0() * w, py = R0() * h; x.strokeStyle = `rgba(40,25,15,${0.55 + R0() * 0.4})`; x.lineWidth = 1.5 + R0() * 2.5; x.beginPath(); x.moveTo(px, py);
  for (let j = 0; j < 7; j++) { px += (R0() - 0.5) * 50; py += R0() * 34; x.lineTo(px, py); if (R0() < 0.3) { x.moveTo(px, py); } } x.stroke(); }
  if (dark) { for (let k = 0; k < 9; k++) { const cx = R0() * w, cy = R0() * h, r = 30 + R0() * 60, g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, 'rgba(20,14,10,.75)'); g.addColorStop(1, 'rgba(20,14,10,0)'); x.fillStyle = g; x.fillRect(cx - r, cy - r, r * 2, r * 2); } } }
const scorchTex = canvasTex(128, 128, (x, w, h) => { const g = x.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(10,8,6,1)'); g.addColorStop(0.35, 'rgba(30,22,16,.92)'); g.addColorStop(0.7, 'rgba(50,38,28,.45)'); g.addColorStop(1, 'rgba(60,45,30,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.strokeStyle = 'rgba(0,0,0,.8)'; x.lineWidth = 2; for (let k = 0; k < 9; k++) { const a = R0() * 6.283; x.beginPath(); x.moveTo(64, 64); let r = 20; let px = 64, py = 64; while (r < 62) { r += 8; px = 64 + Math.cos(a + (R0() - 0.5) * 0.5) * r; py = 64 + Math.sin(a + (R0() - 0.5) * 0.5) * r; x.lineTo(px, py); } x.stroke(); } });
const fireTex = canvasTex(64, 64, (x) => { const g = x.createRadialGradient(32, 40, 0, 32, 40, 30); g.addColorStop(0, 'rgba(255,250,200,1)'); g.addColorStop(0.3, 'rgba(255,190,60,.95)'); g.addColorStop(0.7, 'rgba(230,80,20,.6)'); g.addColorStop(1, 'rgba(200,40,10,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); });
const roofTex = canvasTex(128, 128, (x, w, h) => { x.fillStyle = '#e0707a'; x.fillRect(0, 0, w, h); for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) { x.fillStyle = `hsl(355,${55 + R0() * 15}%,${62 + R0() * 10}%)`; x.beginPath(); x.ellipse(c * 16 + (r % 2) * 8 + 8, r * 16 + 12, 8, 7, 0, 0, Math.PI); x.fill(); x.strokeStyle = 'rgba(120,30,40,.4)'; x.stroke(); } });
const brickCrackTex = canvasTex(256, 256, (x, w, h) => { x.drawImage(brickTex.image, 0, 0); crackOver(x, w, h, 7, false); });
const brickBurnTex = canvasTex(256, 256, (x, w, h) => { x.drawImage(brickTex.image, 0, 0); crackOver(x, w, h, 13, true); });
const woodTex = canvasTex(128, 128, (x, w, h) => { x.fillStyle = '#8a5a34'; x.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { x.fillStyle = `rgba(60,35,18,${0.25 + R0() * 0.2})`; x.fillRect(0, i * 16, w, 2); } });
const sandTex = canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#e2b56e'; x.fillRect(0, 0, w, h); for (let i = 0; i < 4000; i++) { x.fillStyle = `rgba(${150 + R0() * 80 | 0},${110 + R0() * 60 | 0},60,.25)`; x.fillRect(R0() * w, R0() * h, 2, 2); } }, [6, 6]);
const grassTex = canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#5f9e3a'; x.fillRect(0, 0, w, h); for (let i = 0; i < 5000; i++) { x.fillStyle = `rgba(${40 + R0() * 60 | 0},${110 + R0() * 70 | 0},${30 + R0() * 30 | 0},.35)`; x.fillRect(R0() * w, R0() * h, 2, 3); } }, [5, 5]);
const cloudTex = canvasTex(256, 128, (x, w, h) => { for (let i = 0; i < 22; i++) { const cx = 40 + R0() * 176, cy = 70 + R0() * 30 - Math.abs(cx - 128) * 0.15, r = 18 + R0() * 26, g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(0.7, 'rgba(255,255,255,.8)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); } });
const puffTex = canvasTex(64, 64, (x, w, h) => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.5, 'rgba(255,255,255,.6)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); });
const M = { brick: new THREE.MeshStandardMaterial({ map: brickTex, roughness: 0.9 }), trim: new THREE.MeshStandardMaterial({ color: 0xa8303a, roughness: 0.8 }), roof: new THREE.MeshStandardMaterial({ map: roofTex, roughness: 0.8 }),
  wood: new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.9 }), stone: new THREE.MeshStandardMaterial({ color: 0x8c8f93, roughness: 0.95, flatShading: true }), dark: new THREE.MeshStandardMaterial({ color: 0x2a2018, roughness: 1 }),
  banner: new THREE.MeshStandardMaterial({ color: 0xd8262f, roughness: 0.8, side: THREE.DoubleSide }), sand: new THREE.MeshStandardMaterial({ map: sandTex, roughness: 1 }), grass: new THREE.MeshStandardMaterial({ map: grassTex, roughness: 1 }),
  brickCrack: new THREE.MeshStandardMaterial({ map: brickCrackTex, roughness: 0.95, color: 0xe2d8c8 }), brickBurn: new THREE.MeshStandardMaterial({ map: brickBurnTex, roughness: 1, color: 0xa89c8c }),
  roofBurn: new THREE.MeshStandardMaterial({ map: roofTex, roughness: 1, color: 0x6a5050 }), woodBurn: new THREE.MeshStandardMaterial({ map: woodTex, roughness: 1, color: 0x4a3a30 }),
  bronze: new THREE.MeshStandardMaterial({ color: 0x6b5a3a, metalness: 0.7, roughness: 0.35 }), iron: new THREE.MeshStandardMaterial({ color: 0x2b2b2e, metalness: 0.6, roughness: 0.4 }) };

// water: animated waves, turquoise in the shallows round the island, deep blue farther out, a foam ring at the shore
const waterU = { time: { value: 0 }, isl: { value: new THREE.Vector3(0, -200, 30) }, sunDir: { value: new THREE.Vector3(0.4, 0.8, -0.4).normalize() } };
const water = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000, 1, 1).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: Object.assign(waterU, THREE.UniformsLib.fog), fog: true,
  vertexShader: 'varying vec3 vW;\n#include <fog_pars_vertex>\n void main(){ vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition; \n #include <fog_vertex>\n }',
  fragmentShader: `uniform float time; uniform vec3 isl; uniform vec3 sunDir; varying vec3 vW;
    #include <fog_pars_fragment>
    float wv(vec2 p){ return sin(p.x*0.21+time*1.3)*0.5 + sin(p.y*0.17-time*1.1)*0.5 + sin((p.x+p.y)*0.37+time*1.9)*0.25 + sin((p.x-p.y)*0.83-time*2.3)*0.12; }
    void main(){ vec2 p = vW.xz; float e = 0.6; vec3 n = normalize(vec3(-(wv(p+vec2(e,0.0))-wv(p))/e*0.35, 1.0, -(wv(p+vec2(0.0,e))-wv(p))/e*0.35));
      float d = length(p - isl.xy) - isl.z; vec3 deep = vec3(0.05,0.30,0.55), mid = vec3(0.10,0.52,0.72), shal = vec3(0.28,0.78,0.78);
      vec3 c = mix(shal, mid, smoothstep(0.0, 22.0, d)); c = mix(c, deep, smoothstep(30.0, 160.0, d));
      vec3 v = normalize(cameraPosition - vW); float fr = pow(1.0 - max(dot(n, v), 0.0), 3.0); c = mix(c, vec3(0.70,0.85,0.96), fr*0.3);
      vec3 hdir = normalize(sunDir + v); c += vec3(1.0,0.95,0.85) * pow(max(dot(n, hdir), 0.0), 120.0) * 0.9;
      float foam = smoothstep(4.5, 0.0, d + sin(atan(p.y-isl.y, p.x-isl.x)*9.0 + time*1.5)*0.8) ; c = mix(c, vec3(0.95,0.98,1.0), foam*0.85);
      float caps = smoothstep(1.15, 1.3, wv(p*1.7)); c = mix(c, vec3(0.9,0.95,1.0), caps*0.25*smoothstep(20.0,80.0,d));
      gl_FragColor = vec4(c, 1.0);
      #include <fog_fragment>
      #include <colorspace_fragment>
    }` }));
water.receiveShadow = false; scene.add(water);

// ------------------------------------------------------------------ characters (low-poly, our own)
function part(geo, mat, x, y, z, parent) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; parent.add(m); return m; }
const mat = c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.75 });
function makeChar(kind) {
  const g = new THREE.Group();
  if (kind === 'skeleton') { const bone = mat(0xf2efe6); part(new THREE.SphereGeometry(0.34, 12, 10), bone, 0, 1.62, 0, g); [-0.12, 0.12].forEach(x => part(new THREE.SphereGeometry(0.08, 8, 6), mat(0x111111), x, 1.66, 0.28, g));
    part(new THREE.SphereGeometry(0.37, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat(0x55595f), 0, 1.7, 0, g); part(new THREE.BoxGeometry(0.5, 0.55, 0.28), bone, 0, 1.08, 0, g);
    [-0.33, 0.33].forEach(x => part(new THREE.CylinderGeometry(0.06, 0.05, 0.7), bone, x, 1.05, 0, g)); [-0.13, 0.13].forEach(x => part(new THREE.CylinderGeometry(0.07, 0.06, 0.8), bone, x, 0.4, 0, g));
    part(new THREE.BoxGeometry(0.07, 0.9, 0.04), mat(0xb8bcc2), 0.38, 1.35, 0.15, g); }
  else if (kind === 'orc') { const sk = mat(0x6e9a3a); part(new THREE.SphereGeometry(0.42, 12, 10), sk, 0, 1.7, 0, g); [-0.14, 0.14].forEach(x => part(new THREE.ConeGeometry(0.05, 0.16, 6), mat(0xfff8e0), x, 1.55, 0.36, g));
    [-0.15, 0.15].forEach(x => part(new THREE.SphereGeometry(0.06, 8, 6), mat(0xffd21a), x, 1.78, 0.36, g)); part(new THREE.BoxGeometry(0.85, 0.75, 0.5), mat(0x6b4426), 0, 1.05, 0, g);
    [-0.52, 0.52].forEach(x => part(new THREE.CylinderGeometry(0.14, 0.12, 0.75), sk, x, 1.05, 0, g)); [-0.2, 0.2].forEach(x => part(new THREE.CylinderGeometry(0.14, 0.12, 0.65), mat(0x3e2a18), x, 0.33, 0, g));
    part(new THREE.CylinderGeometry(0.06, 0.06, 1.1), M.wood, 0.6, 1.3, 0.2, g); part(new THREE.BoxGeometry(0.4, 0.3, 0.08), M.iron, 0.6, 1.85, 0.2, g); }
  else if (kind === 'wizard') { const rb = mat(0x5b2fa0); part(new THREE.ConeGeometry(0.45, 1.3, 12), rb, 0, 0.65, 0, g); part(new THREE.SphereGeometry(0.28, 12, 10), mat(0xe8b88f), 0, 1.45, 0, g);
    part(new THREE.ConeGeometry(0.2, 0.45, 8), mat(0xf4f4f4), 0, 1.22, 0.16, g); part(new THREE.ConeGeometry(0.36, 0.85, 10), rb, 0, 1.95, 0, g); part(new THREE.CylinderGeometry(0.42, 0.42, 0.05, 14), rb, 0, 1.58, 0, g);
    part(new THREE.CylinderGeometry(0.04, 0.04, 1.7), M.wood, 0.42, 0.95, 0.1, g); const orb = part(new THREE.SphereGeometry(0.16, 12, 10), new THREE.MeshStandardMaterial({ color: 0x9ad8ff, emissive: 0x4aa8ff, emissiveIntensity: 2 }), 0.42, 1.85, 0.1, g); g.userData.orb = orb; }
  else if (kind === 'knight') { const ar = new THREE.MeshStandardMaterial({ color: 0x9ea6ae, metalness: 0.7, roughness: 0.35 }); part(new THREE.SphereGeometry(0.33, 12, 10), ar, 0, 1.66, 0, g); part(new THREE.BoxGeometry(0.4, 0.07, 0.05), mat(0x111111), 0, 1.66, 0.3, g);
    part(new THREE.BoxGeometry(0.06, 0.35, 0.3), mat(0xc82222), 0, 2.02, 0, g); part(new THREE.BoxGeometry(0.62, 0.7, 0.38), ar, 0, 1.08, 0, g); [-0.4, 0.4].forEach(x => part(new THREE.CylinderGeometry(0.1, 0.09, 0.72), ar, x, 1.06, 0, g));
    [-0.15, 0.15].forEach(x => part(new THREE.CylinderGeometry(0.1, 0.09, 0.7), ar, x, 0.35, 0, g)); const sh = part(new THREE.CylinderGeometry(0.36, 0.36, 0.08, 16), mat(0x2a4fa0), -0.45, 1.1, 0.25, g); sh.rotation.x = Math.PI / 2; }
  else if (kind === 'hero') { const sk = mat(0xf0c39a); part(new THREE.SphereGeometry(0.36, 14, 12), sk, 0, 1.62, 0, g); part(new THREE.BoxGeometry(0.42, 0.08, 0.1), mat(0x3a2414), 0, 1.5, 0.32, g);
    [-0.12, 0.12].forEach(x => part(new THREE.SphereGeometry(0.05, 8, 6), mat(0x111111), x, 1.7, 0.31, g)); part(new THREE.SphereGeometry(0.39, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat(0xe0b432), 0, 1.72, 0, g);
    part(new THREE.BoxGeometry(0.06, 0.3, 0.42), mat(0xd22a2a), 0, 2.08, 0, g); part(new THREE.BoxGeometry(0.75, 0.75, 0.45), mat(0x2d5fb0), 0, 1.05, 0, g); part(new THREE.BoxGeometry(0.78, 0.12, 0.47), mat(0xe0b432), 0, 0.85, 0, g);
    const c = part(new THREE.CylinderGeometry(0.16, 0.2, 1.1, 12), M.iron, 0.45, 1.3, 0.3, g); c.rotation.x = 1.2; }
  return g;
}
// portraits: render a model to a small image (top HUD faces + the MVP card)
const portraitCache = {};
function portrait(kind) { if (portraitCache[kind]) return portraitCache[kind];
  const S = 128, rt = new THREE.WebGLRenderTarget(S, S), sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, 0.1, 20); sc.background = new THREE.Color(kind === 'hero' ? 0x2f6fd0 : 0x7a2a24);
  sc.add(new THREE.HemisphereLight(0xffffff, 0x444444, 2.2)); const dl = new THREE.DirectionalLight(0xffffff, 2); dl.position.set(1, 2, 3); sc.add(dl); const ch = makeChar(kind); ch.rotation.y = -0.35; sc.add(ch);
  cam.position.set(0, 1.62, 2.4); cam.lookAt(0, 1.55, 0); renderer.setRenderTarget(rt); renderer.render(sc, cam); const px = new Uint8Array(S * S * 4); renderer.readRenderTargetPixels(rt, 0, 0, S, S, px); renderer.setRenderTarget(null); rt.dispose();
  const c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), id = x.createImageData(S, S);
  for (let y = 0; y < S; y++) for (let i = 0; i < S * 4; i++) id.data[(S - 1 - y) * S * 4 + i] = px[y * S * 4 + i];
  x.putImageData(id, 0, 0); return (portraitCache[kind] = c.toDataURL()); }

// ------------------------------------------------------------------ world: your tower + cannon, island, castle, mountains, clouds
const world = new THREE.Group(); scene.add(world);
const CANNON = new THREE.Vector3(0, 22, 0);
// your tower top (foreground): parapet blocks along the bottom of the view + the cannon
const myTower = new THREE.Group(); scene.add(myTower);
{ const floor = new THREE.Mesh(new THREE.CylinderGeometry(7.5, 8, 2, 20), M.brick); floor.position.set(0, 20, 2); floor.receiveShadow = true; myTower.add(floor);
  const body = new THREE.Mesh(new THREE.CylinderGeometry(7.8, 9, 20, 20), M.brick); body.position.set(0, 10, 2); myTower.add(body);
  for (let k = 0; k < 11; k++) { const th = -1.25 + k * 0.25, b = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.5, 1.1), M.brick); b.position.set(Math.sin(th) * 7.2, 21.75, 2 - Math.cos(th) * 7.2); b.rotation.y = -th; b.castShadow = true; myTower.add(b); }
  const ban = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 4), new THREE.MeshStandardMaterial({ color: 0x2a62c8, side: THREE.DoubleSide })); ban.position.set(-5.5, 19, -4.8); myTower.add(ban); }
const cannon = new THREE.Group(); scene.add(cannon); cannon.position.set(0, 22.1, 1.5);
{ const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.48, 3.2, 18), M.bronze); bar.rotation.x = Math.PI / 2; bar.position.z = -1.2; cannon.add(bar);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.08, 8, 18), M.bronze); ring.position.z = -2.75; cannon.add(ring); const cart = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.6, 1.6), M.wood); cart.position.set(0, -0.55, 0.1); cannon.add(cart);
  [-0.65, 0.65].forEach(x => { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.16, 16), M.wood); w.rotation.z = Math.PI / 2; w.position.set(x, -0.75, 0.2); cannon.add(w); }); }
// rocks in the water and mountains behind (built per level from the seed)
const rockGeo = new THREE.DodecahedronGeometry(1, 0);
function mountain(x, z, r, h, col, rnd) { const g = new THREE.ConeGeometry(r, h, 9, 4), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y > -h / 2 + 0.1 && y < h / 2 - 0.1) { p.setX(i, p.getX(i) * (0.8 + rnd() * 0.4)); p.setZ(i, p.getZ(i) * (0.8 + rnd() * 0.4)); p.setY(i, y + (rnd() - 0.5) * h * 0.08); } }
  g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: col, roughness: 1, flatShading: true })); m.position.set(x, h / 2 - 2, z); return m; }

// ------------------------------------------------------------------ level state
let L = null; // { lvl, D, ix, iz, parts[], defs[], wind:{x,z,s}, myHp, totalHp, ... }
const tmpV = new THREE.Vector3(), tmpB = new THREE.Box3();
const NAMES = ['Saltbeard', 'Barracuda', 'Redfish', 'Marlin', 'Pelican', 'Tarpon', 'Gator', 'Stingray', 'Hurricane', 'Corsair'];
function buildLevel(lvl) {
  while (world.children.length) { const o = world.children.pop(); o.traverse(n => { if (n.geometry) n.geometry.dispose(); }); }
  const rnd = rng(lvl * 7919 + 13), D = 150 + Math.min(lvl, 12) * 11 + rnd() * 15, ix = (rnd() - 0.5) * 30, iz = -D;
  L = { lvl, D, ix, iz, parts: [], defs: [], myHp: 100, dmg: 0, kills: 0, towersDown: 0, shots: 0, over: false };
  // island: sand base, grass top, rocks
  const R = 28 + Math.min(lvl, 10) * 0.8; waterU.isl.value.set(ix, iz, R + 2);
  const sand = new THREE.Mesh(new THREE.CylinderGeometry(R, R + 6, 3, 40), M.sand); sand.position.set(ix, 0.3, iz); sand.receiveShadow = true; world.add(sand);
  const grass = new THREE.Mesh(new THREE.CylinderGeometry(R - 6, R - 2, 1.2, 40), M.grass); grass.position.set(ix, 2.2, iz); grass.receiveShadow = true; world.add(grass);
  for (let k = 0; k < 18; k++) { const a = rnd() * 6.283, rr = R - 3 + rnd() * 7, s = 1.5 + rnd() * 3; const r = new THREE.Mesh(rockGeo, M.stone); r.position.set(ix + Math.cos(a) * rr, 1 + s * 0.3, iz + Math.sin(a) * rr); r.scale.set(s, s * 0.7, s); r.rotation.set(rnd() * 3, rnd() * 3, 0); r.castShadow = r.receiveShadow = true; world.add(r); }
  for (let k = 0; k < 7; k++) { const a = rnd() * 6.283, rr = 30 + rnd() * (D - 60), s = 2 + rnd() * 4, r = new THREE.Mesh(rockGeo, M.stone); r.position.set(ix * rr / D + Math.cos(a) * (12 + rnd() * 40) * (rnd() < 0.5 ? -1 : 1), s * 0.25, -rr); r.scale.set(s * 1.4, s * 0.6, s); world.add(r); }
  // mountains behind the island and to the sides
  for (let k = 0; k < 16; k++) { const x = ix + (k - 7.5) * 75 + (rnd() - 0.5) * 30, z = iz - 260 - rnd() * 240, h = 60 + rnd() * 90; world.add(mountain(x, z, 55 + rnd() * 40, h, [0x3c4f6e, 0x4a5d7c, 0x34465f][k % 3], rnd)); }
  for (let k = 0; k < 6; k++) { const sd = k % 2 ? 1 : -1, x = ix + sd * (230 + rnd() * 140), z = iz - 60 - rnd() * 220; world.add(mountain(x, z, 45 + rnd() * 30, 45 + rnd() * 55, 0x46607a, rnd)); }
  // clouds
  for (let k = 0; k < 10; k++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudTex, transparent: true, depthWrite: false, fog: false, opacity: 0.95 })); s.position.set(ix + (rnd() - 0.5) * 900, 120 + rnd() * 140, iz - 300 - rnd() * 400); s.scale.set(220 + rnd() * 160, 100 + rnd() * 60, 1); s.userData.cloud = 1; world.add(s); }
  // castle: a keep with towers; harder levels add towers, height and a back tower
  const C = new THREE.Group(); C.position.set(ix, 2.8, iz); world.add(C); L.castle = C;
  const nT = Math.min(1 + Math.floor((lvl + 1) / 2), 4), keepH = 8 + Math.min(lvl, 8) * 0.6;
  const addPart = (mesh, kind, hp, parent) => { mesh.castShadow = mesh.receiveShadow = true; C.add(mesh); const p = { mesh, kind, hp, max: hp, parent, alive: true }; L.parts.push(p); return p; };
  const keep = addPart(new THREE.Mesh(new THREE.BoxGeometry(12, keepH, 10), M.brick), 'keep', 160, null); keep.mesh.position.set(0, keepH / 2, 0);
  const trim = addPart(new THREE.Mesh(new THREE.BoxGeometry(12.4, 0.8, 10.4), M.trim), 'trim', 30, keep); trim.mesh.position.set(0, keepH - 0.6, 0);
  const tops = [];
  const crenels = (cx, cy, cz, w, d, parent) => { for (let i = 0; i < Math.round(w / 1.6); i++) [-1, 1].forEach(s => { const b = addPart(new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.1, 0.9), M.brick), 'crenel', 12, parent); b.mesh.position.set(cx - w / 2 + 0.6 + i * (w - 1.2) / Math.max(1, Math.round(w / 1.6) - 1), cy + 0.55, cz + s * (d / 2 - 0.45)); }); };
  crenels(0, keepH, 0, 12, 10, keep); tops.push({ x: 0, y: keepH, z: 1.8, part: keep, w: 9 });
  // door + windows + banners (decor that goes with the keep)
  const door = new THREE.Mesh(new THREE.BoxGeometry(2.4, 3.6, 0.3), M.dark); door.position.set(0, 1.8, 5.05); keep.mesh.parent.add(door); keep.decor = [door];
  [-3.6, 3.6].forEach(x => { const b = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 4.2), M.banner); b.position.set(x, keepH - 3, 5.08); C.add(b); keep.decor.push(b); });
  const TPOS = [[-7.5, 4.5], [7.5, 4.5], [-6, -6], [6.5, -6]];
  for (let t = 0; t < nT; t++) { const [tx, tz] = TPOS[t], th = keepH + 5 + rnd() * 4 + (t >= 2 ? 3 : 0), tr = 2.6 + rnd() * 0.6;
    const tw = addPart(new THREE.Mesh(new THREE.CylinderGeometry(tr, tr + 0.3, th, 16), M.brick), 'tower', 120, null); tw.mesh.position.set(tx, th / 2, tz);
    const band = addPart(new THREE.Mesh(new THREE.CylinderGeometry(tr + 0.35, tr + 0.35, 0.7, 16), M.trim), 'trim', 18, tw); band.mesh.position.set(tx, th - 0.4, tz);
    const roof = addPart(new THREE.Mesh(new THREE.ConeGeometry(tr + 0.9, 4 + rnd() * 1.5, 16), M.roof), 'roof', 40, tw); roof.mesh.position.set(tx, th + 2.6 + 0.7, tz);
    const win = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.6, 0.3), M.dark); win.position.set(tx, th - 3, tz + tr + 0.05); C.add(win); tw.decor = [win];
    // a wooden balcony on the tower's front for a defender
    const bal = addPart(new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.35, 2), M.wood), 'balcony', 25, tw); bal.mesh.position.set(tx, th - 4.6, tz + tr + 0.9);
    tops.push({ x: tx, y: th - 4.4, z: tz + tr + 0.9, part: bal, w: 2.2 }); L.towers = (L.towers || 0) + 1; tw.isTower = true; }
  L.totalHp = L.parts.reduce((a, p) => a + p.max, 0);
  // defenders: types cycle with level
  const kinds = ['skeleton', 'orc', 'skeleton', 'wizard', 'knight', 'orc', 'skeleton'], nD = Math.min(2 + Math.floor(lvl / 2), 6);
  const slots = tops.slice(); while (slots.length < nD) slots.push({ ...tops[0], x: (rnd() - 0.5) * 8, z: 3.6 });
  for (let i = 0; i < nD; i++) { const s = slots[i % slots.length], kind = kinds[(i + lvl) % kinds.length], ch = makeChar(kind); const x = s === tops[0] || i >= tops.length ? (i === 0 ? 0 : (rnd() - 0.5) * 8) : s.x;
    ch.position.set(x, s.y, s.z); ch.rotation.y = Math.atan2(-ix - x, -iz - s.z); C.add(ch); ch.traverse(n => { if (n.isMesh) n.castShadow = true; });
    L.defs.push({ kind, mesh: ch, part: s.part, alive: true, home: x, patrol: lvl >= 4 && s.w > 4 ? (2 + rnd() * 2) : 0, ph: rnd() * 6, fall: null }); }
  L.enemyName = NAMES[(lvl * 3) % NAMES.length] + (100 + (lvl * 37) % 900);
  newWind(rnd); sun.position.set(ix + 60, 120, iz + 80); sun.target.position.set(ix, 0, iz);
  // camera home: behind the cannon looking at the castle
  aimYaw = Math.atan2(ix, -iz); aimPitch = Math.atan2(8 - CANNON.y, D); camHome(true);
  hud(); faces(); }
// ------------------------------------------------------------------ online (Dec 19 2026: "two player exactly like the golf game"; see online.js)
// ON.on: in an online game. ON.mine(res): my shot is done -> online.js sends it. ON.replayEnd: a replayed shot finished.
const ON = { on: false, replayEnd: null, mine: null, seed: '', shotNo: 0 };
function setWind(w) { L.wind = { x: Math.cos(w.a), z: Math.sin(w.a) * 0.35, s: w.s }; const n = Math.hypot(L.wind.x, L.wind.z); L.wind.x /= n; L.wind.z /= n; }
function strRng(str) { let h = 2166136261 >>> 0; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return rng(h); }
function snapshot() { return { h: L.parts.map(p => (p.alive ? Math.max(1, Math.round(p.hp)) : 0)), d: L.defs.map(d => (d.alive ? 1 : 0)) }; }
// bring the castle to a saved state: quietly (a fresh board) or with the crumbling (the end of a replayed shot)
function applySnap(sn, loud) { if (!sn) return;
  sn.h.forEach((v, i) => { const p = L.parts[i]; if (!p || !p.alive) return; if (v <= 0) { if (loud) breakPart(p, p.mesh.getWorldPosition(new THREE.Vector3())); else { p.alive = false; p.hp = 0; p.mesh.visible = false; (p.decor || []).forEach(d => d.visible = false); if (p.isTower) L.towersDown++; } } else if (v < p.hp - 0.5 || !loud) { p.hp = Math.min(p.max, v); damageLook(p); } });
  sn.d.forEach((v, i) => { const d = L.defs[i]; if (!d || !d.alive || v) return; if (loud) killDef(d, d.mesh.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, 0, -2)), true); else { d.alive = false; d.mesh.visible = false; L.kills++; } }); }
function clearFx() { balls.splice(0).forEach(b => scene.remove(b.m)); debris.splice(0).forEach(d => scene.remove(d.m)); fx.splice(0).forEach(f => scene.remove(f.s)); }
// set up the board for one player's castle (yours on your turn, someone else's while you watch)
function onlineBoard(lvl, p, wind, label) { ['win', 'lose', 'title', 'menu', 'how'].forEach(id => $(id).classList.remove('on')); clearFx(); buildLevel(lvl); L.kills = 0; applySnap(p.snap, false); L.kills = p.kills; L.myHp = p.hp; L.shots = p.shots; if (wind) setWind(wind); $('meName').textContent = label || 'You'; hud(); faces(); scope(false); }
function onlineMyTurn(st, seat) { ON.shotNo = st.shotNo; ON.seed = st.seed; onlineBoard(st.lvl, st.p[seat], st.wind, 'You'); mode = 'aim'; hint('Your turn · touch and drag to aim'); say('Your turn', 'Shot ' + (st.p[seat].shots + 1) + ' of ' + st.maxShots + ' · wind ' + L.wind.s.toFixed(1), 1700); }
function onlineWatch(st, seat, name) { onlineBoard(st.lvl, st.p[seat], st.wind, name); mode = 'wait'; hint(''); }
// play someone's shot back on their castle, then snap it to what their phone reported
function onlineReplay(lvl, before, input, name, done) { onlineBoard(lvl, before, input.wind, name); mode = 'wait'; hint('');
  if (!input.res) { say(name, 'turn passed', 1400); setTimeout(done, 1500); return; }
  aimYaw = input.yaw; aimPitch = input.pitch; scope(true); setTimeout(() => { ON.replayEnd = () => { ON.replayEnd = null; applySnap(input.res.snap, true); L.myHp = input.res.hp; hud(); faces(); setTimeout(done, 1600); }; fire(true); }, 900); }
function onlineMine() { const res = { castle: pctCastle(), kills: L.kills, hp: Math.max(0, Math.round(L.myHp)), won: checkWin(), snap: snapshot() }; mode = 'wait'; hint('');
  if (res.won) { sfx('win'); say('Castle taken!', 'in ' + L.shots + ' shot' + (L.shots === 1 ? '' : 's'), 2200); } else if (res.hp <= 0) { sfx('lose'); say('Tower down', null, 1800); }
  setTimeout(() => ON.mine && ON.mine({ yaw: L.lastAim[0], pitch: L.lastAim[1], res }), res.won || res.hp <= 0 ? 1600 : 300); }
function newWind(rnd) { const lvl = L.lvl, max = Math.min(2 + lvl * 0.9, 14), s = (rnd ? rnd() : Math.random()) * max, a = (rnd ? rnd() : Math.random()) * Math.PI * 2; L.wind = { x: Math.cos(a), z: Math.sin(a) * 0.35, s }; const n = Math.hypot(L.wind.x, L.wind.z); L.wind.x /= n; L.wind.z /= n; }

// ------------------------------------------------------------------ HUD
function pctCastle() { const hp = L.parts.reduce((a, p) => a + Math.max(0, p.alive ? p.hp : 0), 0); return Math.round(hp / L.totalHp * 100); }
function hud() { const cp = pctCastle(); $('enPct').textContent = cp + '%'; $('enBar').firstElementChild.style.width = cp + '%'; $('myPct').textContent = Math.max(0, Math.round(L.myHp)) + '%'; $('myBar').firstElementChild.style.width = Math.max(0, L.myHp) + '%';
  $('enName').textContent = L.enemyName; $('lvlN').textContent = L.lvl; $('coinN').textContent = save.coins; $('trophyN').textContent = save.trophies;
  const w = L.wind; $('windV').textContent = w.s.toFixed(1); // arrow: screen direction of the wind as seen from the tower (x across, z toward/away)
  const ang = Math.atan2(w.z, w.x) * 180 / Math.PI; document.querySelector('#wind svg').style.transform = `rotate(${ang}deg)`; }
function faces() { $('myFace').innerHTML = `<div class="face"><img src="${portrait('hero')}"></div>`; $('enFaces').innerHTML = L.defs.map(d => `<div class="face${d.alive ? '' : ' dead'}"><img src="${portrait(d.kind)}"></div>`).join(''); }
let msgT = 0; function say(big, small, ms = 1300) { const m = $('msg'); m.innerHTML = big + (small ? `<small>${small}</small>` : ''); m.className = 'hud on'; clearTimeout(msgT); msgT = setTimeout(() => { m.className = 'hud'; }, ms); }
const hint = t => { $('hintT').textContent = t; $('hint').style.display = t ? '' : 'none'; };

// ------------------------------------------------------------------ camera
let aimYaw = 0, aimPitch = 0, mode = 'title', scopeOn = false, camMode = 'home', camT = 0, shake = 0;
const camPos = new THREE.Vector3(), camLook = new THREE.Vector3();
function aimDir() { return new THREE.Vector3(Math.sin(aimYaw) * Math.cos(aimPitch), Math.sin(aimPitch), -Math.cos(aimYaw) * Math.cos(aimPitch)); }
function scopeFov() { const hw = 11; const hf = 2 * Math.atan(hw / L.D); return THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(hf / 2) / camera.aspect)); }
function homeFov() { const hf = 2 * Math.atan(44 / L.D); return clamp(THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(hf / 2) / camera.aspect)), 30, 62); }
function camHome(snap) { camMode = 'home'; const tgt = new THREE.Vector3(L.ix, 9, L.iz); camPos.set(1.8, 26.5, 9.5); camLook.copy(tgt); if (snap) { camera.position.copy(camPos); camera.lookAt(camLook); camera.fov = homeFov(); camera.updateProjectionMatrix(); } }

// ------------------------------------------------------------------ projectiles, particles, debris
const G = new THREE.Vector3(0, -14, 0);
const balls = [], fx = [], debris = [];
const ballGeo = new THREE.SphereGeometry(0.45, 14, 10);
function launch(from, to, opts) { // a ball that lands on `to` in still air; the wind pushes it off line
  const d = to.clone().sub(from), dist = d.length(), T = 1.0 + dist / 115, aw = opts.wind ? new THREE.Vector3(L.wind.x, 0, L.wind.z).multiplyScalar(L.wind.s * 0.32) : new THREE.Vector3();
  const v0 = d.clone().sub(G.clone().multiplyScalar(0.5 * T * T)).divideScalar(T);
  const m = new THREE.Mesh(ballGeo, opts.magic ? new THREE.MeshStandardMaterial({ color: 0xb98cff, emissive: 0x8a4dff, emissiveIntensity: 2.5 }) : M.iron); m.position.copy(from); m.castShadow = true; scene.add(m);
  const b = { m, p: from.clone(), v: v0, a: G.clone().add(aw), t: 0, T, opts, trail: 0 }; balls.push(b); return b; }
function puff(pos, color, size, life, vel, grow) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color, transparent: true, depthWrite: false, opacity: 0.9 })); s.position.copy(pos); s.scale.setScalar(size); scene.add(s); fx.push({ s, life, t: 0, vel: vel || new THREE.Vector3(), grow: grow || 1.5, size }); }
function explosion(pos, big) { for (let i = 0; i < (big ? 14 : 8); i++) puff(pos.clone().add(new THREE.Vector3((Math.random() - 0.5) * 2, Math.random() * 1.5, (Math.random() - 0.5) * 2)), i < 4 ? 0xffc04a : 0x9a948c, big ? 3 : 2, 1.2 + Math.random(), new THREE.Vector3((Math.random() - 0.5) * 3, 2 + Math.random() * 3, (Math.random() - 0.5) * 3), 2.4);
  puff(pos, 0xfff0b0, big ? 7 : 4, 0.25, null, 2); }
function splash(pos) { for (let i = 0; i < 16; i++) puff(pos.clone().setY(0.5), 0xffffff, 1.6, 0.9 + Math.random() * 0.5, new THREE.Vector3((Math.random() - 0.5) * 6, 6 + Math.random() * 8, (Math.random() - 0.5) * 6), 1.3); }
function breakPart(p, from) { if (!p.alive) return; p.alive = false; p.hp = 0; const m = p.mesh; m.updateMatrixWorld(); tmpB.setFromObject(m); const size = tmpB.getSize(new THREE.Vector3()), c = tmpB.getCenter(new THREE.Vector3());
  const n = p.kind === 'crenel' ? 3 : p.kind === 'keep' ? 40 : p.kind === 'tower' ? 32 : 10, mt = Array.isArray(m.material) ? m.material[0] : m.material;
  for (let i = 0; i < n; i++) { const s = Math.min(1.6, 0.4 + Math.random() * Math.max(size.x, size.z) * 0.16), ch = new THREE.Mesh(new THREE.BoxGeometry(s, s * 0.7, s), mt); ch.position.set(c.x + (Math.random() - 0.5) * size.x, c.y + (Math.random() - 0.5) * size.y, c.z + (Math.random() - 0.5) * size.z); ch.castShadow = true; scene.add(ch);
    const out = ch.position.clone().sub(from || c).setY(0).normalize(); debris.push({ m: ch, v: out.multiplyScalar(3 + Math.random() * 6).add(new THREE.Vector3(0, 3 + Math.random() * 6, 0)), w: new THREE.Vector3(Math.random() * 6, Math.random() * 6, Math.random() * 6), life: 60 }); }
  m.visible = false; (p.decor || []).forEach(d => d.visible = false); (p.scorch || []).forEach(sp => scene.remove(sp)); p.smoke = null; for (let i = 0; i < 4; i++) puff(c.clone().add(new THREE.Vector3((Math.random() - 0.5) * size.x, (Math.random() - 0.5) * size.y, 0)), 0xc9c2b6, 3 + Math.random() * 2, 2 + Math.random(), new THREE.Vector3(0, 1.5, 0), 2.2);
  if (p.isTower) L.towersDown++;
  L.parts.forEach(q => { if (q.parent === p) breakPart(q, from); }); L.defs.forEach(d => { if (d.alive && d.part === p) killDef(d, c, true); }); }
function chips(pt, mt, n) { const m0 = Array.isArray(mt) ? mt[0] : mt; for (let i = 0; i < n; i++) { const s = 0.25 + Math.random() * 0.6, ch = new THREE.Mesh(new THREE.BoxGeometry(s, s * 0.7, s), m0); ch.position.copy(pt); ch.castShadow = true; scene.add(ch);
  debris.push({ m: ch, v: new THREE.Vector3((Math.random() - 0.5) * 10, 3 + Math.random() * 8, 2 + Math.random() * 7), w: new THREE.Vector3(Math.random() * 9, Math.random() * 9, Math.random() * 9), life: 25 }); } }
function scorch(p, pt) { // a burnt crater on the wall where the ball hit, stays until the part falls
  const sp = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: scorchTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, fog: true }));
  const toCam = new THREE.Vector3(0, 23, 0).sub(pt).setY(0).normalize(); sp.position.copy(pt).addScaledVector(toCam, 0.35); sp.lookAt(sp.position.clone().add(toCam)); sp.scale.setScalar(2.6 + Math.random() * 1.2); sp.rotation.z = Math.random() * 6;
  scene.add(sp); (p.scorch = p.scorch || []).push(sp); }
function damageLook(p, pt) { const f = p.hp / p.max, m = p.mesh; // cracked under 70%, burnt and smoking under 40%, on fire under 25%; towers lean when badly hit
  if (p.kind === 'roof') m.material = f < 0.5 ? M.roofBurn : m.material; else if (p.kind === 'balcony') m.material = f < 0.5 ? M.woodBurn : m.material;
  else if (p.kind !== 'trim') m.material = f < 0.4 ? M.brickBurn : f < 0.7 ? M.brickCrack : m.material;
  if (f < 0.4 && !p.smoke) p.smoke = { t: 0, fire: false }; if (f < 0.25 && p.smoke) p.smoke.fire = true;
 }
function killDef(d, from, fell) { if (!d.alive) return; d.alive = false; L.kills++; const wp = d.mesh.getWorldPosition(new THREE.Vector3()); d.fall = { v: wp.clone().sub(from).setY(0).normalize().multiplyScalar(4).add(new THREE.Vector3(0, fell ? 1 : 7, 0)), w: (Math.random() - 0.5) * 8, t: 0 };
  sfx('kill'); setTimeout(() => say("Got 'Em!", null, 1100), 120); faces(); }
function blast(pt, direct) { // damage everything near the impact point
  const before = pctCastle(); let hitPart = direct; const R = 3.4; sfx('blast'); explosion(pt, true); shake = Math.max(shake, 0.9);
  L.parts.forEach(p => { if (!p.alive) return; p.mesh.updateMatrixWorld(); tmpB.setFromObject(p.mesh); const d = tmpB.distanceToPoint(pt); if (d > R) return; const dmg = 55 * (1 - d / R) + (p === hitPart ? 45 : 0); p.hp -= dmg; if (p.hp <= 0) { breakPart(p, pt); sfx('crumble', 0.7); } else damageLook(p, pt); });
  // chunks knocked out of whatever was hit, and a scorch mark on it
  chips(pt, hitPart && hitPart.alive ? hitPart.mesh.material : M.brick, 10); if (hitPart && hitPart.alive) scorch(hitPart, pt);
  L.defs.forEach(d => { if (!d.alive) return; const wp = d.mesh.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, 1, 0)); if (wp.distanceTo(pt) < 2.7) killDef(d, pt); });
  const lost = before - pctCastle(); L.dmg += lost * 140 + 0; if (lost > 0) setTimeout(() => say('−' + lost + '%', lost >= 15 ? 'Big hit!' : lost >= 8 ? 'Solid hit' : 'Chipped it', 1400), 450); hud(); return lost; }

// ------------------------------------------------------------------ turn flow
function fire(replay) { L.lastAim = [aimYaw, aimPitch]; L.replay = !!replay; const dir = aimDir(), from = CANNON.clone().add(dir.clone().multiplyScalar(2.5)); const ray = new THREE.Raycaster(camera.position.clone(), dir, 1, 3000);
  const meshes = []; L.parts.forEach(p => { if (p.alive) meshes.push(p.mesh); }); L.defs.forEach(d => { if (d.alive) d.mesh.traverse(n => { if (n.isMesh) meshes.push(n); }); }); world.children.forEach(o => { if (o.isMesh && !o.userData.cloud) meshes.push(o); });
  // Dec 19 2026 fix (Steve: "Some cannon balls fly way over for no reason"): the aim ray used to hit the far mountains
  // when the crosshair was just over a wall or between towers, so the ball was sent hundreds of meters past the castle.
  // Now only hits up to just behind the island count; otherwise the ball is sent through the crosshair point at the
  // island's distance, so a near-miss lands just past the castle.
  const camC = camera.position.clone(), islandD = Math.hypot(L.ix - camC.x, L.iz - camC.z), far = islandD + 26;
  const hit = ray.intersectObjects(meshes, false).find(h => h.distance <= far); let to;
  if (hit) to = hit.point; else { const flat = Math.hypot(dir.x, dir.z) || 1e-6, tw = dir.y < -0.001 ? -camC.y / dir.y : Infinity, tIsl = islandD / flat; to = camC.add(dir.clone().multiplyScalar(Math.min(tw, tIsl))); }
  lastTo = to.clone(); const b = launch(from, to, { wind: true, mine: true }); L.shots++; sfx('boom'); explosion(from.clone().add(dir.clone().multiplyScalar(1.5)), false); setTimeout(() => sfx('whistle', 0.7), 300); camMode = 'chase'; camT = 0; chaseBall = b; mode = 'flight'; hint(''); scope(false); }
let chaseBall = null, impactAt = null, phaseT = 0, lastTo = null;
function resolveMine(b, pt, what) { balls.splice(balls.indexOf(b), 1); scene.remove(b.m); impactAt = pt.clone(); mode = 'impact'; phaseT = 0; camMode = 'impact';
  if (what === 'water') { splash(pt); sfx('splash'); say('Try Again!', null, 1200); }
  else { const lost = blast(pt, what && what.part); if (lost <= 0 && L.defs.every(d => !d.justKilled)) {} } }
function enemyTurn() { const shooters = L.defs.filter(d => d.alive); const n = Math.min(shooters.length, L.lvl >= 6 ? 2 : 1); mode = 'enemy'; phaseT = 0; camHome(); hint(n ? 'Incoming!' : ''); L.incoming = n;
  const R = ON.on ? strRng(ON.seed + ':e:' + ON.shotNo) : Math.random;
  if (!n) return afterEnemy(); for (let i = 0; i < n; i++) setTimeout(() => { if (L.over) return; const d = shooters[i % shooters.length]; if (!d.alive) { L.incoming--; if (L.incoming <= 0) afterEnemy(); return; }
    const from = d.mesh.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, 1.6, 0)), acc = clamp(0.35 + L.lvl * 0.04, 0.35, 0.78), hitMe = R() < acc;
    const to = hitMe ? new THREE.Vector3((R() - 0.5) * 6, 19 + R() * 3, -4 + R() * 3) : new THREE.Vector3((R() - 0.5) * 40, 0, -8 - R() * 30); const dmgR = R();
    sfx('boom', 0.5); puff(from, 0xd8d0c4, 2.5, 1.2, new THREE.Vector3(0, 1, 0)); launch(from, to, { enemy: true, magic: d.kind === 'wizard', hitMe, dmgR }); }, 500 + i * 1100); }
function enemyLanded(b) { balls.splice(balls.indexOf(b), 1); scene.remove(b.m);
  if (b.opts.hitMe) { const dmg = 8 + Math.min(L.lvl, 15) * 0.6 + (b.opts.dmgR != null ? b.opts.dmgR : Math.random()) * 4; L.myHp -= dmg; sfx('hurt'); shake = 0.9; explosion(b.p, true); document.body.animate([{ background: '#a00' }, { background: '#0c2c44' }], 300); say('−' + Math.round(dmg) + '%', null, 900); hud(); }
  else { splash(b.p); sfx('splash', 0.6); }
  L.incoming--; if (L.incoming <= 0) setTimeout(afterEnemy, 700); }
function afterEnemy() { if (L.over) return; if (ON.on) { camHome(); return onlineMine(); } if (L.myHp <= 0) return lose(); newWind(); hud(); mode = 'aim'; camHome(); hint('Touch and drag to aim · let go to fire'); }
function checkWin() { const alive = L.defs.filter(d => d.alive).length; return alive === 0 || pctCastle() <= 12; }
function win() { L.over = true; mode = 'won'; sfx('win'); const coins = 120 + L.kills * 25 + L.towersDown * 20 + Math.round(L.myHp), tro = 30;
  save.coins += coins; save.trophies += tro; save.level = L.lvl + 1; persist();
  $('mvpImg').src = portrait('hero'); $('sDmg').textContent = L.dmg >= 1000 ? (L.dmg / 1000).toFixed(1) + 'K' : Math.round(L.dmg); $('sKill').textContent = L.kills; $('sTow').textContent = L.towersDown; $('rCoin').textContent = coins; $('rTro').textContent = tro;
  setTimeout(() => $('win').classList.add('on'), 900); hud(); }
function lose() { L.over = true; mode = 'lost'; sfx('lose'); $('loseP').textContent = `Castle left at ${pctCastle()}% · ${L.kills} of ${L.defs.length} defenders taken out.`; setTimeout(() => $('lose').classList.add('on'), 700); }

// ------------------------------------------------------------------ input: touch to scope in, drag to aim, let go to fire
let drag = null;
function scope(on) { scopeOn = on; $('scope').classList.toggle('on', on); cannon.visible = !on; myTower.visible = !on; }
canvas.addEventListener('pointerdown', e => { audio(); if (save.mus) startMusic(); if (mode !== 'aim') return; canvas.setPointerCapture(e.pointerId); drag = { id: e.pointerId, x: e.clientX, y: e.clientY }; scope(true); sfx('tick'); });
canvas.addEventListener('pointermove', e => { if (!drag || e.pointerId !== drag.id) return; const k = THREE.MathUtils.degToRad(camera.fov) / innerHeight * 0.85; aimYaw += (e.clientX - drag.x) * k; aimPitch = clamp(aimPitch - (e.clientY - drag.y) * k, -0.4, 0.5); drag.x = e.clientX; drag.y = e.clientY;
  hint(e.clientY > innerHeight * 0.9 ? 'Let go here to cancel' : ''); });
const up = e => { if (!drag || e.pointerId !== drag.id) return; drag = null; if (e.clientY > innerHeight * 0.9) { scope(false); hint('Touch and drag to aim · let go to fire'); return; } fire(); };
canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', e => { drag = null; scope(false); });
document.addEventListener('gesturestart', e => e.preventDefault());

// ------------------------------------------------------------------ main loop
const clock = new THREE.Clock(); let tAll = 0;
function step(dt) { tAll += dt; waterU.time.value = tAll; musicTick();
  // projectiles (substeps for hit tests)
  for (const b of balls.slice()) { const sub = 4, h = dt / sub; let done = false;
    for (let s = 0; s < sub && !done; s++) { b.v.addScaledVector(b.a, h); b.p.addScaledVector(b.v, h); b.t += h;
      if (b.opts.mine) { // castle parts, defenders, island, water
        for (const d of L.defs) { if (!d.alive) continue; const wp = d.mesh.getWorldPosition(tmpV).add(new THREE.Vector3(0, 1, 0)); if (wp.distanceTo(b.p) < 1.25) { killDef(d, b.p); resolveMine(b, b.p, { part: d.part }); done = true; break; } }
        if (done) break;
        for (const p of L.parts) { if (!p.alive) continue; tmpB.setFromObject(p.mesh); if (tmpB.distanceToPoint(b.p) < 0.45) { resolveMine(b, b.p, { part: p }); done = true; break; } }
        if (done) break;
        const dI = Math.hypot(b.p.x - L.ix, b.p.z - L.iz); if (dI < 30 && b.p.y < 3.2) { resolveMine(b, b.p, { part: null }); done = true; break; }
        if (b.p.y < 0) { resolveMine(b, b.p, 'water'); done = true; break; }
      } else if (b.opts.enemy) { if ((b.opts.hitMe && b.t >= b.T) || b.p.y < 0) { enemyLanded(b); done = true; break; } }
    }
    if (!done) { b.m.position.copy(b.p); if ((b.trail += dt) > 0.035) { b.trail = 0; puff(b.p, b.opts.magic ? 0xc9a6ff : 0xe8e2da, 0.9, 0.7, null, 1.8); } if (b.opts.mine && b.t > b.T * 2.5) { resolveMine(b, b.p, 'water'); } } }
  // particles
  for (let i = fx.length - 1; i >= 0; i--) { const f = fx[i]; f.t += dt; const u = f.t / f.life; if (u >= 1) { scene.remove(f.s); f.s.material.dispose(); fx.splice(i, 1); continue; } f.s.position.addScaledVector(f.vel, dt); f.vel.multiplyScalar(1 - dt * 1.2); f.vel.y -= dt * (f.vel.y > 2 ? 9 : 0); f.s.scale.setScalar(f.size * (1 + u * f.grow)); f.s.material.opacity = 0.9 * (1 - u); }
  for (let i = debris.length - 1; i >= 0; i--) { const d = debris[i]; d.life -= dt; d.v.y -= 16 * dt; d.m.position.addScaledVector(d.v, dt); d.m.rotation.x += d.w.x * dt; d.m.rotation.y += d.w.y * dt;
    const ground = Math.hypot(d.m.position.x - L.ix, d.m.position.z - L.iz) < 30 ? 3.1 : -3; if (d.m.position.y < ground) { if (ground > 0) { d.m.position.y = ground; d.v.multiplyScalar(0.35); d.v.y = Math.abs(d.v.y) * 0.3; d.w.multiplyScalar(0.5); } } if (d.life < 0 || d.m.position.y < -2.5) { scene.remove(d.m); d.m.geometry.dispose(); debris.splice(i, 1); } }
  // defenders: patrol, idle bob, falls
  if (L) for (const d of L.defs) { if (d.alive) { if (d.patrol) d.mesh.position.x = d.home + Math.sin(tAll * 0.6 + d.ph) * d.patrol; d.mesh.position.y += Math.sin(tAll * 3 + d.ph) * 0.002; if (d.mesh.userData.orb) d.mesh.userData.orb.material.emissiveIntensity = 1.6 + Math.sin(tAll * 5) * 0.8; }
    else if (d.fall) { d.fall.t += dt; d.fall.v.y -= 16 * dt; const wp = d.mesh.position; wp.addScaledVector(d.fall.v, dt); d.mesh.rotation.z += d.fall.w * dt; d.mesh.rotation.x += d.fall.w * 0.5 * dt; if (d.fall.t > 3) { d.mesh.visible = false; d.fall = null; } } }
  // damaged parts smoke (and burn); then catch fire
  if (L) for (const p of L.parts) { if (!p.alive) continue; if (p.smoke) { p.smoke.t += dt; if (p.smoke.t > (p.smoke.fire ? 0.12 : 0.22)) { p.smoke.t = 0; p.mesh.updateMatrixWorld(); tmpB.setFromObject(p.mesh); const c = tmpB.getCenter(new THREE.Vector3()); c.y = tmpB.max.y - 0.3; c.x += (Math.random() - 0.5) * 2; c.z += (Math.random() - 0.5) * 2;
      puff(c, p.smoke.fire ? 0x4a4440 : 0x6d6760, 1.8, 3.2, new THREE.Vector3(L.wind.x * L.wind.s * 0.25, 2.2, L.wind.z * L.wind.s * 0.25), 3.2);
      if (p.smoke.fire) { const fl = new THREE.Sprite(new THREE.SpriteMaterial({ map: fireTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); fl.position.copy(c).add(new THREE.Vector3(0, -0.4, 0)); fl.scale.setScalar(1.4); scene.add(fl); fx.push({ s: fl, life: 0.5, t: 0, vel: new THREE.Vector3(0, 2.5, 0), grow: 0.4, size: 1.4 + Math.random() }); } } } }
  // clouds drift with the wind
  if (L) world.children.forEach(o => { if (o.userData.cloud) o.position.x += L.wind.x * L.wind.s * dt * 0.6; });
  // phases
  if (mode === 'impact') { phaseT += dt; if (phaseT > 1.9) { if (L.replay) { mode = 'wait'; camHome(); if (ON.replayEnd) ON.replayEnd(); } else if (ON.on && checkWin()) onlineMine(); else if (checkWin()) win(); else enemyTurn(); mode = mode === 'impact' ? 'enemy' : mode; } }
  // camera
  let fov = camera.fov;
  if (scopeOn && camMode === 'home') { const d = aimDir(); camera.position.copy(CANNON).add(new THREE.Vector3(0, 1.2, 0)); camera.lookAt(camera.position.clone().add(d)); fov = lerp(fov, scopeFov(), 1 - Math.exp(-dt * 10)); }
  else if (camMode === 'chase' && chaseBall) { const b = chaseBall, back = b.v.clone().setY(0).normalize(); const want = b.p.clone().addScaledVector(back, -14).add(new THREE.Vector3(0, 4.5, 0)); camera.position.lerp(want, 1 - Math.exp(-dt * 6)); camera.lookAt(b.p.clone().addScaledVector(back, 10)); fov = lerp(fov, 48, 1 - Math.exp(-dt * 4)); }
  else if (camMode === 'impact' && impactAt) { const want = impactAt.clone().add(new THREE.Vector3(16, 12, 40)); camera.position.lerp(want, 1 - Math.exp(-dt * 3)); camLook.lerp(impactAt, 1 - Math.exp(-dt * 5)); camera.lookAt(camLook); fov = lerp(fov, 50, 1 - Math.exp(-dt * 3)); }
  else { camera.position.lerp(camPos, 1 - Math.exp(-dt * 3.5)); const cur = new THREE.Vector3(); camera.getWorldDirection(cur); camLook.lerp(new THREE.Vector3(L ? L.ix : 0, 9, L ? L.iz : -150), 1 - Math.exp(-dt * 4)); camera.lookAt(camLook); fov = lerp(fov, L ? homeFov() : 50, 1 - Math.exp(-dt * 3)); }
  if (camMode === 'chase' && !balls.includes(chaseBall)) chaseBall = null;
  if (fov !== camera.fov) { camera.fov = fov; camera.updateProjectionMatrix(); }
  if (shake > 0) { camera.position.add(new THREE.Vector3((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake, 0)); shake = Math.max(0, shake - dt * 1.8); }
  // the cannon follows the aim
  cannon.rotation.set(aimPitch, -aimYaw, 0, 'YXZ'); sky.position.copy(camera.position); }
function loop() { const dt = Math.min(0.05, clock.getDelta()); if (L) step(dt); renderer.render(scene, camera); requestAnimationFrame(loop); }

// ------------------------------------------------------------------ menus
function startLevel(n) { ON.on = false; if (window.__online) window.__online.solo(); $('meName').textContent = 'You'; ['win', 'lose', 'title', 'menu', 'how'].forEach(id => $(id).classList.remove('on')); balls.splice(0).forEach(b => scene.remove(b.m)); debris.splice(0).forEach(d => scene.remove(d.m)); fx.splice(0).forEach(f => scene.remove(f.s));
  buildLevel(n); mode = 'aim'; scope(false); hint('Touch and drag to aim · let go to fire'); say('Level ' + n, L.defs.length + ' defenders · wind ' + L.wind.s.toFixed(1), 1600); }
$('play').onclick = () => { audio(); if (save.mus) startMusic(); startLevel(save.level || 1); };
$('howBtn').onclick = () => $('how').classList.add('on'); $('howB2').onclick = () => { $('menu').classList.remove('on'); $('how').classList.add('on'); };
document.querySelectorAll('[data-close]').forEach(b => b.onclick = () => b.closest('.sheet').classList.remove('on'));
$('next').onclick = () => startLevel(save.level); $('retry').onclick = () => startLevel(L.lvl); $('restartB').onclick = () => startLevel(L ? L.lvl : save.level);
$('gear').onclick = () => { $('menu').classList.add('on'); sndLabels(); };
function sndLabels() { $('sndB').textContent = 'Sound: ' + (save.snd ? 'on' : 'off'); $('musB').textContent = 'Music: ' + (save.mus ? 'on' : 'off'); }
$('sndB').onclick = () => { save.snd = !save.snd; persist(); sndLabels(); }; $('musB').onclick = () => { save.mus = !save.mus; persist(); sndLabels(); audio(); if (musGain) musGain.gain.value = save.mus ? 0.11 : 0; if (save.mus) startMusic(); };
// a level behind the title screen so the first frame isn't empty
buildLevel(save.level || 1); mode = 'title'; hint(''); loop();
window.__game = { ON, onlineMyTurn, onlineWatch, onlineReplay, say, hint, startMusic: () => { audio(); if (save.mus) startMusic(); }, get mode() { return mode; }, set mode(v) { mode = v; }, get L() { return L; }, save };
import('./online.js').then(m => m.initOnline(window.__game)).catch(e => console.error('online', e));
window.__siege = { get L() { return L; }, get mode() { return mode; }, fire, startLevel, setAim(y, p) { aimYaw = y; aimPitch = p; }, scope, camera, get lastTo() { return lastTo; } };

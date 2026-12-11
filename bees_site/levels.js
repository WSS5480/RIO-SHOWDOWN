// Buzz Bites — voxel models and level generation. Pure code (no DOM), so node tests run it too. Our own shapes and rules.
export const PAL = {
  red: '#e8423a', orange: '#f28a1f', yellow: '#f7c51e', lime: '#8fd43c', green: '#2f9e44', dkgreen: '#1d6b30', blue: '#2f7fe0',
  sky: '#59c3f0', purple: '#8a3fd1', pink: '#f27cb4', white: '#f4f1ea', cream: '#efd9a7', brown: '#8a5a32', black: '#2b2b30', gray: '#9aa0a8'
};
const R = (a, b) => Math.sqrt(a * a + b * b);
// each shape: f(x, y, z, n) -> colour name or null, on a grid of half-size n (x, z in -n..n, y in -n..n)
const SHAPES = {
  apple: (x, y, z, n) => { const r = n * 0.82, d = Math.sqrt(x * x + (y * 1.1) ** 2 + z * z) - (y > r * 0.6 ? 0 : 0);
    if (Math.abs(x) <= 0 && Math.abs(z) <= 0 && y > r * 0.75 && y <= r + 2) return 'brown';
    if (y >= r * 0.8 && y <= r + 1 && x >= 1 && x <= 3 && Math.abs(z) <= 1 && Math.abs(x - 2) + Math.abs(y - r) < 3) return 'green';
    if (d <= r && !(Math.abs(x) < 2 && Math.abs(z) < 2 && y > r * 0.75)) return (x + y * 2 + z) % 9 === 0 ? 'orange' : 'red'; return null; },
  mushroom: (x, y, z, n) => { const rr = R(x, z); if (y >= 0 && Math.sqrt(rr * rr + (y * 1.5) ** 2) <= n * 0.95) { const sp = ((Math.floor((x + 40) / 3) + Math.floor((z + 40) / 3) + Math.floor((y + 40) / 3)) % 4 === 0); return sp ? 'white' : 'red'; }
    if (y < 0 && y >= -n && rr <= n * 0.38 + (y < -n * 0.8 ? 1 : 0)) return y === -1 ? 'cream' : 'white'; return null; },
  cupcake: (x, y, z, n) => { const rr = R(x, z); if (y < 0 && y >= -n && rr <= n * 0.55 + (y + n) * 0.12) return (Math.floor(Math.atan2(z, x) * 4) % 2 === 0) ? 'pink' : 'purple';
    if (y >= 0 && y < n * 0.75 && rr <= n * 0.8 - y * 0.75) return ((y + Math.floor(Math.atan2(z, x) * 2)) % 3 === 0) ? 'pink' : 'white';
    if (Math.sqrt(x * x + (y - n * 0.8) ** 2 + z * z) <= 2.2) return 'red'; return null; },
  pineapple: (x, y, z, n) => { const rr = R(x, z); if (y <= n * 0.45 && Math.sqrt(rr * rr + ((y + n * 0.15) * 0.75) ** 2) <= n * 0.62) { const a = Math.atan2(z, x) * n * 0.5; return ((Math.floor(a + y) & 3) === 0 || (Math.floor(a - y) & 3) === 0) ? 'orange' : 'yellow'; }
    if (y > n * 0.45 && y <= n && rr <= (n - y) * 0.9 + 1 && (Math.floor(Math.atan2(z, x) * 3 + 10) % 2 === 0 || rr < 1.5)) return y % 2 ? 'green' : 'dkgreen'; return null; },
  present: (x, y, z, n) => { const s = n * 0.7; if (Math.abs(x) <= s && Math.abs(z) <= s && y >= -n && y <= s * 0.6) return (Math.abs(x) <= 1 || Math.abs(z) <= 1) ? 'yellow' : (y > s * 0.35 ? 'sky' : 'blue');
    if (y > s * 0.6 && y <= s * 0.6 + 3 && ((Math.abs(x) <= 1 && Math.abs(z) <= 3 + (y - s * 0.6)) || (Math.abs(z) <= 1 && Math.abs(x) <= 3 + (y - s * 0.6))) && Math.abs(x) + Math.abs(z) > 0) return 'yellow'; return null; },
  cactus: (x, y, z, n) => { const pot = y < -n * 0.5 && y >= -n && R(x, z) <= n * 0.45 + (y + n) * 0.1; if (pot) return y === Math.ceil(-n * 0.5) - 1 ? 'orange' : 'brown';
    const trunk = R(x, z) <= 2.5 && y >= -n * 0.5 && y <= n * 0.8; const armL = (R(x + 4.5, z) <= 1.6 && y >= 0 && y <= n * 0.5) || (y >= -1 && y <= 1 && x <= -2 && x >= -5 && Math.abs(z) <= 1.5);
    const armR = (R(x - 4.5, z) <= 1.6 && y >= -n * 0.2 && y <= n * 0.35) || (y >= -n * 0.2 - 1 && y <= -n * 0.2 + 1 && x >= 2 && x <= 5 && Math.abs(z) <= 1.5);
    if (trunk || armL || armR) return ((x + z + y) % 5 === 0) ? 'lime' : 'green'; if (Math.sqrt(x * x + (y - n * 0.85) ** 2 + z * z) <= 1.8) return 'pink'; return null; },
  duck: (x, y, z, n) => { const body = ((x / (n * 0.85)) ** 2 + ((y + n * 0.35) / (n * 0.5)) ** 2 + (z / (n * 0.6)) ** 2) <= 1; const head = Math.sqrt((x - n * 0.35) ** 2 + (y - n * 0.35) ** 2 + z * z) <= n * 0.38;
    if (head && x > n * 0.45 && Math.abs(z) >= n * 0.18 && Math.abs(z) <= n * 0.3 && y > n * 0.38 && y < n * 0.55) return 'black';
    if (x > n * 0.6 && x <= n * 1.0 && Math.abs(z) <= n * 0.2 && y >= n * 0.2 && y <= n * 0.33) return 'orange'; if (body || head) return (body && x < -n * 0.2 && y > -n * 0.3 && Math.abs(z) > n * 0.4) ? 'cream' : 'yellow'; return null; },
  balloon: (x, y, z, n) => { const rr = R(x, z); if (y >= -n * 0.2 && Math.sqrt(rr * rr + ((y - n * 0.3) * 1.05) ** 2) <= n * 0.7) { const s = Math.floor((Math.atan2(z, x) + Math.PI) / (Math.PI / 4)); return ['red', 'yellow', 'blue', 'white', 'red', 'yellow', 'blue', 'white'][s % 8]; }
    if (y < -n * 0.55 && y >= -n && Math.abs(x) <= 2 && Math.abs(z) <= 2) return 'brown'; if (y < -n * 0.2 && y >= -n * 0.55 && (Math.abs(Math.abs(x) - 2) < 0.6 && Math.abs(Math.abs(z) - 2) < 0.6)) return 'gray'; return null; }
};
export const SHAPE_NAMES = Object.keys(SHAPES);
export function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
// build the cubes of a shape at half-size n
export function voxels(shape, n) { const f = SHAPES[shape], out = [];
  for (let y = -n; y <= n + 3; y++) for (let x = -n - 2; x <= n + 2; x++) for (let z = -n - 2; z <= n + 2; z++) { const c = f(x, y, z, n); if (c) out.push({ x, y, z, c }); }
  return out; }
const K = (x, y, z) => ((x + 64) << 14) | ((y + 64) << 7) | (z + 64);
export const D6 = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
// level settings by number
export function levelSpec(L) { const shape = SHAPE_NAMES[(L - 1) % SHAPE_NAMES.length], tier = Math.floor((L - 1) / SHAPE_NAMES.length);
  return { L, shape, n: Math.min(13, 9 + Math.floor(L / 3)), hives: Math.min(48, 18 + L * 2), cols: L < 10 ? 3 : 4, hmin: 10 + Math.min(24, Math.floor(L * 1.5)), hmax: 30 + Math.min(60, L * 4), hidden: L >= 3, slots: 5, seed: 1000 + L * 7919 }; }
// Generate a level that is always winnable: simulate eating from the outside in, cut the eaten colours into hives in that order, deal them into columns.
export function makeLevel(L) { const sp = levelSpec(L), r = rng(sp.seed), cubes = voxels(sp.shape, sp.n); { const avg = cubes.length / sp.hives; sp.hmin = Math.max(6, Math.round(avg * 0.45)); sp.hmax = Math.max(sp.hmin + 4, Math.round(avg * 1.55)); } const map = new Map(); cubes.forEach((c, i) => map.set(K(c.x, c.y, c.z), i));
  const alive = cubes.map(() => true), exp = c => D6.some(d => !map.has(K(c.x + d[0], c.y + d[1], c.z + d[2])) || !alive[map.get(K(c.x + d[0], c.y + d[1], c.z + d[2]))]);
  const exposed = new Set(); cubes.forEach((c, i) => { if (exp(c)) exposed.add(i); }); let left = cubes.length; const hives = [];
  const eat = i => { alive[i] = false; exposed.delete(i); left--; const c = cubes[i]; D6.forEach(d => { const j = map.get(K(c.x + d[0], c.y + d[1], c.z + d[2])); if (j !== undefined && alive[j]) exposed.add(j); }); };
  while (left > 0) { const byC = {}; exposed.forEach(i => { const c = cubes[i].c; byC[c] = (byC[c] || 0) + 1; }); const cols = Object.keys(byC); const col = cols[Math.floor(r() * cols.length)];
    let want = sp.hmin + Math.floor(r() * (sp.hmax - sp.hmin + 1)), got = 0;
    while (got < want) { let pick = -1; for (const i of exposed) if (cubes[i].c === col) { pick = i; break; } if (pick < 0) break; eat(pick); got++; }
    const last = hives[hives.length - 1]; if (last && last.c === col && last.n + got <= sp.hmax * 1.5) last.n += got; else hives.push({ c: col, n: got }); }
  // deal in order: column j gets hive j, j+cols, ... from the top down, so taking the top hives in order always works
  const columns = Array.from({ length: sp.cols }, () => []); hives.forEach((h, i) => columns[i % sp.cols].push(h));
  return { spec: sp, cubes, columns, total: cubes.length, colors: [...new Set(cubes.map(c => c.c))] }; }

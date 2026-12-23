// node build.js  -> dist/index.html (one self-contained file)
const fs = require('fs');
let h = fs.readFileSync('app.html', 'utf8');
const snd = {};
for (const f of fs.readdirSync('snd')) if (f.endsWith('.mp3')) snd[f.replace('.mp3', '')] = 'data:audio/mpeg;base64,' + fs.readFileSync('snd/' + f).toString('base64');
h = h.replace('/*GAME*/', () => fs.readFileSync('game.js', 'utf8')).replace('/*SND*/{}', () => JSON.stringify(snd)).replace('/*ART*/{}', () => { const art = { field: 'data:image/jpeg;base64,' + fs.readFileSync('art/field.jpg').toString('base64') }; for (const f of fs.readdirSync('art')) if (f.endsWith('.webp')) art[f.replace('.webp', '')] = 'data:image/webp;base64,' + fs.readFileSync('art/' + f).toString('base64');
  // Scenario painted set (Build 10): art/town/* -> t_<name>, art/units/* -> u_<name>; the older Canva keys above stay as the fallback
  const mime = (f) => f.endsWith('.webp') ? 'image/webp' : f.endsWith('.png') ? 'image/png' : 'image/jpeg';
  [['art/town', 't_'], ['art/units', 'u_']].forEach(([dir, pre]) => { if (fs.existsSync(dir)) for (const f of fs.readdirSync(dir)) if (/\.(webp|jpe?g|png)$/.test(f)) art[pre + f.replace(/\.[^.]+$/, '')] = 'data:' + mime(f) + ';base64,' + fs.readFileSync(dir + '/' + f).toString('base64'); });
  return JSON.stringify(art); });
// town.js (Layer 1 town + map) goes where app.html has /*TOWN*/; skipped with a note if the placeholder is not there yet
h = h.replace('/*LINK*/', () => fs.readFileSync('link.js', 'utf8'));
if (h.indexOf('/*TOWN*/') >= 0) h = h.replace('/*TOWN*/', () => fs.readFileSync('town.js', 'utf8'));
else console.log('note: app.html has no /*TOWN*/ placeholder yet, town.js not inlined');
fs.mkdirSync('dist', { recursive: true });
fs.writeFileSync('dist/index.html', h);
for (const f of fs.readdirSync('pwa')) fs.copyFileSync('pwa/' + f, 'dist/' + f);
// Hold the Fort (its own repo, WSS5480/HOLD-THE-FORT) is served from /fort until Render has a free slot for it
fs.cpSync('fort_site', 'dist/fort', { recursive: true });
if (fs.existsSync('golf_site')) fs.cpSync('golf_site', 'dist/golf', { recursive: true });
if (fs.existsSync('bees_site')) fs.cpSync('bees_site', 'dist/bees', { recursive: true }); // Buzz Bites (Dec 10 2026)
if (fs.existsSync('slots_site')) fs.cpSync('slots_site', 'dist/slots', { recursive: true }); // Stampede Gold (Dec 10 2026)
if (fs.existsSync('kids_site')) fs.cpSync('kids_site', 'dist/kids', { recursive: true }); // kids learning games (Dec 22 2026)
if (fs.existsSync('siege_site')) fs.cpSync('siege_site', 'dist/siege', { recursive: true }); // Gulf Siege (Dec 19 2026; working title)
// "downloads" (Dec 11 2026, Steve wants My Apps alerts for every transaction "from downloads to cashapp payments"): every game page tells
// the games server when someone adds it to their home screen; the server reports it to My Apps (one per address per day).
(function installPing() { const pages = [['dist/index.html', 'Rio Showdown'], ['dist/fort/index.html', 'Hold the Fort'], ['dist/golf/index.html', 'Golf'], ['dist/bees/index.html', 'Buzz Bites'], ['dist/slots/index.html', 'Frontier Casino'], ['dist/slots/play.html', 'Frontier Casino']];
  for (const [f, name] of pages) { if (!fs.existsSync(f)) continue; let h = fs.readFileSync(f, 'utf8'); if (h.includes('data-install-ping')) continue;
    const js = `<script data-install-ping>addEventListener('appinstalled',function(){try{var t=null;try{t=localStorage.getItem('sg-t')}catch(e){}fetch('https://games-server-g12o.onrender.com/casino/installed',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({t:t,page:${JSON.stringify(name)}})}).catch(function(){})}catch(e){}});</script>`;
    h = h.includes('</body>') ? h.replace(/<\/body>(?![\s\S]*<\/body>)/, js + '</body>') : h + js; fs.writeFileSync(f, h); } })();
console.log('dist/index.html', Math.round(h.length / 1024) + ' KB');

// ---- /next: Phaser battle vertical slice (next/ -> dist/next/). Phaser ships as a local file, no CDN. ----
(function buildNext() {
  // Phaser is vendored in next/vendor (tracked), so Render builds with plain `node build.js`
  const ph = 'next/vendor/phaser.min.js';
  if (!fs.existsSync('next/index.html')) return;
  if (!fs.existsSync(ph)) { console.log('note: next/vendor/phaser.min.js missing, dist/next skipped'); return; }
  const out = 'dist/next', cp = (a, b) => { fs.mkdirSync(require('path').dirname(b), { recursive: true }); fs.copyFileSync(a, b); };
  fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
  cp(ph, out + '/phaser.min.js'); cp('game.js', out + '/game.js'); cp('link.js', out + '/link.js');
  for (const f of fs.readdirSync('next')) if (/\.(js|css|png|jpg|webp|json)$/.test(f)) cp('next/' + f, out + '/' + f);
  if (fs.existsSync('next/art')) for (const f of fs.readdirSync('next/art')) cp('next/art/' + f, out + '/art/' + f);
  ['field.jpg', 'tower.webp', 'fort.webp', 'saloon.webp'].forEach(f => cp('art/' + f, out + '/art/' + f));
  for (const f of fs.readdirSync('art/units')) cp('art/units/' + f, out + '/art/units/' + f);
  // three-quarter battle art: towers, forts, ruins, and painted props that replace the code-drawn ones (data swap by file name)
  const bart = [];
  if (fs.existsSync('art/battle')) for (const f of fs.readdirSync('art/battle')) if (/\.(webp|png)$/.test(f)) { cp('art/battle/' + f, out + '/art/battle/' + f); bart.push(f); }
  if (fs.existsSync('art/town/saloon.webp')) cp('art/town/saloon.webp', out + '/art/town/saloon.webp');
  for (const f of fs.readdirSync('snd')) if (f.endsWith('.mp3')) cp('snd/' + f, out + '/snd/' + f);
  // sprite sheets: art/anim/<unit>.png + <unit>.json. Present sheets are listed in the page; a unit without one gets procedural life.
  const anim = {};
  if (fs.existsSync('art/anim')) for (const f of fs.readdirSync('art/anim')) {
    const m = f.match(/^(.+)\.json$/); if (!m) continue;
    try {
      const j = JSON.parse(fs.readFileSync('art/anim/' + f, 'utf8'));
      // three-quarter sheets name their front/back images; older single sheets are <unit>.png
      const imgs = j.view === '3q' ? Object.values(j.sheets || {}) : [m[1] + '.png'];
      if (!imgs.every(i => fs.existsSync('art/anim/' + i))) { console.log('note: sheet image missing for', m[1]); continue; }
      imgs.forEach(i => cp('art/anim/' + i, out + '/art/anim/' + i)); anim[m[1]] = j;
    } catch (e) { console.log('note: bad sheet json for', m[1], e.message); }
  }
  let h = fs.readFileSync('next/index.html', 'utf8').replace('/*ANIM*/{}', () => JSON.stringify(anim)).replace('/*BART*/[]', () => JSON.stringify(bart)).replace(/__V__/g, Date.now().toString(36));
  fs.writeFileSync(out + '/index.html', h);
  // offline cache: the service worker precaches the battle too (paths relative to the site root)
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(d + '/' + e.name) : [d + '/' + e.name]);
  const list = ['next/'].concat(walk(out).map(f => f.replace(/^dist\//, '')).filter(f => !/index\.html$/.test(f)));
  const sw = fs.readFileSync('dist/sw.js', 'utf8').replace("['./', 'manifest.webmanifest', 'icon-192.png']", () => JSON.stringify(['./', 'manifest.webmanifest', 'icon-192.png'].concat(list)));
  fs.writeFileSync('dist/sw.js', sw);
  console.log('dist/next/index.html (+ phaser, art, snd), sheets:', Object.keys(anim).join(', ') || 'none yet');
})();


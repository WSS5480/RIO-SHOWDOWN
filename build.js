// node build.js  -> dist/index.html (one self-contained file)
const fs = require('fs');
let h = fs.readFileSync('app.html', 'utf8');
const snd = {};
for (const f of fs.readdirSync('snd')) if (f.endsWith('.mp3')) snd[f.replace('.mp3', '')] = 'data:audio/mpeg;base64,' + fs.readFileSync('snd/' + f).toString('base64');
h = h.replace('/*GAME*/', () => fs.readFileSync('game.js', 'utf8')).replace('/*SND*/{}', () => JSON.stringify(snd)).replace('/*ART*/{}', () => { const art = { field: 'data:image/jpeg;base64,' + fs.readFileSync('art/field.jpg').toString('base64') }; for (const f of fs.readdirSync('art')) if (f.endsWith('.webp')) art[f.replace('.webp', '')] = 'data:image/webp;base64,' + fs.readFileSync('art/' + f).toString('base64'); return JSON.stringify(art); });
// town.js (Layer 1 town + map) goes where app.html has /*TOWN*/; skipped with a note if the placeholder is not there yet
if (h.indexOf('/*TOWN*/') >= 0) h = h.replace('/*TOWN*/', () => fs.readFileSync('town.js', 'utf8'));
else console.log('note: app.html has no /*TOWN*/ placeholder yet, town.js not inlined');
fs.mkdirSync('dist', { recursive: true });
fs.writeFileSync('dist/index.html', h);
for (const f of fs.readdirSync('pwa')) fs.copyFileSync('pwa/' + f, 'dist/' + f);
// Hold the Fort (its own repo, WSS5480/HOLD-THE-FORT) is served from /fort until Render has a free slot for it
fs.mkdirSync('dist/fort', { recursive: true }); for (const f of fs.readdirSync('fort_site')) fs.copyFileSync('fort_site/' + f, 'dist/fort/' + f);
console.log('dist/index.html', Math.round(h.length / 1024) + ' KB');

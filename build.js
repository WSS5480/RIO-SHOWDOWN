// node build.js  -> dist/index.html (one self-contained file)
const fs = require('fs');
let h = fs.readFileSync('app.html', 'utf8');
const snd = {};
for (const f of fs.readdirSync('snd')) if (f.endsWith('.mp3')) snd[f.replace('.mp3', '')] = 'data:audio/mpeg;base64,' + fs.readFileSync('snd/' + f).toString('base64');
h = h.replace('/*GAME*/', () => fs.readFileSync('game.js', 'utf8')).replace('/*SND*/{}', () => JSON.stringify(snd)).replace('/*ART*/{}', () => JSON.stringify({ field: 'data:image/jpeg;base64,' + fs.readFileSync('art/field.jpg').toString('base64'), tower: 'data:image/png;base64,' + fs.readFileSync('art/tower.png').toString('base64'), fort: 'data:image/png;base64,' + fs.readFileSync('art/fort.png').toString('base64') }));
fs.mkdirSync('dist', { recursive: true });
fs.writeFileSync('dist/index.html', h);
console.log('dist/index.html', Math.round(h.length / 1024) + ' KB');

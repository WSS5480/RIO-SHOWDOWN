const FLARE = [0, 0, 0, 0]; let FPART = [], FLOOP = 0;
// Stampede Gold — play-money video slot with a skill round. The server spins (payout set by the owner in My Apps);
// this page only shows what the server decided. Our own name, art and code (Dec 10 2026).
const UI = 3; // matches the games server's UI_VER
const API = location.hostname === 'localhost' || location.hostname.endsWith('.local') ? (window.__API || '') : 'https://games-server-g12o.onrender.com';
const $ = id => document.getElementById(id);
// one script for the casino lobby (index.html) and every game (play.html?g=...)
const GAMES = {
  stampede: { id: 'stampede', hold: true, rise: true, title: 'STAMPEDE GOLD', sub: 'GROWING REELS · 3 PRIZES AT THE TOP', bg: 'art/bg.webp', big: 'STAMPEDE!', runner: 'art/bison.webp', scat: 'gold coins',
    img: { BISON: 'bison', EAGLE: 'eagle', COUGAR: 'cougar', WOLF: 'wolf', ELK: 'elk', WILD: 'wild', COIN: 'coin', A: 'sL_A', K: 'sL_K', Q: 'sL_Q', J: 'sL_J', T: 'sL_T', N: 'sL_N'},
    names: { BISON: 'Buffalo', EAGLE: 'Eagle', COUGAR: 'Cougar', WOLF: 'Wolf', ELK: 'Elk' }, all: ['BISON', 'EAGLE', 'COUGAR', 'WOLF', 'ELK', 'A', 'K', 'Q', 'J', 'T', 'N'],
    blurb: 'Arrows grow the middle reels up to the top line. Reel 2 wins a STAMPEDE, reel 3 FREE GAMES, reel 4 a BIG STAMPEDE. 3 gold coins start the Coin Roundup.',
    help: '<li><b>GROWING REELS:</b> gold <b>ARROWS</b> land on the middle three reels. Each arrow makes its reel one row taller, growing up from 4 rows to the top line (7). Your reel heights stay with you from spin to spin. The 50 lines pay on the bottom 4 rows; grow a reel to the top to win the prize over it.</li><li><b>PRIZES AT THE TOP:</b> a reel that grows to the top wins the prize over it — reel 2 a <b>STAMPEDE</b> cash prize, reel 3 <b>8 FREE GAMES</b> played on the reels as tall as they are (wild buffalo pay 2x or 3x), reel 4 a <b>BIG STAMPEDE</b> cash prize. Then only that reel drops back to 4.</li><li><b>Sunset WILD</b> (middle reels) stands in for any animal or card.</li><li><b>3+ gold coins</b> anywhere pay and start the <b>COIN ROUNDUP</b>.</li><li><b>COIN ROUNDUP:</b> coins lock in place and you get 3 spins; every new coin resets it to 3. A coin landing on a <b>2x/3x</b> spot is multiplied. <b>+1 SPIN</b> tiles add a spin. <b>SPLIT</b> coins copy their value next door. <b>MINI / MINOR / MAJOR</b> coins pay 10x / 25x / 100x the bet. Fill all 20 spots for the <b>GRAND</b> (1,000x).</li>' },
  mustang: { id: 'mustang', title: 'MUSTANG WILDS', sub: 'EXPANDING WILDS · SLIDE TO WIN', bg: 'art/m_bg.webp', big: 'WILD RUN!', runner: 'art/m_stallion.webp', scat: 'golden saddles', tall: 'art/m_wildtall.webp',
    img: { STALLION: 'm_stallion', PALOMINO: 'm_palomino', HAT: 'm_hat', BOOTS: 'm_boots', LASSO: 'm_lasso', WILD: 'm_wild', COIN: 'm_saddle', A: 'mL_A', K: 'mL_K', Q: 'mL_Q', J: 'mL_J', T: 'mL_T'},
    names: { STALLION: 'Stallion', PALOMINO: 'Palomino', HAT: 'Hat', BOOTS: 'Boots', LASSO: 'Lasso' }, all: ['STALLION', 'PALOMINO', 'HAT', 'BOOTS', 'LASSO', 'A', 'K', 'Q', 'J', 'T'],
    blurb: 'Lightning horseshoe wilds grow to fill the whole reel. In free games they lock wild to the end.', fgSub: 'Wild reels lock to the end',
    help: '<li><b>Horseshoe WILD</b> lands only on the middle reels and <b>grows to fill the whole reel</b>.</li><li><b>3+ golden saddles</b> pay and start 7, 10 or 12 <b>free games</b>. In free games every wild reel <b>locks wild</b> until the free games end, so the wins keep growing.</li>' } };
GAMES.ridge = { id: 'ridge', wheel: true, fgSub: 'Every wild pays 3x or 5x', title: 'RGV SUNSET RIDGE WILDS', short: 'SUNSET RIDGE', sub: 'MULTIPLIER WILDS · SLIDE TO WIN', bg: 'art/r_bg2.webp', big: 'RIDGE RUN!', runner: 'art/r_bull.webp', scat: 'sun medallions',
    img: { BULL: 'r_bull', BEAR: 'r_bear', RAM: 'r_ram', MOOSE: 'r_moose', LYNX: 'r_lynx', WILD: 'r_wild', COIN: 'r_scat', A: 'rL_A', K: 'rL_K', Q: 'rL_Q', J: 'rL_J', T: 'rL_T'},
    names: { BULL: 'Buffalo', BEAR: 'Bear', RAM: 'Ram', MOOSE: 'Moose', LYNX: 'Lynx' }, all: ['BULL', 'BEAR', 'RAM', 'MOOSE', 'LYNX', 'A', 'K', 'Q', 'J', 'T'],
    blurb: 'Every wild multiplies 2x or 3x. 3 sun medallions spin the Sunset Wheel for cash, jackpots or free games.',
    help: '<li><b>Sunburst WILD</b> (middle reels) carries a <b>2x or 3x</b> multiplier; wilds on the same win multiply together.</li><li><b>3+ sun medallions</b> pay and spin the <b>SUNSET WHEEL</b>: cash prizes up to 50x the bet, the <b>MINOR</b> (25x) or <b>MAJOR</b> (100x), or 8, 12 or 15 <b>free games</b> where every wild pays <b>3x or 5x</b>.</li>' };
GAMES.fire = { id: 'fire', hold: true, fire: true, title: 'RIO FIRECRACKERS', short: 'FIRECRACKERS', sub: '50 LINES · FIRECRACKER HOLD & SPIN · SLIDE TO WIN', bg: 'art/fk_bg.webp', bgw: 'art/fk_bgw.webp', big: 'FIREWORKS!', runner: 'art/fk_lion.webp', scat: 'firecracker coins', rows: 3,
    img: { LION: 'fk_lion', DRUM: 'fk_drum', FAN: 'fk_fan', COINS: 'fk_coins', WILD: 'fk_wild', COIN: 'fk_coin', A: 'fkL_A', K: 'fkL_K', Q: 'fkL_Q', J: 'fkL_J', T: 'fkL_T' },
    names: { LION: 'Golden Lion', DRUM: 'Drum', FAN: 'Fan', COINS: 'Gold Coins' }, all: ['LION', 'DRUM', 'FAN', 'COINS', 'A', 'K', 'Q', 'J', 'T'],
    blurb: 'Coins burn the firecracker strings from the bottom up. A string burnt to the top — or 6 coins — starts the Firecracker Hold & Spin.',
    help: '<li><b>50 lines</b> (your bet is split across them). 3, 4 or 5 of a kind on a line from the left pays. Per line bet: Golden Lion 50 / 200 / 1,000, Drum 30 / 100 / 400, Fan 25 / 80 / 300, Gold Coins 20 / 60 / 200, A K 10 / 30 / 100, Q J 8 / 25 / 80, 10 6 / 20 / 60. Pays grow with the casino payout setting.</li><li><b>Golden Lions land stacked.</b> The firework <b>WILD</b> (middle reels) stands in for everything except coins.</li><li><b>Firecracker strings:</b> every coin that lands is purple, blue, red or green and shoots a firework into its string — <b>TRIPLE</b> (purple), <b>BOOST</b> (blue), <b>DOUBLE</b> (red), <b>EXTRA</b> (green). Each firework burns the string a little more, <b>from the bottom up</b> (120 to burn it all). <b>A string burnt all the way to the top starts the bonus</b> with that string ACTIVE. Your strings are saved with your account.</li><li><b>6+ coins</b> also start the <b>FIRECRACKER HOLD &amp; SPIN</b> on a board split into 4 colored zones. Coins lock, 3 spins, every new coin resets the spins. Lit strings power their zone: <b>TRIPLE</b> purple-zone coins pay 3x · <b>DOUBLE</b> red-zone coins pay 2x · <b>BOOST</b> coins land twice as often in the blue zone · <b>EXTRA</b> 4 spins instead of 3. Then every string resets.</li><li>Coins show cash or <b>MINI</b> / <b>MINOR</b> jackpots, a <b>MAJOR</b> can land in the bonus, and filling all 15 spots wins the <b>GRAND</b> — the shared Rio Link jackpots.</li>' };
// LORD OF THE GULF (Dec 11 2026, Steve's video of an underwater sea-god slot: "see the clarity and the bubbles and the movement ... can you make a game this good?")
// Own god, name and art (full-size Canva art exported through a Canva design). 5x3, 50 lines since Dec 19 2026 (was 243 ways); free games: the god's TRIDENT STRIKE turns 1-3 reels WILD.
GAMES.gulf = { id: 'gulf', title: 'LORD OF THE GULF', short: 'GULF', sub: '50 LINES · TRIDENT STRIKE FREE GAMES · SLIDE TO WIN', bg: 'art/gulf_bg.webp', bgw: 'art/gulf_bgw.webp', big: 'TIDAL WIN!', runner: 'art/gulf_seahorse.webp', scat: 'sunken temples', rows: 3, tall: 'art/gulf_wild.webp',
    img: { SEAHORSE: 'gulf_seahorse', GALLEON: 'gulf_galleon', AMPHORA: 'gulf_amphora', HELMET: 'gulf_helmet', SCALLOP: 'gulf_scallop', CONCH: 'gulf_conch', NAUTILUS: 'gulf_nautilus', STARFISH: 'gulf_starfish', WILD: 'gulf_wild', COIN: 'gulf_temple' },
    names: { SEAHORSE: 'Golden Seahorse', GALLEON: 'Galleon', AMPHORA: 'Amphora', HELMET: 'Helmet', SCALLOP: 'Scallop', CONCH: 'Conch', NAUTILUS: 'Nautilus', STARFISH: 'Starfish' }, all: ['SEAHORSE', 'GALLEON', 'AMPHORA', 'HELMET', 'SCALLOP', 'CONCH', 'NAUTILUS', 'STARFISH'],
    blurb: 'The Lord of the Gulf rules the sunken city. 3 temples start free games where his trident strikes whole reels WILD.', fgSub: 'Every free game, the trident strikes reels WILD',
    help: '<li><b>50 lines:</b> match symbols on a line from the left reel. Your bet is the whole spin. Pays for 2 / 3 / 4 / 5 of a kind on a line (x bet): Golden Seahorse 0.29 / 1.47 / 3.68 / 11.79, Galleon 0.88 / 2.21 / 7.37 (3-5), Amphora 0.59 / 1.47 / 4.42, Helmet 0.47 / 1.18 / 3.54, Scallop and Conch 0.24 / 0.59 / 1.47, Nautilus and Starfish 0.12 / 0.35 / 0.88. Pays grow with the casino payout setting.</li><li><b>Trident WILD</b> (middle reels) stands in for every symbol but the temple.</li><li><b>3, 4 or 5 sunken temples</b> pay 2x, 8x or 40x and start <b>8, 10 or 12 free games</b>. In every free game the Lord of the Gulf <b>strikes 1 to 3 reels</b> with his trident and they turn <b>all WILD</b>. Temples in free games add more free games.</li>' };
GAMES.blaze = { id: 'blaze', hold: true, fl: true, title: 'RIO BLAZE FIREBALL', short: 'BLAZE', sub: '50 LINES · FIREBALL HOLD & SPIN · ROWS UNLOCK · SLIDE TO WIN', bg: 'art/fl_bg.webp', bgw: 'art/bz_bgw.webp', big: 'BLAZE!', runner: 'art/bz_guitar.webp', scat: 'fireballs', rows: 4,
    img: { GUITAR: 'flS_guitar', BOOTS: 'flS_boots', CHILI: 'flS_chili', CACTUS: 'flS_cactus', WILD: 'flS_wild', COIN: 'rb_ball', A: 'flL_A', K: 'flL_K', Q: 'flL_Q', J: 'flL_J', T: 'flL_T' },
    names: { GUITAR: 'Fire Guitar', BOOTS: 'Boots', CHILI: 'Chili', CACTUS: 'Cactus' }, all: ['GUITAR', 'BOOTS', 'CHILI', 'CACTUS', 'A', 'K', 'Q', 'J', 'T'],
    blurb: 'Stacked fire guitars on 50 lines. 6 fireballs start the Fireball Hold & Spin, and the board grows up to 7 rows as fireballs pile up.',
    help: '<li><b>5 reels, 4 rows, 50 lines</b> (your bet is split across them). 3, 4 or 5 of a kind on a line from the left pays. Per line bet: Fire Guitar 50 / 200 / 1,000, Boots 30 / 100 / 400, Chili 25 / 80 / 300, Cactus 20 / 60 / 200, A K 10 / 30 / 100, Q J 8 / 25 / 80, 10 6 / 20 / 60. Pays grow with the casino payout setting.</li><li><b>Fire Guitars land stacked</b> — a whole reel of guitars.</li><li><b>Blazing sun WILD</b> (middle reels) stands in for any symbol but the fireball.</li><li><b>6 or more fireballs</b> start the <b>FIREBALL HOLD &amp; SPIN</b>: fireballs stay put, you get 3 spins and every new fireball resets them to 3. The board starts with the 4 reel rows; <b>4 more rows unlock</b> above them at 10, 14, 18 and 22 fireballs, giving new spots to land. Fireballs pay 1x to 25x your bet or a <b>MINI, MINOR or MAJOR</b> Rio Link jackpot. Fill all 40 spots for the <b>GRAND</b>.</li>' };
GAMES.dragon = { id: 'dragon', hold: true, title: 'DRAGON OF THE RIO', short: 'DRAGON', sub: '50 LINES · FIREBALL HOLD & SPIN · SLIDE TO WIN', bg: 'art/d_bg.webp', bgw: 'art/d_bgw.webp', big: 'DRAGON FIRE!', runner: 'art/d_dragon.webp', scat: 'fireballs', rows: 3,
    img: { DRAGON: 'd_dragon', KOI: 'd_koi', LANTERN: 'd_lantern', INGOT: 'd_ingot', TURTLE: 'd_turtle', WILD: 'd_wild', COIN: 'd_fire', A: 'dL_A', K: 'dL_K', Q: 'dL_Q', J: 'dL_J'},
    names: { DRAGON: 'Dragon', KOI: 'Koi', LANTERN: 'Lantern', INGOT: 'Gold', TURTLE: 'Jade Turtle' }, all: ['DRAGON', 'KOI', 'LANTERN', 'INGOT', 'TURTLE', 'A', 'K', 'Q', 'J'],
    blurb: 'Stacked fire dragons on 50 lines. 6 fireballs start the Hold & Spin for Mini, Minor, Major and the Grand.',
    help: '<li><b>50 lines</b> (your bet is split across them). 3, 4 or 5 of a kind on a line from the left pays. Per line bet: Dragon 50 / 200 / 1,000, Koi 30 / 100 / 400, Lantern 25 / 80 / 300, Gold 20 / 60 / 200, Jade Turtle 15 / 50 / 150, A K 10 / 30 / 100, Q J 8 / 25 / 80.</li><li><b>Dragons land stacked</b> — a whole reel of dragons.</li><li><b>Dragon pearl WILD</b> (middle reels) stands in for everything except fireballs.</li><li><b>6+ fireballs</b> start the <b>HOLD &amp; SPIN</b>: fireballs lock, 3 spins, every new fireball resets to 3. Fireballs show cash or <b>MINI</b> (10x) / <b>MINOR</b> (25x); a <b>MAJOR</b> (100x) can land in the bonus; fill all 15 spots for the <b>GRAND</b> (1,000x).</li>' };
GAMES.reef = { id: 'reef', title: 'PADRE REEF REELS', short: 'PADRE REEF', sub: '5 LINES · RIO LINK JACKPOTS', bg: 'art/f_bg2.webp', bgw: 'art/f_bgw.webp', big: 'BIG CATCH!', runner: 'art/x_mahi.webp', cols: 3, rows: 3, jackpots: true, lines: true, pays: { CAP: 100, SQUID: 50, SHRIMP: 25, POPPER: 15, WORM: 10, STAR: 5, SHELL: 3, BAR: 2 },
    img: { BOAT: 'f_boat_c', REEL: 'f_reel_c', SONAR: 'f_sonar_c', CAP: 'f_cap_c', SQUID: 'f_squid_c', SHRIMP: 'f_shrimp_c', POPPER: 'f_popper_c', WORM: 'f_worm_c', STAR: 'f_star_c', SHELL: 'f_shell_c' },
    names: { BOAT: 'Boat', REEL: 'Reel', SONAR: 'Sonar', CAP: 'Cap', SQUID: 'Squid', SHRIMP: 'Shrimp', POPPER: 'Popper', WORM: 'Worm', STAR: 'Starfish', SHELL: 'Shell', BAR: 'BAR' },
    all: ['BOAT', 'REEL', 'SONAR', 'CAP', 'SQUID', 'SHRIMP', 'POPPER', 'WORM', 'STAR', 'SHELL', 'BAR', 'BAR', 'STAR', 'SHELL', 'WORM'], noExtra: true,
    blurb: 'Fishing off the Island. 3 of a kind on 5 lines, the Cast the Lines fishing bonus, and the shared Rio Link jackpots.',
    help: '<li>3 reels, 3 rows, <b>5 lines</b> (3 across, 2 diagonal). 3 of a kind on a line pays. Pays, per $1 bet, exactly: Cap 100, Squid 50, Shrimp 25, Popper 15, Worm 10, Starfish 5, Shell 3, BAR 2.</li><li><b>Jackpots:</b> 3 boats = <b>GRAND</b>, 3 reels = <b>MAJOR</b>, 3 sonars = <b>MINI</b> (the shared Rio Link jackpots).</li><li><b>Cast the Lines bonus:</b> at random the boat drops 3 lines. 12 fish swim by, each showing a cash prize; 5 get hooked and you win them all. A gold fish is a MINI or MINOR jackpot.</li>' };
const GID = new URLSearchParams(location.search).get('g'), CFG = GAMES[GID] || GAMES.stampede, LOBBY = document.body.dataset.page === 'lobby';
const IMG = CFG.img, NC = CFG.cols || 5, NR = CFG.rows || 4;
const LET = { A: ['A', '#ff5a4f', '#7a0d0d'], K: ['K', '#4fa8ff', '#0d2f7a'], Q: ['Q', '#c77dff', '#4a137a'], J: ['J', '#5fe07a', '#0d5a22'], T: ['10', '#ffb347', '#7a3d0d'], BAR: ['BAR', '#e07bff', '#4a0d7a'], N: ['9', '#4fe0d6', '#0d5a56'] };
const NAME = Object.assign({ A: 'A', K: 'K', Q: 'Q', J: 'J', T: '10', N: '9' }, CFG.names);
const ALL = CFG.noExtra ? CFG.all : CFG.all.concat(['WILD', 'COIN']);
const st = { mode: localStorage.getItem('sg-mode') === 'cash' && localStorage.getItem('sg-tc') ? 'cash' : 'play', geo: null, cfg: {}, t: (localStorage.getItem('sg-mode') === 'cash' && localStorage.getItem('sg-tc')) || localStorage.getItem('sg-t') || '', player: null, bets: Array.from({ length: 20 }, (_, i) => 25 * (i + 1)), buyins: [500, 1000, 2000, 5000, 10000], bi: 3, busy: false, shown: 0, skillSecs: 30 };
// play money in cents, shown as dollars (bets $0.25 to $5, buy-in $5 and up)
const fmt = n => '$' + (Math.round(n) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// ---------- sound ----------
let AC = null; const ac = () => (AC = AC || new (window.AudioContext || window.webkitAudioContext)());
// sound settings (Steve: "Add settings to all for music and or sounds off"): saved per phone
const PREF = { music: localStorage.getItem('sg-music') !== '0', sfx: localStorage.getItem('sg-sfx') !== '0' };
function tone(f, d, type, vol, when) { if (!PREF.sfx) return; try { const a = ac(), o = a.createOscillator(), g = a.createGain(), t0 = a.currentTime + (when || 0); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t0); g.gain.setValueAtTime(vol || 0.06, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d); o.connect(g).connect(a.destination); o.start(t0); o.stop(t0 + d + 0.02); } catch (e) {} }
function noise(d, vol, lp) { if (!PREF.sfx) return; try { const a = ac(), n = a.sampleRate * d, b = a.createBuffer(1, n, a.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); f.type = 'lowpass'; f.frequency.value = lp || 400; g.gain.value = vol || 0.2; s.buffer = b; s.connect(f).connect(g).connect(a.destination); s.start(); } catch (e) {} }
// ---------- THEMED SOUND (Dec 11 2026, Steve: "Need sounds and music to match the games. All the same.") ----------
// Every game has its own music and effects, all made in the browser (nothing to download):
//   Stampede Gold  — western: banjo picking, hoof-beat drum; wooden clop stops, guitar-strum wins, whip crack on big wins
//   Mustang Wilds  — country waltz: harmonica over a strummed 3/4; horseshoe clinks, harmonica wins
//   Sunset Ridge   — slow desert guitar with echo; soft thumps, wind chimes
//   Dragon of Rio  — pentatonic zither, taiko drums, gongs; wood-block stops, gong wins
//   Padre Reef     — island steel drum + marimba; water plops, bubbles, steel-drum wins, splashes
//   Lobby          — easy casino lounge (electric piano + bass)
let MG = null; function out() { const a = ac(); if (!MG) { MG = a.createGain(); MG.gain.value = 0.9; const dl = a.createDelay(), fb = a.createGain(), wet = a.createGain(); dl.delayTime.value = 0.28; fb.gain.value = 0.28; wet.gain.value = 0.22;
    MG.connect(a.destination); MG.connect(dl); dl.connect(fb).connect(dl); dl.connect(wet).connect(a.destination); } return MG; }
const I = { // instruments: (frequency, start time, volume)
  pluck(f, t, v = 0.05, d = 0.6, br = 3500) { const a = ac(), o = a.createOscillator(), fl = a.createBiquadFilter(), g = a.createGain(); o.type = 'sawtooth'; o.frequency.value = f; fl.type = 'lowpass'; fl.frequency.setValueAtTime(br, t); fl.frequency.exponentialRampToValueAtTime(300, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(fl).connect(g).connect(out()); o.start(t); o.stop(t + d + 0.05); },
  sine(f, t, v = 0.05, d = 0.5, type = 'sine', att = 0.005) { const a = ac(), o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + att); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g).connect(out()); o.start(t); o.stop(t + d + 0.05); },
  steel(f, t, v = 0.05) { I.sine(f, t, v, 0.7); I.sine(f * 2.01, t, v * 0.5, 0.35, 'triangle'); I.sine(f * 3.98, t, v * 0.15, 0.15); },
  marimba(f, t, v = 0.05) { I.sine(f, t, v, 0.35); I.sine(f * 4, t, v * 0.25, 0.06); },
  harp(f, t, v = 0.045) { I.pluck(f, t, v, 0.9, 5000); I.sine(f * 2, t, v * 0.3, 0.5); },
  harmonica(f, t, v = 0.03, d = 0.5) { const a = ac(), o = a.createOscillator(), l = a.createOscillator(), lg = a.createGain(), fl = a.createBiquadFilter(), g = a.createGain(); o.type = 'square'; o.frequency.value = f; l.frequency.value = 5.5; lg.gain.value = f * 0.012; l.connect(lg).connect(o.frequency);
    fl.type = 'lowpass'; fl.frequency.value = 1700; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.06); g.gain.setValueAtTime(v, t + d * 0.7); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(fl).connect(g).connect(out()); o.start(t); l.start(t); o.stop(t + d + 0.05); l.stop(t + d + 0.05); },
  epiano(f, t, v = 0.035) { I.sine(f, t, v, 0.9); I.sine(f * 2, t, v * 0.25, 0.4); I.sine(f * 7.1, t, v * 0.05, 0.08); },
  gong(f, t, v = 0.05, d = 2.6) { [1, 1.48, 2.11, 2.83, 3.6].forEach((m, i) => I.sine(f * m, t, v / (i + 1), d / (1 + i * 0.3), 'sine', 0.01)); },
  drum(t, v = 0.12, f0 = 140, f1 = 45, d = 0.35) { const a = ac(), o = a.createOscillator(), g = a.createGain(); o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + d * 0.8); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g).connect(out()); o.start(t); o.stop(t + d + 0.05); },
  hiss(t, v = 0.04, d = 0.05, hp = 6000, bp) { const a = ac(), n = Math.floor(a.sampleRate * d), b = a.createBuffer(1, n, a.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const sr = a.createBufferSource(), fl = a.createBiquadFilter(), g = a.createGain(); fl.type = bp ? 'bandpass' : 'highpass'; fl.frequency.value = bp || hp; g.gain.value = v; sr.buffer = b; sr.connect(fl).connect(g).connect(out()); sr.start(t); },
  sweep(f0, f1, t, v = 0.05, d = 0.12, type = 'sine') { const a = ac(), o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g).connect(out()); o.start(t); o.stop(t + d + 0.05); } };
const N = m => 440 * Math.pow(2, (m - 69) / 12); // MIDI note -> Hz
// each theme: music step length (s), steps per loop, step(i, t), and effects
const THEMES = {
  stampede: { dt: 0.16, n: 32, // G major western: banjo rolls over a galloping drum
    mel: [67, 71, 74, 71, 67, 71, 74, 76, 74, 71, 67, 64, 62, 66, 69, 66, 67, 71, 74, 71, 76, 74, 71, 69, 67, 64, 62, 64, 67, 67, 62, 59], bass: [43, 43, 38, 38, 40, 40, 38, 38],
    step(i, t) { I.pluck(N(this.mel[i]), t, 0.035, 0.35, 4200); if (i % 4 === 0) I.pluck(N(this.bass[(i / 4) % 8]), t, 0.05, 0.6, 900); if (i % 4 === 0 || i % 4 === 3) I.drum(t, 0.07, 110, 50, 0.18); if (i % 4 === 2) I.hiss(t, 0.02, 0.04, 3000); },
    stop(t) { I.drum(t, 0.08, 600, 200, 0.06); I.hiss(t, 0.05, 0.04, 0, 1800); }, tick(t) { I.hiss(t, 0.012, 0.02, 0, 2500); },
    win(big, t) { [55, 59, 62, 67, 71].forEach((m, i) => I.pluck(N(m), t + i * 0.025, 0.05, 1.2, 3000)); if (big) { I.hiss(t + 0.3, 0.25, 0.08, 1500); [67, 71, 74, 79].forEach((m, i) => I.pluck(N(m), t + 0.5 + i * 0.14, 0.05, 0.8, 5000)); } },
    big(t) { I.hiss(t, 0.3, 0.07, 2000); I.drum(t, 0.2, 80, 30, 1.4); } },
  gulf: { dt: 0.22, n: 32, // D dorian underwater: harp arpeggios over soft bell pads (own music)
    mel: [62, 69, 74, 77, 76, 74, 69, 65, 60, 67, 72, 76, 74, 72, 67, 64, 58, 65, 70, 74, 72, 70, 65, 62, 57, 64, 69, 72, 73, 69, 64, 61],
    step(i, t) { I.harp(N(this.mel[i]), t, 0.03); if (i % 8 === 0) { const r = [50, 48, 46, 45][(i / 8) % 4]; I.sine(N(r), t, 0.035, 1.9, 'sine', 0.3); I.sine(N(r + 7), t, 0.018, 1.9, 'sine', 0.4); } if (i % 16 === 12) I.sine(N(86), t, 0.012, 1.2, 'sine', 0.01); },
    stop(t) { I.sine(N(74), t, 0.03, 0.4); I.sine(N(81), t + 0.03, 0.015, 0.3); }, tick(t) { I.sine(N(93), t, 0.008, 0.08); },
    win(big, t) { [62, 66, 69, 74, 78].forEach((m, i) => I.harp(N(m), t + i * 0.06, 0.05)); if (big) [74, 78, 81, 86].forEach((m, i) => I.sine(N(m), t + 0.4 + i * 0.12, 0.04, 0.9)); },
    big(t) { I.gong(N(38), t, 0.06, 3); } },
  mustang: { dt: 0.24, n: 24, // D major country waltz: harmonica melody, oom-pah-pah strum
    mel: [62, null, 66, 69, null, 66, 71, null, 69, 66, null, 64, 62, null, 66, 69, null, 74, 73, null, 71, 69, null, null], chords: [[50, 57, 62, 66], [55, 59, 62, 67], [57, 61, 64, 69], [50, 57, 62, 66]],
    step(i, t) { const m = this.mel[i]; if (m) I.harmonica(N(m), t, 0.024, 0.55); const c = this.chords[Math.floor(i / 6) % 4];
      if (i % 3 === 0) I.pluck(N(c[0] - 12), t, 0.05, 0.5, 800); else c.slice(1).forEach((x, k) => I.pluck(N(x), t + k * 0.012, 0.016, 0.25, 2500)); },
    stop(t) { I.sine(2400, t, 0.03, 0.12); I.sine(3700, t, 0.018, 0.08); I.drum(t, 0.05, 300, 120, 0.05); }, tick(t) { I.sine(3000, t, 0.008, 0.02); },
    win(big, t) { [62, 66, 69, 74].forEach((m, i) => I.harmonica(N(m), t + i * 0.12, 0.03, 0.35)); if (big) { I.sweep(700, 1400, t + 0.6, 0.04, 0.3, 'square'); I.sweep(1400, 900, t + 0.9, 0.04, 0.4, 'square'); } },
    big(t) { for (let k = 0; k < 8; k++) I.drum(t + k * 0.11, 0.08, 120, 50, 0.12); } },
  ridge: { dt: 0.3, n: 16, // A minor desert guitar with echo
    mel: [57, 60, 64, 69, 67, 64, 62, 64, 57, 60, 64, 67, 65, 64, 60, 59],
    step(i, t) { I.pluck(N(this.mel[i]), t, 0.03, 1.1, 2600); if (i % 8 === 0) I.pluck(N(45), t, 0.05, 2, 700); if (i % 8 === 4) I.pluck(N(41), t, 0.045, 2, 700); if (i % 4 === 2) I.hiss(t, 0.008, 0.3, 2000); },
    stop(t) { I.drum(t, 0.07, 160, 70, 0.12); }, tick(t) { I.sine(1900, t, 0.007, 0.03); },
    win(big, t) { [81, 84, 88, 93, 88].forEach((m, i) => I.sine(N(m), t + i * 0.09, 0.03, 0.9)); if (big) [69, 72, 76, 81].forEach((m, i) => I.pluck(N(m), t + 0.5 + i * 0.1, 0.05, 1.4, 3500)); },
    big(t) { I.drum(t, 0.15, 70, 35, 1.6); I.hiss(t, 0.06, 1.5, 0, 500); } },
  dragon: { dt: 0.2, n: 32, // pentatonic zither + taiko + gong
    mel: [69, 72, 74, 76, 79, 76, 74, 72, 69, 67, 69, 72, 74, 72, 69, 67, 64, 67, 69, 72, 74, 76, 74, 72, 74, 76, 79, 81, 79, 76, 74, 72],
    step(i, t) { if (i % 2 === 0 || i % 8 === 7) I.harp(N(this.mel[i]), t, 0.03); if (i % 8 === 0) I.drum(t, 0.14, 90, 40, 0.5); if (i % 8 === 6) I.drum(t, 0.07, 120, 60, 0.2); if (i === 0) I.gong(N(45), t, 0.03, 3); if (i % 4 === 2) I.hiss(t, 0.015, 0.03, 7000); },
    stop(t) { I.sine(1100, t, 0.05, 0.06); I.sine(1650, t, 0.02, 0.04); }, tick(t) { I.sine(2200, t, 0.008, 0.02); },
    win(big, t) { I.gong(N(57), t, 0.05, 2.5); [76, 79, 81, 84, 88].forEach((m, i) => I.harp(N(m), t + 0.1 + i * 0.07, 0.035)); if (big) { I.gong(N(45), t + 0.5, 0.08, 4); for (let k = 0; k < 6; k++) I.drum(t + 0.5 + k * 0.12, 0.12, 100, 40, 0.3); } },
    big(t) { I.gong(N(40), t, 0.1, 4); I.sweep(200, 1200, t, 0.05, 0.6, 'sawtooth'); } },
  reef: { dt: 0.18, n: 32, // C major calypso: steel drum melody, marimba bass, shaker
    mel: [72, null, 76, 79, null, 76, 77, 76, 74, null, 72, 74, 76, null, 72, null, 67, null, 72, 76, null, 79, 81, 79, 77, null, 76, 74, 72, null, null, null], bass: [48, 48, 53, 55],
    step(i, t) { const m = this.mel[i]; if (m) I.steel(N(m), t, 0.035); if (i % 4 === 0) I.marimba(N(this.bass[Math.floor(i / 8) % 4]), t, 0.06); if (i % 4 === 3) I.marimba(N(this.bass[Math.floor(i / 8) % 4] + 7), t, 0.04); I.hiss(t, i % 2 ? 0.006 : 0.012, 0.04, 7000); },
    stop(t) { I.sweep(260, 900, t, 0.05, 0.09); }, tick(t) { I.sweep(900, 1500, t, 0.008, 0.03); },
    win(big, t) { [72, 76, 79, 84, 79, 84].forEach((m, i) => I.steel(N(m), t + i * 0.08, 0.045)); if (big) for (let k = 0; k < 10; k++) I.sweep(300 + Math.random() * 400, 900 + Math.random() * 900, t + 0.4 + k * 0.07, 0.03, 0.08); },
    big(t) { I.hiss(t, 0.2, 0.6, 0, 700); for (let k = 0; k < 8; k++) I.sweep(250, 1200, t + k * 0.09, 0.035, 0.1); },
    splash(t) { I.hiss(t, 0.2, 0.35, 0, 900); I.sweep(400, 120, t, 0.06, 0.25); } },
  fire: { dt: 0.17, n: 32, // festival: zither melody, lion-dance drums and cymbal, firecracker crackle
    mel: [74, 76, 79, 81, 79, 76, 74, 72, 74, 79, 81, 84, 81, 79, 76, 74, 72, 74, 76, 79, 76, 74, 72, 69, 72, 74, 76, 79, 81, 79, 76, 74],
    step(i, t) { if (i % 2 === 0) I.harp(N(this.mel[i]), t, 0.028); if (i % 4 === 0) I.drum(t, 0.13, 110, 45, 0.3); if (i % 4 === 2) I.drum(t, 0.07, 160, 70, 0.15); if (i % 8 === 6) I.hiss(t, 0.05, 0.25, 0, 5000); if (i % 16 === 15) for (let c = 0; c < 6; c++) I.hiss(t + c * 0.03, 0.06, 0.03, 0, 2500 + Math.random() * 3000); },
    stop(t) { I.drum(t, 0.07, 500, 160, 0.06); I.hiss(t, 0.03, 0.03, 0, 3000); }, tick(t) { I.hiss(t, 0.02, 0.02, 0, 4000); },
    win(big, t) { [76, 79, 81, 84, 88].forEach((m, i) => I.harp(N(m), t + i * 0.07, 0.035)); for (let c = 0; c < (big ? 24 : 8); c++) I.hiss(t + 0.2 + c * 0.045, 0.07, 0.03, 0, 2000 + Math.random() * 4000); if (big) I.gong(N(45), t + 0.3, 0.06, 3); },
    big(t) { for (let c = 0; c < 30; c++) I.hiss(t + c * 0.05, 0.08, 0.04, 0, 1500 + Math.random() * 5000); I.drum(t, 0.18, 80, 30, 1.2); } },
  lobby: { dt: 0.26, n: 16, // lounge: electric piano chords + walking bass
    ch: [[60, 64, 67, 71], [57, 60, 64, 67], [62, 65, 69, 72], [55, 59, 62, 65]], bass: [36, 40, 43, 45, 33, 36, 40, 43, 38, 41, 45, 48, 31, 35, 38, 41],
    step(i, t) { if (i % 4 === 0) this.ch[i / 4].forEach((m, k) => I.epiano(N(m), t + k * 0.01, 0.032)); I.pluck(N(this.bass[i]), t, 0.06, 0.4, 600); if (i % 2) I.hiss(t, 0.008, 0.03, 8000); },
    stop(t) { I.drum(t, 0.05, 300, 120, 0.05); }, tick(t) { I.sine(1500, t, 0.008, 0.02); }, win(big, t) { [72, 76, 79, 84].forEach((m, i) => I.epiano(N(m), t + i * 0.08, 0.04)); }, big(t) {} } };
const TH = () => THEMES[LOBBY ? 'lobby' : CFG.id] || THEMES.stampede;
const SFX = (name, ...x) => { if (!PREF.sfx) return; try { const th = TH(), f = th[name] || THEMES.stampede[name]; if (f) f.call(th, ...x, ac().currentTime + 0.01); } catch (e) {} };
let mIv = null, mStep = 0, mNext = 0;
function music(on) { clearInterval(mIv); mIv = null; if (!on || !PREF.music) return; try { mNext = ac().currentTime + 0.1; } catch (e) { return; }
  mIv = setInterval(() => { try { const a = ac(), th = TH(); while (mNext < a.currentTime + 0.25) { th.step(mStep % th.n, mNext); mStep++; mNext += th.dt; } } catch (e) {} }, 90); }
document.addEventListener('visibilitychange', () => { if (document.hidden) music(false); else if (mStarted) music(true); });
let mStarted = false; addEventListener('pointerdown', () => { if (!mStarted) { mStarted = true; music(true); } }, { passive: true });
function showSettings() { const row = (k, l) => `<label class="tg"><span>${l}</span><input type="checkbox" data-k="${k}" ${PREF[k] ? 'checked' : ''}><i></i></label>`;
  modal(`<h2>Settings</h2>${row('music', 'Music')}${row('sfx', 'Sound effects')}<p class="small">Saved on this phone. Applies to every casino game.</p>${isApp() ? '' : '<button class="gbtn" id="dl">&#11015; Download the app</button>'}<button class="gbtn" id="rf">&#8635; Refresh</button><button class="gbtn" id="cx">Done</button>`); if ($('dl')) $('dl').onclick = showDownload; $('rf').onclick = () => location.reload();
  $('modal').querySelectorAll('[data-k]').forEach(i => i.onchange = () => { PREF[i.dataset.k] = i.checked; localStorage.setItem('sg-' + i.dataset.k, i.checked ? '1' : '0'); if (i.dataset.k === 'music') music(i.checked); else if (i.checked) tone(880, 0.1, 'triangle'); }); $('cx').onclick = close; }
const sThud = () => SFX('stop');
const sWin = (big) => { if (window.gulfAct) window.gulfAct('win'); return SFX('win', !!big); }; // Lord of the Gulf: the god lifts on wins
const sRumble = () => SFX('big');
const sTick = () => SFX('tick');

// ---------- symbol tiles ----------
const asrc = i => 'art/' + (i.includes('.') ? i : i + '.webp');
function tile(s, mult) { if (s === 'ARROW') return `<div class="sym arw"><svg viewBox="0 0 60 60"><defs><linearGradient id="ag" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6c0"/><stop offset=".45" stop-color="#ffc42a"/><stop offset="1" stop-color="#b06a00"/></linearGradient></defs><path d="M30 4 L54 30 H39 V56 H21 V30 H6 Z" fill="url(#ag)" stroke="#5a3000" stroke-width="2.5" stroke-linejoin="round"/></svg><b>GROW</b></div>`; // Stampede Gold growing-reel arrow (our own drawing)
  if (IMG[s]) return `<div class="sym img ${s === 'WILD' ? 'wild' : s === 'COIN' ? 'coin' : ''}" style="background-image:url(${asrc(IMG[s])});--pic:url(${asrc(IMG[s])})">${s === 'WILD' ? '<i>WILD</i>' : ''}${mult > 1 ? `<u>${mult}x</u>` : ''}</div>`;
  const L = LET[s]; return `<div class="sym let" style="--a:${L[1]};--b:${L[2]}"><span>${L[0]}</span></div>`; }
const rnd = () => ALL[Math.floor(Math.random() * (CFG.noExtra ? ALL.length : ALL.length - 1.4))];

// ---------- reels ----------
const reels = [];
function buildReels() { const R = $('reels'); R.innerHTML = ''; for (let c = 0; c < NC; c++) { const col = document.createElement('div'); col.className = 'reel'; const strip = document.createElement('div'); strip.className = 'strip'; col.appendChild(strip); R.appendChild(col); reels.push(strip);
    strip.innerHTML = Array.from({ length: NR }, () => 0).map(() => `<div class="cell">${tile(rnd())}</div>`).join(''); } }
function cellH() { if (CFG.rise) return CH || reels[0].parentElement.clientHeight / NR; if (CFG.fl) { const c = reels[0].querySelector('.cell'); if (c && c.offsetHeight) return c.getBoundingClientRect().height; } return reels[0].parentElement.clientHeight / NR; }
function spinTo(grid, mult, fast) { // returns a promise when every reel has stopped
  return new Promise(done => { const H = cellH(); let stopped = 0; const coinsSoFar = [];
    reels.forEach((strip, c) => { const n = (fast ? 10 : 16) + c * (fast ? 3 : 5); const extra = []; for (let i = 0; i < n; i++) extra.push(rnd());
      const nr = grid[c].length, Hc = H;
      strip.style.transition = 'none'; strip.innerHTML = grid[c].map((s, r) => `<div class="cell" data-c="${c}" data-r="${r}">${tile(s, mult ? mult[c][r] : 1)}</div>`).join('') + extra.map(s => `<div class="cell blur">${tile(s)}</div>`).join('') + strip.innerHTML;
      strip.style.transform = `translateY(${-(n + nr) * Hc}px)`; void strip.offsetHeight; });
    let tick = setInterval(sTick, 70);
    reels.forEach((strip, c) => { const coinsBefore = grid.slice(0, c).reduce((a, col) => a + col.filter(x => x === 'COIN').length, 0); const tease = !fast && c >= 2 && coinsBefore >= 2;
      const TZ = 1.9; const dur = (fast ? 0.45 : 0.75) + c * (fast ? 0.14 : 0.22) + (tease ? TZ : 0);
      if (tease) setTimeout(() => { strip.parentElement.classList.add('tease'); sRumble(); for (let i = 0; i < 6; i++) setTimeout(() => tone(70, 0.12, 'sine', 0.09), i * 300); }, (dur - TZ) * 1000);
      requestAnimationFrame(() => { strip.style.transition = `transform ${dur}s cubic-bezier(.15,.85,.25,1.04)`; strip.style.transform = 'translateY(0)'; });
      setTimeout(() => { strip.parentElement.classList.remove('tease'); while (strip.children.length > grid[c].length) strip.lastChild.remove(); sThud(); if (grid[c].includes('COIN')) { tone(1200, 0.2, 'sine', 0.05); if (!fast) { noise(0.5, 0.18, 1600); tone(1800, 0.3, 'triangle', 0.04); grid[c].forEach((x, r) => { if (x === 'COIN') { const e = strip.children[r]; if (e) e.classList.add('fire'); } }); } }
        if (++stopped === NC) { clearInterval(tick); done(); } }, dur * 1000 + 30); }); }); }
const cellEl = (c, r) => reels[c].children[r];
// ---------- STAMPEDE GOLD GROWING REELS (Dec 13 2026, Steve: "A real Buffalo game. Look them up and build the best", picked growing reels) ----------
// RH = this player's reel heights (4..8, kept by the server between spins). A meter over each reel shows its height; arrows that land flash,
// fly up to their reel's prize plaque and the reel grows one row up into the open space above the 4-row window (middle three reels only).
let RH = [4, 4, 4, 4, 4];
const waysOf = h => h.reduce((a, v) => a * v, 1);
// Dec 13 2026, Steve: "Whole screen should grow up. Not just smaller" — the reel window gets TALLER as reels grow (every symbol stays the
// same size; shorter reels show a dark cover on top), using the room on the screen first; symbols only shrink when the screen is out of room.
let CH = 0, BASEH = 0; const RMAX = 7, RTOP = { 1: ['STAMPEDE', 'stp'], 2: ['FREE GAMES', 'fg'], 3: ['BIG STAMPEDE', 'big'] };
function riseLayout(remeasure) { if (!CFG.rise) return; const R = $('reels'), a = $('app'), B = document.body, mx = RMAX; // the screen is always laid out for the top height (no jumping); reels grow up into the open space
  if (remeasure || !BASEH) { const t = R.style.transition; R.style.transition = 'none'; R.style.height = ''; B.classList.remove('tallr'); BASEH = R.clientHeight; R.style.transition = t; }
  B.classList.add('nt'); B.classList.add('tallr'); const cs = getComputedStyle(R), pad = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom), base = BASEH - pad;
  let want = base / 4 * mx; const sc = a.style.transform; a.style.transform = ''; const ah = a.style.height; a.style.height = 'auto';
  const prev = R.style.height; R.style.transition = 'none'; R.style.height = (want + pad) + 'px'; const scm = /scale\(([\d.]+)\)/.exec(sc || ''), over = a.scrollHeight - Math.max(innerHeight, innerHeight / (scm ? +scm[1] : 1)); if (over > 0) want = Math.max(base, want - over); // the game never gets smaller on screen than the 4-row game was
  R.style.height = prev; void R.offsetHeight; a.style.transform = sc; a.style.height = ah; R.style.transition = ''; B.classList.remove('nt');
  CH = want / mx; R.style.height = (want + pad) + 'px'; R.style.setProperty('--ch', CH + 'px'); R.style.setProperty('--sky', ((mx - 4) * CH + parseFloat(cs.paddingTop)) + 'px');
  reels.forEach((strip, c) => { const col = strip.parentElement; let lk = col.querySelector('.lock'); if (!lk) { lk = document.createElement('div'); lk.className = 'lock'; col.appendChild(lk); }
    const lh = (mx - RH[c]) * CH; lk.style.height = lh + 'px'; strip.style.marginTop = lh + 'px'; }); }
addEventListener('resize', () => setTimeout(() => riseLayout(true), 80));
function riseMeter() { if (!CFG.rise) return; let m = $('rise'); if (!m) { $('reels').insertAdjacentHTML('beforebegin', '<div id="rise"></div><div id="ways"></div>'); m = $('rise'); }
  // the top line: a prize over each middle reel (reels 1 and 5 never grow); pips show how close that reel is to the top
  m.innerHTML = RH.map((h, c) => RTOP[c] ? `<div class="rm ${RTOP[c][1]}${h >= RMAX - 1 ? ' hot' : ''}" data-c="${c}"><span>${RTOP[c][0]}</span><em>${Array.from({ length: RMAX - 4 }, (_, i) => `<i class="${h - 4 > i ? 'on' : ''}"></i>`).join('')}</em></div>` : `<div class="rm off" data-c="${c}"></div>`).join('');
  $('ways').innerHTML = '<b>50</b> LINES · BOTTOM 4 ROWS'; }
async function regrow(cols) { // redraw reels at RH: keep the symbols that are there, add or drop rows at the top
  (cols || [0, 1, 2, 3, 4]).forEach(c => { const strip = reels[c], col = strip.parentElement, have = strip.children.length, want = RH[c];
    strip.style.transition = 'none'; strip.style.transform = 'translateY(0)';
    if (want > have) strip.insertAdjacentHTML('afterbegin', Array.from({ length: want - have }, () => `<div class="cell grow">${tile(rnd())}</div>`).join(''));
    else while (strip.children.length > want) strip.firstChild.remove(); });
  riseLayout(); await sleep(450); document.querySelectorAll('.cell.grow').forEach(e => e.classList.remove('grow')); }
async function riseShow(R0, run) { if (!CFG.rise) return; const up = R0.arrows.map((a, c) => a ? c : -1).filter(c => c >= 0); if (!up.length) { RH = R0.grown.slice(); riseMeter(); riseLayout(); return; }
  for (const c of up) { reels[c].querySelectorAll('.sym.arw').forEach(e => { const cell = e.parentElement; cell.classList.add('arwhit');
    const a = cell.getBoundingClientRect(), m = document.querySelector(`#rise .rm[data-c="${c}"]`), b = m ? m.getBoundingClientRect() : a, d = document.createElement('div'); d.className = 'arwfly'; d.innerHTML = tile('ARROW');
    Object.assign(d.style, { left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px' }); document.body.appendChild(d);
    requestAnimationFrame(() => { d.style.transform = `translate(${b.left + b.width / 2 - a.left - a.width / 2}px, ${b.top - a.top - a.height / 2}px) scale(.35)`; d.style.opacity = '0.2'; }); setTimeout(() => d.remove(), 650); }); }
  tone(520, 0.12, 'triangle', 0.06); tone(780, 0.16, 'triangle', 0.05, 0.1); tone(1040, 0.2, 'triangle', 0.05, 0.2); await sleep(600);
  RH = R0.grown.slice(); riseMeter(); up.forEach(c => { const m = document.querySelector(`#rise .rm[data-c="${c}"]`); if (m) { m.classList.add('bump'); setTimeout(() => m.classList.remove('bump'), 700); } });
  await regrow(up); msg(`Reel${up.length > 1 ? 's' : ''} ${up.map(c => c + 1).join(' & ')} grew — closer to the prize at the top!`); }
// a reel that grew to the top wins the prize over it: STAMPEDE / BIG STAMPEDE pay cash; FREE GAMES are played after the base win.
async function topsShow(tops, bet, from) { let got = 0; from = from || 0; for (const t of tops || []) { const m = document.querySelector(`#rise .rm[data-c="${t.reel}"]`); if (m) m.classList.add('won');
    reels[t.reel].parentElement.classList.add('topped'); sWin(true); await sleep(900);
    if (t.t !== 'run') { await stampede(t.amount, t.name + '!'); got += t.amount; await rollTo($('win'), from + got - t.amount, from + got, 700);
      reels[t.reel].parentElement.classList.remove('topped'); if (m) m.classList.remove('won'); RH[t.reel] = 4; riseMeter(); await regrow([t.reel]); msg(`Reel ${t.reel + 1} reached the top · <b>${t.name} ${fmt(t.amount)}</b>`); } }
  return got; }
async function runIntro(run) { sRumble(); RH = run.h.slice(); riseMeter(); await regrow(); await banner(`${run.n} FREE GAMES`, `Reel ${run.reels[0] + 1} reached the top · the reels stay as tall as they are · wild buffalo pay 2x or 3x`, 'gold', 2600); }
async function riseLoad() { if (!CFG.rise || !st.t) return; try { const r = await api('/casino/rise?game=' + CFG.id + '&t=' + encodeURIComponent(st.t)); if (r && Array.isArray(r.h)) { RH = r.h.slice(); riseMeter(); await regrow(); } } catch (e) {} }
// Padre Reef Reels: Grand / Major / Minor meters show the prize at the current bet (pools are the $1 prize)
// Rio Link (Dec 11 2026): one set of GRAND / MAJOR / MINOR / MINI pools shared by every slot game. Meters show the prize at the current bet.
let JP = null; function drawJP(p) { if (p) JP = p; const bet = st.bets[st.bi], v = (k, x) => JP ? Math.round(JP[k] * bet / 100) : x * bet;
  $('jp').innerHTML = '<div class="jplab">RIO LINK JACKPOTS &middot; SHARED BY EVERY GAME</div>' + [['grand', 'GRAND', 1000], ['major', 'MAJOR', 100], ['minor', 'MINOR', 25], ['mini', 'MINI', 10]].map(([k, l, x]) => `<div class="jpm ${k}"><small>${l}</small><b>${fmt(v(k, x))}</b></div>`).join(''); }
// Mustang Wilds: a wild that lands on reels 2-4 grows into one tall stallion covering the whole reel. keep: before a free game,
// keep the sticky ones (they stay wild to the end of the free games) and remove the rest.
async function tallWilds(list, keep) { list = list || []; document.querySelectorAll('.tall').forEach(el => { if (!(keep && list.includes(+el.dataset.c))) el.remove(); else el.classList.add('stuck'); });
  if (!CFG.tall || !list.length || keep) return; let grew = false;
  for (const c of list) { const col = reels[c].parentElement; if (col.querySelector('.tall')) continue; const el = document.createElement('div'); el.className = 'tall'; el.dataset.c = c; el.style.backgroundImage = `url(${CFG.tall})`; el.innerHTML = '<i>WILD</i><b class="bolt"></b>'; col.appendChild(el); grew = true; noise(0.35, 0.3, 3000); tone(330, 0.5, 'sawtooth', 0.04); tone(660, 0.4, 'triangle', 0.05, 0.1); document.body.classList.remove('flash'); void document.body.offsetWidth; document.body.classList.add('flash'); }
  if (grew) await sleep(700); }
function clearMarks() { if (CFG.lines) drawLines(null); document.querySelectorAll('.cell').forEach(e => e.classList.remove('hit', 'dim', 'pick', 'answer')); }

// ---------- money display ----------
function setBal(v) { st.shown = v; $('bal').textContent = fmt(v); }
function rollTo(el, from, to, ms) { return new Promise(r => { const t0 = performance.now(); const f = now => { const k = Math.min(1, (now - t0) / ms); el.textContent = fmt(from + (to - from) * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(f); else r(); }; requestAnimationFrame(f); }); }
function drawBet() { $('bet').textContent = fmt(st.bets[st.bi]); drawJP(); drawPaytable(); }
const sleep = ms => new Promise(r => setTimeout(r, ms));
// Dec 12 2026 (Steve: "Payout details pop up behind the bottom console on the games"): the cabinet games' strip under the reels only fits one line,
// so a multi-line win breakdown shows as a card over the bottom of the reels instead (gone on the next message or after 6 s); the strip keeps line 1.
let WDT = 0; function msg(t) { t = String(t || ''); const cab = $('cab'), many = document.body.classList.contains('dcab') && cab && t.split('<br>').length > 1;
  let w = $('wdet'); if (!w && cab) { cab.insertAdjacentHTML('beforeend', '<div id="wdet"></div>'); w = $('wdet'); } clearTimeout(WDT);
  if (many) { const L = t.split('<br>'); w.innerHTML = L.map(x => `<div>${x}</div>`).join(''); w.className = 'show'; $('msg').innerHTML = L[0]; WDT = setTimeout(() => { w.className = ''; }, 6000); }
  else { if (w) w.className = ''; $('msg').innerHTML = t; } }

// ---------- show wins ----------
// Padre Reef Reels extras: paytable strip with prices at the current bet, and win lines drawn over the reels
function drawPaytable() { if (!CFG.lines) return; const bet = st.bets[st.bi], pay = CFG.pays;
  $('pt').innerHTML = [['BOAT', 'GRAND'], ['REEL', 'MAJOR'], ['SONAR', 'MINI']].map(([k, l]) => `<div class="pti jpk"><span>${tile(k)}</span><b>${l}</b></div>`).join('') + Object.keys(pay).map(k => `<div class="pti"><span>${tile(k)}</span><b>${fmt(pay[k] * bet)}</b></div>`).join(''); }
function drawLines(wins) { const svg = $('wl'); if (!svg) return; if (!wins || !wins.length) { svg.innerHTML = ''; return; }
  svg.innerHTML = wins.map((w, i) => { const pts = w.cells.map(([c, r]) => `${(c + 0.5) * 100 / NC},${(r + 0.5) * 100 / NR}`).join(' '); return `<polyline points="${pts}" class="wline" style="animation-delay:${i * 0.15}s"/>`; }).join(''); }
async function showWins(res, label) { drawLines((res.wins || []).concat((res.jack || []).map(j => ({ cells: j.cells })))); const wins = res.wins || []; if (!wins.length && !res.scat) return;
  const all = new Set(); wins.forEach(w => w.cells.forEach(([c, r]) => all.add(c + ':' + r))); if (res.scat) res.grid.forEach((col, c) => col.forEach((s, r) => { if (s === 'COIN') all.add(c + ':' + r); }));
  for (let c = 0; c < NC; c++) for (let r = 0; r < NR; r++) cellEl(c, r).classList.add(all.has(c + ':' + r) ? 'hit' : 'dim');
  const lines = wins.slice().sort((a, b) => b.win - a.win).slice(0, 3).map(w => w.line != null ? `${w.n || 3} × ${NAME[w.s]} on line ${w.line + 1}${w.mult > 1 ? ` · ${w.mult}x` : ''} = <b>${fmt(w.win)}</b>` : `${w.n} × ${NAME[w.s]} · ${w.ways} way${w.ways > 1 ? 's' : ''}${w.mult > 1 ? ` · ${w.mult}x` : ''} = <b>${fmt(w.win)}</b>`);
  if (res.scat) lines.push(`${res.coins} ${CFG.scat} = <b>${fmt(res.scat)}</b>`); msg((label ? label + '<br>' : '') + lines.join('<br>')); }

// ---------- overlays ----------
function banner(h, sub, cls, ms) { const b = $('banner'); b.className = 'show ' + (cls === 'gold' ? 'bgold' : (cls || '')); /* 'gold' is the falling-coin class (26px wide), so the banner uses bgold (Dec 11 2026: banner was off the screen) */ b.innerHTML = `<h2>${h}</h2>${sub ? `<p>${sub}</p>` : ''}`; return sleep(ms || 1800).then(() => { b.className = ''; }); }
async function stampede(amount, title) { const s = $('stampede'); s.innerHTML = ''; s.className = 'show'; sRumble();
  for (let i = 0; i < 14; i++) { const b = document.createElement('div'); b.className = 'runner'; b.style.backgroundImage = `url(${CFG.runner})`; b.style.top = (18 + Math.random() * 64) + '%'; b.style.animationDelay = (Math.random() * 1.6) + 's'; b.style.animationDuration = (1.6 + Math.random() * 0.8) + 's'; b.style.setProperty('--s', 0.6 + Math.random() * 0.6); s.appendChild(b); }
  for (let i = 0; i < 40; i++) { const c = document.createElement('div'); c.className = 'gold'; c.style.left = Math.random() * 100 + '%'; c.style.animationDelay = (Math.random() * 2) + 's'; s.appendChild(c); }
  const h = document.createElement('div'); h.className = 'bigwin'; h.innerHTML = `<h1>${title || CFG.big}</h1><b id="bigAmt"${amount ? '' : ' style="display:none"'}>0</b>`; s.appendChild(h); sWin(true);
  if (amount) await rollTo($('bigAmt'), 0, amount, 2600); else await sleep(1800); await sleep(1400); s.className = ''; s.innerHTML = ''; }


// ---------- BIG WIN / MEGA WIN / EPIC WIN stages (Dec 10 2026, Steve picked option 2) ----------
// The counter climbs and the title steps up as it passes 10x, 25x and 50x the bet; coins pour harder at each stage. Tap to skip.
const STAGES = [[10, 'BIG WIN', 'st1'], [25, 'MEGA WIN', 'st2'], [50, 'EPIC WIN', 'st3']];
function winStages(amount, bet) { return new Promise(res => { const top = STAGES.filter(x => amount >= x[0] * bet); if (!top.length) return res();
  { const w = $('wdet'); if (w) w.className = ''; } // Dec 12 2026: the win-lines card never shows through the BIG WIN screen (Steve's Padre Reef screenshot)
  const s = $('stampede'); s.innerHTML = ''; s.className = 'show stages'; sRumble();
  for (let i = 0; i < 8; i++) { const b = document.createElement('div'); b.className = 'runner'; b.style.backgroundImage = `url(${CFG.runner})`; b.style.top = (20 + Math.random() * 60) + '%'; b.style.animationDelay = (Math.random() * 2) + 's'; b.style.animationDuration = (1.8 + Math.random()) + 's'; b.style.setProperty('--s', 0.5 + Math.random() * 0.5); s.appendChild(b); }
  const h = document.createElement('div'); h.className = 'bigwin'; h.innerHTML = `<div class="rays"></div><h1 id="stT">${top[0][1]}</h1><b id="bigAmt">${fmt(0)}</b><small>tap to skip</small>`; s.appendChild(h);
  let stage = 0, done = false, rate = 3; const t0 = performance.now(), per = 2300, dur = per * top.length, ease = k => 1 - Math.pow(1 - k, 2);
  const rain = setInterval(() => { for (let i = 0; i < rate; i++) { const c = document.createElement('div'); c.className = 'gold'; c.style.left = Math.random() * 100 + '%'; c.style.animationDuration = (1.2 + Math.random()) + 's'; c.style.setProperty('--r', (Math.random() * 720 - 360) + 'deg'); s.appendChild(c); setTimeout(() => c.remove(), 2400); } }, 90);
  const setStage = i => { stage = i; const [x, name, cls] = top[i]; $('stT').textContent = name; h.className = 'bigwin ' + cls + ' pop'; void h.offsetWidth; h.className = 'bigwin ' + cls; rate = 3 + i * 4; sWin(true); tone(330 * (i + 2), 0.5, 'triangle', 0.06); noise(0.6, 0.2, 2000); };
  setStage(0);
  const tick = now => { if (done) return; const k = Math.min(1, (now - t0) / dur), v = amount * ease(k); $('bigAmt').textContent = fmt(v); if (Math.random() < 0.5) sTick();
    for (let i = stage + 1; i < top.length; i++) if (v >= top[i][0] * bet) setStage(i); if (k < 1) requestAnimationFrame(tick); else finish(); };
  const finish = () => { if (done) return; done = true; $('bigAmt').textContent = fmt(amount); if (stage < top.length - 1) setStage(top.length - 1); h.classList.add('final');
    setTimeout(() => { clearInterval(rain); s.className = ''; s.innerHTML = ''; res(); }, 1800); };
  s.onclick = finish; requestAnimationFrame(tick); }); }
// ---------- skill round: "Move the wheel" ----------
// After some spins, nudging ONE reel one step up or down makes a bigger win. The player has 30 s to find it; wrong moves spring
// back and can be tried again; the next spin waits until it's found or the time runs out (Steve, Dec 10 2026).
function peeks(base) { const show = (id, arr) => { $(id).innerHTML = arr ? arr.map(s => `<div class="pk">${tile(s)}</div>`).join('') : ''; }; show('peekTop', base && base.above); show('peekBot', base && base.below); }
// Dec 19 2026 (Steve: "Only wins can come from what is on the board. If you have two in a line and one movement from what's on the
// board makes it, that's the win, not off board. For all games."): the move is ONE SYMBOL ON THE BOARD sliding one spot and trading
// places with its neighbour. The lit symbol has an arrow; swipe it (or tap the arrow) that way. Any symbol can be swiped; the server
// checks it. Wrong moves wiggle and can be tried again until the clock runs out.
const ARW = { up: '▲', down: '▼', left: '◀', right: '▶' }, OPP = { up: 'down', down: 'up', left: 'right', right: 'left' };
function slideRound(base, secs, pick, row, want, to) { return new Promise(resolve => { let done = false, busy = false, left = secs; const ring = $('skill'); ring.className = 'show';
  const DW = want.toUpperCase(); ring.innerHTML = `<b>WIN WAITING — SLIDE IT ${DW}!</b><span>Two in a line: slide the lit symbol ${want} one spot (swipe it or tap the arrow). It trades places and completes the win.</span><i id="cd">${secs}</i>`;
  $('cab').classList.add('nudge', 'slide'); $('spin').classList.add('on'); const grid = base.grid.map(c => c.slice());
  const mark = () => { for (let c = 0; c < NC; c++) for (let r = 0; r < reels[c].children.length; r++) { const e = cellEl(c, r); e.classList.remove('mover', 'target'); e.classList.toggle('sdim', !(c === pick && r === row) && !(c === to[0] && r === to[1])); }
    const m = cellEl(pick, row), t2 = cellEl(to[0], to[1]); if (m) { m.classList.add('mover'); const a = document.createElement('button'); a.className = 'sarw ' + want; a.textContent = ARW[want]; a.onclick = e => { e.stopPropagation(); trySlide(pick, row, want); }; m.appendChild(a); } if (t2) t2.classList.add('target'); };
  mark();
  // swipe any symbol: where it starts and which way it goes
  const R = $('reels'); let st0 = null;
  const down = (x, y, el) => { const c = el && el.closest('.cell'); if (!c || done) return; st0 = { x, y, c: +c.dataset.c, r: +c.dataset.r }; };
  const up = (x, y) => { if (!st0) return; const dx = x - st0.x, dy = y - st0.y, s0 = st0; st0 = null; if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return;
    trySlide(s0.c, s0.r, Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up')); };
  const ts = e => down(e.touches[0].clientX, e.touches[0].clientY, e.target), te = e => up(e.changedTouches[0].clientX, e.changedTouches[0].clientY);
  const pd = e => { if (e.pointerType !== 'touch') down(e.clientX, e.clientY, e.target); }, pu = e => { if (e.pointerType !== 'touch') up(e.clientX, e.clientY); };
  R.addEventListener('touchstart', ts, { passive: true }); R.addEventListener('touchend', te); R.addEventListener('pointerdown', pd); R.addEventListener('pointerup', pu);
  const iv = setInterval(() => { left--; const cd = $('cd'); if (cd) cd.textContent = Math.max(0, left); if (left <= 5) tone(880, 0.06, 'square', 0.03); if (left <= 0) end(null); }, 1000);
  const nb = (c, r, d) => d === 'up' ? [c, r - 1] : d === 'down' ? [c, r + 1] : d === 'left' ? [c - 1, r] : [c + 1, r];
  // the two symbols trade places (or nudge and spring back when it isn't the move)
  function swapAnim(c, r, d, back) { return new Promise(res => { const [c2, r2] = nb(c, r, d), A = cellEl(c, r), B = reels[c2] && cellEl(c2, r2); if (!A || !B) { res(); return; }
    const a = A.getBoundingClientRect(), b = B.getBoundingClientRect(), dx = b.left - a.left, dy = b.top - a.top, sa = A.querySelector('.sym'), sb = B.querySelector('.sym'); A.style.zIndex = 4;
    [sa, sb].forEach(x => { x.style.transition = 'transform .26s cubic-bezier(.3,1.3,.5,1)'; });
    const k = back ? 0.35 : 1; sa.style.transform = `translate(${dx * k}px, ${dy * k}px)`; sb.style.transform = `translate(${-dx * k}px, ${-dy * k}px)`; tone(back ? 300 : 620, 0.08, 'triangle', 0.05);
    setTimeout(() => { [sa, sb].forEach(x => { x.style.transition = back ? 'transform .2s ease-in' : 'none'; x.style.transform = ''; });
      if (!back) { const ha = A.innerHTML.replace(/<button class="sarw[^>]*>.*?<\/button>/, ''), hb = B.innerHTML; A.innerHTML = hb; B.innerHTML = ha; const t3 = grid[c][r]; grid[c][r] = grid[c2][r2]; grid[c2][r2] = t3; }
      A.style.zIndex = ''; setTimeout(res, back ? 210 : 30); }, 290); }); }
  async function trySlide(c, r, d) { if (done || busy) return; const [c2, r2] = nb(c, r, d); if (!reels[c2] || !cellEl(c2, r2) || c2 < 0 || r2 < 0) return; busy = true; clearMarks(); mark();
    const res = await api('/casino/skill', { t: st.t, reel: c, row: r, dir: d });
    if (res.error && !res.hit) { busy = false; msg(res.status === 410 ? 'That win timed out on the server — spin again.' : 'Could not reach the casino — check your signal and spin again.'); return end({ hit: false, over: true, lost: true }); }
    if (res.hit) { document.querySelectorAll('.sarw').forEach(x => x.remove()); await swapAnim(c, r, d, false); return end(res); }
    await swapAnim(c, r, d, true); tone(150, 0.25, 'sawtooth', 0.05); const cd = $('cd'); if (cd) { cd.classList.remove('no'); void cd.offsetWidth; cd.classList.add('no'); } busy = false; if (res.over) end(res); }
  async function end(r) { if (done) return; done = true; clearInterval(iv); R.removeEventListener('touchstart', ts); R.removeEventListener('touchend', te); R.removeEventListener('pointerdown', pd); R.removeEventListener('pointerup', pu);
    document.querySelectorAll('.sarw').forEach(x => x.remove()); document.querySelectorAll('.cell').forEach(e => e.classList.remove('mover', 'target', 'sdim'));
    ring.className = ''; $('cab').classList.remove('nudge', 'slide'); if (!r) r = await api('/casino/skill', { t: st.t, giveup: true }); resolve(r); } }); }
function nudgeRound(base, secs, pick, want, row, to) { if (row != null && to) return slideRound(base, secs, pick, row, want, to); return new Promise(resolve => { let done = false, busy = false, left = secs; const ring = $('skill'); ring.className = 'show';
  // Dec 11 2026 (Steve: "Need to show direction on the win"): the server sends the winning direction; only that arrow is shown
  const DW = want === 'up' ? 'UP' : want === 'down' ? 'DOWN' : '';
  ring.innerHTML = DW ? `<b>WIN WAITING — MOVE REEL ${pick + 1} ${DW}!</b><span>Tap the ${DW} arrow on reel ${pick + 1} (lit up) or swipe it ${DW.toLowerCase()} to collect.</span><i id="cd">${secs}</i>` : `<b>WIN WAITING — MOVE REEL ${pick + 1}!</b><span>Reel ${pick + 1} from the left (lit up) is one click from a win. Move it UP or DOWN the right way to collect.</span><i id="cd">${secs}</i>`;
  $('cab').classList.add('nudge'); $('spin').classList.add('on'); const H0 = cellH(), arrows = [];
  const grid = base.grid.map(c => c.slice());
  for (let c = 0; c < NC; c++) { const col = reels[c].parentElement; if (c !== pick) { col.classList.add('dim'); continue; } col.classList.add('pick');
    for (const dir of (want ? [want] : ['up', 'down'])) { const a = document.createElement('button'); a.className = 'nud ' + dir + (want ? ' go' : ''); a.innerHTML = dir === 'up' ? '<svg width="11" height="9" viewBox="0 0 11 9" style="vertical-align:-1px"><path d="M5.5 0L11 9H0Z" fill="#fff"/></svg> UP' : 'DOWN <svg width="11" height="9" viewBox="0 0 11 9" style="vertical-align:-1px"><path d="M0 0H11L5.5 9Z" fill="#fff"/></svg>'; a.onclick = () => tryMove(c, dir); col.appendChild(a); arrows.push(a); }
    let y0 = null; col.ontouchstart = e => { y0 = e.touches[0].clientY; }; col.ontouchend = e => { if (y0 == null) return; const dy = e.changedTouches[0].clientY - y0; y0 = null; if (Math.abs(dy) > 18) tryMove(c, dy < 0 ? 'up' : 'down'); };
    col.onpointerdown = e => { if (e.pointerType === 'touch') return; y0 = e.clientY; }; col.onpointerup = e => { if (e.pointerType === 'touch' || y0 == null) return; const dy = e.clientY - y0; y0 = null; if (Math.abs(dy) > 18) tryMove(c, dy < 0 ? 'up' : 'down'); }; }
  const iv = setInterval(() => { left--; const cd = $('cd'); if (cd) cd.textContent = Math.max(0, left); if (left <= 5) tone(880, 0.06, 'square', 0.03); if (left <= 0) end(null); }, 1000);
  function slide(c, dir, back) { return new Promise(res => { const strip = reels[c]; const inS = dir === 'up' ? base.below[c] : base.above[c], H = H0;
    strip.style.transition = 'none'; strip.innerHTML = `<div class="cell">${tile(base.above[c])}</div>` + grid[c].map(s => `<div class="cell">${tile(s)}</div>`).join('') + `<div class="cell">${tile(base.below[c])}</div>`;
    strip.style.transform = `translateY(${-H}px)`; void strip.offsetHeight; strip.style.transition = 'transform .28s cubic-bezier(.3,1.4,.5,1)'; strip.style.transform = `translateY(${dir === 'up' ? -2 * H : 0}px)`; tone(dir === 'up' ? 520 : 420, 0.08, 'triangle', 0.05);
    setTimeout(() => { if (!back) { res(); return; } strip.style.transition = 'transform .25s ease-in'; strip.style.transform = `translateY(${-H}px)`; setTimeout(res, 260); }, 300); }); }
  async function tryMove(c, dir) { if (done || busy) return; busy = true; clearMarks(); const r = await api('/casino/skill', { t: st.t, reel: c, dir });
    // Dec 12 2026: if the server no longer has this round (it answered with an error), say so and close the round instead of buzzing "wrong way" forever
    if (r.error && !r.hit) { busy = false; msg(r.status === 410 ? 'That win timed out on the server — spin again.' : 'Could not reach the casino — check your signal and spin again.'); return end({ hit: false, over: true, lost: true }); }
    if (r.hit) { await slide(c, dir, false); const strip = reels[c]; const col = dir === 'up' ? grid[c].slice(1).concat([base.below[c]]) : [base.above[c]].concat(grid[c].slice(0, -1));
      strip.style.transition = 'none'; strip.style.transform = 'translateY(0)'; strip.innerHTML = col.map((s, rr) => `<div class="cell" data-c="${c}" data-r="${rr}">${tile(s)}</div>`).join(''); grid[c] = col; return end(r); }
    await slide(c, dir, true); tone(150, 0.25, 'sawtooth', 0.05); const cd = $('cd'); if (cd) { cd.classList.remove('no'); void cd.offsetWidth; cd.classList.add('no'); } busy = false; if (r.over) end(r); }
  async function end(r) { if (done) return; done = true; clearInterval(iv); arrows.forEach(a => a.remove()); for (let c = 0; c < NC; c++) { const col = reels[c].parentElement; col.classList.remove('dim', 'pick'); col.ontouchstart = col.ontouchend = col.onpointerdown = col.onpointerup = null; }
    ring.className = ''; $('cab').classList.remove('nudge'); if (!r) r = await api('/casino/skill', { t: st.t, giveup: true }); resolve(r); } }); }


// ---------- COIN ROUNDUP (hold & spin bonus: stampede, mustang, ridge) ----------
const cash = (v, bet, k) => fmt(Math.round(v * bet * k));
function orb(c, bet, k) { if (c.kind === 'jack') return `<div class="orb jk ${c.tag}"><b>${c.tag.toUpperCase()}</b></div>`;
  return `<div class="orb${c.kind === 'split' ? ' split' : ''}"><b>${cash(c.v, bet, k)}</b>${c.m > 1 ? `<u>${c.m}x</u>` : ''}${c.kind === 'split' ? '<i>SPLIT</i>' : ''}</div>`; }
function coinLabels(res, bet, k) { if (!res.cv) return; res.cv.forEach((col, c) => col.forEach((v, r) => { if (!v) return; const e = cellEl(c, r); if (!e) return; const sy = e.querySelector('.sym');
  if (sy && v.col != null && CFG.fire) sy.style.backgroundImage = `url(art/fk_coin${'pbrg'[v.col]}.webp)`; // colored firecracker coin = its string
  if (sy) sy.insertAdjacentHTML('beforeend', `<b class="cvl ${v.tag || ''}">${v.kind === 'jack' ? v.tag.toUpperCase() : cash(v.v, bet, k)}</b>`); })); }
async function holdShow(h, bet, k, before) { const cab = $('cab'), R = $('reels'), GR = h.grow, N = GR ? NC * h.maxRows : NC * NR, TOPN = GR ? NC * (h.maxRows - NR) : 0; // GR: Rio Blaze Fireball's growing board
  if (h.zones) await fireIntro(h); else await fireball(N);
  cab.classList.add('hold'); peeks(null); tallWilds([]); clearMarks();
  if (GR) { document.body.classList.add('growing'); R.insertAdjacentHTML('beforebegin', `<div id="hgt">${Array.from({ length: h.maxRows - NR }, (_, r) => `<div class="lkr" data-r="${r}">${Array.from({ length: NC }, () => '<div class="hc"></div>').join('')}<i class="lkl"></i></div>`).join('')}</div>`);
    R.insertAdjacentHTML('beforeend', `<div id="hg">${Array.from({ length: NC * NR }, (_, i) => `<div class="hc" style="grid-column:${i % NC + 1};grid-row:${Math.floor(i / NC) + 1}"></div>`).join('')}</div>`); }
  else R.insertAdjacentHTML('beforeend', `<div id="hg">${Array.from({ length: N }, (_, i) => `<div class="hc" style="grid-column:${Math.floor(i / NR) + 1};grid-row:${i % NR + 1}"></div>`).join('')}</div>`);
  cab.insertAdjacentHTML('beforeend', '<div id="hbar"><span id="hcol"></span><span id="hleft"></span></div>'); fitApp();
  const hcs = GR ? [...document.querySelectorAll('#hgt .hc'), ...$('hg').children] : [...$('hg').children]; if (h.zones) zoneize(h, hcs);
  const ghost = () => { const k = ['A', 'K', 'Q', 'J', 'T', 'GUITAR', 'BOOTS', 'CHILI', 'CACTUS'][Math.floor(Math.random() * 9)]; return `<img class="ghost" src="${asrc(IMG[k])}" alt="">`; };
  const locks = stp => { if (!GR) return; const have = stp.cells.filter(Boolean).length; document.querySelectorAll('#hgt .lkr').forEach(e => { const r = +e.dataset.r, open = r >= h.maxRows - stp.rows;
      if (open && e.classList.contains('lk')) { e.classList.remove('lk'); e.classList.add('opening'); tone(660, 0.2, 'triangle', 0.07); tone(990, 0.3, 'triangle', 0.06); } else if (!open) { e.classList.add('lk'); e.querySelector('.lkl').innerHTML = `<b>${Math.max(1, h.need[h.maxRows - NR - 1 - r] - have)}</b>${CFG.fl ? '<span>MORE</span>' : ' MORE TO UNLOCK'}`; } }); };
  const paint = (stp, fresh) => { stp.cells.forEach((c, i) => { const e = hcs[i];
      if (c) { if (fresh.has(i) || !e.classList.contains('on')) { e.innerHTML = orb(c, bet, k); e.className = 'hc on' + (fresh.has(i) ? ' pop' : '') + (e.dataset.z || ''); } }
      else if (GR && CFG.fl && i < TOPN) { e.className = 'hc'; e.innerHTML = ghost(); }
      else { const m = (stp.marks || [])[i]; e.className = 'hc' + (m > 1 ? ' mk' : '') + (e.dataset.z || ''); e.innerHTML = m > 1 ? `<u>${m}x</u>` : ''; } });
    locks(stp); const n = stp.cells.filter(Boolean).length; $('hcol').innerHTML = `<b>${n}</b><small>COLLECTED</small>`; $('hleft').innerHTML = `<b>${stp.left}</b> FREE SPIN${stp.left === 1 ? '' : 'S'} REMAINING`; };
  const fill = () => Array.from({ length: NC }, () => Array.from({ length: NR }, () => { let x; do x = rnd(); while (x === 'COIN'); return x; }));
  paint(h.steps[0], new Set(h.steps[0].add)); h.steps[0].add.forEach((_, j) => setTimeout(() => tone(700 + j * 120, 0.18, 'sine', 0.06), j * 140)); await sleep(1300);
  for (let si = 1; si < h.steps.length; si++) { const stp = h.steps[si];
    await pressSpin(h.steps[si - 1].left); $('hleft').innerHTML = 'GOOD LUCK!'; await spinTo(fill(), null, true);
    const opened = GR && stp.unlocked > 0; paint(stp, new Set(stp.add)); if (opened) await banner('ROW UNLOCKED!', `${stp.rows} rows open`, 'fire', 1200); stp.add.forEach((_, j) => setTimeout(() => { tone(880 + j * 90, 0.2, 'sine', 0.07); tone(1320 + j * 90, 0.12, 'triangle', 0.03); }, j * 120));
    if (stp.add.length) { $('hleft').classList.remove('rs'); void $('hleft').offsetWidth; $('hleft').classList.add('rs'); }
    if (stp.extra >= 0) { const e = hcs[stp.extra]; e.className = 'hc xs pop'; e.innerHTML = '<div class="xsp"><b>+1</b><i>SPIN</i></div>'; tone(990, 0.15, 'square', 0.04); tone(1480, 0.25, 'sine', 0.05); await sleep(1100); paint(stp, new Set()); }
    await sleep(stp.add.length ? 1000 : 520); }
  // pay out: every coin, reel by reel; a coin on a 2x/3x spot pays its value times that
  const last = h.steps[h.steps.length - 1]; $('hleft').innerHTML = 'PAYING'; let run = 0;
  for (let i = 0; i < N; i++) { const c = last.cells[i]; if (!c) continue; if (c.kind === 'jack' && c.pv) { await stampede(c.pv, c.tag.toUpperCase() + ' JACKPOT!'); } const amt = c.pv != null ? c.pv : Math.round(c.v * (c.m || 1) * bet * k); const e = hcs[i]; e.classList.add('tally');
    if (c.m > 1) e.querySelector('b').textContent = fmt(amt); await rollTo($('win'), before + run, before + run + amt, 260); run += amt; tone(600 + (i % 8) * 70, 0.08, 'triangle', 0.05); await sleep(90); e.classList.remove('tally'); e.classList.add('paid'); }
  if (h.full) { await stampede(h.grandAmt || Math.round(1000 * bet * k), 'GRAND JACKPOT!'); }
  run = h.total; $('win').textContent = fmt(before + run); await sleep(500);
  if (CFG.fl) await flWinner(h.total); else if (h.total < bet * 15) await banner('COIN ROUNDUP WON', fmt(h.total), 'fire', 2000);
  $('hg').remove(); $('hbar').remove(); if ($('hgt')) $('hgt').remove(); document.body.classList.remove('growing'); cab.classList.remove('hold'); $('spin').classList.remove('free'); $('spin').innerHTML = 'SPIN'; fitApp(); return h.total; }
// press SPIN (or tap the reels) for each bonus spin, like a real cabinet; AUTO keeps it going on its own
function pressSpin(left) { return new Promise(res => { const b = $('spin'); b.classList.remove('on'); b.classList.add('free'); b.innerHTML = `${left}<small>FREE SPIN${left === 1 ? '' : 'S'}</small>`;
  msg('Press <b>SPIN</b> or tap the reels for your next free spin'); const go = () => { st.holdWait = null; $('cab').onclick = null; b.classList.add('on'); msg('&nbsp;'); tone(520, 0.06, 'square', 0.03); res(); };
  st.holdWait = go; $('cab').onclick = go; if (st.auto > 0) setTimeout(() => { if (st.holdWait === go) go(); }, 900); }); }
// big flaming coin that crashes in to start the bonus
function fireball(N) { return new Promise(res => { const d = document.createElement('div'); d.id = 'fb';
  d.innerHTML = `<div class="fbf"></div><div class="fbc"><b>COIN<br>ROUNDUP</b><small>BONUS FEATURE</small></div><p>Coins lock &middot; 3 free spins &middot; every new coin resets to 3<br>Fill all ${N} spots for the GRAND</p>`;
  document.body.appendChild(d); sRumble(); noise(1.2, 0.25, 900); setTimeout(() => sWin(true), 500);
  const done = () => { d.classList.add('out'); setTimeout(() => { d.remove(); res(); }, 450); }; const t = setTimeout(done, 3200); d.onclick = () => { clearTimeout(t); done(); }; }); }

// ---------- SUNSET WHEEL (Ridge) ----------
const WSEG = [['cash', 5], ['fg', 8], ['cash', 10], ['minor', 25], ['cash', 15], ['fg', 12], ['cash', 8], ['major', 100], ['cash', 20], ['fg', 15], ['cash', 12], ['cash', 50]];
function wheelShow(w, bet) { return new Promise(res => { const n = WSEG.length, A = 360 / n, cols = ['#7a1fa8', '#ff7a1a', '#b8236a', '#ffb000', '#5a1a9a', '#ff5a3a'];
  const lab = ([t, x]) => t === 'cash' ? fmt(x * bet) : t === 'fg' ? `${x} FREE` : t.toUpperCase();
  const slices = WSEG.map((sg, i) => { const a0 = (i * A - 90) * Math.PI / 180, a1 = ((i + 1) * A - 90) * Math.PI / 180, R = 100;
    const path = `M0,0 L${R * Math.cos(a0)},${R * Math.sin(a0)} A${R},${R} 0 0,1 ${R * Math.cos(a1)},${R * Math.sin(a1)} Z`;
    const fill = sg[0] === 'major' ? '#e8c020' : sg[0] === 'minor' ? '#c0392b' : sg[0] === 'fg' ? '#1f8a5a' : cols[i % cols.length];
    return `<path d="${path}" fill="${fill}" stroke="#ffe9a0" stroke-width="1.2"/><text transform="rotate(${i * A + A / 2}) translate(0,-64) rotate(90)" text-anchor="middle" dominant-baseline="middle" font-size="${sg[0] === 'cash' ? 11 : 10}" font-weight="900" fill="#fff" stroke="#3a0a20" stroke-width="2" paint-order="stroke" font-family="system-ui">${lab(sg)}</text>`; }).join('');
  const bulbs = Array.from({ length: 24 }, (_, i) => { const a = i * 15 * Math.PI / 180; return `<circle cx="${104 * Math.cos(a)}" cy="${104 * Math.sin(a)}" r="3.2" class="bulb" style="animation-delay:${(i % 2) * 0.25}s"/>`; }).join('');
  const d = document.createElement('div'); d.id = 'wh';
  d.innerHTML = `<h2>SUNSET WHEEL</h2><div class="wwrap"><svg viewBox="-112 -112 224 224"><circle r="111" fill="#3a0a20" stroke="#ffcc33" stroke-width="4"/>${bulbs}<g id="wrot">${slices}</g><circle r="20" fill="url(#hub)" stroke="#fff0b0" stroke-width="3"/><defs><radialGradient id="hub"><stop offset="0" stop-color="#fff6c0"/><stop offset="1" stop-color="#d08000"/></radialGradient></defs></svg><div class="wptr"></div></div><p id="wmsg">Tap to spin the wheel!</p>`;
  document.body.appendChild(d); sWin(true); let spun = false;
  const go = () => { if (spun) return; spun = true; $('wmsg').textContent = 'Good luck!'; const g = $('wrot'); const target = 360 * 6 - (w.i * A + A / 2) + (Math.random() - 0.5) * A * 0.6;
    g.style.transition = 'transform 5.2s cubic-bezier(.12,.8,.2,1)'; g.style.transform = `rotate(${target}deg)`;
    let t = 0; const tick = () => { t += 1; tone(1500, 0.02, 'square', 0.02); if (t < 60) setTimeout(tick, 30 + t * t * 0.09); }; tick();
    setTimeout(async () => { const sg = w.seg; d.classList.add('won'); sWin(true);
      const jamt = sg.amount || sg.x * bet; const txt = sg.t === 'cash' ? `YOU WIN ${fmt(sg.x * bet)}` : sg.t === 'fg' ? `${sg.n} FREE GAMES!` : `${sg.t.toUpperCase()} JACKPOT ${fmt(jamt)}!`; $('wmsg').innerHTML = `<b>${txt}</b>`;
      await sleep(2200); d.classList.add('out'); setTimeout(() => d.remove(), 400);
      if (sg.t === 'minor' || sg.t === 'major') await stampede(jamt, sg.t.toUpperCase() + ' JACKPOT!');
      res(sg.t === 'fg' ? 0 : sg.t === 'cash' ? sg.x * bet : jamt); }, 5400); };
  d.onclick = go; if (st.auto > 0) setTimeout(go, 900); else setTimeout(go, 6000); }); }

// ---------- server ----------
// cash mode: every cash request carries the phone's GPS position (the server only allows Texas)
function getGeo(force) { return new Promise(res => { if (!force && st.geo && Date.now() - st.geo.at < 5 * 60000) return res(st.geo);
  if (!navigator.geolocation) return res(null); navigator.geolocation.getCurrentPosition(p => { st.geo = { lat: p.coords.latitude, lng: p.coords.longitude, at: Date.now() }; res(st.geo); }, () => res(null), { enableHighAccuracy: false, timeout: 12000, maximumAge: 120000 }); }); }
async function api(path, body) { if (body && /^\/casino\/cash\/(deposit|payout|mine)/.test(path) && localStorage.getItem('sg-tc')) body = Object.assign({}, body, { t: localStorage.getItem('sg-tc') }); // cash money calls always use the cash account
  if (body && (st.mode === 'cash' || /^\/casino\/cash\//.test(path))) { const g = await getGeo(); body = Object.assign({}, body, g ? { lat: g.lat, lng: g.lng } : {}); } const r = await fetch(API + path, body ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) } : {}); const j = await r.json().catch(() => ({ error: 'network' })); if (!r.ok) j.status = r.status; return j; }

async function spin() { if (st.busy) return; try { await spinInner(); } catch (e) { console.error(e); msg('Something went wrong — try again.'); } finally { if (!st.skillOpen) { st.busy = false; $('spin').classList.remove('on'); } } }
async function spinInner() { ac(); const bet = st.bets[st.bi]; if (!st.player) return showJoin(); if (st.player.balance < bet) return showBuy('Not enough money for that bet.');
  st.busy = true; $('spin').classList.add('on'); clearMarks(); msg('&nbsp;'); $('win').textContent = fmt(0);
  setBal(st.shown - bet);
  const r = await api('/casino/spin', { t: st.t, bet, game: CFG.id }); if (r.error && r.status === 409) { setBal(st.player.balance); return resumeRound(r.open, bet); } if (r.error) { st.busy = false; $('spin').classList.remove('on'); setBal(st.player.balance); if (r.status === 402) showBuy('Not enough money.'); else if (r.status === 451) msg('Cash play only works <b>inside Texas</b>. Turn on location for this site and try again.'); else if (r.status === 403 && st.mode === 'cash') msg('Cash play is turned off right now.'); else msg('Connection trouble: ' + r.error); return; }
  peeks(null); tallWilds([]); document.querySelectorAll('.reel.stack').forEach(e => e.classList.remove('stack')); if (CFG.rise && r.base.grid.some((col, c) => col.length !== RH[c])) { RH = r.base.grid.map(col => col.length); riseMeter(); riseLayout(); } await spinTo(r.base.grid, null, false); (r.base.stacks || []).forEach(c => { reels[c].parentElement.classList.add('stack'); tone(220, 0.5, 'sawtooth', 0.04); }); coinLabels(r.base, bet, 1); if (r.base.fire) await fireShots(r.base.fire); await tallWilds(r.base.expanded); peeks(r.base); if (r.base.rise) await riseShow(r.base.rise, r.run); let total = 0;
  if (r.base.total > 0) { await showWins(r.base); total = r.base.total; sWin(r.base.total >= bet * 5); await rollTo($('win'), 0, total, Math.min(1800, 300 + total / bet * 120)); setBal(st.shown + r.base.total); }
  if (r.tops && r.tops.some(t => t.t !== 'run')) { const tt = await topsShow(r.tops.filter(t => t.t !== 'run'), bet, total); total += tt; setBal(st.shown + tt); }
  if (r.hold) { document.querySelectorAll('#reels .cell.fire').forEach(e => e.classList.add('trig')); sWin(true); await sleep(1400); const ht = await holdShow(r.hold, bet, 1, total); total += ht; setBal(st.shown + ht); }
  if (r.wheel) { await sleep(700); const wv = await wheelShow(r.wheel, bet); if (wv) { await rollTo($('win'), total, total + wv, 1200); total += wv; setBal(st.shown + wv); } }
  if (r.free && r.free.length) { await sleep(900); clearMarks(); $('cab').classList.add('free'); let awarded = r.run ? r.run.n : r.wheel ? r.wheel.seg.n : r.base.fg;
    if (r.run) { await topsShow(r.tops.filter(t => t.t === 'run'), bet, total); await runIntro(r.run); } else await banner(`${awarded} FREE GAMES`, CFG.fgSub || 'Wilds pay 2x or 3x', 'gold', 2200); let ft = 0;
    peeks(null); for (let i = 0; i < r.free.length; i++) { const f = r.free[i]; tallWilds(f.expanded, true); $('fgc').textContent = `FREE GAME ${i + 1} OF ${awarded}`; clearMarks(); await spinTo(f.grid, f.mult, true); await tallWilds(f.expanded);
      if (f.total > 0) { await showWins(f); ft += f.total; sWin(false); await rollTo($('win'), total + ft - f.total, total + ft, 600); }
      if (f.fg) { awarded += f.fg; await banner(`+${f.fg} FREE GAMES`, '', 'gold', 1300); } await sleep(f.total > 0 ? 700 : 250); }
    $('fgc').textContent = ''; $('cab').classList.remove('free'); tallWilds([]); total += ft; setBal(st.shown + ft); if (ft < bet * 15) await banner('FREE GAMES WON', fmt(ft), 'gold', 2000);
    if (r.run) { document.querySelectorAll('.reel.topped').forEach(e => e.classList.remove('topped')); document.querySelectorAll('#rise .rm.won').forEach(e => e.classList.remove('won')); await riseLoad(); } }
  if (r.fish) { await sleep(500); const ft = await fishShow(r.fish, bet); await rollTo($('win'), total, total + ft, 900); total += ft; setBal(st.shown + ft); }
  if (r.link) { await sleep(500); const lt = await linkShow(r.link, bet); await rollTo($('win'), total, total + lt, 900); total += lt; setBal(st.shown + lt); }
  if (r.jackpots) drawJP(r.jackpots);
  for (const j of r.jackWins || []) { j.cells.forEach(([c, rr]) => cellEl(c, rr).classList.add('hit')); await stampede(j.amount, j.pot.toUpperCase() + ' JACKPOT!'); }
  if (total >= bet * 10 && !(r.jackWins && r.jackWins.length)) await winStages(total, bet);
  if (r.skill) { await sleep(400); const s = await nudgeRound(r.base, r.skill.secs || 30, r.skill.reel == null ? 0 : r.skill.reel, r.skill.dir, r.skill.row, r.skill.to);
    if (s && s.hit) { await showWins({ wins: s.wins || [] }, `${s.moves && s.moves[0] && s.moves[0][2] != null ? 'Nice move!' : 'You moved the reel!'} You win <b>${fmt(s.win)}</b>`); sWin(s.win >= bet * 5); await rollTo($('win'), total, total + s.win, Math.min(1800, 400 + s.win / bet * 120)); total += s.win; setBal(st.shown + s.win); if (s.win >= bet * 10) await winStages(s.win, bet); }
    else if (s && s.lost) { tone(200, 0.3, 'sawtooth', 0.04); }
    else if (s) { tone(200, 0.3, 'sawtooth', 0.04); msg(`Time's up. ${s.moves ? (s.moves[0][2] != null ? `Sliding that symbol ${s.moves[0][1]}` : `Reel ${s.moves[0][0] + 1} ${s.moves[0][1]}`) + ` was worth <b>${fmt(s.gain)}</b>` : ''}`); }
    if (s && s.player) r.player = s.player; }
  // Dec 19 2026 (Steve: "The move down for the win bounces back up. No win" — his page was opened before the update): when the
  // server has a newer slot page, reload once the round is done so the moves match
  if (r.ui && r.ui > UI) { msg('Updating the game…'); st.auto = 0; setTimeout(() => location.reload(), 900); }
  st.player = r.player; setBal(r.player.balance); st.busy = false; $('spin').classList.remove('on');
  if (total === 0 && !r.skill) msg('&nbsp;'); if (st.auto > 0 && st.player.balance >= bet) { st.auto--; $('auto').textContent = st.auto ? 'AUTO ' + st.auto : 'AUTO'; setTimeout(spin, 500); } else { st.auto = 0; $('auto').textContent = 'AUTO'; } }

// Dec 13 2026 (Steve: "Stuck saying finish move. Nothing to move"): the server still had an open win (the page was reloaded or left mid-round).
// Put that round back on the reels so it can be collected; if it belongs to another game, close it so play goes on.
async function resumeRound(o, bet) {
  if (!o || o.game !== CFG.id || !o.base) { const g = await api('/casino/skill', { t: st.t, giveup: true }); if (g && g.player) { st.player = g.player; setBal(g.player.balance); }
    st.busy = false; $('spin').classList.remove('on'); msg('Your last win timed out — spin again.'); return; }
  const keep = RH.slice(); if (CFG.rise) { RH = o.base.grid.map(c => c.length); riseMeter(); riseLayout(); }
  clearMarks(); await spinTo(o.base.grid, null, true); peeks(o.base); msg(o.row != null ? 'You still have a win waiting — slide the lit symbol!' : 'You still have a win waiting — move the lit reel!'); await sleep(300);
  const s = await nudgeRound(o.base, o.secs || 10, o.reel == null ? 0 : o.reel, o.dir, o.row, o.to); let total = 0;
  if (s && s.hit) { await showWins({ wins: s.wins || [] }, `${s.moves && s.moves[0] && s.moves[0][2] != null ? 'Nice move!' : 'You moved the reel!'} You win <b>${fmt(s.win)}</b>`); sWin(s.win >= bet * 5); await rollTo($('win'), 0, s.win, Math.min(1800, 400 + s.win / bet * 120)); total = s.win; }
  else if (s && !s.lost) msg(`Time's up. ${s.moves ? (s.moves[0][2] != null ? `Sliding that symbol ${s.moves[0][1]}` : `Reel ${s.moves[0][0] + 1} ${s.moves[0][1]}`) + ` was worth <b>${fmt(s.gain)}</b>` : ''}`);
  if (s && s.player) { st.player = s.player; setBal(s.player.balance); } else if (total) setBal(st.shown + total);
  if (CFG.rise) { RH = keep; riseMeter(); await riseLoad(); }
  st.busy = false; $('spin').classList.remove('on'); }

// ---------- join / buy-in / cash-out ----------
function modal(html) { $('modal').innerHTML = `<div class="card">${html}</div>`; $('modal').className = 'show'; }
const close = () => { $('modal').className = ''; };
function showJoin() { modal(`<h2>Welcome to the Frontier Casino</h2><p>Pick a player name. You play with play money — no real money.</p><input id="nm" maxlength="20" placeholder="Your name" autocomplete="off"><button class="gbtn" id="go">Start playing</button><button class="xbtn" id="pinIn">Already playing on another device? Sign in with phone + PIN</button>`);
  $('pinIn').onclick = showPinLogin;
  $('go').onclick = async () => { const name = $('nm').value.trim(); if (!name) return; const r = await api('/casino/join', { name, ref: localStorage.getItem('sg-ref') || undefined }); if (r.error) return alert(r.error); st.t = r.t; localStorage.setItem('sg-t', r.t); st.player = r.player; setBal(0); $('who').textContent = r.player.name; showBuy('Buy in to get your play money.'); }; }
function showBuy(why) { if (st.mode === 'cash') return showDeposit(why); modal(`<h2>Buy in</h2><p>${why || ''} Play money only: no purchase, no cash value. $5 minimum.</p><div class="buys">${st.buyins.map(a => `<button class="gbtn" data-a="${a}">${fmt(a).replace('.00', '')}</button>`).join('')}</div>
    <div class="own"><span>$</span><input id="amt" inputmode="numeric" placeholder="Other amount" maxlength="4"><button class="gbtn" id="amtGo">Buy in</button></div><button class="xbtn" id="cx">Close</button>`);
  const buy = async cents => { if (!(cents >= 500)) return alert('The minimum buy-in is $5.'); const r = await api('/casino/buyin', { t: st.t, amount: cents }); if (r.error) return alert(r.error); st.player = r.player; setBal(r.player.balance); close(); tone(880, 0.2, 'triangle'); };
  $('modal').querySelectorAll('[data-a]').forEach(b => b.onclick = () => buy(+b.dataset.a)); $('amtGo').onclick = () => buy(Math.floor(+$('amt').value.replace(/[^0-9]/g, '')) * 100); $('cx').onclick = close; }
function showCash() { if (!st.player) return; const p = st.player, net = p.balance + p.cashed - p.bought - (p.credited || 0); // free credits are not winnings (Dec 11 2026)
  modal(`<h2>${p.name}</h2><table><tr><td>Bought in</td><td>${fmt(p.bought)}</td></tr><tr><td>Cashed out</td><td>${fmt(p.cashed)}</td></tr><tr><td>Balance</td><td>${fmt(p.balance)}</td></tr>${p.credited ? `<tr><td>Free credits</td><td>${fmt(p.credited)}</td></tr>` : ''}<tr><td>Spins</td><td>${p.spins.toLocaleString('en-US')}</td></tr><tr><td><b>You are</b></td><td><b class="${net >= 0 ? 'up' : 'dn'}">${net >= 0 ? '+' : ''}${fmt(net)}</b></td></tr></table>
    <button class="gbtn" id="co" ${p.balance > 0 ? '' : 'disabled'}>Cash out ${fmt(p.balance)}</button><button class="gbtn" id="bi">Buy in</button><button class="gbtn share" id="shr">&#127873; Share &amp; earn</button>${st.cfg.cash ? `<button class="gbtn cashb" id="tocash">&#36; Play for real cash (Texas)</button>` : ''}<button class="gbtn pinb" id="pinSet">&#128274; ${p.phone4 ? 'Phone + PIN set (&middot;&middot;' + p.phone4 + ') — change' : 'Set phone + PIN to play on other devices'}</button><button class="xbtn" id="help">How to play</button> <button class="xbtn" id="sets">Settings</button><button class="xbtn" id="cx">Close</button>`);
  if (st.mode === 'cash') return showCashAcct();
  $('pinSet').onclick = () => showPinSet();
  $('shr').onclick = showShare;
  if ($('tocash')) $('tocash').onclick = () => localStorage.getItem('sg-tc') ? setMode('cash') : showCashJoin();
  $('co').onclick = async () => { const r = await api('/casino/cashout', { t: st.t }); if (r.error) return alert(r.error); st.player = r.player; setBal(r.player.balance); showCash(); };
  $('bi').onclick = () => showBuy(''); $('cx').onclick = close; $('help').onclick = showHelp; $('sets').onclick = showSettings; }
function showHelp() { modal(`<h2>How to play</h2><ul>${CFG.lines ? '' : '<li><b>50 lines:</b> 2 or more of a kind on a line, starting from the left reel, pays. A WILD stands in on a line and its multiplier multiplies that line.</li>'}${CFG.help}<li><b>Skill: every regular win needs a move.</b> When a spin wins, the board stops one move short: two in a line, and the symbol that completes it is already on the board, one spot away. You have ${st.skillSecs} seconds to slide that symbol one spot (up, down, left or right) — swipe it or tap its arrow. It trades places with its neighbour and the line pays. Wins only come from symbols on the board. A wrong move springs back; try again. No move, no win. Bonuses pay without a move.</li><li>15x your bet or more starts a <b>STAMPEDE</b>.</li></ul><p class="small">Play credits only. No purchase, no cash value.</p><button class="gbtn" id="cx">Got it</button>`); $('cx').onclick = close; }


// ---------- CASH MODE (Texas only; owner switch in My Apps) ----------
function setMode(m) { st.mode = m; localStorage.setItem('sg-mode', m); st.t = m === 'cash' ? localStorage.getItem('sg-tc') : localStorage.getItem('sg-t'); st.player = null; close(); paintMode(); loadMe(); }
function paintMode() { document.body.classList.toggle('cashmode', st.mode === 'cash'); const c = $('bal') && $('bal').parentElement; if (c && c.firstChild.nodeType === 3) c.firstChild.textContent = st.mode === 'cash' ? 'CASH' : 'BALANCE'; if ($('vclab')) $('vclab').textContent = st.mode === 'cash' ? 'CASH' : 'CREDIT';
  const b = $('buyBtn'); if (b) b.textContent = st.mode === 'cash' ? 'ADD CASH' : 'BUY IN'; const lg = $('legal'); if (lg && st.mode === 'cash') lg.textContent = 'Real cash · Texas residents ' + (st.cfg.minAge || 21) + '+ only, inside Texas · every regular win: slide one symbol on the board to complete the line'; }
function showCashJoin(signin) { const A = st.cfg.minAge || 21, code = localStorage.getItem('sg-join') || '';
  modal(signin ? `<h2>Sign in — cash</h2><p>Your phone number and PIN.</p><input id="cp" inputmode="tel" placeholder="Phone number" autocomplete="tel"><input id="pin" inputmode="numeric" maxlength="6" placeholder="PIN" type="password">
      <label class="ck"><input type="checkbox" id="ca"><span>I am ${A} or older</span></label><label class="ck"><input type="checkbox" id="cx2"><span>I live in Texas and I'm in Texas now</span></label><button class="gbtn cashb" id="send">Sign in</button><button class="xbtn" id="sw">New player? Sign up</button> <button class="xbtn" id="cx">Cancel</button>`
    : `<h2>Play for real cash</h2><p>Texas residents only, ${A} or older, playing from inside Texas. Use the casino's sign-up code (on the QR card) and your Cash App $cashtag — payouts go there.</p>
      <input id="jc" maxlength="6" placeholder="Sign-up code" value="${code}" style="text-transform:uppercase"><input id="cn" maxlength="20" placeholder="Your name" autocomplete="name"><input id="cp" inputmode="tel" placeholder="Phone number" autocomplete="tel">
      <input id="ct" maxlength="21" placeholder="Your Cash App $cashtag"><input id="pin" inputmode="numeric" maxlength="6" placeholder="Pick a 4–6 digit PIN" type="password">
      <p class="small" style="margin:6px 0 2px">First deposit (your account opens with it, from this Cash App):</p><select id="fa" style="font-size:18px;padding:8px;width:100%;border-radius:10px">${[1000, 2000, 5000, 10000, 500].map(a => `<option value="${a}">${fmt(a)}</option>`).join('')}</select>
      <label class="ck"><input type="checkbox" id="ca"><span>I am ${A} or older</span></label><label class="ck"><input type="checkbox" id="cx2"><span>I live in Texas and I'm in Texas now</span></label>
      <p class="small">Your phone will ask to share your location. Cash play only works inside Texas.</p><button class="gbtn cashb" id="send">Sign up</button><button class="xbtn" id="sw">Already signed up? Sign in</button> <button class="xbtn" id="cx">Cancel</button>`);
  $('cx').onclick = close; $('sw').onclick = () => showCashJoin(!signin);
  $('send').onclick = async () => { const who = { phone: $('cp').value, pin: $('pin').value.trim(), adult: $('ca').checked, texan: $('cx2').checked };
    if (!signin) Object.assign(who, { code: $('jc').value.trim().toUpperCase(), name: $('cn').value, cashtag: $('ct').value, amount: +$('fa').value });
    if (!who.adult || !who.texan) return alert(`You must be ${A}+ and in Texas.`); const lbl = $('send').textContent; $('send').textContent = 'Checking location…'; const g = await getGeo(true); $('send').textContent = lbl;
    if (!g) return alert('Turn on location for this site so we can check you are in Texas.'); Object.assign(who, { lat: g.lat, lng: g.lng });
    const r = await api(signin ? '/casino/cash/login' : '/casino/cash/signup', who); if (r.error) { if (r.status === 409) return showCashJoin(true); return alert(r.error); }
    localStorage.setItem('sg-tc', r.t); setMode('cash'); if (window.cashWatchNow) window.cashWatchNow(); if (r.row) setTimeout(() => sendScreen(r, true), 400); }; }
async function showCashAcct() { const p = st.player; const m = await api('/casino/cash/mine', { t: st.t }); const rows = m.rows || [];
  const li = rows.map((x, i) => `<tr ${x.status === 'pending' && x.kind !== 'payout' ? `data-pi="${i}" style="cursor:pointer"` : ''}><td>${x.kind === 'payout' ? 'Payout' : x.kind === 'first-deposit' ? 'First deposit' : 'Add'} <small>${x.code}</small></td><td>${fmt(x.amount)}</td><td class="${x.status}">${x.status === 'pending' && x.kind !== 'payout' ? 'send now &rsaquo;' : x.status}</td></tr>`).join('');
  modal(`<h2>${p.name} · cash</h2><table><tr><td>Cash balance</td><td><b>${fmt(p.balance)}</b></td></tr><tr><td>Payout $cashtag</td><td>${p.cashtag ? '$' + p.cashtag : '—'}</td></tr></table>
    <button class="gbtn share" id="shr">&#127873; Share &amp; earn</button><button class="gbtn cashb" id="dep">Add cash</button><button class="gbtn" id="pay" ${p.balance >= (st.cfg.cashMin || 500) ? '' : 'disabled'}>Cash out to Cash App</button>
    ${li ? `<table class="clog">${li}</table>` : ''}<button class="xbtn" id="toplay">Switch to play money</button> <button class="xbtn" id="help">How to play</button><button class="xbtn" id="cx">Close</button>`);
  $('modal').querySelectorAll('[data-pi]').forEach(tr => tr.onclick = () => { const x = rows[+tr.dataset.pi], ot = st.cfg.ownerTag; sendScreen({ row: x, ownerTag: ot, link: ot ? `https://cash.app/$${ot}/${x.amount % 100 ? (x.amount / 100).toFixed(2) : x.amount / 100}` : null }, x.kind === 'first-deposit'); });
  $('shr').onclick = showShare; $('dep').onclick = () => showDeposit(''); $('pay').onclick = showPayout; $('toplay').onclick = () => setMode('play'); $('help').onclick = showHelp; $('cx').onclick = close; }
function showDeposit(why) { const qs = [1000, 2000, 5000, 10000];
  modal(`<h2>Add cash</h2><p>${why || ''} Pick an amount. You'll pay it in Cash App with a code in the note; your balance goes up as soon as the casino confirms it.</p><div class="buys">${qs.map(a => `<button class="gbtn" data-a="${a}">${fmt(a).replace('.00', '')}</button>`).join('')}</div><button class="xbtn" id="cx">Close</button>`);
  $('cx').onclick = close; $('modal').querySelectorAll('[data-a]').forEach(b => b.onclick = async () => { const r = await api('/casino/cash/deposit', { t: st.t, amount: +b.dataset.a }); if (r.error) return alert(r.error); if (window.cashWatchNow) window.cashWatchNow();
    sendScreen(r); }); }
function sendScreen(r, first) { const me = st.player && st.player.cashtag, amt = fmt(r.row.amount), dollars = (r.row.amount / 100).toFixed(2);
  const row = (k, label, val, copyVal) => `<div class="payrow"><small>${k}. ${label}</small><b>${val}</b><button class="xbtn" data-cp="${copyVal}">Copy</button></div>`;
  modal(`<h2>${first ? 'Open your account: ' : ''}send ${amt}</h2>${r.again ? `<p style="color:#ffd24a"><b>You already have a deposit waiting.</b> Send this one first; after the casino confirms it you can add more.</p>` : ''}<p>In Cash App${me ? ` (your <b>$${me}</b>)` : ''} tap <b>$</b>, then:</p>
    ${row(1, 'Type the amount', amt, dollars)}${row(2, 'Tap Pay, send to', '$' + (r.ownerTag || '?'), '$' + (r.ownerTag || ''))}${row(3, 'Type this in the note (it ties your payment to your account)', r.row.code, r.row.code)}
    ${r.link ? `<button class="gbtn cashb" id="oca">Copy code &amp; open Cash App</button><p class="small">In Cash App, tap the note and <b>Paste</b> — your code is already copied.</p>` : `<p><b>The casino hasn't set its Cash App yet.</b></p>`}
    <p class="small">${first ? 'Your account opens and your cash shows up' : 'Your cash shows up'} after the casino confirms the payment. Send exactly ${amt} from this same Cash App. Payouts only go back to it.</p><button class="xbtn" id="cx">Done</button>`);
  const cpy = t => { try { navigator.clipboard && navigator.clipboard.writeText(t); } catch (e) {} };
  $('modal').querySelectorAll('[data-cp]').forEach(x => x.onclick = () => { cpy(x.dataset.cp); x.textContent = 'Copied'; });
  // exactly like the karaoke tip button (works on Steve's iPhone, Dec 10 2026): tap -> server call -> location.href = cash.app/$tag/amount.
  // No clipboard copy and no delay in between: either one can make iPhone open the Cash App home screen without the amount.
  // In the installed home-screen app (or inside the lobby frame) a page change stays inside our app window and Cash App opens blank,
  // so there we hand the link to Safari/the phone with window.open; in plain Safari we do exactly what the karaoke app does.
  const inApp = (window.navigator.standalone === true) || (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || window.top !== window;
  // Cash App links can fill the amount but never the note, so the tap also copies the code: in Cash App the player taps the note and Paste.
  // (The blank pay sheet on Dec 10 was a mistyped casino $cashtag, not the copy.)
  if ($('oca')) $('oca').onclick = inApp ? () => { cpy(r.row.code); $('oca').textContent = 'Code copied — opening Cash App…'; const w = window.open(r.link, '_blank'); if (!w) location.href = r.link; }
    : async () => { cpy(r.row.code); $('oca').textContent = 'Code copied — opening Cash App…'; try { await fetch(API + '/casino/config'); } catch (e) {} location.href = r.link; };
  $('cx').onclick = close; }
function showPayout() { const p = st.player;
  modal(`<h2>Cash out</h2><p>Up to ${fmt(p.balance)}. It's sent to your Cash App; your payout code shows in the payment note.</p><div class="own"><span>$</span><input id="pa" inputmode="decimal" placeholder="${(p.balance / 100).toFixed(2)}"></div>
    <p>Paid to your account's Cash App: <b>$${p.cashtag || ''}</b></p><button class="gbtn cashb" id="go">Request payout</button><button class="xbtn" id="cx">Cancel</button>`);
  $('cx').onclick = close; $('go').onclick = async () => { const a = Math.round(+($('pa').value || (p.balance / 100)).toString().replace(/[^0-9.]/g, '') * 100);
    const r = await api('/casino/cash/payout', { t: st.t, amount: a }); if (r.error) return alert(r.error); st.player = r.player; setBal(r.player.balance);
    modal(`<h2>Payout requested</h2><p>${fmt(r.row.amount)} to <b>$${r.row.cashtag}</b>.</p><div class="code">${r.row.code}</div><p class="small">Keep this code. It will be in the note of the Cash App payment.</p><button class="gbtn" id="cx">OK</button>`); $('cx').onclick = close; }; }

// ---------- SHARE & EARN: every player has a code; each friend who joins with it earns the sharer a bonus ----------
async function showShare() { const r = await api('/casino/ref', { t: st.t }); if (r.error) return alert(r.error); const b = fmt(r.bonus || 0);
  modal(`<h2>Share &amp; earn ${b}</h2><p>${r.cash ? `Send your code to a friend in Texas. When they open a cash account with it and their first Cash App deposit is confirmed, you get <b>${b}</b> in cash credit.` : `Send your code to a friend. Every friend who joins with it gets you <b>${b}</b> in play credits.`}</p>
    <div class="code">${r.code}</div><p class="small" style="word-break:break-all">${r.link}</p>
    <button class="gbtn share" id="sh">Share</button><button class="xbtn" id="cpl">Copy link</button>
    <table><tr><td>Friends joined</td><td><b>${r.joined}</b></td></tr><tr><td>You've earned</td><td><b>${fmt(r.earned)}</b></td></tr></table><button class="xbtn" id="cx">Close</button>`);
  const txt = `Play Frontier Casino with me! Use my code ${r.code}: ${r.link}`;
  $('sh').onclick = async () => { try { if (navigator.share) await navigator.share({ title: 'Frontier Casino', text: txt, url: r.link }); else { await navigator.clipboard.writeText(txt); $('sh').textContent = 'Copied — paste it in a text'; } } catch (e) {} };
  $('cpl').onclick = () => { navigator.clipboard && navigator.clipboard.writeText(r.link); $('cpl').textContent = 'Copied'; }; $('cx').onclick = close; }
// ---------- lobby ----------
function lobbyCards() { $('cards').innerHTML = Object.values(GAMES).map(g => `<a class="gcard" href="play.html?g=${g.id}" style="background-image:linear-gradient(rgba(0,0,0,.05),rgba(10,4,0,.85)),url(${g.bg})">
    <div class="gsyms">${Object.values(g.img).slice(0, 5).map(i => `<span style="background-image:url(${asrc(i)})"></span>`).join('')}</div><h3>${g.title}</h3><p>${g.blurb}</p><b>PLAY</b></a>`).join('')
  + `<a class="gcard" href="roulette.html" style="background-image:linear-gradient(rgba(0,0,0,.05),rgba(10,4,0,.85)),url(art/rb_bg.webp)"><div class="gsyms"><span style="background-image:url(art/rb_ball.webp)"></span><span style="background-image:url(art/rb_ball.webp)"></span><span style="background-image:url(art/rb_ball.webp)"></span></div><h3>FRONTIER ROULETTE</h3><p>Roulette with bonus numbers, HOT SHOT boosters up to 20x and the Bonus Grid up to 2,500x. Rio Link jackpots.</p><b>PLAY</b></a>`
  + `<a class="gcard" href="blackjack.html" style="background-image:linear-gradient(rgba(0,0,0,.05),rgba(4,10,6,.85)),url(art/bj_tile.webp)"><div class="gsyms"></div><h3>FRONTIER 21 BLACKJACK</h3><p>A real sealed shoe, up to 3 hands or a table of 8, double, split, surrender, Perfect Pairs and 21+3. Coach, count trainer and stats.</p><b>PLAY</b></a>`
  + `<a class="gcard" href="craps.html" style="background-image:linear-gradient(rgba(0,0,0,.05),rgba(4,14,8,.88)),url(art/craps/poster.jpg);background-position:center 20%"><div class="gsyms"></div><h3>FRONTIER CRAPS · LIVE</h3><p>Grab the dice and throw them. Live stickman, real 3D dice. Free to play, or a table of up to 8 friends with side wagers. Turn your phone sideways.</p></a>`
  + `<a class="gcard" href="holdem.html" style="background-image:linear-gradient(rgba(0,0,0,.05),rgba(4,10,6,.85)),radial-gradient(ellipse at 50% 45%,#1f8a55,#0a4a2a 55%,#4c120a 57%,#2e0904 75%)"><div class="gsyms"></div><h3>FRONTIER HOLD'EM</h3><p>No-limit Texas Hold'em, up to 8 at a table. Share the code with friends or let the house fill the chairs. Play money.</p><b>PLAY</b></a>` + sxCards(); } // Rio Fireball roulette (Dec 11 2026); Frontier 21 blackjack and Frontier Hold'em (Dec 14 2026)
// Gameday Cards (Dec 27 2026): five card games where the cards are real game lines (sports.html). Pictures drawn here as SVG, no outside art.
function sxCards() { const F = 'font-family="Georgia,serif" font-weight="700"', INK = { S: ['#14161f', '\u2660'], H: ['#c4122c', '\u2665'], D: ['#1259b8', '\u2666'], C: ['#14713a', '\u2663'] };
  const card = (x, y, rot, r, s, line, k) => `<g transform="translate(${x} ${y}) rotate(${rot})"><rect width="60" height="88" rx="6" fill="${k === 'hit' ? '#ffd75e' : k === 'miss' ? '#a9a69f' : '#fffdf5'}" stroke="${k === 'hit' ? '#fff0a8' : k === 'live' ? '#ff5a1f' : '#8d8676'}" stroke-width="${k ? 3 : 1}"/><text x="6" y="24" font-size="22" ${F} fill="${INK[s][0]}">${r}${INK[s][1]}\uFE0E</text><text x="30" y="${line ? 55 : 66}" text-anchor="middle" font-size="${line ? 19 : 34}" ${line ? 'font-family="Arial Narrow,Arial,sans-serif" font-weight="700"' : F} fill="${INK[s][0]}">${line || INK[s][1] + '\uFE0E'}</text>${line ? `<path d="M0 72h60v10a6 6 0 0 1-6 6H6a6 6 0 0 1-6-6z" fill="${k === 'hit' ? '#7a4600' : k === 'miss' ? '#55524c' : k === 'live' ? '#d8330f' : '#ddd3ba'}"/><text x="30" y="84.500" text-anchor="middle" font-size="11" font-family="Arial,sans-serif" font-weight="700" fill="${k ? '#fff' : '#4a4334'}">${k ? k.toUpperCase() : 'SOON'}</text>` : ''}</g>`;
  const pic = body => `url(&quot;data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 390 420">${body}</svg>`).replace(/'/g, '%27')}&quot;)`;
  const L = [['gameday', "Gameday Hold'em", 'Real game lines are the cards. Only the ones that hit make your hand.', `<defs><radialGradient id="l"><stop offset="0" stop-color="#fffbe0" stop-opacity=".9"/><stop offset="1" stop-color="#fffbe0" stop-opacity="0"/></radialGradient></defs><path fill="#14552c" d="M0 0h390v420H0z"/>${[0, 2, 4].map(i => `<path d="M${i * 78} 0h78l-50 420h-78z" fill="#1c6a37"/>`).join('')}<circle cx="195" cy="66" r="56" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="3"/><path d="M195 0v420" stroke="#fff" stroke-opacity=".45" stroke-width="3"/><circle cx="16" cy="4" r="96" fill="url(#l)"/><circle cx="374" cy="4" r="96" fill="url(#l)"/>${card(74, 22, -7, 'K', 'S', '-6.5', 'hit')}${card(165, 14, 0, 'A', 'H', 'O 58.5', 'live')}${card(256, 15, 7, '9', 'C', '+3.5', 'hit')}<path d="M0 120h390v300H0z" fill="#04140a" fill-opacity=".66"/>`],
    ['stud', 'Parlay Stud', 'Five lines on your slip, two of them secret. Bluff your friends while the games play.', `<path fill="#e8dcc0" d="M0 0h390v420H0z"/>${Array.from({ length: 15 }, (_, i) => `<path d="M0 ${i * 28 + 12}h390" stroke="#cbb98f"/>`).join('')}<path d="M26 0h338v112l-13-8-13 8-13-8-13 8-13-8-13 8-13-8-13 8-13-8-13 8-13-8-13 8-13-8-13 8-13-8-13 8-13-8-13 8-13-8-13 8-13-8-13 8-13-8-13 8-13-8-13 8z" fill="#fffaec" stroke="#c9b48c"/>${[0, 1].map(i => `<g transform="translate(${38 + i * 64} 10)"><rect width="58" height="86" rx="5" fill="#b9231f" stroke="#fff3d6" stroke-width="4"/><text x="29" y="56" text-anchor="middle" font-size="34" ${F} fill="#fff3d6">$</text></g>`).join('')}${card(166, 9, 0, 'Q', 'D', 'O 23.5', 'hit')}${card(230, 9, 0, '8', 'H', 'U 44.5', 'live')}${card(294, 9, 0, '5', 'S', '+2.5', 'miss')}`],
    ['squares', 'Scoreboard Poker', 'One real game. The last digit of each score deals the next card.', `<path fill="#0a0a08" d="M0 0h390v420H0z"/><rect x="18" y="12" width="354" height="100" rx="7" fill="#050504" stroke="#4b3f22" stroke-width="4"/><g font-family="Courier New,monospace" font-weight="700" font-size="42" fill="#ffb000"><text x="32" y="56">17</text><text x="32" y="100">21</text></g>${[0, 1, 2, 3].map(i => `<path d="M${100 + i * 68} 20v84" stroke="#4b3f22" stroke-width="2"/>`).join('')}<g transform="translate(112 16)">${card(0, 2, 0, '7', 'D')}</g><g transform="translate(180 16)">${card(0, 2, 0, 'A', 'S')}</g><g transform="translate(248 16)">${card(0, 2, 0, '10', 'C')}</g><text x="339" y="78" text-anchor="middle" font-size="46" font-family="Courier New,monospace" font-weight="700" fill="#ffb000" fill-opacity=".5">?</text>`],
    ['line21', 'Line 21', 'Blackjack with real lines, you against the dealer. Hit 21 and it pays 3 to 2.', `<defs><radialGradient id="b" cx=".5" cy="0" r="1"><stop offset="0" stop-color="#2c50ad"/><stop offset="1" stop-color="#0a1330"/></radialGradient></defs><path fill="url(#b)" d="M0 0h390v420H0z"/><g fill="none" stroke="#d7e0f2" stroke-opacity=".6"><ellipse cx="195" cy="-30" rx="230" ry="162" stroke-width="3"/><ellipse cx="195" cy="-30" rx="246" ry="176"/></g>${card(126, 14, -5, 'A', 'S', '-9.5', 'hit')}${card(202, 9, 5, 'K', 'H', 'O 61.5', 'hit')}<g transform="translate(318 58)"><circle r="27" fill="#c4122c" stroke="#fbfdff" stroke-width="4"/><circle r="18" fill="none" stroke="#fbfdff" stroke-width="3" stroke-dasharray="5 6.300"/></g><g transform="translate(70 66)"><circle r="21" fill="#14161f" stroke="#fbfdff" stroke-width="4"/><circle r="13" fill="none" stroke="#fbfdff" stroke-width="2.500" stroke-dasharray="4 4.200"/></g><path d="M0 134h390v286H0z" fill="#060d26" fill-opacity=".5"/>`],
    ['draw', 'Draw Duel', 'Five secret cards. Trade up to three, then stare them down until the final whistle.', `<defs><linearGradient id="d" x2="0" y2="1"><stop offset="0" stop-color="#38143f"/><stop offset=".18" stop-color="#a5353f"/><stop offset=".33" stop-color="#f2a045"/></linearGradient></defs><path fill="url(#d)" d="M0 0h390v420H0z"/><circle cx="195" cy="92" r="50" fill="#ffd98a"/><path d="M0 420V96h30l7-34h44l8 28h34l12 32h132l10-30h26l8-40h42l9 36h28v332z" fill="#431338"/><path d="M0 420V128q100-18 195-4t195-2v298z" fill="#2a0c2c"/>${[-16, -8, 0, 8, 16].map((a, i) => `<g transform="translate(195 190) rotate(${a}) translate(-24 -166)"><rect width="48" height="72" rx="5" fill="${i % 2 ? '#d8553c' : '#7b2450'}" stroke="#fff0dc" stroke-width="3"/><text x="24" y="47" text-anchor="middle" font-size="28" ${F} fill="#fff0dc">\u2736</text></g>`).join('')}`]];
  return L.map(([g, name, pitch, art]) => `<a class="gcard sx sx-${g}" href="sports.html?g=${g}" style="background-image:${pic(art)};background-size:100% auto;background-position:center top"><h3>${name}</h3><p>${pitch} Play money.</p><b>PLAY</b></a>`).join(''); }
function wireAccount() { const sb = $('setBtn'); if (sb) sb.onclick = showSettings; $('acct').onclick = () => st.player ? showCash() : showJoin(); $('buyBtn').onclick = () => st.player ? showBuy('') : showJoin(); }
const JOIN = new URLSearchParams(location.search).get('join'); if (JOIN) localStorage.setItem('sg-join', JOIN.toUpperCase().slice(0, 6));
{ const R = new URLSearchParams(location.search).get('ref'); if (R) localStorage.setItem('sg-ref', R.toUpperCase().slice(0, 6)); }
async function loadMe() { if (!st.cfgLoaded) { st.cfgLoaded = true; api('/casino/config').then(c => { st.cfg = c || {}; if (st.cfg.cash === false && st.mode === 'cash') setMode('play'); paintMode(); if (JOIN && st.cfg.cash && st.mode !== 'cash') showCashJoin(); else if (JOIN && !st.player) showJoin(); }); } paintMode();
  if (st.t) { const r = await api('/casino/me?t=' + encodeURIComponent(st.t)); if (r.player) { st.player = r.player; st.bets = r.bets || st.bets; st.buyins = r.buyins || st.buyins; st.bi = Math.min(st.bi, st.bets.length - 1); if (!LOBBY) drawBet(); st.skillSecs = r.skillSecs || 30; setBal(r.player.balance); $('who').textContent = r.player.name; if (r.player.balance < 25 && !JOIN) showBuy('Out of money.'); return; } }
  if (st.mode === 'cash') return showCashJoin(true); if (JOIN) return; showJoin(); }
// the app holds every game: casino games in this lobby, the others open full screen inside it (works in the installed app)
const MORE = [['Lone Star Links', 'Arcade golf', '/golf/', '/golf/icon-192.png'], ['Hold the Fort', 'Build, defend, attack', '/fort/', '/fort/icon-192.png'], ['Buzz Bites', 'Hungry bee puzzle', '/bees/', ''], ['Rio Showdown', 'The original', '/', '/icon-192.png']];
function lobbyMore() { $('more').innerHTML = MORE.map(([n, d, u, i], k) => `<a class="mg" data-k="${k}">${i ? `<img src="${i}" alt="">` : '<span class="ic">&#128029;</span>'}<span>${n}<small>${d}</small></span></a>`).join('');
  $('more').querySelectorAll('.mg').forEach(a => a.onclick = () => { $('frameF').src = MORE[+a.dataset.k][2]; $('frame').className = 'show'; music(false); });
  $('frameX').onclick = () => { $('frame').className = ''; $('frameF').src = 'about:blank'; music(true); };
  $('install').hidden = isApp(); $('install').innerHTML = '&#11015; Download the app — every game on your home screen'; $('install').onclick = showDownload; }
if ('serviceWorker' in navigator) navigator.serviceWorker.register('/slots/sw.js', { scope: '/slots/' }).catch(() => {});
if (LOBBY) { lobbyCards(); lobbyMore(); wireAccount(); loadMe(); } else {
$('gtitle').classList.toggle('long', CFG.title.length > 12);
document.title = CFG.title.replace(/\b(\w)(\w*)/g, (m, a, b) => a + b.toLowerCase()); document.body.style.backgroundImage = `url(${CFG.bgw && innerWidth > innerHeight ? CFG.bgw : CFG.bg})`; $('gtitle').textContent = CFG.title; $('gsub').textContent = CFG.sub;
// ---------- wire up ----------
$('spin').onclick = () => { if (st.holdWait) { const f = st.holdWait; st.holdWait = null; f(); return; } spin(); }; $('minus').onclick = () => { if (st.busy) return; st.bi = Math.max(0, st.bi - 1); drawBet(); tone(500, 0.05); }; $('plus').onclick = () => { if (st.busy) return; st.bi = Math.min(st.bets.length - 1, st.bi + 1); drawBet(); tone(700, 0.05); };
$('auto').onclick = () => { if (st.auto) { st.auto = 0; $('auto').textContent = 'AUTO'; return; } st.auto = 10; $('auto').textContent = 'AUTO 10'; if (!st.busy) { st.auto--; spin(); } };
wireAccount();
addEventListener('keydown', e => { if (e.code === 'Space') { e.preventDefault(); spin(); } });
document.documentElement.style.setProperty('--cols', NC); document.documentElement.style.setProperty('--rows', NR); document.body.classList.add('g-' + CFG.id); document.body.classList.add('hasjp', 'jp4'); drawJP(); { const pollJP = () => api('/casino/jackpots' + (st.mode === 'cash' ? '?mode=cash' : '')).then(j => j && j.jackpots && drawJP(j.jackpots)).catch(() => {}); pollJP(); setInterval(() => { if (!st.busy) pollJP(); }, 8000); }
if (CFG.lines) { document.body.classList.add('lines'); $('reels').insertAdjacentHTML('afterend', '<svg id="wl" viewBox="0 0 100 100" preserveAspectRatio="none"></svg>'); document.querySelector('#cab').insertAdjacentHTML('beforebegin', '<button id="ptBtn">PAYS &amp; JACKPOTS &#9662;</button><div id="pt"></div>'); { const pb = $('ptBtn'); const setPT = open => { document.body.classList.toggle('ptopen', open); pb.innerHTML = open ? 'HIDE PAYS &#9652;' : 'PAYS &amp; JACKPOTS &#9662;'; fitApp(); }; pb.onclick = () => setPT(!document.body.classList.contains('ptopen')); } document.body.insertAdjacentHTML('afterbegin', '<div id="sea">' + [['red', 24, 26, 0], ['mahi', 52, 19, -7], ['trout', 70, 30, -15], ['red', 38, 34, -21], ['mahi', 84, 23, -4]].map(([k, top, dur, del], i) => `<i class="sfish" style="top:${top}%;animation-duration:${dur}s, ${(2.6 + i * 0.37).toFixed(2)}s;animation-delay:${del}s, ${(-i * 0.61).toFixed(2)}s;width:${[150, 190, 130, 110, 170][i]}px;--img:url(art/x_${k}.webp);--tw:${(0.42 + (i % 3) * 0.07).toFixed(2)}s"></i>`).join('') + Array.from({ length: 14 }, (_, i) => `<b class="bub" style="left:${(i * 7.3) % 100}%;animation-delay:${(i * 0.7) % 6}s;animation-duration:${5 + (i % 5)}s"></b>`).join('') + '</div>'); }
buildReels(); drawBet(); riseMeter(); riseLayout(true); Promise.resolve(loadMe()).then(riseLoad); }
window.__sg = { st, spinTo, stampede, banner, CFG };

// fit the whole game (reels, SPIN, bet buttons) on screen: shrink the page when it is taller than the window (iPad, short phones)
// fit to the screen; on a tall screen with room to spare, use it (Dec 11 2026, Steve: "Can you expand? Top too condensed" / "All games"):
// first try the roomy size (bigger jackpot meters, title and pay table), keep it only if it still fits, then spread what's left as gaps
function fitApp() { if (LOBBY) return; const a = $('app'), B = document.body, R = $('reels'); if (CFG.rise && R) { R.style.height = ''; B.classList.remove('tallr'); } a.style.transform = ''; a.style.gap = ''; a.style.height = 'auto'; B.style.removeProperty('--rh');
  B.classList.add('roomy'); if (a.scrollHeight > innerHeight) B.classList.remove('roomy');
  // grow the reels into most of the room that's left (cells get taller, capped so symbols don't stretch)
  let spare = innerHeight - a.scrollHeight; if (spare > 12 && R) { const rh = R.offsetHeight, rw = R.offsetWidth, cap = Math.min(rw * (B.classList.contains('lines') ? 1.08 : 0.95), 560);
    const nh = Math.min(cap, rh + spare * 0.75); if (nh > rh + 4) { B.style.setProperty('--rh', Math.floor(nh) + 'px'); if (a.scrollHeight > innerHeight) B.style.removeProperty('--rh'); } }
  const h = a.scrollHeight, s = Math.min(1, innerHeight / h), n = a.children.length; spare = innerHeight - h;
  if (spare > 0) a.style.gap = Math.min(26, 8 + spare * 0.6 / Math.max(1, n - 1)) + 'px'; if (typeof placeWL === 'function') setTimeout(placeWL, 0);
  a.style.height = s < 1 ? h + 'px' : ''; a.style.transform = s < 1 ? `scale(${s})` : ''; if (CFG.rise && typeof riseLayout === 'function') riseLayout(true); }
// reef win lines sit exactly over the reels whatever the cabinet looks like (the jackpot strip moved into the cabinet, Dec 11 2026)
function placeWL() { const w = $('wl'), r = $('reels'); if (!w || !r) return; Object.assign(w.style, { top: r.offsetTop + 'px', left: r.offsetLeft + 'px', width: r.offsetWidth + 'px', height: r.offsetHeight + 'px', right: 'auto' }); }
addEventListener('resize', () => setTimeout(placeWL, 60)); setTimeout(placeWL, 120); setTimeout(placeWL, 700);
// Rio Blaze Fireball (Dec 11 2026, Steve circled a cut-off bottom row on his tablet): rows are sized from the real reel window, so exactly 4 rows fill it on every screen
function flFit() { if (!CFG.fl) return; const R = $('reels'); if (!R) return; R.style.removeProperty('--rh'); const h = R.clientHeight; if (h) R.style.setProperty('--rh', h + 'px'); }
addEventListener('resize', () => setTimeout(flFit, 30)); setTimeout(flFit, 60); setTimeout(flFit, 700);
addEventListener('resize', fitApp); addEventListener('load', fitApp); setTimeout(fitApp, 50); setTimeout(fitApp, 600);
// ---------- Dragon of the Rio: its own cabinet (Dec 11 2026, Steve: "still looks too much like the rest") ----------
// Video-style layout: jackpot strip built into the cabinet top, logo plate, 50-line markers on both sides, navy reels with gold
// dividers, and one bottom control bar: BET -/+ | TOTAL WIN | big rectangular SPIN.
// Dec 11 2026 (Steve: "The dragon is the best cleanest. Use canva to clean up the others."): every slot game now uses the Dragon's clean cabinet
// (jackpot strip in the cabinet, logo, line markers, one control bar), each in its own colors (body.g-<id>.dcab vars in play.html) with a Canva logo.
const LOGO = { gulf: 'art/logo_gulf.webp', blaze: 'art/logo_blaze.webp', dragon: 'art/logo_dragon.webp', fire: 'art/logo_fire.webp', stampede: 'art/logo_stampede.webp', mustang: 'art/logo_mustang.webp', ridge: 'art/logo_ridge.webp', reef: 'art/logo_reef.webp' };
const MARK = { blaze: '5<br>0', dragon: '5<br>0', fire: '5<br>0', reef: '5' };
if (!LOBBY) { document.body.classList.add('dcab');
  const cab = $('cab'), jp = $('jp'); cab.insertBefore(jp, cab.firstChild);
  $('gtitle').style.display = 'none'; $('gsub').style.display = 'none';
  $('logo').insertAdjacentHTML('beforeend', LOGO[CFG.id] ? `<img class="dlogo" src="${LOGO[CFG.id]}" alt="${CFG.title}">` : `<div class="dplate"><b>DRAGON</b><i>of the</i><b class="rio">RIO</b></div>`);
  if (MARK[CFG.id]) $('reels').insertAdjacentHTML('beforebegin', `<div class="dlines l">${MARK[CFG.id]}</div><div class="dlines r">${MARK[CFG.id]}</div>`);
  // Dec 11 2026 (Steve: "i want the credit and bet to look just like this. menu button also for all of them. make a template that corrisponds to all games"):
  // ONE cabinet panel for every game, like the real machine: MENU | CREDIT | WIN | BET | bet button, labels above dark boxes; SPIN under it.
  const bar = document.createElement('div'); bar.id = 'dbar';
  bar.innerHTML = `<div class="vrow"><button class="vbtn" id="vmenu">MENU</button>
      <div class="vm"><small id="vclab">CREDIT</small><b id="bal2">$0.00</b></div>
      <div class="vm"><small>WIN</small><b id="win2"></b></div>
      <div class="vm"><small>BET</small><b id="bet2">$1.00</b></div>
      <button class="vbtn vden" id="vbet"><b>BET</b><i>CHANGE</i></button></div>
    <div class="dspin"></div>`;
  $('ctrl').parentNode.insertBefore(bar, $('ctrl')); bar.querySelector('.dspin').appendChild($('auto')); bar.querySelector('.dspin').appendChild($('spin'));
  const mirror = (a, b, f) => { const go = () => { const e = $(b); e.textContent = f ? f($(a).textContent) : $(a).textContent; e.style.fontSize = ''; let fs = parseFloat(getComputedStyle(e).fontSize); while (e.scrollWidth > e.clientWidth + 1 && fs > 10) { fs -= 1; e.style.setProperty('font-size', fs + 'px', 'important'); } }; new MutationObserver(go).observe($(a), { childList: true, characterData: true, subtree: true }); setTimeout(go, 300); };
  mirror('bet', 'bet2'); mirror('win', 'win2', t => /^\$0\.00$/.test(t) ? '' : t); mirror('bal', 'bal2');
  $('vbet').onclick = showBetPick; $('vmenu').onclick = showMenu; }
// bet picker: every bet as a big button, like the machine's denom screen
function showBetPick() { if (st.busy) { msg('Change the bet when the spin is done'); return; } modal(`<h2>Choose your bet</h2><div class="bgrid">${st.bets.map((b, i) => `<button class="bpk${i === st.bi ? ' on' : ''}" data-i="${i}">${fmt(b)}</button>`).join('')}</div><button class="gbtn" id="cx">Done</button>`);
  document.querySelectorAll('.bpk').forEach(b => b.onclick = () => { st.bi = +b.dataset.i; drawBet(); try { localStorage.setItem('sg-bi', st.bi); } catch (e) {} close(); }); $('cx').onclick = close; }
// MENU: everything that used to sit along the top, in one place, same for every game
function showMenu() { const it = (id, l) => `<button class="mni" data-m="${id}">${l}</button>`;
  modal(`<h2>Menu</h2><div class="mnu">${it('lobby', '&#9664; Lobby')}${it('buy', st.mode === 'cash' ? 'Add money' : 'Buy in')}${it('acct', st.player ? 'My account / Cash out' : 'Sign in')}${it('help', 'How it pays')}${CFG.lines ? it('pays', 'Pays &amp; jackpots') : ''}${it('set', 'Sound &amp; settings')}${it('dl', 'Download app')}${it('ref', 'Refresh')}</div><button class="gbtn" id="cx">Close</button>`);
  const act = { lobby: () => { location.href = './'; }, buy: () => $('buyBtn').click(), acct: () => $('acct').click(), help: showHelp, pays: () => { const b = $('ptBtn'); if (b) b.click(); }, set: showSettings, dl: showDownload, ref: () => location.reload() };
  document.querySelectorAll('.mni').forEach(b => b.onclick = () => { close(); setTimeout(act[b.dataset.m], 30); }); $('cx').onclick = close; }

// ---------- RIO LINK JACKPOT WHEEL (any game, Dec 11 2026) ----------
const LSEG = ['mini', 'minor', 'mini', 'major', 'mini', 'minor', 'mini', 'grand', 'mini', 'minor', 'mini', 'major', 'mini', 'minor', 'mini', 'minor'];
const LCOL = { grand: '#1a3fa8', major: '#6b1fa8', minor: '#a81f1f', mini: '#1f8a2a' };
async function linkShow(w, bet) { await banner('JACKPOT WHEEL!', 'Rio Link &middot; every slice is a jackpot', 'gold', 1900);
  return new Promise(res => { const n = LSEG.length, A = 360 / n;
  const slices = LSEG.map((t, i) => { const a0 = (i * A - 90) * Math.PI / 180, a1 = ((i + 1) * A - 90) * Math.PI / 180, R = 100;
    return `<path d="M0,0 L${R * Math.cos(a0)},${R * Math.sin(a0)} A${R},${R} 0 0,1 ${R * Math.cos(a1)},${R * Math.sin(a1)} Z" fill="${LCOL[t]}" stroke="#ffe9a0" stroke-width="1.2"/><text transform="rotate(${i * A + A / 2}) translate(0,-64) rotate(90)" text-anchor="middle" dominant-baseline="middle" font-size="${t === 'grand' ? 12 : 10}" font-weight="900" fill="#fff" stroke="#000" stroke-width="2" paint-order="stroke" font-family="system-ui">${t.toUpperCase()}</text>`; }).join('');
  const bulbs = Array.from({ length: 24 }, (_, i) => { const a = i * 15 * Math.PI / 180; return `<circle cx="${104 * Math.cos(a)}" cy="${104 * Math.sin(a)}" r="3.2" class="bulb" style="animation-delay:${(i % 2) * 0.25}s"/>`; }).join('');
  const d = document.createElement('div'); d.id = 'wh'; d.className = 'link';
  d.innerHTML = `<h2>JACKPOT WHEEL</h2><div class="wwrap"><svg viewBox="-112 -112 224 224"><circle r="111" fill="#0a0a2a" stroke="#ffcc33" stroke-width="4"/>${bulbs}<g id="wrot">${slices}</g><circle r="20" fill="url(#hub2)" stroke="#fff0b0" stroke-width="3"/><defs><radialGradient id="hub2"><stop offset="0" stop-color="#fff6c0"/><stop offset="1" stop-color="#d08000"/></radialGradient></defs></svg><div class="wptr"></div></div><p id="wmsg">Tap to spin for a jackpot!</p>`;
  document.body.appendChild(d); sWin(true); let spun = false;
  const go = () => { if (spun) return; spun = true; $('wmsg').textContent = 'Good luck!'; const g = $('wrot'); const target = 360 * 7 - (w.i * A + A / 2) + (Math.random() - 0.5) * A * 0.6;
    g.style.transition = 'transform 5.6s cubic-bezier(.12,.8,.2,1)'; g.style.transform = `rotate(${target}deg)`;
    let t = 0; const tick = () => { t += 1; tone(1500, 0.02, 'square', 0.02); if (t < 64) setTimeout(tick, 30 + t * t * 0.09); }; tick();
    setTimeout(async () => { d.classList.add('won'); sWin(true); $('wmsg').innerHTML = `<b>${w.pot.toUpperCase()} JACKPOT ${fmt(w.amount)}!</b>`;
      await sleep(2000); d.classList.add('out'); setTimeout(() => d.remove(), 400); await stampede(w.amount, w.pot.toUpperCase() + ' JACKPOT!'); res(w.amount); }, 5800); };
  d.onclick = go; setTimeout(go, st.auto > 0 ? 900 : 6000); }); }

// ---------- PADRE REEF: CAST THE LINES (Dec 11 2026; Dec 19 2026 rebuilt — Steve: "Should be below the water and you catch until all
// lines break from a fish. 5 lines to start. Make fish swim also here") ----------
// Under the water: the boat's hull floats at the surface and hangs 5 lines. Fish swim in from the right (tail beating) and take a hook.
// Each bite comes from the server in order: landed = reeled up to the boat for its prize; not landed = the fish fights, snaps that
// line and bolts. Other fish swim by now and then. The bonus ends when the last line breaks.
const FX = [16, 33, 50, 67, 84], FY = [60, 46, 70, 52, 64], ROD = FX.map(x => ({ x: 50 + (x - 50) * 0.55, y: 13 }));
function fishEl(kind, gold, lab) { const e = document.createElement('div'); e.className = 'cfish' + (gold ? ' gold' : '');
  e.innerHTML = `<i style="--img:url(art/${gold ? 'x_gold' : 'x_' + kind}.webp);--tw:${(0.38 + Math.random() * 0.14).toFixed(2)}s"></i>${lab ? `<b>${lab}</b>` : ''}`; return e; }
async function fishShow(fb, bet) { await banner('CAST THE LINES!', `${fb.lines || 5} lines down · catch fish until every line breaks`, 'gold', 2100);
  const N = fb.lines || 5, d = document.createElement('div'); d.id = 'fsh';
  d.innerHTML = `<div class="fsurf"></div><svg class="fboat" viewBox="0 0 200 40" preserveAspectRatio="none"><path d="M4 6 L196 6 L176 30 Q100 40 24 30 Z"/><path class="keel" d="M60 30 Q100 37 140 30 L100 38 Z"/></svg>
    <div class="fhd"><b>CAST THE LINES</b><span id="flv">${Array.from({ length: N }, (_, l) => `<em id="fd${l}"></em>`).join('')}<small id="fln">${N} LINES</small></span><span id="fcnt">CAUGHT 0</span><span id="ftot">${fmt(0)}</span></div>
    <svg class="flines" viewBox="0 0 100 100" preserveAspectRatio="none">${FX.slice(0, N).map((x, l) => `<path id="fl${l}" />`).join('')}</svg>
    ${FX.slice(0, N).map((x, l) => `<div class="fhook" id="fh${l}"></div>`).join('')}<div class="fsnap" id="fsnap">SNAP!</div>`;
  document.body.appendChild(d); noise(0.6, 0.12, 700);
  const W = () => d.clientWidth, H = () => d.clientHeight, fw = () => Math.min(W() * 0.3, 210);
  const lane = Array.from({ length: N }, () => ({ fish: null, broke: false, whip: 0 })); let got = 0, sum = 0, left = N; const t0 = performance.now(); let stop = false;
  // the bites, in order (from the server), plus a few fish that just swim past
  const bites = fb.fish.map((f, i) => { const lab = !f.caught ? fmt(f.v * bet) : f.pot ? `${f.pot.toUpperCase()}<br>${fmt(f.amount)}` : fmt(f.amount);
    const e = fishEl(f.kind, f.pot, lab); e.style.visibility = 'hidden'; d.appendChild(e); return { f, e, st: 'wait', x: 0, y: 0, sp: 0.12 + Math.random() * 0.04, ph: i * 1.7 }; });
  const extras = []; let nextExtra = 2500;
  const mouth = o => ({ x: (o.x + fw() * 0.07) / W() * 100, y: (o.y + fw() * 0.33) / H() * 100 });
  const land = async o => { o.e.remove(); got++; const a = o.f.amount; $('fcnt').textContent = `CAUGHT ${got}`; rollTo($('ftot'), sum, sum + a, 500); sum += a;
    if (o.f.pot) await stampede(a, o.f.pot.toUpperCase() + ' JACKPOT!'); else sWin(a >= bet * 10); };
  const snap = l => { const L = lane[l]; L.broke = true; L.whip = performance.now(); left--; $('fd' + l).classList.add('gone'); $('fln').textContent = left === 1 ? '1 LINE LEFT' : left ? left + ' LINES' : 'NO LINES'; SFX('splash'); tone(1400, 0.05, 'square', 0.06); tone(220, 0.25, 'sawtooth', 0.05);
    const s = $('fsnap'); s.style.left = FX[l] + '%'; s.style.top = (FY[l] - 10) + '%'; s.classList.remove('on'); void s.offsetWidth; s.classList.add('on'); };
  let bi = 0, lastSpawn = -9999;
  return new Promise(res => { let last = t0;
    const frame = now => { if (stop) return; const t = now - t0, dt = Math.min(50, now - last); last = now; const w = W(), h = H(), fwp = fw();
      // next biter: when its line is free and the last one had a head start
      if (bi < bites.length) { const o = bites[bi]; if (!lane[o.f.line].fish && !lane[o.f.line].busy && t - lastSpawn > 1100 && t > 600) { o.st = 'swim'; o.x = w + 20; o.e.style.visibility = ''; lane[o.f.line].busy = o; lastSpawn = t; bi++; } }
      if (t > nextExtra && bi < bites.length) { nextExtra = t + 2600 + Math.random() * 2500; const e = fishEl(['red', 'trout', 'mahi'][Math.floor(Math.random() * 3)], false, ''); e.classList.add('pass'); d.insertBefore(e, d.querySelector('.flines')); extras.push({ e, x: w + 20, y: h * (0.3 + Math.random() * 0.55), sp: 0.16 + Math.random() * 0.08 }); }
      for (const x of extras) { if (x.done) continue; x.x -= x.sp * dt * (w / 390); x.e.style.transform = `translate(${x.x}px, ${x.y + Math.sin(t / 420 + x.sp * 40) * 8}px) scale(.62)`; if (x.x < -fwp - 20) { x.done = true; x.e.remove(); } }
      for (const o of bites) { if (o.st === 'wait' || o.st === 'gone') continue; const l = o.f.line, baseY = FY[l] / 100 * h - fwp * 0.33, hx = FX[l] / 100 * w - fwp * 0.07;
        if (o.st === 'swim') { o.x -= o.sp * dt * (w / 390); o.y = baseY + Math.sin(t / 380 + o.ph) * 9;
          if (o.x <= hx) { o.st = 'fight'; o.t1 = t; lane[l].fish = o; o.e.classList.add('hooked'); tone(520, 0.12, 'square', 0.05); tone(780, 0.2, 'triangle', 0.05); } }
        if (o.st === 'fight') { const k = t - o.t1, hard = o.f.caught ? 1 : 1.8; o.x = hx + Math.sin(k / 45) * 10 * hard + Math.sin(k / 23) * 4 * hard; o.y = baseY + Math.sin(k / 37) * 7 * hard;
          if (!o.f.caught && k > 1500) { o.st = 'bolt'; o.t1 = t; lane[l].fish = null; snap(l); o.e.classList.add('free'); }
          else if (o.f.caught && k > 950) { o.st = 'reel'; o.t1 = t; o.x0 = o.x; o.y0 = o.y; } }
        if (o.st === 'bolt') { o.x -= 0.55 * dt * (w / 390); o.y += Math.sin(t / 60) * 2 + 0.03 * dt; if (o.x < -fwp - 30) { o.st = 'gone'; o.e.remove(); lane[l].busy = null; } }
        if (o.st === 'reel') { const k = Math.min(1, (t - o.t1) / 1300), e2 = k * k * (3 - 2 * k), tx = ROD[l].x / 100 * w - fwp * 0.07, ty = ROD[l].y / 100 * h - fwp * 0.33;
          o.x = o.x0 + (tx - o.x0) * e2 + Math.sin(k * 20) * 6 * (1 - k); o.y = o.y0 + (ty - o.y0) * e2; o.sc = 1 - 0.6 * e2; if (k >= 1) { o.st = 'gone'; lane[l].fish = null; lane[l].busy = null; SFX('splash'); land(o); } }
        if (o.st !== 'gone') o.e.style.transform = `translate(${o.x}px, ${o.y}px) scale(${o.sc || 1})`; }
      lane.forEach((L, l) => { const P = $('fl' + l), hk = $('fh' + l), R = ROD[l]; let ex, ey, sag;
        if (L.broke) { const k = Math.min(1, (now - L.whip) / 600); ex = R.x + (FX[l] - R.x) * 0.35 * (1 - k) + Math.sin(k * 14) * 3 * (1 - k); ey = R.y + (FY[l] - R.y) * 0.35 * (1 - k) + 4 * k; sag = 3; P.classList.remove('tug'); P.classList.add('broke'); hk.style.opacity = 0; }
        else if (L.fish) { const m = mouth(L.fish); ex = m.x; ey = m.y; sag = L.fish.st === 'fight' ? 0 : 1.5; P.classList.add('tug'); hk.style.opacity = 0; }
        else { ex = FX[l] + Math.sin(t / 900 + l * 2) * 2.2; ey = FY[l] + Math.sin(t / 640 + l) * 1.6; sag = 4 + Math.sin(t / 1100 + l) * 1.5; P.classList.remove('tug'); hk.style.opacity = 1; }
        const cx = (R.x + ex) / 2 + Math.sin(t / 1300 + l) * 2 * (L.fish ? 0 : 1), cy = (R.y + ey) / 2 + sag;
        P.setAttribute('d', `M${R.x} ${R.y} Q${cx} ${cy} ${ex} ${ey}`); hk.style.left = ex + '%'; hk.style.top = ey + '%'; });
      if (bi >= bites.length && bites.every(o => o.st === 'gone')) { stop = true; setTimeout(async () => {
          await banner(left ? 'NICE CATCH!' : 'ALL LINES BROKE!', `${got} fish · ${fmt(fb.total)}`, 'gold', 2200); d.classList.add('out'); await sleep(400); d.remove(); res(fb.total); }, 500); return; }
      requestAnimationFrame(frame); };
    requestAnimationFrame(frame); }); }

// ---------- PHONE + PIN (Dec 11 2026, Steve: "need pin login to use on different devices") ----------
// Play-money players set a phone + PIN from their account; on any other phone or computer they sign in with it and get the same account and balance.
function showPinSet(cash) { const p = st.player || {};
  modal(`<h2>Phone + PIN</h2><p>Use these to sign in to <b>${p.name || 'your account'}</b> on any other phone or computer. Same account, same balance.</p>
    <input id="pp" inputmode="tel" placeholder="Phone number" autocomplete="tel" ${cash && p.phone4 ? 'disabled value="&middot;&middot;&middot;' + p.phone4 + '"' : ''}>${cash ? '<input id="po" inputmode="numeric" maxlength="6" type="password" placeholder="Current PIN">' : ''}
    <input id="pn" inputmode="numeric" maxlength="6" type="password" placeholder="New PIN (4–6 digits)"><input id="pn2" inputmode="numeric" maxlength="6" type="password" placeholder="Type the PIN again">
    <button class="gbtn" id="ps">Save</button><button class="xbtn" id="cx">Cancel</button>`);
  $('cx').onclick = cash ? showCashAcct : showCash;
  $('ps').onclick = async () => { const pin = $('pn').value.trim(); if (!/^\d{4,6}$/.test(pin)) return alert('PIN is 4 to 6 digits.'); if (pin !== $('pn2').value.trim()) return alert("The two PINs don't match.");
    const r = await api('/casino/pin', { t: st.t, phone: cash ? undefined : $('pp').value, pin, old: cash ? $('po').value.trim() : undefined, ...(cash ? { phone: 'same' } : {}) });
    if (r.error) return alert(r.error); st.player = r.player; alert('Saved. Sign in with your phone and this PIN on any other device.'); cash ? showCashAcct() : showCash(); }; }
function showPinLogin() { modal(`<h2>Sign in</h2><p>The phone number and PIN you set on your other device.</p><input id="lp" inputmode="tel" placeholder="Phone number" autocomplete="tel"><input id="lk" inputmode="numeric" maxlength="6" type="password" placeholder="PIN">
    <button class="gbtn" id="lg">Sign in</button><button class="xbtn" id="bk">Back</button>${st.cfg && st.cfg.cash ? '<p class="small">Real-cash player? Use <b>Play for real cash</b> &rarr; Sign in.</p>' : ''}`);
  $('bk').onclick = showJoin;
  $('lg').onclick = async () => { const r = await api('/casino/login', { phone: $('lp').value, pin: $('lk').value.trim() }); if (r.error) return alert(r.error);
    st.t = r.t; localStorage.setItem('sg-t', r.t); st.player = r.player; $('who').textContent = r.player.name; setBal(r.player.balance); close(); tone(880, 0.2, 'triangle'); }; }

// ---------- RIO FIRECRACKERS (Dec 11 2026, from Steve's video: "Build this one exactly the same with the fireworks and bonuses") ----------
// 4 firecracker strings over the reels fill as coins shoot fireworks into them; full = ACTIVE; 6 coins = Firecracker Hold & Spin with 4 zones.
const FSTR = [['triple', 'TRIPLE', '#b44bff', 'hue-rotate(260deg) saturate(1.3)'], ['boost', 'BOOST', '#3aa0ff', 'hue-rotate(200deg) saturate(1.4)'], ['double', 'DOUBLE', '#ff3a3a', 'none'], ['extra', 'EXTRA', '#2fe05a', 'hue-rotate(110deg) saturate(1.3)']];
let FFILL = [0, 0, 0, 0], FFULL = 22;
function fireStrings() { if (!CFG.fire || $('fstr')) return; const d = document.createElement('div'); d.id = 'fstr';
  d.innerHTML = FSTR.map(([k, l, c, f], i) => `<div class="fs" id="fs${i}" style="--c:${c}"><div class="fsl">${l}<i>ACTIVE</i></div><div class="fst"><img class="fdh" src="art/fk_dragon.webp" alt=""><div class="fsv"></div><div class="fspk"><b></b><b></b><b></b><b></b><b></b><b></b></div></div></div>`).join('');
  // always-burning fire (Dec 11 2026, Steve: "no fire...."): a row of flames along the base of the strings and flames up both sides of the cabinet
  d.insertAdjacentHTML('afterbegin', '<canvas id="fcv"></canvas>'); // real particle fire under and on the strings
  const cab = $('cab'), R = $('reels'); cab.insertBefore(d, R.previousElementSibling && R.previousElementSibling.classList.contains('dlines') ? R.previousElementSibling.previousElementSibling : R);
  paintStrings(); fireLoop(); }
function paintStrings() { FSTR.forEach((x, i) => { const e = $('fs' + i); if (!e) return; const f = Math.min(1, FFILL[i] / FFULL); e.style.setProperty('--f', f); e.classList.toggle('act', f >= 1); e.querySelector('.fsv').innerHTML = CFG.fire ? fkSVG(x[2], f, i) : crackerSVG(x[2], f, i); }); }
// a sharp firecracker string drawn in vector (Dec 11 2026, Steve: "Need better view of firecrackers and fire"): pairs of red-paper crackers
// on a gold cord; the lit part (from the bottom up) glows in the string's color, the rest is dark; a full string throws sparks and flame
function crackerSVG(col, f, n) { const N = CFG.fire ? 12 : 9, lit = Math.round(f * N), g = 'g' + n; let r = '';
  for (let i = 0; i < N; i++) { const y = 30 + i * (CFG.fire ? 15 : 20), on = i >= N - lit, fill = on ? `url(#${g}b)` : `url(#${g}d)`, cap = on ? '#ffe28a' : '#6a5a3a';
    for (const [x, a] of [[25, -26], [55, 26]]) r += `<g transform="translate(${x} ${y}) rotate(${a})"><rect x="-15" y="-6.5" width="30" height="13" rx="3.5" fill="${fill}" stroke="rgba(0,0,0,.35)" stroke-width=".8"/><rect x="${a < 0 ? -15 : 11}" y="-6.5" width="4" height="13" rx="1" fill="${cap}"/><rect x="-13" y="-3.5" width="24" height="2" rx="1" fill="rgba(255,255,255,${on ? 0.5 : 0.12})"/></g>`; }
  return `<svg viewBox="0 0 80 218" preserveAspectRatio="${CFG.fire ? 'none' : 'xMidYMid meet'}"><defs><linearGradient id="${g}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".25" stop-color="${col}"/><stop offset="1" stop-color="#3a0010"/></linearGradient>
    <linearGradient id="${g}d" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${CFG.fire ? col : '#7a6a78'}"/><stop offset=".5" stop-color="${CFG.fire ? col : '#3a2a40'}" stop-opacity="${CFG.fire ? 0.8 : 1}"/><stop offset="1" stop-color="${CFG.fire ? '#2a0008' : '#15101a'}"/></linearGradient></defs>
    <line x1="40" y1="16" x2="40" y2="212" stroke="#e8b44a" stroke-width="3"/>${r}<circle cx="40" cy="13" r="9" fill="#ffcf4a" stroke="#8a5a08" stroke-width="2"/><circle cx="40" cy="13" r="4" fill="${col}"/></svg>`; }
// Rio Firecrackers strings (Dec 11 2026, Steve: "still super fake and it starts and burns upward"): like his video — a dense braid of
// glossy cracker tubes with gold caps hanging from the medallion, always in the string's color; as the string fills, glitter sparks
// light up the crackers from the TOP down; full = white-hot sparks down both sides (ACTIVE). No fire climbing the string.
function fkSVG(col, f, n) { const N = 15, lit = Math.round(f * N), act = f >= 1, g = 'k' + n; let r = '', sp = '';
  // Dec 11 2026 (Steve: "Nothing is burnt" / "start from the bottom to the top. Once all burnt to the top starts the bonus"): the fire burns UP the string from the bottom; every cracker it has passed is burnt
  // (charred, split, glowing embers), the crackers below it are still new in the string's color. Fire sits at the burn line.
  const tube = (x, y, a, burnt, i) => burnt
    ? `<g transform="translate(${x} ${y}) rotate(${a + (i % 2 ? 6 : -5)})"><rect x="-18" y="-6" width="36" height="12" rx="4" fill="url(#${g}b)" stroke="#000" stroke-width=".8"/><path d="M${a > 0 ? -6 : -10} -6l3 6-3 6M${a > 0 ? 8 : 4} -6l-2 5 2 7" stroke="#ff7a1a" stroke-width="1.2" fill="none" opacity="${act ? 0.95 : 0.7}" class="fkemb"/><rect x="${a > 0 ? 14 : -18}" y="-6" width="4" height="12" rx="1.5" fill="#3a3430"/></g>`
    : `<g transform="translate(${x} ${y}) rotate(${a})"><rect x="-19" y="-7" width="38" height="14" rx="4" fill="url(#${g}t)" stroke="rgba(0,0,0,.5)" stroke-width=".7"/><rect x="${a > 0 ? 14 : -19}" y="-7" width="5" height="14" rx="1.5" fill="url(#${g}c)"/><rect x="${a > 0 ? -19 : 14}" y="-7" width="5" height="14" rx="1.5" fill="url(#${g}c)" opacity=".85"/><rect x="-13" y="-5" width="26" height="2.6" rx="1.3" fill="rgba(255,255,255,.6)"/></g>`;
  for (let i = 0; i < N; i++) { const y = 12 + i * 13.5, w = 1 - i * 0.014, burnt = i >= N - lit;
    r += tube(50 - 19 * w, y, 28, burnt, i) + tube(50 + 19 * w, y + 6.5, -28, burnt, i);
    if (burnt && (act || i <= N - lit + 1)) for (const [x, yy] of [[50 - 38 * w, y + 9], [50 + 38 * w, y + 15.5]]) sp += `<g class="fkspk" style="animation-delay:-${((i * 7 + x) % 9) / 10}s" transform="translate(${x} ${yy}) scale(${act ? 1.3 : 1})"><path d="M0-7L1.6-1.6 7 0 1.6 1.6 0 7-1.6 1.6-7 0-1.6-1.6Z" fill="#fff"/><circle r="2.4" fill="#fff6c0"/></g>`; }
  const yb = 12 + N * 13.5, bt = lit > 0, tail = (x, y) => `<g transform="translate(${x} ${y})"><rect x="-5.6" y="-4" width="11.2" height="30" rx="3" fill="url(#${g}${bt ? 'b' : 'v'})"/><rect x="-5.6" y="22" width="11.2" height="4" fill="${bt ? '#3a3430' : `url(#${g}c)`}"/></g>`;
  r += tail(43, yb) + tail(57, yb + 4);
  return `<svg viewBox="0 0 100 ${yb + 34}" preserveAspectRatio="xMidYMin meet" data-front="${lit ? (act ? 16 : 12 + (N - lit) * 13.5) : 0}" data-vh="${yb + 34}"><defs>
    <linearGradient id="${g}t" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".18" stop-color="${col}"/><stop offset=".6" stop-color="${col}"/><stop offset="1" stop-color="#000" stop-opacity=".75"/></linearGradient>
    <linearGradient id="${g}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6a5a50"/><stop offset=".35" stop-color="#2a221e"/><stop offset=".75" stop-color="#120c0a"/><stop offset="1" stop-color="${col}" stop-opacity=".55"/></linearGradient>
    <linearGradient id="${g}v" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".6"/><stop offset=".3" stop-color="${col}"/><stop offset=".45" stop-color="#fff" stop-opacity=".9"/><stop offset=".65" stop-color="${col}"/><stop offset="1" stop-color="#000" stop-opacity=".7"/></linearGradient>
    <linearGradient id="${g}c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3b0"/><stop offset=".5" stop-color="#e0a020"/><stop offset="1" stop-color="#7a4a00"/></linearGradient></defs>
    <path d="M50 0V${yb}" stroke="#ffd76a" stroke-width="1.6"/>${r}${sp}</svg>`; }
// a firework flies from each coin that launched to its string
async function fireShots(fi) { FFULL = fi.full || FFULL; if (!fi.shots || !fi.shots.length) { FFILL = fi.fill.slice(); paintStrings(); return; }
  const start = FFILL.slice(); fi.shots.forEach(sh => { start[sh.to] = Math.max(0, start[sh.to] - 0); });
  const cells = [...document.querySelectorAll('#reels .reel')]; let k = 0;
  for (const sh of fi.shots) { const col = cells[sh.c], cell = col && col.querySelectorAll('.cell')[sh.row + (col.querySelectorAll('.cell').length > NR ? 1 : 0)], tgt = $('fs' + sh.to);
    if (cell && tgt) fly(cell.getBoundingClientRect(), tgt.querySelector('.fst').getBoundingClientRect(), FSTR[sh.to][2], k * 160);
    k++; }
  await sleep(700 + k * 160); FFILL = fi.fill.slice(); paintStrings(); fi.shots.forEach((sh, j) => setTimeout(() => SFX('tick'), j * 60));
  FSTR.forEach((x, i) => { if (FFILL[i] >= FFULL && start[i] < FFULL) { const e = $('fs' + i); burstAt(e.getBoundingClientRect(), x[2], 40); tone(1200, 0.3, 'triangle', 0.05); } }); }
function fly(a, b, color, delay) { setTimeout(() => { const d = document.createElement('div'); d.className = 'fwk'; d.style.background = color; d.style.boxShadow = `0 0 10px 4px ${color}`; document.body.appendChild(d);
    const x0 = a.left + a.width / 2, y0 = a.top + a.height / 2, x1 = b.left + b.width / 2, y1 = b.top + b.height * 0.75, mx = (x0 + x1) / 2 + (Math.random() - 0.5) * 80, my = Math.min(y0, y1) - 60;
    const pts = []; for (let t = 0; t <= 1.0001; t += 0.05) { const u = 1 - t; pts.push({ transform: `translate(${u * u * x0 + 2 * u * t * mx + t * t * x1 - 5}px, ${u * u * y0 + 2 * u * t * my + t * t * y1 - 5}px)` }); }
    I_whistle(); d.animate(pts, { duration: 650, easing: 'ease-in', fill: 'forwards' }).finished.then(() => { d.remove(); burstAt({ left: x1 - 4, top: y1 - 4, width: 8, height: 8 }, color, 14); const k = FSTR.findIndex(x => x[2] === color); if (k >= 0) FLARE[k] = 1; }); }, delay); }
function I_whistle() { try { if (PREF.sfx) { const a = ac(), t = a.currentTime; I.sweep(1600, 3200, t, 0.015, 0.5, 'sine'); } } catch (e) {} }
// fireworks: particle bursts on a full-screen canvas (shared by bursts, the bonus intro and big wins)
let FWC = null, FWP = [], FWR = 0;
function fwCanvas() { if (!FWC) { FWC = document.createElement('canvas'); FWC.id = 'fwc'; document.body.appendChild(FWC); } FWC.width = innerWidth * devicePixelRatio; FWC.height = innerHeight * devicePixelRatio; return FWC; }
function burstAt(rect, color, n) { fwCanvas(); const x = (rect.left + rect.width / 2) * devicePixelRatio, y = (rect.top + rect.height / 2) * devicePixelRatio, cols = [color, '#ffe14a', '#ffffff'];
  for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, v = (1.5 + Math.random() * 4) * devicePixelRatio; FWP.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 50 + Math.random() * 30, c: cols[i % 3], s: (1.5 + Math.random() * 2) * devicePixelRatio }); }
  if (!FWR) FWR = requestAnimationFrame(fwTick); }
function fwTick() { const g = FWC.getContext('2d'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(0, 0, FWC.width, FWC.height); g.globalCompositeOperation = 'lighter';
  FWP = FWP.filter(p => p.life > 0); for (const p of FWP) { p.x += p.vx; p.y += p.vy; p.vy += 0.06 * devicePixelRatio; p.vx *= 0.985; p.vy *= 0.985; p.life--; g.globalAlpha = Math.min(1, p.life / 30); g.fillStyle = p.c; g.beginPath(); g.arc(p.x, p.y, p.s, 0, 7); g.fill(); }
  g.globalAlpha = 1; if (FWP.length) FWR = requestAnimationFrame(fwTick); else { FWR = 0; g.clearRect(0, 0, FWC.width, FWC.height); } }
function fireworksShow(ms, cols) { const end = Date.now() + ms; cols = cols || ['#ff3a3a', '#ffd24a', '#3aa0ff', '#2fe05a', '#b44bff'];
  const go = () => { if (Date.now() > end) return; const x = innerWidth * (0.1 + Math.random() * 0.8), y = innerHeight * (0.1 + Math.random() * 0.45); burstAt({ left: x, top: y, width: 0, height: 0 }, cols[Math.floor(Math.random() * cols.length)], 60);
    try { if (PREF.sfx) { const t = ac().currentTime; I.hiss(t, 0.12, 0.3, 0, 1200); I.drum(t, 0.06, 90, 40, 0.3); } } catch (e) {} setTimeout(go, 260 + Math.random() * 300); }; go(); }
// bonus intro: flash, strings that are lit explode, the board turns into zones
async function fireIntro(h) { const fl = document.createElement('div'); fl.id = 'fflash'; document.body.appendChild(fl); SFX('big'); fireworksShow(2600); await sleep(900); fl.remove();
  await banner(h.by === 'string' ? 'BURNT TO THE TOP!' : 'FIRECRACKER BONUS!', h.active.length ? h.active.map(a => a.toUpperCase()).join(' + ') + ' LIT' : 'Fill the board for the GRAND', 'gold', 2200);
  FSTR.forEach(([k, l, c], i) => { if (h.active.includes(k)) { const e = $('fs' + i); e.classList.add('boom'); burstAt(e.getBoundingClientRect(), c, 70); } }); await sleep(900); }
const ZCOL = { green: '#2fe05a', blue: '#3aa0ff', red: '#ff3a3a', purple: '#b44bff' }, ZSTR = { purple: 'triple', blue: 'boost', red: 'double', green: 'extra' };
function zoneize(h, hcs) { for (const z in h.zones) h.zones[z].forEach(i => { const e = hcs[i]; if (!e) return; e.style.setProperty('--z', ZCOL[z]); e.dataset.z = ' zn' + (h.active.includes(ZSTR[z]) ? ' zon' : ''); e.className += e.dataset.z; }); }
// after the bonus every string resets
const _holdShow = holdShow; holdShow = async function (h, bet, k, before) { const t = await _holdShow(h, bet, k, before); if (h.zones) { document.querySelectorAll('.fs.boom').forEach(e => e.classList.remove('boom')); FFILL = [0, 0, 0, 0]; paintStrings(); fireworksShow(1800); } return t; };
// big wins get fireworks in this game
if (CFG.fire && !LOBBY) { const _st = stampede; stampede = async function (a, t) { fireworksShow(2400); return _st(a, t); }; }
if (CFG.fire && !LOBBY) { fireStrings(); setTimeout(fitApp, 50);
  setTimeout(() => api('/casino/fire?t=' + encodeURIComponent(st.t || '')).then(j => { if (j && j.fill) { FFILL = j.fill; FFULL = j.full || FFULL; paintStrings(); } }).catch(() => {}), 1500); }

// ---------- DOWNLOAD + PULL-DOWN REFRESH (Dec 11 2026, Steve: "need pulldown refresh. also need download options") ----------
let DLP = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); DLP = e; });
function isApp() { return matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; }
async function showDownload() { if (DLP) { DLP.prompt(); try { await DLP.userChoice; } catch (e) {} DLP = null; return; }
  const ua = navigator.userAgent, ios = /iphone|ipad|ipod/i.test(ua) || (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1), android = /android/i.test(ua);
  modal(`<h2>Download the app</h2><p>Put the Frontier Casino on your home screen — every game, one tap, full screen. Free.</p>
    <ol class="dl">${ios ? '<li>Open this page in <b>Safari</b>.</li><li>Tap <b>Share</b> &#8679; at the bottom.</li><li>Tap <b>Add to Home Screen</b>, then <b>Add</b>.</li>' : android ? '<li>Open this page in <b>Chrome</b>.</li><li>Tap the <b>&#8942;</b> menu (top right).</li><li>Tap <b>Install app</b> (or <b>Add to Home screen</b>).</li>' : '<li>In <b>Chrome</b> or <b>Edge</b>, click the install icon &#8862; at the right end of the address bar.</li><li>Or open the browser menu and choose <b>Install Frontier Casino</b>.</li>'}</ol>
    <p class="small">Your account and balance come with you — on a new device, sign in with your phone + PIN.</p><button class="gbtn" id="cx">Got it</button>`); $('cx').onclick = close; }
// pull down from the top of the screen to refresh (works in the home-screen app, where there is no browser reload). Never starts on the reels.
(function pullRefresh() { let y0 = null, dy = 0; const ind = document.createElement('div'); ind.id = 'ptr'; ind.innerHTML = '&#8635;'; document.body.appendChild(ind);
  addEventListener('touchstart', e => { const t = e.touches[0]; if (e.touches.length !== 1 || t.clientY > innerHeight * 0.3 || (e.target.closest && e.target.closest('#reels, #modal.show, #fsh, #wh, input, button, a')) || (document.scrollingElement || document.body).scrollTop > 0 || st.busy) { y0 = null; return; } y0 = t.clientY; dy = 0; }, { passive: true });
  addEventListener('touchmove', e => { if (y0 == null) return; dy = e.touches[0].clientY - y0; if (dy > 0) { const k = Math.min(1, dy / 110); ind.style.transform = `translateX(-50%) translateY(${Math.min(dy, 120) - 50}px) rotate(${dy * 3}deg)`; ind.style.opacity = k; ind.classList.toggle('go', dy > 110); } }, { passive: true });
  addEventListener('touchend', () => { if (y0 == null) return; if (dy > 110) { ind.classList.add('spin'); setTimeout(() => location.reload(), 250); } else { ind.style.opacity = 0; ind.style.transform = 'translateX(-50%) translateY(-50px)'; } y0 = null; }, { passive: true }); })();

// ---------- burning firecracker strings (Dec 11 2026, Steve: "the fire crackers are on fire as they get sent coins of their color") ----------
// particle fire on a canvas behind the strings: every string burns at its base, more as it fills, roaring when ACTIVE; each coin that
// reaches a string makes it flare up the lit crackers. Plain additive particles (looks like real flame, unlike CSS shapes).
function fireLoop() { if (FLOOP) return; const cv = $('fcv'); if (!cv) return; const g = cv.getContext('2d');
  const tick = () => { FLOOP = requestAnimationFrame(tick); if (document.hidden) return; const box = $('fstr'); if (!box) return; const W = box.clientWidth, H = box.clientHeight + 30, dpr = Math.min(2, devicePixelRatio || 1);
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H); g.globalCompositeOperation = 'lighter';
    FSTR.forEach((x, i) => { const e = $('fs' + i); if (!e) return; const t = e.querySelector('.fst'), br0 = box.getBoundingClientRect(), z = br0.width / (box.clientWidth || br0.width) || 1, R0 = q => { const o = q.getBoundingClientRect(); return { left: (o.left - br0.left) / z, top: (o.top - br0.top) / z, width: o.width / z, height: o.height / z, bottom: (o.bottom - br0.top) / z }; }, br = { left: 0, top: 0 }, r = R0(t);
      const sv = CFG.fire && e.querySelector('.fsv svg'), rb = sv ? R0(sv) : r, sc = sv ? Math.min(rb.width / 100, rb.height / (+sv.dataset.vh || 1)) : 1, cx = sv ? rb.left - br.left + rb.width / 2 : r.left - br.left + r.width / 2, bottom = sv ? rb.top - br.top + (+sv.dataset.front || 0) * sc : r.bottom - br.top, top = r.top - br.top + 14, f = Math.min(1, FFILL[i] / FFULL), act = f >= 1, flare = FLARE[i];
      const n = CFG.fire && !(+(sv && sv.dataset.front)) ? Math.round(flare * 6) : Math.round((act ? 5 : 1 + f * 2.5) + flare * 6);
      for (let k = 0; k < n; k++) { const up = !CFG.fire && Math.random() < 0.35 + flare * 0.4 ? Math.random() : 0, y = bottom - up * (bottom - top) * Math.max(f, flare * 0.6);
        FPART.push({ x: cx + (Math.random() - 0.5) * (sv ? 70 * sc : r.width * (up ? 0.55 : 0.8)), y, vx: (Math.random() - 0.5) * 0.4, vy: -(0.7 + Math.random() * (act ? 1.8 : 1.1)) * (CFG.fire ? 0.8 : 1), life: 1, dec: 0.022 + Math.random() * 0.03, s: (act ? 9 : 6) + Math.random() * 6 + flare * 4, hue: x[2] }); }
      FLARE[i] = Math.max(0, flare - 0.025); });
    FPART = FPART.filter(p => p.life > 0); if (FPART.length > 900) FPART.splice(0, FPART.length - 900);
    for (const p of FPART) { p.x += p.vx; p.y += p.vy; p.vy *= 0.985; p.life -= p.dec; const L = Math.max(0, p.life), rad = p.s * (0.4 + L * 0.8);
      const gr = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, rad); gr.addColorStop(0, `rgba(255,255,220,${0.55 * L})`); gr.addColorStop(0.35, `rgba(255,${140 + 80 * L | 0},0,${0.45 * L})`); gr.addColorStop(1, 'rgba(255,40,0,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(p.x, p.y, rad, 0, 7); g.fill(); } };
  tick(); }

// ---------- LORD OF THE GULF scene (Dec 11 2026): the god lives and breathes, bubbles rise between the reels, sun rays move through the water ----------
if (!LOBBY && CFG.id === 'gulf') (function gulfScene() {
  document.body.insertAdjacentHTML('afterbegin', '<div id="grays"><i></i><i></i><i></i><i></i><i></i></div><canvas id="ggod"></canvas><canvas id="gbub"></canvas>');
  const god = new Image(); god.src = 'art/gulf_god.webp'; const cv = $('ggod'), g = cv.getContext('2d'), bc = $('gbub'), b = bc.getContext('2d');
  let act = 0, actT = 0, glow = 0; window.gulfAct = (kind) => { act = kind; actT = performance.now(); }; // 'win' raises him, 'strike' fires the trident
  const bubs = []; const spawn = (x, y, s) => bubs.push({ x, y, r: s * (0.6 + Math.random()), vy: 0.35 + Math.random() * 0.5, ph: Math.random() * 6, w: 0.4 + Math.random() * 0.8 });
  function frame(now) { requestAnimationFrame(frame); if (document.hidden) return; const d = Math.min(2, devicePixelRatio || 1), W = innerWidth, H = innerHeight;
    // god: canvas strip warp (breathing + water sway, stronger in hair, beard and cape), anchored at his feet
    if (god.complete && god.naturalWidth) { const wide = W > H * 1.05, gh = wide ? H * 0.92 : Math.min(H * 0.46, W * 1.0), gw = gh * god.naturalWidth / god.naturalHeight;
      cv.style.width = gw + 'px'; cv.style.height = gh + 'px'; const cw = Math.round(gw * d), ch = Math.round(gh * d); if (cv.width !== cw + 40 * d) { cv.width = cw + 40 * d; cv.height = ch; } cv.style.width = (gw + 40) + 'px';
      g.clearRect(0, 0, cv.width, cv.height); const t = now / 1000, k = act && now - actT < 1400 ? Math.sin((now - actT) / 1400 * Math.PI) : 0; if (act && now - actT >= 1400) act = 0;
      const S = 90, sh = god.naturalHeight / S, dh = ch / S, breathe = 1 + 0.006 * Math.sin(t * 1.6), lift = k * 0.012;
      for (let i = 0; i < S; i++) { const y = i / S; // 0 = top of head, 1 = feet
        const free = 1 - y; // the higher, the freer it moves
        let dx = Math.sin(t * 0.9 + y * 2.2) * 4 * free * free; // whole-body sway, none at the feet
        if (y > 0.06 && y < 0.34) dx += Math.sin(t * 2.3 + y * 18) * 2.2; // hair and beard drift in the current
        if (y > 0.25) dx += Math.sin(t * 1.4 + y * 7) * 3.2 * (y - 0.25); // cape hem and robe flow
        const sy = ch - (ch - i * dh) * (breathe + lift); // breathe/lift from the feet up
        g.drawImage(god, 0, i * sh, god.naturalWidth, sh + 1, 20 * d + dx * d, sy, cw, dh * (breathe + lift) + 1); }
      // trident glow at its tips (left side of the art), pulses; flares on wins and strikes
      glow = 0.35 + 0.15 * Math.sin(t * 2.2) + k * 0.9; const tx = 20 * d + cw * 0.17, ty = ch * 0.05 * (1 - lift * 2); const gr = g.createRadialGradient(tx, ty, 0, tx, ty, cw * 0.28);
      gr.addColorStop(0, `rgba(190,255,255,${glow})`); gr.addColorStop(0.35, `rgba(80,220,255,${glow * 0.45})`); gr.addColorStop(1, 'rgba(0,120,255,0)'); g.globalCompositeOperation = 'lighter'; g.fillStyle = gr; g.fillRect(0, 0, cv.width, ch * 0.4); g.globalCompositeOperation = 'source-over'; }
    // bubbles: columns between the reels (like the cabinet) + a few drifting through the scene
    if (bc.width !== W * d) { bc.width = W * d; bc.height = H * d; } b.setTransform(d, 0, 0, d, 0, 0); b.clearRect(0, 0, W, H);
    const R = $('reels'); if (R) { const rr = R.getBoundingClientRect(), cw2 = rr.width / NC; for (let c = 1; c < NC; c++) if (Math.random() < 0.16) spawn(rr.left + c * cw2 + (Math.random() - 0.5) * 6, rr.bottom, 2.6); }
    if (Math.random() < 0.05) spawn(Math.random() * W, H + 10, 4);
    for (let i = bubs.length - 1; i >= 0; i--) { const p = bubs[i]; p.y -= p.vy * (1 + p.r * 0.08); p.ph += 0.05; const x = p.x + Math.sin(p.ph) * p.w * 2.2; if (p.y < -20) { bubs.splice(i, 1); continue; }
      b.beginPath(); b.arc(x, p.y, p.r, 0, 7); b.fillStyle = 'rgba(200,240,255,0.10)'; b.fill(); b.lineWidth = 1; b.strokeStyle = 'rgba(220,250,255,0.55)'; b.stroke();
      b.beginPath(); b.arc(x - p.r * 0.35, p.y - p.r * 0.35, p.r * 0.28, 0, 7); b.fillStyle = 'rgba(255,255,255,0.8)'; b.fill(); }
    if (bubs.length > 260) bubs.splice(0, bubs.length - 260); }
  requestAnimationFrame(frame);
  // free games: the god strikes before reels turn wild (lightning from his trident to each struck reel)
  const _tall = tallWilds; tallWilds = async function (list, keep) { if (list && list.length && !keep) { await gulfStrike(list); } return _tall(list, keep); };
  async function gulfStrike(cols) { gulfAct('strike'); I.gong && I.gong(N(45), ac().currentTime, 0.05, 1.6); const cvR = cv.getBoundingClientRect(), sx = cvR.left + cvR.width * 0.2, sy = cvR.top + cvR.height * 0.05;
    const ov = document.createElement('canvas'), d = Math.min(2, devicePixelRatio || 1); ov.id = 'gbolt'; ov.width = innerWidth * d; ov.height = innerHeight * d; document.body.appendChild(ov); const o = ov.getContext('2d'); o.scale(d, d);
    for (let f = 0; f < 9; f++) { o.clearRect(0, 0, innerWidth, innerHeight); for (const c of cols) { const r = reels[c].parentElement.getBoundingClientRect(), ex = r.left + r.width / 2, ey = r.top + r.height / 2;
        o.beginPath(); o.moveTo(sx, sy); let x = sx, y = sy; for (let k = 1; k <= 12; k++) { const tt = k / 12; x = sx + (ex - sx) * tt + (Math.random() - 0.5) * 34 * (1 - tt * 0.6); y = sy + (ey - sy) * tt + (Math.random() - 0.5) * 16; o.lineTo(x, y); }
        o.strokeStyle = 'rgba(160,240,255,.95)'; o.lineWidth = 3.5; o.shadowColor = '#5ff'; o.shadowBlur = 22; o.stroke(); o.lineWidth = 1.2; o.strokeStyle = '#fff'; o.stroke(); }
      if (f % 3 === 0) tone(90 + Math.random() * 60, 0.2, 'sawtooth', 0.05); await sleep(55); }
    o.clearRect(0, 0, innerWidth, innerHeight); ov.remove(); document.body.classList.add('gflash'); setTimeout(() => document.body.classList.remove('gflash'), 260); }
})();

// ---------- RIO BLAZE FIREBALL layout (Dec 11 2026 night, Steve: "you made it just like the others we have. make it like this and the bonus like this" - his two machine videos) ----------
// Stacked jackpot plaques on top (GRAND across, MAJOR across, MINOR + MINI side by side), the logo over the sky, a "6 fireballs" strip, 5x4 open reels on a
// warm plaza backdrop, fire orbs with their values; bonus board grows to 8 rows with "N MORE TO UNLOCK" rows, empty spots keep spinning, a WINNER plaque.
if (!LOBBY && CFG.fl) { document.body.classList.add('fl'); const jp = $('jp'), lg = $('logo'); lg.parentNode.insertBefore(jp, lg);
  lg.insertAdjacentHTML('afterend', '<div id="flmsg"><b>6</b><img src="art/rb_ball.webp" alt=""><span>START THE FIREBALL BONUS!</span></div>');
  document.querySelectorAll('.dlines').forEach(e => e.remove()); }
async function flWinner(total) { const d = document.createElement('div'); d.id = 'flwin'; d.innerHTML = `<b>WINNER</b><div id="flwinv">${fmt(0)}</div>`; document.body.appendChild(d);
  await sleep(50); d.classList.add('on'); await rollTo($('flwinv'), 0, total, 1600); tone(880, 0.3, 'triangle', 0.06); await sleep(1800); d.classList.remove('on'); await sleep(350); d.remove(); }

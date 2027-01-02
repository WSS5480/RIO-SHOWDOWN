# START HERE — Casino & games session handoff (written Dec 11 2026, 7:00 PM CT)

This block is the newest and wins over anything older in this file. Read it fully before touching code.
The same block sits at the top of HANDOFF.md in both repos: RIO-SHOWDOWN (site) and LONE-STAR-LINKS (games server).

## 2026-12-27 — golf_site: golfer from photo handles shade, bald heads and white beards. Built from LONE-STAR-LINKS main.

## 2026-12-27 — golf_site: golfers look more like the photo (cap, sunglasses, skin tone, fuller face). Built from LONE-STAR-LINKS main.

## 2026-12-27 — golf_site: whole beards, words fit their buttons, SAVE always on screen in MY GOLFER. Built from LONE-STAR-LINKS main.

## 2026-12-27 — golf_site: players' own golfers from a photo (MY GOLFER in the profile; golf_site/face is the face finder, loaded only when a photo is added). Built from LONE-STAR-LINKS main.

## 2026-12-27 — golf_site: new realistic golfer (draped clothes, real shoes, better posture). Built from LONE-STAR-LINKS main.

## A. Who and how
- Steve (Walter Steven Smith) dictates by voice on his phone; terse. Replies phone-length, answer first, numbered items he can answer by number.
- The session holder is the manager AND coder for: Frontier Casino slots, Rio Fireball roulette, Buzz Bites, Golf (Lone Star Links), Hold the Fort, Rio Showdown. Only spawn agents for big jobs (credit burn); all agents on Opus 5.5.
- "Always ship updates" (Dec 6 + Dec 11): ship as soon as checks pass, then tell him. This replaces the older "wait for ship it" lines further down in this file.
- Update HANDOFF.md in the same commit as every change (date, his words, what changed, why).
- Keep working when he interjects unless he says "stop".
- Include the Canva "Open generated image" links for any images generated in a turn.
- End EVERY reply with these links:
  Rio Blaze Fireball https://rio-showdown.onrender.com/slots/play.html?g=blaze
  Dragon of the Rio https://rio-showdown.onrender.com/slots/play.html?g=dragon
  Lord of the Gulf https://rio-showdown.onrender.com/slots/play.html?g=gulf
  Rio Firecrackers https://rio-showdown.onrender.com/slots/play.html?g=fire
  Frontier Roulette https://rio-showdown.onrender.com/slots/roulette.html
  Frontier Casino https://rio-showdown.onrender.com/slots/
  Buzz Bites https://rio-showdown.onrender.com/bees/
  Golf https://rio-showdown.onrender.com/golf/
  Hold the Fort https://rio-showdown.onrender.com/fort/
  Rio Showdown https://rio-showdown.onrender.com
  Golf repo https://github.com/WSS5480/LONE-STAR-LINKS
  My Apps https://my-apps-management.onrender.com/
  Dev Billing https://dev-billing.onrender.com

## B. Hard rules (never break)
1. Never use real game names, logos or art: Golden Tee, Rampart, PopStroke, Buffalo / Buffalo Wilds, Offshore Angler, Hungry Bees, Dragon Emperor, Ultimate Fast Cash, Lightning Link, Crazy Chickens, Ultimate Fire Link, Fireball Roulette (Evolution), Gods of Olympus. Our names only: Stampede Gold, Mustang Wilds, RGV Sunset Ridge, Padre Reef Reels, Dragon of the Rio, Rio Firecrackers, Rio Blaze Fireball, Rio Fireball (roulette), Lord of the Gulf, Buzz Bites, Frontier Craps. New names go on the attorney list for David Solis.
2. Never show secrets in chat: the Scenario key (lives only at C:\Users\steve\Documents\Rio Showdown Art\scenario-key.txt), DATABASE_URL, CASINO_KEY / APP_SECRET_CASINO.
3. Cash play stays OFF until the owner switch is on. Free credits / share & earn are credited, never "won".
4. PC access: only the granted folder (Documents\Rio Showdown Art). Downloads on his PC need his OK (he approved art downloads, "1a and 1b").
5. Flag for David: skill vs chance (roulette = chance + skill move; bonuses pay with no move), "Rio Fireball" being close to Evolution's "Fireball Roulette", Cash App terms.
6. Game standards list (section "Standards for every game build" below): own look per game, Canva art, Vegas-quality bonuses, own music, shared Rio Link jackpots, skill move on every regular win, phone + PIN, full-screen phone layout, payouts explained.

## C. Where things live
- Site repo RIO-SHOWDOWN (github.com/WSS5480/RIO-SHOWDOWN), Render static site srv-dcaej7t9el5s739537jg.
  Working copy of the slot files: /home/claude/slots/site (slots.js, play.html, roulette.html, roulette.js, index.html, art/). Ship = copy changed files into slots_site/ (art into slots_site/art/) of a clone (/tmp/rio-ship), run `node build.js`, commit, push main.
- Games server repo LONE-STAR-LINKS (/home/claude/lone-star-links, code in server/), Render web service srv-dcb1is2vcj2c73bmkg20. Push: `git -c push.negotiate=true push -q origin HEAD:main`. Run `npm test` in server/ first (last run: all suites pass, 0 failed).
- Render workspace tea-d9vtr0u1egvs73fd7de0. Verify each ship with Render list_deploys (status live, right commit).
- Commit trailer:
  Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
  Claude-Session: https://claude.ai/code/session_01GQBUzUWaVYmdwXpRLQC3PS

## D. How the casino is built
- One page per slot: play.html?g=<id> driven by GAMES config in slots.js (art, rows, help, theme). Server math in server/casino-engine.js (makeGame for ways games, makeDragon for line + hold & spin games), routes in server/casino.js, roulette in server/casino-roulette.js.
- Rows (checked against the real machines Dec 11): Stampede / Mustang / Ridge 5x4 (1,024 ways); Rio Blaze Fireball 5x4, 50 lines, bonus board grows to 8 rows (unlock at 10/14/18/22 fireballs); Dragon, Firecrackers 5x3, 50 lines; Lord of the Gulf 5x3, 243 ways; Padre Reef 3x3, 5 lines.
- Payback: KTABS in casino.js, rows [k, perfect-skill RTP, no-skill RTP]; k read at setting − 0.015 − LINK_COST. Re-simulate after any pay / weight change.
- Shared panel template on every game: MENU | CREDIT | WIN | BET | BET CHANGE, AUTO + SPIN (body.dcab block, showMenu/showBetPick).
- Rio Link jackpots shared by all slots (GRAND/MAJOR/MINOR/MINI).
- Layout: fitApp() grows reels into spare height (--rh); Blaze uses flFit() + real cell height in cellH() so exactly 4 rows show on every screen (fixed Dec 11 after his tablet screenshot).

## E. Art pipeline (read before making art)
- Scenario is OUT of credits (1496/1500) — gen.ps1 returns 429. Needs a plan top-up if he wants it.
- Canva generate-image gives 200px previews only. Full size: scratch Canva design DAHdd-wVVqA (58+ pages): read-design open_transaction → edit-design add_page → read design_content for new page ids → insert_fill per page → commit → export-design png → write `name|url` lines to $HOME/mnt/Rio Showdown Art/dl.txt with device_bash → run C:\Users\steve\Documents\Rio Showdown Art\dl.ps1 via desktop-commander start_process (saves cv_<name>.png, skips existing) → device_stage_files → /mnt/user-data/uploads/Rio Showdown Art/cv_*.png → process with /tmp/art2/proc.py / proc2.py (PIL: 512px webp symbols, bg resize, lum / flood key).
- Canva create-design (AI) has a quota and misspells logo text; generate-image has cooldowns.

## F. Local testing
- Site: `setsid nohup python3 -m http.server 8765` in /home/claude/slots/site. Forced server wrappers on :8899: /tmp/forcedF.js (blaze bonus), /tmp/forcedG.js (gulf), /tmp/forcedR.js (roulette). Pages read window.__API.
- Playwright: `NODE_PATH=$(npm root -g) node <script>`. Scripts: /tmp/fl1.js (blaze bonus), /tmp/fk2.js, /tmp/fk3.js, /tmp/fk4.js (firecrackers screens; fill is out of FULL 63), /tmp/gl1.js, /tmp/rt1.js, /tmp/fe2e.js.
- Always check phone 393x852 AND wide/tablet 1146x808 (he plays on both). The /tmp files and servers vanish when the cloud box restarts; restart servers before testing.

## G. Where today ended (Dec 11 2026, ~7 PM CT)
- Rio Blaze Fireball: rebuilt to his video (plaques, open 5x4 reels, growing 8-row fireball board, WINNER plaque); reel window fixed to 4 full rows on every screen. Live.
- Rio Firecrackers, from his video ScreenRecording_12-11-2026_14-53-44_1.mp4 in uploads: red cabinet + page, big GRAND/MAJOR plaques, four tall strings (fkSVG in slots.js: braided glossy cracker tubes in the string color, round gold medallion + dragon head, colored light beam behind). Fill = sparkles lighting from the TOP down; full = white-hot sparks + ACTIVE. Fire burns only at the fuse end (bottom) of each string — he rejected fire climbing upward ("starts and burns upward") and then "Now just no fire" when it was removed, so it is back at the bottom only. Live at commit 3a22f6d.
  His last screenshot (IMG_7940, tablet) showed strings shrunk during the skill round; head/medallion now scale by vh too. Re-check on a tablet during a skill move.
- Live commits: site 3a22f6d, games server 5d5df58.

- 7:25 PM CT, Steve: "In the firecracker bonus the three rolls. Nothing rolls through the empty spots. Just blank. Look up the game." Real hold & spin respins every open spot as its own reel (coins + blanks). New cellSpin() in slots.js: during each bonus spin every empty spot rolls a strip of coins/jackpots/blanks (65% coins), spots stop reel by reel, a new coin lands as its spot stops. Used for all non-growing hold boards (Firecrackers, Dragon); Blaze keeps its own ghost spin. CSS .hc.rolling/.rstrip/@keyframes rroll in play.html. Checked phone 393x852 + tablet 1146x808.
- 7:05 PM CT, Steve: "Nothing is burnt." The fire now burns DOWN each string from the medallion: crackers it has passed are charred (dark, split, glowing orange embers), crackers below are still new in the string color, flames sit at the burn line (fkSVG data-front / data-vh; fireLoop places flames there). Full string = all burnt with embers + ACTIVE sparks. Resets after the bonus.

- 7:10 PM CT, Steve: "The firecracker start from the bottom to the top. Once all burnt to the top starts the bonus." Strings burn from the BOTTOM up; a string burnt to the top starts the Firecracker Hold & Spin (server change in LONE-STAR-LINKS, FULL 120, banner "BURNT TO THE TOP!"). Flames fixed for scaled pages (fireLoop maps screen rects by the #fstr scale). Help text updated.

- Dec 12 2026 4:20 PM CT, Steve: "Payout details pop up behind the bottom console on the games." The win breakdown (up to 3 lines) overflowed the one-line #msg strip under the reels into the MENU/CREDIT console. msg() now shows a multi-line breakdown as a card (#wdet) over the bottom of the reels on cabinet games (6 s, cleared by the next message); the strip keeps line 1 and never wraps.

- Dec 12 2026 4:30 PM CT: Stampede Gold arrow "nothing worked" — a server restart lost his skill round (fixed on the server: rounds kept in Postgres). Site: tryMove() now closes the round with "That win timed out on the server — spin again." (or a no-signal message) when /casino/skill answers with an error, instead of buzzing wrong-way until the timer ran out.

- Dec 12 2026 4:35 PM CT, Steve (Padre Reef screenshot): "Will it move to win." It would have (the hidden BAR made a diagonal), but the 22px peek row only showed the empty top of the BAR tile, so it looked blank. During the skill round (#cab.nudge) the peek rows now open to 46px so the symbol a move brings in is visible; normal 22px otherwise.

- Dec 12 2026 4:36 PM CT: Steve's Padre Reef BIG WIN screenshot showed the win-lines card (#wdet) bleeding through the BIG WIN screen under "tap to skip". winStages() now hides #wdet when it starts.

- Dec 12 2026 4:40 PM CT, Steve: "In the bigwins the fish bubbles go left to right. So the fish are going backwards." The mahi runner art faces left; body.g-reef .runner now uses `scale: -1 1` (separate from the run animation's transform) so the fish swim head first.

- Dec 13 2026 1:20 AM CT: golf online "Waiting for <name>" view replaced with a real spectator camera (watchCam in LONE-STAR-LINKS src/main.js); dist copied to golf_site.

- Dec 13 2026 2:05 AM CT: golf GAMES PLAYED history shipped (title screen button; see LONE-STAR-LINKS HANDOFF); dist copied to golf_site.

- Dec 13 2026 3:00 AM CT: Stampede Gold growing reels (see LONE-STAR-LINKS HANDOFF for the math). Client: tile('ARROW') is our own drawn gold GROW arrow; spinTo/slide use each reel's own row count (--rows set on the .reel, cells shrink); #rise meter (pips + height) and #ways counter over the reels; riseShow() flies arrows to the meter and regrow() adds rows at the top; runIntro() = STAMPEDE RUN herd + banner, reels to 8, then back to 4; riseLoad() reads /casino/rise on page open. Stampede symbols use background-size: contain so tall reels don't squash them. Help text and lobby blurb updated.

- Dec 13 2026 11:50 AM CT, Steve: "Whole screen should grow up. Not just smaller" — Stampede growing reels no longer shrink symbols inside a fixed window. riseLayout(): every cell is the same height (--ch); the #reels window grows to tallest-reel x cell, using the screen room the 4-row game had (never smaller on screen); body.tallr collapses the logo and hides the peek rows so the window grows up into that space; shorter reels get a dark striped .lock cover on top. Symbols only shrink when the screen runs out (phone at 8 rows: ~37px vs ~60px). Also resumeRound(): a spin answered 409 with an open round puts that round back on the reels to collect (Steve: "Stuck saying finish move. Nothing to move").

- Dec 13 2026 1:30 PM CT, Steve: "Create an awesome icon for the app" — new Frontier Casino home-screen icon (slots_site/icon-192.png, icon-512.png): bison in a riveted gold medallion on a red sunburst, red ribbon "FRONTIER" (Rye font) and "CASINO" (Ultra font) with gold stars. Drawn in code with cairo from our own bison art; 1024 master was sent to Steve. Phones keep the old icon until the app is removed and added to the home screen again.

- Dec 13 2026 3:30 PM CT, Steve: "This just expanded. Look at the real game. Make it right." Stampede Gold client: the screen is always laid out for the top height (RMAX 7, no jumping); the 4-row window sits at the bottom with a gold line, open sky above with the logo (dimmed); reels 2-4 grow UP into the sky (dashed empty slots show room left; grown cells get a solid back); #rise is now the top line of prize plaques over reels 2-4 (STAMPEDE / FREE GAMES / BIG STAMPEDE) with pips. topsShow(): reel glows, plaque flashes, cash prizes run the herd with the amount, then only that reel drops to 4; FREE GAMES play with the reels as tall as they are, then riseLoad() syncs heights. Help and lobby text updated.

- Dec 13 2026 3:35 PM CT, Steve: "Fix the icon not downloading." Cause: .gitignore has *.png, so slots_site/icon-192.png / icon-512.png were never committed and /slots/icon-*.png was a 404 on the live site (the old icon too). Fix: force-added them (git add -f) plus a 180x180 slots_site/apple-touch-icon.png; pages link apple-touch-icon (sizes 180x180) and icon with ?v=2; manifest icons ?v=2 with separate any / maskable entries. ANY new png in a *_site folder needs git add -f.

- Dec 13 2026 5:50 PM CT: golf_site rebuilt from LONE-STAR-LINKS — one tap from a game alert into the game, and a BACK TO <game> button on the golf title screen (see that repo's HANDOFF).

- Dec 13 2026 8:30 PM CT: golf_site rebuilt — golf SIGN IN with the Frontier Casino phone + PIN keeps the golf profile on the server (see LONE-STAR-LINKS HANDOFF).

- Dec 13 2026 9:50 PM CT: golf_site rebuilt — Back buttons on the final card and scorecard, Back always above any sheet (see LONE-STAR-LINKS HANDOFF).

- Dec 13 2026 10:15 PM CT: golf_site rebuilt — cancel / leave / delete games from My Games, delete from Games Played (see LONE-STAR-LINKS HANDOFF).

- Dec 14 2026 2:30 PM CT: FRONTIER 21 BLACKJACK — slots_site/blackjack.html + blackjack.js (table page; dealer, shoe and money are on the games server /casino/bj, see LONE-STAR-LINKS HANDOFF), lobby tile in slots.js with art/bj_tile.webp (drawn in code). Page: 3 seats with Perfect Pairs / 21+3 spots, chips $1/$5/$25/$100, REBET / x2, HIT STAND DOUBLE SPLIT SURRENDER, insurance / even money, cards fly from the shoe, hole card flips, split hands shrink to share a seat, rules printed on the felt from the server, coach (bulb hint + check per move), count trainer, stats, deal speed, sound, Check the shoe (SHA-256 seal verified in the browser). DEAL stays locked until a result finishes; any 409 resyncs the table from the server.

- Dec 14 2026 4:45 PM CT, Steve: "layout is weak... use your tools", "canva or others", "i need this multiplayer also like golf but up to 6 players". Blackjack table redone on Canva art (art/bj_table.webp, generated in Canva, exported and saved via Steve's PC to Documents\Rio Showdown Art\bj_table_canva.jpg): a 9:16 #stage sized to the phone, everything placed in % of the art (felt edge measured as an ellipse c=(50%,22%) r=(72%,48.7%)); seats on the curve (3 solo, 6 at a table), felt print drawn as SVG text on arcs (Rye "Frontier 21", Oswald rules), fonts/rye.woff2 + oswald600.woff2. Tables: MENU > Play with friends (open a table / join by code), Invite friends (share link blackjack.html?table=CODE), seats show name plates, turn clock, results; polls /casino/bjt each second.

## H. Open items (numbered for Steve)
1. Firecrackers symbols still sit on purple tiles (old art). His video has red tiles + panda/fan/bell/coin symbols. Needs new Canva full-size art (our own designs) when credits allow: fk_lion, fk_drum, fk_fan, fk_coins, fk_wild, fk_coin, fkL_A/K/Q/J/T, fk_bg, fk_bgw.
2. Firecrackers bonus board: video shows ZONE-colored tiles with coins and "POSITIONS FILLED / SPIN REMAINING" bar — compare ours to frames 70–110 s and match.
3. His answer still needed on free-credit cash-out rules: 1 leave as is / 2 play-through / 3 play money only.
4. Earlier unanswered: golf short putts, next golf course, Buzz Bites extras, rotate the Scenario key, attorney list review with David.
5. Scenario credits top-up if he wants option 1a art.

# HANDOFF — Warlords (working title) — standalone live strategy game

Written Dec 5 2026 by the session that built Oddable's Head-to-Head and The Betters Club.
Build 1 (bot play, one phone, no server) exists. This file is the approved spec and the rules for building it.
Keep this file in the repo root and update it in the same commit as every change.


## Standards for every game build (Steve, Dec 11 2026: "Remember all of this for future game builds")
1. Each game has its own look: colors, cabinet, layout, logo. Never "too alike".
2. Canva art: themed main symbols, themed card letters (never plain text), real-looking objects, a phone background plus a wide one for computers.
3. Vegas-quality bonuses (fiery hold & spin, wheels, big-win stages) with real animation (lines that move, fish that swim).
4. Its own matching music and sound effects (THEMES in slots.js), with music / sound-effects on-off in Settings.
5. Shared Rio Link progressive jackpots in every slot game (GRAND/MAJOR/MINOR/MINI), several ways to win incl. the Jackpot Wheel.
6. Skill rule: every regular win needs a reel move; name the exact reel and show the winning direction; bonuses pay without a move.
7. Phone + PIN login for using one account on several devices.
8. Free credits and share & earn bonuses kept apart from winnings (credited, never won).
9. Use the whole phone: full width (a hair off the sides) and the full height (fitApp roomy + --rh + gaps); nothing cramped at the top.
10. Explain the payouts in every game. Always ship updates once checks pass.

## 1. Start here: how Steve works

- Steve (owner) is terse and usually dictates by voice on his phone. Keep replies phone-length, answer first.
- To-do lists are numbered so he can reply by number, with tappable links and step-by-step instructions.
- Render settings: give the exact environment variable name, and each value in its own copy box with no stray spaces.
- When he interjects while you work, keep working unless he says "stop".
- The session holder is the manager. The manager hires the coders and reviewers and swaps them out itself. All agents run on Opus 5.5. Watch credit burn: don't spawn agents for small jobs.
- Nothing goes to the live branch without Steve saying "ship it" in that turn. Work on a branch, show him, then ship.
- When the session gets long, write this file up to date and hand off to a fresh session.
- UI rules for every app he owns: wrapped cards and pickers, never sideways-scrolling tables; table headers line up with their columns (numbers right, text left); every summary number or tile drills down to its detail with a back button.
- End every reply with the game link (once it exists), My Apps https://my-apps-management.onrender.com/ and Dev Billing https://dev-billing.onrender.com

## 2. What Steve decided (date, decision, reason)

- build.js installPing adds an appinstalled reporter to every game page (Rio Showdown, Hold the Fort, Golf, Buzz Bites, casino). Dec 11 2026 3:00 PM CT — Steve: "My apps I need notifications of any transactions there from downloads to cashapp payments." The games server now reports to My Apps (POST /api/v1/casino-event, header x-casino-key = CASINO_KEY / APP_SECRET_CASINO; MYAPPS_URL env, defaults to my-apps-management.onrender.com on Render, off in tests): new player, play buy-in / cash-out, home-screen install (any game page, one per address per day, via /casino/installed), new cash account + first deposit, Cash App deposit started, deposit credited, payout requested, payout paid, jackpot won, share & earn bonus, money the owner added. Fire-and-forget. Test: server/casino-alerts.test.js.
- Dec 11 2026 3:55 PM CT — Steve: "need pulldown refresh. also need download options." Casino lobby and every game: pull down from the top 30% of the screen (not on the reels, buttons, or open screens) shows a round refresh badge and reloads past 110px — works in the home-screen app. Settings has Refresh and Download the app; the lobby always shows "Download the app" unless already installed. Download uses the browser install prompt when offered, otherwise step-by-step for iPhone / Android / computer.
- Dec 11 2026 3:45 PM CT — Steve: "no fire...." Rio Firecrackers now always burns: a row of flickering CSS flames (.fflames) along the base of the firecracker strings, flames up both sides of the cabinet (.fside), and every string fuse has a small flame + sparks (bigger and brighter when the string is ACTIVE).
- Dec 11 2026 3:45 PM CT — Steve: "The bonus notification was outside the screen" / "Need better view of firecrackers and fire." (1) Banners used the class gold, which is also the 26px falling-coin class, so the banner box was 26px wide and its text spilled off the left; banner() now maps gold to bgold, and banner titles wrap with a smaller clamp. (2) Firecracker strings are now drawn as sharp vector art (crackerSVG in slots.js: 9 pairs of crackers on a gold cord, lit from the bottom up in the string color, dark above); a full string flickers and shows a flame and sparks at its fuse (.fspk). The blurry stretched Canva string image is no longer used.
- Dec 11 2026 3:35 PM CT — Steve: "All are the same. Center." (circled TOTAL WIN) / "Add new logo look to the dragon like the others" / Firecrackers "Size off. Way too small". TOTAL BET and TOTAL WIN are centered in their boxes on every game; Dragon now uses a Canva logo (art/logo_dragon.webp) like the others; 3-row games (Dragon, Firecrackers) start with shorter, squarer reels (min(52vw, 30vh, 280px)) so the page fits the phone at full size before fitApp grows the reels; the firecracker strings are fatter (82% wide) and taller.
- Dec 11 2026 3:40 PM CT — Steve sent a video of a firecracker hold & spin game: "Build this one exactly the same with the fireworks and bonuses." Built RIO FIRECRACKERS (game id fire, /slots/play.html?g=fire) with our own names, art and numbers: 5x3, 50 lines, stacked Golden Lions, firework WILD. Four firecracker strings over the reels — TRIPLE (purple), BOOST (blue), DOUBLE (red), EXTRA (green): about 1 in 3 coins that land shoots a firework into a string (EXTRA fills fastest, TRIPLE slowest, FULL 22); a full string lights ACTIVE until the next bonus. 6+ coins = FIRECRACKER HOLD & SPIN on a 4-zone board (green 0,1,3,4 / blue 6,9,12,13 / red 7,10,11,14 / purple 2,5,8): TRIPLE purple coins x3, DOUBLE red coins x2, BOOST twice the coin rate in blue, EXTRA 4 spins instead of 3; strings reset after. String fill saved per player (table casino_fire, GET /casino/fire). Shared Rio Link jackpots on MINI/MINOR/MAJOR coins and the GRAND for a full board. KTAB fire from 800k-1M spin sims (base ~0.41k, bonus ~0.33, bonus about every 150 spins). Client: fireworks canvas (bursts, shots from coins to strings, bonus intro flash + show, big wins), zone-tinted bonus board, festival sound theme, Dragon-style cabinet in purple/red with a Canva logo; Canva art fk_*.webp, fkL_* letters, fk_str string, fk_bg/fk_bgw. Name for the attorney list: Rio Firecrackers (strings TRIPLE / BOOST / DOUBLE / EXTRA).
- Dec 11 2026 3:20 PM CT — Steve: "The dragon is the best cleanest. Use canva to clean up the others." Every slot game now uses the Dragon cabinet (body.dcab on all game pages): jackpot strip inside the cabinet, logo, one control bar (TOTAL BET -/+ | TOTAL WIN | big SPIN + AUTO). Each game keeps its own colors through CSS vars on body.g-<id>.dcab (stampede gold/brown + green SPIN, mustang silver/navy + blue SPIN, ridge rose/plum + pink SPIN, reef aqua/blue + orange SPIN) and a Canva logo (art/logo_<id>.webp, black keyed out; Dragon keeps its CSS plate). Line markers: Dragon 50, Reef 5; ways games have none and a thinner cabinet. placeWL() keeps the reef win lines on the reels.
- Dec 11 2026 2:35 PM CT — Steve: "Need sounds and music to match the games. All the same." Every game now has its own music + effects (THEMES in slots.js, Web Audio instruments I.pluck/steel/marimba/harp/harmonica/epiano/gong/drum, master bus with a light echo): Stampede western banjo + hoof drum, Mustang harmonica waltz, Ridge desert guitar with echo, Dragon zither + taiko + gong, Reef steel drum calypso with water plops and splashes, Lobby lounge piano. sThud/sWin/sTick/sRumble route to the theme (SFX). Music pauses when the app is hidden. Offline-rendered levels checked (no clipping).
- Dec 11 2026 2:25 PM CT — Steve: "make it the whole width of the phone, maybe just a hair off the side for maximum size." On phones (max-width 600px) #app side padding is 3px, the cabinet padding 5px (Dragon 6px/22px for its 50 markers), reel gaps 3px, and the reef win-line overlay #wl follows the new padding. All 5 slot games.
- Dec 11 2026 2:15 PM CT — Steve: "All look good except the reef. Change didn't land." The reef page was too tall for the roomy / bigger-reels step to kick in because of its 2-row pay table. The pay table now folds behind a "PAYS & JACKPOTS" button (#ptBtn, body.ptopen shows #pt; fitApp re-runs on toggle), so the reef reels grow like the other games.
- Dec 11 2026 2:05 PM CT — Steve: "Fishing bonus not real enough. Lines need to move and fish swim." / "Only the lobby changed" (game pages looked the same on his phone). (1) Cast the Lines rewritten as one requestAnimationFrame loop: lines are curved SVG paths that sway and sag, hooks bob; fish swim a wavy path with a tail wiggle (CSS fwig); a hooked fish bites, fights on a tight yellow line (fast wiggle, jerks) then is reeled up to the boat with the line following its mouth. (2) Reels now grow into spare screen height: reel/cell heights use var(--rh, old min()) and fitApp sets --rh (75% of the spare, capped near square so symbols do not stretch) before spreading the rest as gaps. (3) sw.js cache renamed frontier-v2 so phones drop the old cached pages.
- Dec 11 2026 1:45 PM CT — Steve: "Can you expand? Top too condensed" / "All games." fitApp now uses spare screen height on every slot game: it tries body.roomy (bigger jackpot meters + label, taller top buttons, more room above the title, roomier pay table, bigger Dragon cabinet meters) and keeps it only if the page still fits, then spreads what is left as #app gaps (8px up to 26px). #app is justify-content: space-evenly; #ctrl / #dbar no longer margin-top: auto (that put all the spare room in one gap above SPIN). Reef subtitle shortened to 5 LINES · RIO LINK JACKPOTS (it wrapped to 2 lines). Screens too short still scale down as before.
- Dec 11 2026 1:10 PM CT — Steve: "deduct the credit I give from the winnings so it is not counted as income." Free credits (My Apps "free credit" promos and share & earn bonuses, play and cash) were booked as player wins (won). They now go in a new column casino_players.credited, never in won. A one-time startup migration (guarded by the games_config row casino_creditfix) moved past owner-promo / referral-bonus amounts from won to credited. Totals and players carry credited; house = bet - won (games only); the cash never-negative room still subtracts credits (money given away). My Apps books show "Total won (games only)" and "Free credits given (not winnings)", per-player free credits. Player account screen shows a Free credits row and leaves it out of "You are +/-". Deposits the owner adds (kind deposit) stay in bought.
- Dec 11 2026 10:25 AM CT — Steve: "need pin login to use on different devices" and "these dont look like fish". (1) PLAY-MONEY PHONE + PIN: account screen has "Set phone + PIN to play on other devices" (POST /casino/pin {t, phone, pin}; phone unique among play accounts, PIN scrypt-hashed like cash); the join screen has "Already playing on another device? Sign in with phone + PIN" (POST /casino/login {phone, pin} returns the same token, so same account + balance; 6 wrong tries locks 15 min). Cash accounts already sign in with phone + PIN (Play for real cash > Sign in). Test: server/casino-pin.test.js. (2) Reef background: the CSS blob fish are gone; real Canva fish (x_red/x_mahi/x_trout) swim behind the cabinet, and wide screens get a new wide reef background f_bgw.webp (CFG.bgw) instead of the stretched blurry portrait one.
- Dec 11 2026 8:35 AM CT — Steve: "Need to show direction on the win." The skill round now tells the player the winning direction: the spin reply carries skill.dir, the banner says MOVE REEL n UP/DOWN, and only that arrow shows (big green, nudging that way). The player still has to make the move to collect. Earlier the same night both arrows were made identical (no hint); this replaces that.
- Dec 11 2026 2:25 AM CT — Steve: "Green arrows are always at the top and are incorrect half the time." The skill-round UP arrow rendered as a green emoji on phones while DOWN was plain, so it read like a hint. Both buttons are now the same plain style with white SVG triangles and the words UP / DOWN (no glyphs, no pulse). The player still picks the direction; nothing tells them which is right (that is the skill).
- Dec 11 2026 2:15 AM CT — Steve: "Reef bonus should be a boat with fishing lines catching fish as they swim by with $ amounts. Need progressive that all games have matching and can win. Spin the wheels and other progressive ways to win." / "Should all the main prizes be shared? All games?" (answered yes). RIO LINK: one set of GRAND/MAJOR/MINOR/MINI pools (seeds 1000/100/25/10 x bet) shared by all 5 slot games, play and cash kept apart; every bet feeds them (JP_RATE 1.5% total). Paid from reef jackpot lines (SONAR is now MINI, same 10x), hold & spin jackpot coins + full GRAND (stampede, dragon), Sunset Wheel MINOR/MAJOR, the new Rio Link JACKPOT WHEEL (any game, 1 in 1000 spins, always a jackpot), and gold fish in the new reef CAST THE LINES bonus (1 in 250 reef spins: 12 fish swim by with cash tags, 5 get hooked and reeled into the boat). k is read at setting - 0.015 - LINK_COST (0.0295) - FISH_COST (reef, ~0.098); reef KTAB got rows at k 24/27. Simulated totals: stampede 0.80/0.94, ridge 0.81/0.95, dragon 0.79/0.93, reef 0.80/0.94; mustang reads ~2-3% low in 150k-spin sims but its 400k sims swing ±2%, so it was left. Test: server/casino-link.test.js. Art: Canva fish x_red/x_trout/x_mahi/x_gold (background keyed out) + x_sea.webp. Flag for David: the jackpot wheel and fish bonus pay with no reel move (same as other bonuses).
- Dec 11 2026 1:40 AM CT — Steve: "The others?" Card letters were plain text; now themed Canva art per game: Stampede sL_A/K/Q/J/T/N (gold + tooled leather), Mustang mL_A..T (silver + turquoise), Ridge rL_A..T (purple/orange gem), Dragon dL_A..J (red lacquer, gold, jade). Mapped in each game img{} in slots.js (letters listed after the main symbols so lobby previews still show animals). Buzz Bites is 3D (three.js) so no Canva sprites there.
- Dec 11 2026 1:25 AM CT — Steve: "Use Canva on the other apps to improve". Padre Reef: all 10 symbols redrawn with Canva AI (f_*.webp, replacing the flat SVGs) + new underwater reef background f_bg2.webp. Sunset Ridge: new Canva sunset-ridge background r_bg2.webp (was SVG). Old SVGs left in art/ unused.
- Dec 11 2026 3:40 AM — Steve: Dragon "still looks too much like the rest". Dragon now has its own cabinet (body.dcab, block at the end of slots.js): gold-framed cabinet with the jackpot strip built into its top, red/gold DRAGON of the RIO logo plate, 50-line markers on both sides, navy reels with gold dividers, and one bottom bar (TOTAL BET -/+ | TOTAL WIN | big green rectangular SPIN + AUTO) mirroring the hidden #bet/#win.
- Dec 11 2026 3:20 AM — Slots: GAMES.dragon (play.html?g=dragon), art d_*.webp (Canva AI), red-lacquer theme body.g-dragon, stacked reels glow (.reel.stack), 4 jackpot meters, fireball hold & spin through holdShow (15 spots), lobby card added automatically.
- Dec 11 2026 2:45 AM — Reef paytable strip shows the new exact pays (CAP 100 ... BAR 2 per $1).
- Dec 11 2026 2:20 AM — Deposits work end to end (Steve: "Worked"). Cash App links cannot fill the note, so the button is "Copy code & open Cash App" again: it copies the FC code on tap, then opens the pay sheet; the player pastes the code in the note.
- Dec 11 2026 1:55 AM — Karaoke tip works on her phone; casino Cash App opened blank. Suspect: the casino runs as the installed home-screen app (standalone) or in the lobby frame, where location.href keeps the link inside our app window. Now: standalone/framed -> window.open(link, _blank) (hands off to Safari/Cash App); plain Safari -> karaoke way (fetch then location.href).
- Dec 11 2026 1:05 AM — Send screen: row 3 = short note code (FCxxxx) to type in the Cash App note; explains the odd cents.
- Dec 11 2026 12:55 AM — Steve showed the karaoke tip button opening Cash App with "Pay $5 to Rolando" filled in. The casino button now does exactly the same: tap -> fetch -> location.href = cash.app/$tag/amount, with no clipboard copy and no delay (either can stop iPhone from filling the amount). The DP- code is copied with the separate Copy buttons.
- Dec 11 2026 12:40 AM — "Not a cash account" on Add cash: cash money calls (/casino/cash/deposit|payout|mine) now always send the cash token (sg-tc) and GPS; a failed /casino/config no longer drops the player to play mode. Send screen says when a deposit is already waiting.
- Dec 11 2026 12:25 AM — Still opened the Cash App home on her iPhone. The Cash App navigation now waits 1.6 s after the tap (so the tap gesture has expired) before location.href, aiming for Safari to load the cash.app pay page with the amount instead of handing off to the app.
- Dec 11 2026 12:15 AM — Cash App deposit button now copies the code, waits for a server round trip, then sets location.href = cash.app/$tag/amount — the same way the karaoke move-up/tip buttons do it (Steve: "we nailed it before" in WSS5480/Karaoke index.html send()). A direct <a> tap opened the Cash App home screen without the amount.
- Dec 11 2026 12:05 AM — Steve: tapping Open Cash App on a player phone opened Cash App to its normal home screen (Cash App does not always honor the amount in the link). Deposit screen now lists the 3 steps with Copy buttons: amount, casino $cashtag, DP- code for the note; the button stays. Pending deposits in the player cash menu reopen this screen ("send now").
- Dec 10 2026 11:55 PM — Fix: cash sign-up checkboxes were 100% wide (the #modal input rule), pushing "I am 21 or older" / "I live in Texas" text outside the box on iPhone. .ck checkbox is now 24px with the text in a span beside it.
- Dec 10 2026 11:40 PM — BIG WIN / MEGA WIN / EPIC WIN stages (winStages in slots.js; Steve picked option 2): at 10x/25x/50x the bet the counter climbs, the title steps up (gold, then blue, then purple), light rays spin and coins pour harder each stage; tap to skip. Replaces the old 15x stampede show for regular and skill wins (jackpots still use stampede()).
- Dec 10 2026 11:30 PM — Deposit screen: one "Copy code & open Cash App" button (copies the DP- code, opens cash.app/$TAG/amount at the top level so the app hands off), plus Copy code / Copy $tag fallbacks and a warning when the casino Cash App is not set.
- Dec 10 2026 11:20 PM — Slots: "Share & earn" button in the player menu (play and cash) shows the player code, link, Share (phone share sheet) / Copy link, friends joined and earned; ?ref=CODE links are remembered and sent with play sign-up.
- Dec 10 2026 10:55 PM — Slots cash sign-up: QR/link ?join=CODE fills the sign-up code; form = code, name, phone, Cash App $cashtag, PIN, first deposit amount, 21+/Texas boxes, GPS; after sign-up the send-money screen shows the DP- code; sign-in = phone + PIN; payout goes only to the account Cash App (no tag field).
- Dec 10 2026 10:30 PM — Slots cash mode client: "Play for real cash (Texas)" in the player menu when the owner switch is on; phone + code sign-in with age/Texas checkboxes and GPS; CASH balance chip and ADD CASH button; deposit shows the DP- code + Open Cash App; cash out asks amount + $cashtag and shows the PO- code; tokens sg-t (play) / sg-tc (cash), sg-mode.
- Dec 10 2026 10:00 PM — Slots client for the skill rule: "WIN WAITING — MOVE REEL N" card; after the right move the full win is shown (showWins with s.wins) and paid; help, game and lobby footers explain "every regular win: move the right reel to collect". Reef paytable shows the x3 pays.
- Dec 10 2026 9:45 PM — Each buffalo-style game looks and plays differently: Stampede gold/fire + Coin Roundup + 4 jackpot meters; Mustang steel/electric blue, lightning flash when a wild reel grows, locked wild reels glow in free games; Ridge purple/rose gold + SUNSET WHEEL bonus (wheelShow in slots.js). Body class g-<id> drives the themes.
- Dec 10 2026 9:30 PM — Base game more dynamic (Steve picked option 1): coins that land in a regular spin burst into a spinning ring of fire with a whoosh; when 2 coins are showing, the remaining reels glow with flames, rumble and spin 1.9 s longer; 3+ coins flare before the Coin Roundup fireball.
- Dec 10 2026 9:35 PM — Coin Roundup upgraded from Steve's video of a social-casino hold & spin: flaming COIN ROUNDUP fireball intro (fireball()), player presses SPIN (green "3 FREE SPINS") or taps the reels for each respin (pressSpin(); AUTO continues on its own), gold coins in a spinning ring of fire, "N FREE SPINS REMAINING" plaque + COLLECTED badge, and GRAND/MAJOR/MINOR/MINI meters (1000/100/25/10x bet) on the 3 buffalo-style games.
- Dec 10 2026 9:00 PM — Lobby: wide screens (landscape phone, iPad, desktop) get a wider page with game cards 2 across (3 on very wide) and More Games 4 across. Steve sent a landscape screenshot where the lobby was a thin column pushed far down.
- Dec 10 2026 9:00 PM — Fix: fitApp() skipped on the lobby (it was shrinking the lobby to half size; Steve: "lobby sizing is odd"). Game pages still shrink to fit.
- Dec 10 2026 9:05 PM — Slots: fiery COIN ROUNDUP hold & spin (holdShow in slots.js) replaces free games on the 3 buffalo-style games; base coins show cash values; fitApp() shrinks the game page so SPIN/bet buttons always fit (Steve: "can't even see the buttons" on reef).
- Dec 10 2026 8:05 PM — Slots skill round names the reel to move (lit reel, "MOVE REEL N!"); others dimmed. Server side in LONE-STAR-LINKS. Free games rework waiting on Steve's video.
- Dec 5 2026 — A new game, NOT part of Oddable. Reason: he wants a second product to sell.
- Dec 5 2026 — A live strategy game that beats the top Apple strategy games by being fair. Reason: players hate pay-to-win, wait timers, fake ads, endless grind and playing with strangers.
- Dec 5 2026 — Option 3 "Warlords": build Siege Duel (real-time 1v1) first, then add the Turf map. Reason: playable fast, long-term hook later.
- Dec 5 2026 — Theme: Texas outlaws vs rangers (Wild West, RGV flavor).
- Dec 5 2026 — Name: not locked. He asked for proposals (see section 8). Use the working title until he picks.
- Dec 5 2026 — Build order: bot play first, then live 1v1, then ladder and friends.

## 3. Phase 1 spec — Siege Duel

**Match**
- Portrait arena, two lanes, a river (the Rio Grande) across the middle with two crossings.
- Each side: 2 corner towers (jail towers) and 1 king tower (the Courthouse for Rangers, the Hideout for Outlaws).
- 3 minutes. If tied on towers at the buzzer, 1 minute of overtime; first tower down wins. Still tied: lowest-health tower loses.
- Win: destroy the king tower, or hold more towers at the buzzer.

**Energy**
- Fills 1 point per second, cap 10. Twice as fast in the last minute and in overtime.
- Cards cost 2–8. A hand shows 4 cards, with the next card previewed. Deck of 8, cycles.

**Sides**
- Outlaws and Rangers are looks only (art, colors, voice lines). Stats are identical. A player picks a side as a cosmetic.

**18 launch cards (pick 8; Field Cannon and Artillery Barrage added in Build 2)** — every card unlocked and equal strength for everyone

Fighters:
1. Ranger (cost 3) — solid melee single unit
2. Riflemen (3) — two ranged shooters, fragile
3. Blacksmith (5) — slow, huge health, attacks buildings only
4. Bandits (2) — three fast weak melee
5. Vaqueros (4) — fast mounted charger, first hit double
6. Snake-Oil Doc (5) — ranged splash damage
7. Dynamiter (4) — lobs dynamite, splash, hits ground only
8. Sawbones (4) — heals friendly units around him, weak attack

Spells:
9. Powder Keg (4) — area blast, reduced damage to towers
10. Volley (3) — wide light damage, kills swarms
11. Blue Norther (4) — freezes everything in the area for 4 seconds

Buildings:
12. Gatling Gun (4) — ground-targeting turret, 30-second life
13. Watchtower (5) — long-range turret, hits anything, 35-second life
14. Saloon (6) — spawns a Bandit every few seconds for 40 seconds

Two more to round out 16:
15. Sharpshooter (5) — very long range, slow shots, single target
16. Stampede (6) — spell: a herd runs down one lane, damages and knocks back

Balance numbers are not set. Tune them by simulation (bot vs bot, thousands of matches) before Steve plays, the same way Football Duel was retuned.

**Ways to play**
1. Bots: easy, medium, hard. Build this first.
2. Friend challenge by link (and "Text the challenge" button, and a pop-up for the invited player that opens the match — Steve asked for both in Oddable).
3. Ranked ladder with random match. Seasons last 2 weeks, everyone restarts equal.

**Look and sound**
- Original cartoon characters. No copies of any existing game's art, names or characters.
- Hit, explosion and tower-collapse effects. Steve disliked Oddable's first football game for being too plain and too basic: make the action visible and lively from the first build.
- Announcer is "Bella": Kokoro TTS voice `af_bella` (kokoro-onnx, model files `kokoro-v1.0.onnx` and `voices-v1.0.bin`). Pre-render the lines to audio files ("Tower down!", "Overtime!", "Draw!", win and lose lines).

## 4. Phase 2 spec — Turf map

- A real map of the player's city (start with the RGV: McAllen, Mission, Edinburg, Pharr, Harlingen, Brownsville, South Padre) split into territories.
- Crews of friends claim a territory by winning duels there.
- Live war nights, a season leaderboard for who rules the map, reset every 2 weeks.

## 5. Money (never power)

- Free to play. Money buys looks only: tower skins, card art, victory emotes.
- $4.99 season pass with extra cosmetics and badges.
- Crew, bar and league tournaments, sold through My Apps.
- Subscriber sign-up must use Steve's one-subscriber-flow through the My Apps console (repo WSS5480/MY_APPS_MANAGEMENT, live branch `karaoke-bars`), the same as Oddable.
- No real-money wagering inside the game.

## 6. How to build it

- A web app that installs from a link (PWA), phone-first, portrait.
- Node server on Render, workspace MY APPS (tea-d9vtr0u1egvs73fd7de0), its own service and its own GitHub repo under WSS5480.
- The server runs the match (fixed tick, about 10 per second) and sends state over WebSocket. The phone only sends "play card X at spot Y" and draws what the server says. This stops cheating.
- The match engine is one pure module (no network, no clock of its own) so bots, simulation and tests all use the same code.
- Client draws on a canvas, interpolating between server ticks.
- Accounts: cell number + PIN, like Steve's other apps.
- Storage: its own database, not Oddable's `oddable_sync` table. Lesson from Dec 5: Oddable went down because bulk reads pulled a 34 MB table. Never read a whole table; read by id or by a narrow filter, and never store growing logs in the same table as player rows.
- Tests: an engine test file and a server test file from the first commit. Run them before every commit.
- On Render, a free web service sleeps; a live game needs a paid instance so matches don't drop.

## 7. Lessons from the Oddable games (same owner, same phone)

- Record demo videos with Playwright at 390x844 and scale up; Playwright records CSS pixels.
- Check every screen at phone width before showing Steve.
- Game links must open straight into the match for an invited player.
- After creating something (a group, a match), go straight to the next screen he needs; he reported it when the rules screen did not open by itself.
- Apple App Store later needs a native wrapper, an Apple Developer account ($99/yr) and Apple review. Not in Phase 1.

## 7b. What exists now (Build 1, Dec 5 2026)

- `game.js` — the match engine and the three bots. Pure (no DOM, clock or network), so the future server runs the same file.
- `game.test.js` — `node game.test.js`: 28 checks plus bot-vs-bot balance runs (300 hard-v-hard matches). Run before every commit.
- `app.html` — the phone screens: home, side picker, deck builder, match (canvas), result, record with drill-down, how to play.
- `snd/` + `voice.py` — Bella's announcer lines (Kokoro `af_bella`).
- `build.js` — `node build.js` writes `dist/index.html`, one self-contained file (engine + sounds inlined).
- `shot.js` — Playwright run at 390 px wide that plays a match and saves screenshots; look at them before showing Steve.
- Published for Steve to play as a Claude artifact titled "Rio Showdown" (working title, his pick still open).
- Changed from the spec: energy fills 1 point every 2 seconds (1 per second was too frantic on a phone); tower health 1,400 and king 2,500 after simulation; all units are ground units.
- Balance from the last run: sides 146–154, no draws, card win rates 40%–61% (Blacksmith highest, Sawbones lowest). About half of hard-v-hard matches reach overtime: consider more offense.
- Build 2 (Dec 5 2026, Steve: "add artillery, much better visual"): 18 cards now. Added Field Cannon (artillery unit, range 9.5, outranges towers, shell takes 0.7s to land) and Artillery Barrage (spell, six shells over two seconds). Thrown and fired shells are now real delayed hits in the engine (`s.pend`), so units can walk out from under them. Bots answer a cannon with fast units or a Powder Keg.
- Build 2 graphics: pre-rendered desert (textured sand, wagon-rut roads, river banks, plank bridges, cactus, rocks, barrels, fences, sunset light, vignette), stone-and-timber towers with roofs, lit windows, cracks, smoke and fire when hurt, and rubble left behind; outlined, shaded characters with walking legs, galloping horses and weapon recoil; glow explosions, sparks, smoke, flying debris, craters, shell trails, muzzle flashes, hit flashes, damage numbers, screen flash when a tower falls.
- Balance after Build 2: sides 147–153, card win rates 40%–57%, hard beats easy 76%.
- Build 3 (Dec 5 2026, Steve: "graphics need to be a lot more realistic", chose Canva art): painted realistic field, corner tower and fort, generated in Steve's Canva and built in from `art/` (inlined by `build.js`; the old drawn field and towers remain as the fallback when `ART` is empty). The river in the painting is wider, so the engine's `BANK` is now 2.2 and troops deploy from `RIVER ± EDGE` (2.6). Fighters are still the Build 2 drawn figures.
- How the art got here (the cloud workspace cannot download from Canva): generate with the Canva connector, open the media link in Steve's signed-in Chrome, have the page download the image, move it from Downloads to `Documents\Rio Showdown Art` on his PC (steveworkdt), stage that folder into the workspace. Canva only serves an 800 px copy this way.
- Canva limits hit Dec 5 2026: Steve's Canva image credits ran out after 7 images, and Canva's safety filter rejected both prompts for people holding guns (lawman with revolver, rifleman). Ask for unarmed figures and draw the weapons in code, or use another generator.
- Build 4 (Dec 5 2026, Steve: "soldiers need to be more realistic", "how do I deploy artillery"): painted top-down sprites from Canva for all 9 fighters, the cannon, the Gatling gun and the saloon (`art/*.webp`; the Watchtower reuses the tower art). `sprite()` in `app.html` draws them rotated to the unit's heading over a team-colored ring, with guns drawn on in code; the drawn `figure()` stays as the fallback. Units on the river are now held to the bridge width. The starting deck now includes Field Cannon and Artillery Barrage, and a saved Build 1–3 default deck is swapped for it once.
- Canva notes: only about 4 image jobs run at once (the fifth returns "exceeded your credit quota"; wait and retry). Unarmed figures pass the safety filter. Chrome blocks repeated automatic downloads from one site, so store each image in the page's IndexedDB and save them as one pack from a clicked button.
- Build 10 (Dec 6 2026, layer1-town-map branch): Scenario painted art swapped in. `build.js` inlines `art/town/*` as `t_*` and `art/units/*` as `u_*` (old Canva keys stay as fallback). Town = `t_street` painting with the eight buildings on its fenced lots (Fort at the head of the street, a Drill Yard on the spare lot), locked lots show the real building greyed with COMING SOON; the town scrolls on short phones. Map = `t_map` painting, pins hand-placed on its land (`MPIN`, image px) and nudged apart without entering the river or Gulf. Battle sprites use `u_*` (they face DOWN; cannon/Gatling barrels UP; `spr()` handles the turn; Bandits/Riflemen group art is cut into single figures via `CUTS`). Drill-downs added: map header -> territory list, pay banner -> land-pay list, town header timer -> that building, Army note -> unlocked / locked / can-upgrade lists, Bank/Sawmill rate -> resource. Pay banner warns before storage overflow (tap twice to collect anyway); first-win result shows the land pay settled. Hand cards show card level; Army header sticks; home TOWN tile ticks. dist is ~2.2 MB (painted art is ~1.2 MB raw).
- Not built yet: server, accounts, live 1v1, friend challenge, ladder, seasons, Turf map, payments.

## 7c. THE REAL GAME — approved plan (Steve, Dec 5 2026: "Too basic. Need a real game." then "All")

Steve's verdict on Build 8: a 3-minute battle plus a six-battle trail is a mini-game. He approved all three layers below. Build them in this order. Read sections 1, 7b and this one before starting.

**Rules that still hold:** nothing is ever bought for power (progress is earned by playing); phone-first; realistic painted look (Canva art, see the Canva notes in 7b); every screen drills down; nothing goes to `main` without "ship it" — `main` auto-deploys to https://rio-showdown.onrender.com.

### Layer 1 — The town and the map (build first)
1. **Town screen.** A painted frontier town the player owns. Buildings with levels 1–10: Fort (caps everything else), Barracks (soldier levels), Stables (riders), Foundry (cannon, Gatling), Saloon (recruits bandits and heroes), Sawmill, Ranch, Bank. Tap a building for its card: what it does, cost and time to upgrade, what the next level unlocks.
2. **Resources.** Gold, timber, cattle. Produced over real time by Bank, Sawmill and Ranch (capped by storage so it rewards checking in), and paid out as battle loot.
3. **Army progress.** Each card has a level (1–10) raised with resources at its building. Levels raise health and damage by a small step (about 6% a level) so skill still matters. New cards unlock from building levels instead of all 18 being open on day one.
4. **The map.** The Rio Grande Valley as a painted map with about 30 territories from Brownsville up to Rio Grande City (McAllen, Mission, Edinburg, Pharr, Harlingen, Weslaco, South Padre and so on). Each territory is a battle with its own enemy deck, modifiers (night, tough walls, fast enemy energy: the `newMatch` options already exist) and loot. Every fifth territory is a boss fort with a named outlaw. Held territories pay resources daily. The Trail's six battles become the first six territories.
5. **Coming back.** Daily reward, three daily tasks, a weekly event.
6. **Saving.** Player progress must live on a server, not only in the phone, so it survives a new phone: accounts by cell number + PIN (Steve's standard), one small JSON row per player read by id (never a whole-table read; see the Oddable lesson in section 6). This needs a web service and a database, which means a Render slot (the account is at its 25-service limit: ask Steve which service to retire or to upgrade the plan).

### Layer 2 — Deeper battles
1. **Heroes.** Named characters, one per deck, each with a power on a cooldown (for example a Ranger captain who rallies nearby soldiers, an outlaw boss who calls a dynamite wagon).
2. **More cards**, up to about 30, with separate Ranger and Outlaw soldier art (both sides share art today).
3. **Terrain that matters.** High ground adds range, cover cuts damage, a ford lets units cross away from the bridges.
4. **Weather.** Dust storm (short sight), rain (slow movement, damp powder), night.
5. **Walking animation.** Soldiers currently slide; needs two or three frames per figure.

### Layer 3 — Other people
1. Live 1v1 against a friend by link, then ranked matchmaking with two-week seasons. The engine in `game.js` is already pure so the server can run it; the server must be authoritative.
2. Crews (alliances) that hold map territories together, crew chat, war nights.
3. Needs a paid always-on Render web service with WebSockets.

### Suggested first session
Town screen with four buildings, the three resources, card levels, and the map with the first ten territories, saved on the phone only. Show Steve that before building accounts and the server.

## 7d. Phaser battle slice at /next (Dec 6 2026, branch `phaser-battle`, not shipped)

Steve on Build 10: "Don't see any improvement", picked option 1: rebuild the battle on a real engine. This is one battle only (no town/map), judged on motion and feel.
- `next/` -> `dist/next/` by `node build.js` (the game at `/` is untouched). Phaser 3.90 is vendored at `next/vendor/phaser.min.js` (tracked) and copied to `dist/next/`; no npm install is needed, so Render keeps plain `node build.js`. package.json has no dependencies.
- `game.js` stays the simulation (0.1 s tick). `next/battle.js` is the Phaser scene: steps the engine, interpolates at 60 fps, turns events into animation/particles/camera/sound; `next/anim.js` is the animation layer; `next/tex.js` draws particle/prop/card textures at boot; `next/sfx.js` is WebAudio + Bella lines (unlocked on first tap).
- Heroes in the engine: `opts.hero = [key|null, key|null]`, `Game.heroUse(s, side, x, y, ev)`, `Game.heroReady`, `Game.HEROES`. `rally` (Captain McNelly, 25 s cooldown, radius 3.5, +40% attack speed, +25% move for 6 s) and `wagon` (El Coyote's Dynamite Wagon, every 30 s, 1.5 s warning, rolls down a lane, 420 damage, 40% to towers). Bots use their hero in `botStep`. No hero passed = the exact same match (fingerprint test in game.test.js).
- Painted three-quarter sheets (Dec 6, round 2) are live for all 11 fighters: `art/anim/<unit>_f.webp` (faces the viewer) and `<unit>_b.webp` (from behind), 4x3 grids of 192 px frames (walk / attack with FIRE frame / die). `python3 tools/animjson.py` writes `<unit>.json` (view `3q`): per-frame anchors measured from the alpha (the painted frames drift sideways), FIRE frame, painted aim side, swapped bad frames (cannon_f attack 2, vaqueros_b last die frame), size. `Figure3Q` in `next/anim.js` keeps them upright: back sheet heading up-screen, front heading down, mirrored by heading/aim x; walk is stride-locked (~8 fps at normal speed), FIRE lands on the engine attack event, the last die frame lies as the corpse ~3 s then fades. Cards and both hero portraits are cut from the `_f` walk frame.
- Older single sheets also work: drop `art/anim/<unit>.png` + `<unit>.json` and rebuild; format is documented at the top of `next/anim.js` (frame size, rows walk/attack/die, frames, fps, faces, view top|side, size). Units without a sheet use `art/units/*.webp` with procedural life. Tested with a throwaway sheet.
- Round 3 (Dec 6): three-quarter buildings from `art/battle/` (tower, tower_ruin, fort, fort_ruin) stand on their tiles, y-sorted; the fort's painted Texas flag is painted out at load (`cleanFort`) and the animated team flag (star / skull) flies on its pole; a fall shudders, sinks, then fades in the ruin with fire and smoke. Saloon card uses `art/town/saloon.webp`, Watchtower card uses the tower painting tinted darker. Any `art/battle/<name>.webp` other than the buildings replaces the code-drawn prop of that name (`wagon`, `keg`, `bottle`, `dynamite`->dstick, `cannonball`->ball, `icon_<spell>`->card icon): data swap, no code change. Render-only separation (`spread`) fans out figures dropped on one spot. Hit flash is a 35% additive copy. Auto quality (`quality`/`stepDown`): judged every ~1.5 s of real frames over 24 ms -> level 1 halves particles and drops clouds/dust/glints, level 2 render scale 1.5, level 3 render scale 1 (frame-stepped captures never step down). Touch: card lifts on touchstart and rides the finger, ghost and drop point sit 52 px above the thumb, `navigator.vibrate` on pick/deploy/Rally/tower fall. A phone address-bar resize no longer reloads the page mid-match.
- Round 4 (Dec 6, Steve: "Hook it up"): every battle from the town/map plays in `/next`. `link.js` (pure, global `RioLink`, `node link.test.js`) builds and validates the hand-off: app.html `start()` writes `rio-match` (decks, card levels both sides, territory index or 'quick', bot level, hp1/e1/night, seed, heroes ['rally', boss ? 'wagon' : null], names) and goes to `next/`; the battle runs exactly that match, writes `rio-result` the moment the match ends (or on QUIT, as a loss) and returns with `location.replace('../')`. app.html `takeResult()` pays once: `RioLink.consume` checks the result belongs to the stored request and its id is not in `rio-done`, clamps values (stars 0..3 from towers lost, won must match tower counts, quit never wins), then `endFromResult` shows the old loot screen (Next territory / Replay / Back to map) through the unchanged `endLoot` (quick-battle rule: no loot unless won or 60 s played). Opening `next/` again for a finished request bounces back without replay. Boss territories announce the boss (banner + portrait) and give the enemy the Dynamite Wagon; other enemies have no hero; night territories keep a moonlit tint with lamps lit; hand cards show card levels. The old canvas battle (`startOld` … `endMatch` in app.html) is dead code, kept for shared drawing helpers. `sw.js` (V rio-b11) precaches every `next/` file; app.html prefetches the battle files 1.2 s after load. Player always looks like Rangers in /next for now (the Outlaw side pick is ignored there). `shot3.js` predates the hook-up and no longer covers the battle; use `node caploop.js [w h] [--video]` (17 checks: loot paid, no double pay on reload/back, territory 2 opens, boss/night/hp1, quick battle, quit).
- Checks: `node capnext.js shots [w h]` (frame-stepped stills, DPR 2) and `node capnext.js video [w h]` (full match recorded frame by frame at 30 fps -> webm) write to `shots/`. `?fps=1` shows fps on screen, `?seed=N` fixes the match, `?noattract` turns off the bot-vs-bot battle behind the title. `window.__rs` is the debug hook.

## 8. Open items

1. Name — proposals given to Steve Dec 5 2026: "Border Guns", "Rio Showdown", "Lone Star Siege". None checked against the App Store or trademarks yet; check before locking.
2. GitHub repo and Render service do not exist yet.
3. Database choice (new Supabase project vs Render Postgres) not made.
4. Card balance numbers not set.
5. Art style sample not yet shown to Steve.

## 9. Change log

- Dec 6 2026 — Round 4: town and map hooked to the Phaser battle (`link.js` + tests, `caploop.js`), old canvas battle off the user paths, SW V rio-b11.
- Dec 6 2026 — Phaser slice round 3: three-quarter towers/forts/ruins, team flags, saloon/watchtower art, render-side spreading, softer hit flash, frame fixes (rifles_b, doc_b), shaded code props with art/battle swap, vendored Phaser (plain `node build.js`), auto quality step-down, touch drag above the thumb + haptics.
- Dec 6 2026 — Phaser battle vertical slice on branch `phaser-battle` (section 7d): `/next` with Rally and Dynamite Wagon heroes in the engine (tests added), drag-to-deploy hand, heavy effects, result screen. Not committed or shipped; waiting on Steve's look.
- Dec 6 2026 — Layer 1 shipped (Steve: "Ship it", chose "wait for new art, then ship"). `town.js` (pure, global `RioTown`, `node town.test.js` 201 checks) holds the economy: Fort/Barracks/Bank/Sawmill to level 10, gold/timber/cattle, card levels (+6% a level via `newMatch` `opts.lv`), 10 territories Brownsville to Hidalgo (bosses #5 'Black Jack' Ybarra, #10 El Coyote). Saved on the phone only (`rio-town`). Manager decisions: Stables/Foundry/Saloon/Ranch are "Coming soon"; cattle come only from the map; one builder; nothing skippable with money. Open: level-5 deck beats level-1 91% in sim (Steve was offered 4% a level, no answer yet); server/accounts (7c item 6) not started; dist is 2.2 MB (shrink building art if load time matters).
- Dec 6 2026 — Art tool is now Scenario (Steve's pick; Canva ran out of credits and blocks guns). Key file `scenario-key.txt` and scripts `gen.ps1`/`batch.ps1` live in `Documents\Rio Showdown Art` on steveworkdt (never in the repo). Model `model_openai-gpt-image-2`, max 2 jobs at once (429 otherwise). Cut-outs made with rembg (`isnet-general-use`) in the cloud workspace, then saved to `art/town` and `art/units`. Steve pasted the key in chat: suggest he rotate it at https://app.scenario.com/api-keys.
- Dec 6 2026 — Build 10: Scenario painted town, map and soldiers; reviewer issues closed (short-phone town, drill-downs, pay overflow warning, land pay on result, sticky Army header, levels on hand cards, live home tile).
- Dec 5 2026 — Spec approved by Steve ("3", then theme b, "build").
- Dec 5 2026 — Steve on Build 8: "Too basic. Need a real game." He approved the full three-layer plan in section 7c ("All"). No code changed for this entry.
- Dec 5 2026 — Build 8 (Steve sent a phone screenshot: "widen to the screen", "I don't see the new real look, add more"). The field now fills the phone's width: `fit()` sets `VY`, a top-to-bottom squash (down to 0.7) applied to the ground only, while `sprite()` and `drawTower()` counter-scale so figures and buildings keep their shape; it reads as a tilted camera. The realistic look is on from the first second: golden light from the start (deepening to night), a low sun glow from the west, cloud shadows drifting over the field, birds with shadows, sparkle on the river, chimney smoke from the forts.
- Dec 5 2026 — Build 7 (Steve: "make it more real and add… show me what you can do"). Realism: the light changes through a match (afternoon, golden hour in the last minute and a half, night in overtime and on night missions) with lantern glow on buildings and gunfire lighting the ground; shadows lengthen at dusk; fallen soldiers stay on the field for about 12 seconds; blowing dust; a slow-motion zoom on the fort that falls; fuller gunshot sound and a wind bed. Added: **The Trail** (six-battle campaign in `TRAIL`, stars saved in `rio-trail`, each battle has its own enemy deck and some have `night`, `hp1` tougher towers or `e1` faster enemy energy via `newMatch` options), a pause menu, and "Your top guns" on the result screen (damage per card from `stats[side].by`).
- Dec 5 2026 — Live at https://rio-showdown.onrender.com (Render static site `rio-showdown` in MY APPS, auto-deploys from `main`). Hold the Fort is served from `/fort`: `fort_site/` is a copy of that game's built `dist/` (source in WSS5480/HOLD-THE-FORT); rebuild there and copy again to update. Render is at its 25-service limit, which is why it shares this site.
- Dec 5 2026 — Build 6 (Steve: "App"): install-to-home-screen pieces in `pwa/` (manifest, icons, `sw.js` offline cache; bump `V` in `sw.js` every build). `node build.js` copies them into `dist/`, which is what Render should publish (build command `node build.js`, publish directory `dist`). Waiting on Steve to create the empty GitHub repo WSS5480/RIO-SHOWDOWN; this session's GitHub token cannot create repos.
- Dec 5 2026 — Build 5 (Steve: "better landing page"): new home screen — gold title, animated battle scene over the painted river, one big PLAY button with difficulty chips, side picker with sprites, tiles for deck, record and how-to. Difficulty choice is remembered.
- Dec 5 2026 — Build 4: painted fighters, cannon in the starting deck, units kept on the bridges.
- Dec 5 2026 — Build 3: realistic painted field, tower and fort from Canva; river widened in the engine to match.
- Dec 5 2026 — Build 2: artillery (Field Cannon, Artillery Barrage) and the graphics overhaul. 32 checks pass.
- Dec 5 2026 — Build 1: engine, bots, tests, phone screens, Bella lines. Bot play only, runs fully on the phone.

## 2026-12-06 — Golf live at /golf/ (Steve said "Ship it")
- Lone Star Links (repo WSS5480/LONE-STAR-LINKS, commit 84a03b1, round 3) is copied into `golf_site/` and served at `/golf/` by `build.js`, same pattern as `fort_site/` → `/fort/`. Files in `golf_site` and `fort_site` need `git add -f` (`.gitignore` has `*.png`).
- Always give links WITH the trailing slash: `/fort/`, `/golf/`.
- `main` is ahead of branch `phaser-battle` for `fort_site`, `golf_site` and `build.js`. Ship from `main` (worktree branch `ship-fort-2-3`), or merge `main` into `phaser-battle` first, so a ship never reverts /fort or /golf.
- Open: golfer round 4 (face, hips, short-sleeve polo) in progress; online multiplayer waits on Steve's "Supabase" OK.

- Dec 6 2026: golf round 4 (def7111, golfer rebuild) shipped to /golf/ (Steve: "Ship it").

- Dec 6 2026: golf round 6 (LONE-STAR-LINKS 339cb27: trackball swing, aim buttons, spin, putting fix, clean landscape, ONLINE on via games-server, update check) shipped to /golf/ on Steve's standing "Ship it once done".

- Dec 6 2026: golf lobby fix (3a229c8: same room code after Back/reopen, LEAVE ROOM) shipped to /golf/. Steve: "Ship it. And always ship updates." Standing rule from now: ship game updates as soon as they pass the manager's checks, then tell him; no separate ask.

- Dec 6 2026: golf round 7 (two-step trackball, RESET, nine shapes) shipped to /golf/ under the standing "always ship updates" rule.

- Dec 6 2026: new golf icon (option C) shipped to /golf/.

- Dec 6 2026: golf round 8 + online round 2 shipped to /golf/ (always-ship rule).

- Dec 6 2026: golf round 9A (forgiving putting, tap-ins) shipped to /golf/ (always-ship rule).

- Dec 7 2026: golf round 9B (putting course, build label) shipped to /golf/ (always-ship rule).

- Dec 7 2026: golf round 9C (putting ball fix) shipped to /golf/ (always-ship rule).

- Dec 7 2026: golf round 10 (banked venue-style putting course) shipped to /golf/ (always-ship rule).

- Dec 7 2026: golf round 10b (putting camera fix) shipped to /golf/ (always-ship rule).

- Dec 7 2026: golf round 11 (two putting courses) shipped to /golf/ (always-ship rule).

- Dec 7 2026: golf round 11b (smooth edges) shipped to /golf/ (always-ship rule).

- Dec 7 2026: golf round 11c (FLY-BY, follow camera, exit game) shipped to /golf/ (always-ship rule).

- Dec 7 2026: golf rounds 12-13 (bunkers, 18 main holes, 4 putting nines) shipped to /golf/ (always-ship rule).

- Dec 7 2026: golf round 12b (trackball sensitivity, bunkers, ball at address) and Hold the Fort Build 2.4 (board expands on wide screens) shipped (always-ship rule).

- Dec 7 2026 (manager): Rio battle on computers: render resolution capped at ~2.3 MP (Q) so desktop GPUs stop stuttering; hand bar kept phone-proportioned and centred under the arena (NEXT card no longer runs off the bottom); Rally, pause and crown counters sit beside the arena instead of the far window edges. The arena itself is still the portrait 18x32 lane field; a sideways (landscape) arena for computers is a bigger rebuild, offered to Steve. sw bumped.
- Dec 7 2026: golf_site updated to golf "Build Dec 7 · 5:42 PM" (LONE-STAR-LINKS 9bde214): realistic crowd and strike sounds rendered in a worker.
- Dec 7 2026: golf_site updated to golf "Build Dec 7 · 6:04 PM" (LONE-STAR-LINKS 8954681): flag pulled automatically before the ball reaches the hole.
- Dec 7 2026: golf_site updated to golf "Build Dec 7 · 8:19 PM": realistic golfer (body + mocap swing + clothes).
- Dec 7 2026 8:45 PM: golf_site ROLLED BACK to "Build Dec 7 · 6:04 PM" (the realistic golfer had open/twisted hands on the putter); re-ship only after a hands close-up review.
- Dec 7 2026 9:00 PM: golf_site -> "Build Dec 7 · 9:00 PM": realistic golfer with the hands fixed (reviewed close-ups), online rejoin + dead-socket recovery.
- Dec 7 2026 9:10 PM: golf_site -> "Build Dec 7 · 9:10 PM": grip palms fixed (Steve: hands and club backwards).
- Dec 7 2026 9:35 PM: golf_site rebuilt with the golfer hands + club back to the 9:00 PM version (Steve: "Hands and club were right after the first time you fixed them"); the 9:10 palm flip is undone. Source: LONE-STAR-LINKS 692efba.
- Dec 7 2026 10:06 PM: golf_site -> "Build Dec 7 · 10:06 PM": rejoin without the code (saved games kept on hiccups, slept phone's seat can be taken back, turn alerts open rejoin), cancel game, game log, wagers, groups of 8. Needs games-server at LONE-STAR-LINKS c353455 or later.
- Dec 8 2026 12:20 AM: golf_site -> "Build Dec 8 · 12:16 AM": golfer's club head the right way round (toe away from him), real grip (thumbs on the shaft, fingers wrapped, nothing sticking out), both hands stay on the club through the finish, smooth downswing. Root cause of "hands and club backwards": mirrored head + thumbs out in every realistic-golfer build; Steve's "were right" meant the old golfer. Source: LONE-STAR-LINKS 7a25d50. Client only; games-server untouched.
- Dec 8 2026 2:50 AM: golf_site -> "Build Dec 8 · 2:50 AM": trackball sensitivity doubled by default (half the roll back, half the flick speed for the same shot), scorecard button TRACKBALL steps 1x / 1.5x / 2x / 3x and is kept per device; one-time tip for returning players. Source: LONE-STAR-LINKS c20298c. Client only; games-server untouched.
- Dec 8 2026 4:36 AM: golf_site -> "Build Dec 8 · 4:20 AM": two more full-swing courses (Steve: "Add a few more courses that are awesome", "More cour es"). Mesa Roja (desert canyon: red rock walls, mesa-top tees, dry washes, firm fairways) and Bluebonnet Bluffs (Hill Country: a river, limestone bluffs, live oaks, bluebonnets), plus "Mesa & Bluffs 18". Four nines / 36 holes in the PLAY menu, pass & play and online. Card yardages are now the true tee-to-green length on every hole. Source: LONE-STAR-LINKS c809858. Needs games-server at c809858 or later (new course keys mesa, bluffs, west18); it was pushed FIRST and was live at 4:35 AM before this site shipped. Rule for next time: a new course key goes to the games server before the site.
- Dec 8 2026 11:25 AM: golf_site -> "Build Dec 8 · 11:23 AM": swing glitches fixed (Steve: "glitchy during swing at times"): left elbow no longer flips sides in the follow-through or putts, real top of the backswing (hands used to sink before the downswing), short swings start the downswing at the right height, smoother motion, no flick at the end of the finish, no jump toward the previous backswing at the start of a swing. Client only; games server untouched. Source: LONE-STAR-LINKS 83583b4.
- Dec 8 2026 1:35 PM: golf_site -> "Build Dec 8 · 1:28 PM": realism stage 1 (natural grass colours, tree walls beyond out of bounds, dark green pond water). Client only. Source: LONE-STAR-LINKS 17b6134.
- Dec 8 2026 1:40 PM: golf_site -> "Build Dec 8 · 1:40 PM": realism stage 2 (houses in the woods, rock edging on water and bunkers, reeds, better cliff rock). Client only. Source: LONE-STAR-LINKS 0614f8b.
- Dec 8 2026 2:00 PM: golf_site -> "Build Dec 8 · 1:56 PM": realism stage 3 (AI-made hardwoods, forest edge, photo houses and reeds from Steve's Scenario account). Client only. Source: LONE-STAR-LINKS 7f96b4f.
- Dec 8 2026 2:30 PM: golf_site -> "Build Dec 8 · 2:10 PM": tree crowns when seen from above (high aiming view), mottled rough. Client only. Source: LONE-STAR-LINKS 0d4d598.
- Dec 8 2026 2:35 PM: golf_site -> "Build Dec 8 · 2:18 PM": putting courses upgraded (photo shrubs and flower beds, natural lawn colours). Client only. Source: LONE-STAR-LINKS 5d61f46.
- Dec 8 2026 2:40 PM: golf_site -> "Build Dec 8 · 2:38 PM": new course Piedra Alta (original Hill Country quarry nine inspired by San Antonio quarry resort golf; generic roller coaster on the Midway skyline). Needs games-server at LONE-STAR-LINKS 7cb4d22 or later (course key piedra); it was pushed first and was live before this shipped.
- Dec 8 2026 3:00 PM: golf_site -> "Build Dec 8 · 2:50 PM": San Antonio skyline in the background of Piedra Alta. Client only. Source: LONE-STAR-LINKS 099d19a.
- Dec 8 2026 3:25 PM: golf_site -> "Build Dec 8 · 3:18 PM": pixel budget so the game is not choppy on big computer screens. Client only. Source: LONE-STAR-LINKS af07acc.
- Dec 8 2026 3:55 PM: golf_site -> "Build Dec 8 · 3:36 PM": golfer right hand stays on the grip (trail shoulder reaches). Client only. Source: LONE-STAR-LINKS e9ada66.
- Dec 8 2026 5:00 PM: golf_site -> "Build Dec 8 · 4:52 PM": new course Arroyo Seco (holes 45-53, key arroyo), a desert target nine where buttes force hooks and slices. Server deployed first (dep-dcc8j29srm7s73dfladg live). Source: LONE-STAR-LINKS 8b3be71.
- Dec 8 2026 5:40 PM: golf_site -> "Build Dec 8 · 5:36 PM": in-game i button with the control instructions. Client only. Source: LONE-STAR-LINKS 11e9751.
- Dec 8 2026 8:15 PM: golf_site -> "Build Dec 8 · 8:07 PM": i button opens one simple controls card. Client only. Source: LONE-STAR-LINKS fef0a3d.
- Dec 10 2026 9:20 PM: (1) FIX: Padre Reef Reels locked on the first spin — spinTo waited for 5 reels to stop, reef has 3 (now NC); spin() wraps spinInner() in try/finally so an error can never leave SPIN locked. (2) Reef dressed up: paytable strip with prices at the current bet, win lines drawn over the reels, swimming fish and bubbles, bigger 3x3 reels; boat SVG fixed (unquoted attribute). (3) The casino is an installable app (Steve: "Once I download the app I should be able to play all games. Buying count across the casino"): slots_site/manifest.webmanifest (scope "/", start /slots/), sw.js (network-first shell), icons from the bison art; the lobby has an Install button (Android) / Add to Home Screen tip (iPhone) and MORE GAMES (Lone Star Links golf, Hold the Fort, Buzz Bites, Rio Showdown) that open full screen inside the app with a LOBBY button. One buy-in / one balance across every casino game (server wallet).
- Dec 10 2026 9:00 PM: /slots/ is now the FRONTIER CASINO lobby (index.html: balance, buy-in, account, game cards); games run in play.html?g=stampede|mustang|ridge|reef from one slots.js (GAMES config per game: art, names, help, reels x rows). New: Mustang Wilds (expanding wilds, tall stallion overlay, sticky in free games), RGV Sunset Ridge Wilds (multiplier wilds), Padre Reef Reels (3x3, 5 lines, Grand/Major/Minor progressive meters from /casino/jackpots, jackpot celebration). Settings (gear): Music on/off (soft generated tune per game) and Sound effects on/off, saved per phone (sg-music, sg-sfx). Art: Scenario for Mustang + Ridge symbols; Scenario stalled for the Ridge background and Reef, so those are hand-drawn SVGs (art/r_bg.svg, art/f_*.svg) for now.
- Dec 10 2026 8:20 PM: Stampede Gold: money shown in dollars (bets $0.25-$5 by quarters, buy-in $5 and up with quick buttons + any amount), peek rows above/below the reels, skill round now "Move the wheel": swipe a reel or tap its arrow up/down within 30 s; wrong moves spring back; spin is locked until it's made or time runs out.
- Dec 10 2026 7:45 PM: NEW GAME Stampede Gold at /slots/ (folder slots_site). Steve: "Build me a buffalo video game slot machine", play-money buy-ins, payout set from My Apps, track winners and money in/out, "make them games of skill". Our own name and art (Scenario: bison, eagle, cougar, wolf, elk, sunset wild, gold coin, prairie background; letters drawn in CSS). PLAY MONEY ONLY.
  - The page only shows results: every spin, free game and skill answer is decided by the games server (/casino/* in LONE-STAR-LINKS server/casino.js), so the payout setting and books can't be changed from a phone. Player token in localStorage sg-t.
  - Features: 5x4, 1,024 ways, reels slow down when 2 coins are showing, free games with 2x/3x wilds and retriggers, STAMPEDE big win (15x+) with running buffalo and coin rain, skill round "Find the wild" (6 s), bets 40-2,000, auto 10, buy-in / cash-out / player stats card, how-to.
  - Owner side: My Apps -> casino (house winnings, paid in/out, players, payout 80-98%).
- Dec 10 2026 7:05 PM: Buzz Bites v2 (Steve: "Too simple and not laid out good"): tree with a honey hive at the top (bees fly home to it), level + progress top left, coins + 2x top right, shape framed between the top bar and the shelf (frameCam: setViewOffset), soft shadow under it; hives are SVG woven skeps with a bee on the top ones; blocks have bevel edges; bees have heads and round wings, circle the shape after a bite, crumbs fall. Shapes doubled in detail (n 9-13, ~1000-3600 blocks) and hive sizes scale to the shape (18-48 hives a level). Bot wins levels 1 and 4, no errors.
- Dec 10 2026 6:45 PM: NEW GAME Buzz Bites at /bees/ (folder bees_site, copied by build.js to dist/bees). Steve sent screenshots of a bee voxel-eating puzzle ("Can you build me a game like this one", "Hungry bees"). Our own name, art, shapes and code; "Hungry Bees" may be the other game's name, so not used (attorney list if he wants it).
  - Files: index.html (all CSS, home screen with our own SVG bee + honey pot level + Play), game.js (three.js scene, hives/slots DOM, bees, power-ups, popups), levels.js (8 voxel shapes, levelSpec(L), makeLevel(L): simulates eating outside-in and deals hives round-robin into columns, so every level is winnable taking column tops in order).
  - Rules: tap a column's top hive -> first free spot (5, +1 with the 60-coin power-up). Its bees eat exposed blocks of its colour; hive leaves when its bees have all landed. Out of room = all spots full, none can eat, no bees flying. Power-ups: +spot 60, pick-any-hive 40, helper bees 80 (eat any colour; deducted from the deepest hive of that colour so counts still balance). 2x speed. Coins +25..50 per win. Saved in localStorage (bb-level, bb-coins, bb-howto).
  - Checked: a bot wins levels 1 and 3 in headless Chromium, no console errors. Source copy: /home/claude/buzz (no own repo yet).

- 2026-12-11: ONE panel template for every slot game (Steve's machine photo: "credit and bet to look just like this, menu button for all, a template for all games"): MENU | CREDIT | WIN | BET | yellow BET CHANGE button, white labels over black boxes, AUTO + SPIN under it. Top bar hidden; MENU holds Lobby, Buy in/Add money, Account/Cash out, How it pays, Pays & jackpots (line games), Settings, Download, Refresh. BET CHANGE opens a picker of every bet. Long amounts auto-shrink to fit. Built in slots.js (dcab block, showMenu/showBetPick) + play.html "Shared cabinet panel template". Firecrackers: Canva colored firecracker coins (fk_coinp/b/r/g), particle fire canvas #fcv, Canva dragon heads on the strings (fk_dragon).
- 2026-12-11: Rio Blaze Fireball (/slots/roulette.html + roulette.js, standalone page on the same casino account/balance/cash mode). Table stands up for phones (0 on top, 12 rows of 3, dozens down the side, columns + even-money bets at the bottom), bet types NUMBER/SPLIT/STREET/CORNER/LINE, chip picker, UNDO/CLEAR/SPIN (REBET), SVG wheel with ball, bonus numbers + BLAZE boosters, skill move arrows (lit way = win), FIREBALL hold & spin screen with locked rows "N MORE TO UNLOCK". Same MENU/CREDIT/WIN/BET panel template as the slots. Canva art: logo_blaze, rb_ball, rb_cell, rb_bg, rb_bgw. Own music + sounds (Web Audio). Lobby card added in slots.js lobbyCards().
- 2026-12-11 (later): split per Steve ("the videos are for fireball"): roulette.html is now RIO FIREBALL (logo_rfire, bonus grid screen gridShow: 13-col board of 149 pockets, fireball bounces and lands, 2X DOUBLE pockets double the board; Rio Link wheel banner). New slot RIO BLAZE FIREBALL (GAMES.blaze, play.html?g=blaze): Canva symbols bz_* / bzL_*, bz_bg/bz_bgw, logo_blaze; holdShow handles h.grow: #hgt holds 4 locked rows above the reels showing "N MORE TO UNLOCK", rows open with a ROW UNLOCKED banner; play.html body.g-blaze colors.
- 2026-12-11 (night): LORD OF THE GULF page (play.html?g=gulf): full-size Canva art (gulf_* symbols 512px, bg 1152x2048 + 1920x1080, logo_gulf, gulf_god cut from green). gulfScene() in slots.js: the god is drawn on a canvas in 90 strips that sway/breathe (hair, beard and cape move most, feet anchored) with a pulsing trident glow; bubbles rise in columns between the reels and drift across the screen (#gbub); CSS sun rays (#grays); free-game TRIDENT STRIKE = lightning from his trident to each struck reel (#gbolt) + flash before the tall WILD drops; wins lift him (sWin -> gulfAct). Own harp/bell music theme. Also replaced the soft 200px Canva art with full-size exports for Rio Blaze Fireball (bz_*, bzL_*, logo), Rio Fireball (rb_*, logo) and the Firecracker colored coins + dragon heads. Still soft (Canva credits cooled down): Dragon of the Rio symbols/background and Firecrackers' own symbols/backgrounds.
- 2026-12-11 (late): Rio Blaze Fireball page now looks like Steve's machine video (body.fl, CFG.fl): stacked jackpot plaques (GRAND across, MAJOR across, MINOR + MINI), logo over the sky (fl_bg), "6 fireballs START THE FIREBALL BONUS!" strip (#flmsg), open 5x4 reels on a warm plaza backdrop (fl_backdrop) with floating cut-out symbols (flS_* high symbols, flL_* colorful letters, rb_ball fire orbs with values). Bonus: thin grid lines, 4 locked rows "N MORE (fireball) TO UNLOCK", empty spots keep spinning faded symbols (ghost), fireball orbs, WINNER plaque (#flwin) at the end. Dragon of the Rio got full-size Canva art (d_*, dL_*, d_bg, new d_bgw). Still soft: Rio Firecrackers' own symbols/backgrounds.

## 2026-12-11 — Rio Blaze Fireball reel window fix
- Steve's tablet screenshot: bottom row cut off, a 5th row peeking. Cause: fl cells used a different height formula than the forced #reels height (69px rows in a 323px window).
- Fix: flFit() sets --rh on #reels from its real height; `body.fl .cell` = (--rh − 4px)/4; cellH() for fl uses the real cell height so spins stop on whole rows.
- Checked at 1146×808, 820×1180, 393×852: exactly 4 rows, no peek; bonus test passes, no page errors.

## 2026-12-11 6:45 PM CT — Row counts checked + Rio Firecrackers restyled to Steve's video
- Steve: "Why only 4 rows?" / "Some three some 4 and 5. Look them up." Checked the real games each one follows: the buffalo-style games and the fire-link style are 5x4 (Fire Link bonus grows 4 -> 8 rows); dragon, Poseidon-style and firecracker-style games are 5x3. Ours already match: Stampede/Mustang/Ridge 5x4, Rio Blaze Fireball 5x4 (bonus to 8), Dragon / Lord of the Gulf / Firecrackers 5x3, Reef 3x3. No row changes.
- Steve: "Firecrackers nothing like what I sent you." Rebuilt the look from his video (ScreenRecording_12-11-2026_14-53-44): red cabinet and page, big GRAND and MAJOR plaques across the top (MINOR + MINI under), small logo, four tall firecracker strings (about 28% of the screen) with big dragon heads and oval TRIPLE / BOOST / DOUBLE / EXTRA medallions, crackers in their string color (12 per string, full width), full strings glow white-hot, reels on red with a gold frame. CSS block "Rio Firecrackers looks like Steve's video" in play.html; crackerSVG fire options in slots.js.
- Still to do: Firecrackers symbols still sit on purple tiles (old art); new red-tile symbols need Canva credits.

## 2026-12-11 6:55 PM CT — Firecracker strings redrawn (Steve: "still super fake and it starts and burns upward")
- Matched his video's strings (frames ~10-90 s of ScreenRecording_12-11-2026_14-53-44): new fkSVG() in slots.js draws a dense braid of glossy cracker tubes (gold caps both ends, white highlight) hanging from a round medallion, always in the string's color, with two tubes hanging at the bottom. A colored light beam sits behind each string (.fs::before).
- Fill now shows as glitter sparks lighting the crackers from the TOP down; a full string = sparks down both sides + white glow, medallion says ACTIVE. The particle fire that climbed the strings is off for this game (fireLoop skips CFG.fire, #fcv hidden).
- Medallions: round gold-ringed discs with the name, dragon head on top (our art, our names TRIPLE / BOOST / DOUBLE / EXTRA).

## 2026-12-11 7:00 PM CT — Firecrackers fire back, at the fuse end only (Steve: "Now just no fire")
- fireLoop runs again for Rio Firecrackers, but every flame starts at the bottom of its string (the .fsv svg bottom) and only licks up a little; more flame as the string fills, roaring when ACTIVE. Fire never climbs the string (his earlier complaint).
- Head + medallion now also scale by screen height (--hd / --md use min(vw, vh)) so strings keep their length on tablets; medallion text sized from the medallion (no overflow).
- 2026-12-14: Blackjack — the WIN/LOSE badge, seat result plates and the result line now wait until every card, the dealer's hole card and draws included, is on the table (revealed() in blackjack.js). Steve: "flashes win before the card".
- 2026-12-14: Frontier Hold'em page slots_site/holdem.html + holdem.js (lobby tile in slots.js). Table drawn in CSS (no outside art); you always sit at the bottom; only chairs in use plus one open chair show, spread round the oval, up to 8. Talks to the games server /casino/hdt.
- 2026-12-14: Blackjack tables up to 8: only the chairs in use plus one open chair show (visSeats in blackjack.js), cards/spots shrink as chairs are added; side-bet circles only show for you or for a player who has a side bet.
- 2026-12-15: Golf build with the PULL & SWIPE controls option (scorecard → CONTROLS). Source in LONE-STAR-LINKS d2f0e31.

- 2026-12-15: Golf controls now PULL & RELEASE (sweeping needle, let go for direction). Source LONE-STAR-LINKS d2f0e31.
- 2026-12-16: Golf: two hard nines (Laguna Madre, Diablo Ridge) + Championship 18, analog trackball shaping, pull-to-side curve, controls chip. Source LONE-STAR-LINKS 832cdaa.
- 2026-12-18: Golf: Piney Woods 18 (Piney Woods + Big Thicket, tall-pine theme). Source LONE-STAR-LINKS 58d6e18.
- 2026-12-18: Golf trees sway in the wind. Source LONE-STAR-LINKS ab19835.
- 2026-12-19: NEW GAME Gulf Siege (working title, name not locked) at /siege (siege_site/: index.html + game.js + three.module.min.js, copied by build.js). Steve sent a phone-game ad clip (scope a castle across water, wind, cannon, defenders, Battle Won/MVP/rewards) and said "Build me this game." Our own version, all drawn in code: touch = scope in, drag = aim, let go = fire (let go at the bottom edge = cancel); wind drifts the ball (0.32 x mph accel, more with flight time); blast radius 3.4 m damages castle parts (keep, towers, roofs, balconies, crenels; parts break into debris, children and defenders on them fall); hit a defender = Got 'Em; each living defender (1, 2 from level 6) fires back at your tower; win = all defenders down or castle <= 12%; levels add distance, towers, defenders (up to 6), stronger wind, patrols from level 4. Save in localStorage gs-save (level, coins, trophies, sound/music). Sounds and music synthesized (WebAudio), on/off in the gear menu. Debug hook window.__siege. Tested in Playwright: scope, flight, impact, enemy turn, Battle Won.

### 2026-12-19 — Gulf Siege: damage more evident (Steve: "Make damage more eviden")
- Hit walls go cracked (<70% hp) then burnt/blackened (<40%); roofs and balconies char (<50%).
- Every hit leaves a scorch crater decal on the part, knocks out stone chips, bigger screen shake.
- Badly hit parts smoke (<40%) and burn with flames (<25%); smoke drifts with the wind.
- Broken parts throw more rubble, and rubble stays on the island (life 60 s).
- Callout bigger: "−X%" plus "Chipped it" / "Solid hit" / "Big hit!".
- Tested: level 3, 4 shots, no errors, castle 41%.

### 2026-12-19 — Gulf Siege: balls flying way over (Steve: "Some cannon balls fly way over for no reason")
- Cause: fire() raycast the aim against every world mesh, including the far mountains. Crosshair just over a wall or
  between towers hit a mountain 300+ m back, so the ball was sent there.
- Fix: only hits within island distance + 26 m count; otherwise target = crosshair point at the island's distance
  (or the water if aimed low). Near-misses now land just past the castle.
- Tested: aims 6–40 m above the castle top now target 183–188 m (island at 188 m), not the mountains. No errors.
- Debug hook: __siege.lastTo.

### 2026-12-19 — Gulf Siege online, 2–8 players "exactly like the golf game"
- Title: PLAY ONLINE · MY GAMES. Name, New game (title, Anytime/Live, castle level 1–12), Join with code, invite link (?join=CODE),
  lobby (host starts, 2+), My Games list (your-turn first, 14 days, localStorage gs-games), turn alerts (sw.js, Web Push),
  "Waiting for X" bar, score chips (shots used · castle %), game-over ranking card, settings: My Games / Leave this game.
- Everyone fires at their own copy of the same castle, one shot per turn, 10 each. Others' shots replay on their castle, then
  snap to the reported result. Wind comes from the server; return fire is seeded so it matches.
- Server side: LONE-STAR-LINKS server/siege-engine.js on /siege/ws. net.js is a copy of LONE-STAR-LINKS/net.js.
- Tested: two browsers, create/join by link/start/4 turns with replays, reload + My Games resume, game-over card. No errors.

### 2026-12-19 — Hold the Fort: wider river + PASS button (copied from HOLD-THE-FORT dist; details in that repo's HANDOFF)

### 2026-12-19 — Casino: "Deposit landed" notice for players
- slots_site/cashwatch.js loaded on index, play, blackjack, holdem, roulette. With a cash account on the phone (sg-tc) it checks
  /casino/cash/news every 8 s while a deposit waits (45 s otherwise, and on return to the page). New money -> green banner
  "💵 Deposit landed! +$X · Cash balance $Y", chime, buzz, balance updated, the Add cash sheet closes. Seen codes in cw-seen.
- While a deposit waits it offers phone notices once (cw-asked); then the server pushes even with the app closed.
  sw.js (cache frontier-v3) shows the push and opens /slots/ on tap. slots.js calls window.cashWatchNow() after a deposit starts.
- Tested in a browser against a local games server: deposit credited -> banner + balance $20.00 within 8 s, sheet closed.

### 2026-12-19 — Rio Fireball renamed Frontier Roulette (Steve: "Change frontier fireball to frontier roulette")
- roulette.html title + new logo art/logo_froul.webp (old flaming wheel art, new gold FRONTIER ROULETTE lettering; logo_rfire.webp
  kept but unused), lobby card, sign-in text. In-game booster is still called FIREBALL (ask Steve / David before keeping it).
- Attorney list: "Frontier Roulette" replaces "Rio Fireball" (the old name was close to a real product).

### 2026-12-19 — Slot pictures fit their boxes (Steve, Padre Reef tablet screenshot: "Make all the pics fit the box")
- play.html: .sym.img now draws the symbol in ::after with background-size: contain (whole picture, 3px inset) over a blurred,
  darker copy of itself in ::before that fills the cell. Coins (.coin/.coinc) skip the blur. Badges (WILD, 2x) sit on top (z 2).
  Before, cover cropped square art in the wide 3x3 Padre Reef cells (starfish, captain hat, boat cut off).
- Checked: Padre Reef 1024x768 + 390x844, Stampede, Dragon, Blaze, Fire, Mustang, Gulf at 390x844. No errors.

### 2026-12-19 — Frontier Roulette boosters renamed FIREBALL -> HOT SHOT (Steve: "1 yes")
- roulette.js banners/help/grid labels and the lobby blurb. Engine field names (r.fire, F.boost) unchanged. "Rio Blaze Fireball"
  slot keeps its name (Steve didn't ask).

### 2026-12-19 — Golf: photo-real pines on Piney Woods / Big Thicket / Pines 18 (golf_site rebuilt from LONE-STAR-LINKS dist)

### 2026-12-19 — Padre Reef pictures fill the box (Steve: "Can they fill up the box also?")
- The 10 reef symbols were cut out of their blue squares (flood fill from the edges, OpenCV, soft 1.2px edge): art/f_*_c.webp
  (originals f_*.webp kept). GAMES.reef.img points to the _c files.
- play.html body.g-reef: tile = same blue as the BAR tile, picture drawn from --pic (set inline in the symbol HTML) at 3-4px inset,
  no blurred side fill. Checked 1024x768 + 390x844, no errors.

### 2026-12-19 — Padre Reef background fish swim (Steve: "Make the fish swim")
- .sfish now draws its picture twice from --img: ::before = head/body (left 60%), ::after = tail (right 42%, turning at 59%).
  Tail beats (rotateY ±38°, rotate ±9°) every --tw (0.42–0.56 s), body rocks against it, and the whole fish rises/dips (drift
  2.6–4.1 s) while it crosses (swim). Reduced-motion turns the beat off. All the reef fish art faces left, which is the way they go.

### 2026-12-19 — Cast the Lines rebuilt under the water (same Steve message)
- slots.js fishShow: reef sea background (f_bg2), surface band + boat hull silhouette bobbing at the top, 5 lines from the hull.
  Bites come in server order, one per free line: landed = fight then reel up to the boat (prize rolls in); not landed = harder
  fight, SNAP!, line whips back and goes dashed red, fish bolts left (tag crossed out). Extra fish swim past now and then.
  Header: 5 hook dots + "N LINES", CAUGHT n, total. Ends "ALL LINES BROKE!" with fish count and total.
- Fish swim with the split head/tail beat (same keyframes as the background fish), faster tail while hooked.
- Tested with a real engine result in the browser (1024x768): finishes, total matches, no errors.

### 2026-12-19 — Slots: slide-a-symbol skill move (same Steve message; server side in LONE-STAR-LINKS)
- slots.js slideRound: lit symbol with a bouncing arrow, the spot it goes to outlined, rest dimmed, peek rows hidden. Swipe any
  symbol any way (or tap the arrow); wrong = nudge + spring back, retry; right = the two symbols trade places, line pays.
  Old reel rounds (no row) still use nudgeRound's reel shift. Help text, rules line and subtitles say SLIDE TO WIN. sw cache v4.
- Tested in the browser vs a local server: reef 1024x768, stampede + dragon 390x844 — wrong swipe springs back, right one pays.
- slots.js UI = 2: after a spin, if the server's ui is newer, "Updating the game…" and reload (stops auto).

### 2026-12-19 — Slots: up/down slides only; Stampede/Mustang/Ridge/Gulf shown as 50 lines
- Help: 50-lines rule for every 5-reel game (not on Padre Reef), Gulf pay list x0.921, Stampede growing-reels text, rise meter
  "50 LINES · BOTTOM 4 ROWS", win text "N × symbol on line L (· mult)". Subtitles 50 LINES. UI 3, sw cache v5.
- Browser check vs local server: stampede/mustang/ridge 390x844, gulf 1024x768 — up/down slide pays, no errors.

### 2026-12-19 — Golf online PLAY AGAIN recreates the game (golf_site rebuilt; siege_site/net.js re-copied). Details: LONE-STAR-LINKS HANDOFF.

### 2026-12-20 — Golf: course records + top 10
- golf_site rebuilt from LONE-STAR-LINKS (TOP 10s on the title, records on course cards, COURSE BOARD box on the final card).
  The board lives on the games server (/golf/records, /golf/board); see LONE-STAR-LINKS HANDOFF.

### 2026-12-20 — Frontier 21: live dealer (Steve: "build me a live dealer for the blackjack game. Female young and beautiful",
then his live-dealer screen recording: "Like this look. Including the table.")
- New look (body.live in blackjack.html): the stage is her camera. art/dealer/poster.jpg (Canva, fictional dealer "B", picked by
  Steve from 3; Canva media MAHeULE66HU, scratch design DAHdd-wVVqA page 59; original cv_Dealer_look.png in Rio Showdown Art).
  Dark studio, black felt; our own print on the felt (Frontier 21 · Blackjack pays 3 to 2), no other casino's name or art.
- Layout: camera 9:16 at the top (--V = its height); the felt carries on below it to the buttons. On wide screens the camera is a
  bit smaller (stage width = 46% of the screen height) so there's always felt under it for the buttons. Seats run along a shallow
  arc (seatPosLive, y as a fraction of --V plus some of the extra height); cards fly from her shoe at the left.
- dealer.js: two <video> layers (#vIdle loop, #vAct moments) + her voice through the game's sound (PREF.snd). Moments:
  greet "Place your bets" (at most every 40 s), deal "Good luck", bj "Blackjack!", win (claps, no voice), house "Sorry, house wins".
  CLIPS = false until the Canva video (15 s, H3 Max, Steve chose the lighter model) is cut into art/dealer/*.mp4 + *.mp3.
- Fixed an older bug: at a friends' table the cards were wiped right after the deal (applyTable cleared st.round in every
  non-'done' phase; now only when the table has no round).

### 2026-12-20 (later) — Frontier 21 dealer: video, dealing, numbers, ASK HER (Steve: "She not animated at all", then
"I want her to deal also. And know the numbers. Should be able to answer basic question like should I hit that")
- Canva video VAHeUeY6SuI (H3 Max, 15 s, 768x1344; original Dealer_clips.mp4 in Rio Showdown Art) cut into art/dealer:
  greet 0-2.9 s ("Place your bets"), deal 2.9-5.95 (she draws from the shoe and slides a card; "Good luck"), bj/win 6-9
  (claps, "Blackjack!"), house 9-12 (no voice in the video), idle 12.1-14.95 played forward+reversed (seamless loop).
  greet/deal/bj .mp3 = her own voice from the video. Her dealt card stays at the bottom edge of the video: #cam::after fades it.
  Solo DEAL waits 1.5 s so her slide lands with the first card (not in fast mode).
- Her voice for numbers and answers: the phone's speech (speechSynthesis, prefers a woman's voice), shown in #bubble too.
  Menu: "Dealer voice". Kokoro Bella was blocked in this cloud box (auto mode), so the phone voice is used for now.
- DLR (dealer.js): call(R) says "You have 15. I show 9.", each new total after a hit, Bust, Insurance?/Even money?;
  result() says the dealer's total and the outcome. book() = multi-deck basic strategy (server's st.book wins in solo).
  ASK HER button: question chips, typing, mic (SpeechRecognition where the phone has it); answers: book play with a reason,
  totals, her up card, insurance, double/split rules, pays, house edge, decks left, rules.
- Dec 20 (Steve's iPad recording: "Not working"): the page's own listening failed on iPad and left the sound in recording
  mode, so her answers went silent. On iPhone/iPad the mic button now opens the keyboard (use the keyboard's mic). Speech no
  longer calls speak() right after cancel() (Safari drops it). "I show a queen" (was "I show queen").
- Dec 20 (Steve: "She kept taking deep sighs"): the idle loop had her one big breath (12.3-13.5 s of the video) every loop.
  idle.mp4 is now 13.75-15.05 s (the calmest stretch, measured) forward + reversed, 2.7 s; dealer.js loads idle.mp4?v=2.
- Dec 20 (Steve: "Only use her voice not the computer voice. Need to automate her"): phone speech removed. Three more Canva
  videos of her saying every word the game needs (H3 Max; originals Dealer_voice_A/B/C.mp4 in Rio Showdown Art):
  wA = 2..11, ace; wB = 12..21, blackjack; wC = you_have, i_show, dealer_has, hit, stand, double_down, split, bust,
  dealer_busts, you_win, push, insurance, even_money, sorry_house_wins. Cut points in art/dealer/words.json (silence detect,
  padded). dealer.js: one hidden video per recording (.wv), speak(keys, text) seeks to each word, shows that video (lips move)
  and plays the same slice of her voice through the game's sound; clips and words share one queue; DEAL clears the queue.
  Answers: she says the play word (Hit / Stand / Double down / Split) or "You have N" / "I show X"; the full answer is in her
  bubble. Words with no recording show in the bubble only.
- Dec 20 (Steve: "Not good at all" -> picked: voice choppy, too slow / in the way, looks fake; direction "Fewer, smoother
  lines"): no stitched words any more. One whole line from one take per moment: greet / deal / blackjack clips, and from wC:
  insurance, even_money, bust, you_win, dealer_busts, push, sorry_house_wins; ASK answers say only the play word. A new line
  replaces any line still waiting. No speech bubble (answers stay in the ASK box). DEAL no longer waits 1.5 s for her.
  "Place your bets" at most every 90 s. Numbers stay on screen (the numbers recordings wA/wB stay in art/dealer, unused).
- Dec 20 (Steve: "Mic dones not work now." / "One button add" / "She cuts off ... says sorry house ..."): the gold button on
  her camera is now the mic (askButton): tap, ask out loud, the question and her answer show in #heard and she says the play.
  If the device can't listen it opens the ASK box with the reason (home-screen app on iPad, Siri & Dictation off, mic blocked,
  no speech). After listening on iPhone/iPad the audio context is closed and remade (listening leaves the sound in recording
  mode). House wins = her silent shrug clip; the recorded "Sorry, house wins" had long gaps and sounded cut off.
- Dec 20 (Steve: "Say blackjack claps and say sorry and cuts off"): bj clip/voice now 6.05-9.65 s (was cut 0.6 s early,
  chopping her laugh). Script tags carry ?v=14 so phones load the new code at once.
- Dec 20 (Steve: "Should speak to each win unless it is for the entire table like dealer busts. To each player"):
  DLR.result(R) builds a sequence: "Dealer busts!" once when she busts, then each hand in seat order: blackjack = her
  blackjack clip, win = "You win!" (only when she didn't bust), push = "Push"; that hand glows (.ph.call) while she says it.
  Losses: no line per hand; one shrug only if nothing else was said. Friends' tables: every phone calls every seat when the
  round turns 'done'. DEALER.seq() clears anything still waiting first.
- Dec 20 (Steve: "Sent link. She's playing but cannot see me."): a friend who opened the invite link before signing in was sent
  to the lobby and the table code was lost, so she ended up at her own solo table. signIn() now saves the code (bj-join, 1 h);
  the lobby (index.html script) shows a gold "Join your friend's blackjack table CODE" bar once she's signed in, and
  blackjack.html without a code opens the waiting table. Cleared when the table opens. Note: a player whose page is closed
  for over 90 s is dropped from the table at the next round (AWAY_MS).
- Dec 20 (Steve: "I sent her the code also"): entering a code while signed out now goes to sign-in and saves the code (same
  bj-join path as the link) instead of showing an error. Menu says "Play with friends (up to 8)" (was 6; tables hold 8).

## 2026-12-21 9:45 PM CT — FRONTIER CRAPS · LIVE (Steve: "Build me a craps game with the thrower grabs and throws", then "Live craps" = all three: real-looking table, friends at one table, live stickman)
- Decision (Dec 21 2026): play money only. Craps is pure chance with no skill step, so cash waits for David Solis. ATTORNEY LIST: add the name "Frontier Craps" and the chance-game question.
- Server: server/casino-craps.js (rules engine: line + 3-4-5x odds / 6x lay, Come, Field 2x/3x, place 9:5 7:5 7:6, hardways 7/9, props; place/hard off on the come-out; bets in cents, $1-$500, props/field $100, $2000 layout). server/casino-crapstable.js = live tables (8 seats, 5-letter code, one shooter, dice pass after a seven-out, shooter needs Pass/Don't Pass to come out, away shooter hands the dice on after 45 s). Routes in casino.js: /casino/crt (live, what the page uses) and /casino/craps (solo, kept and tested). Both refuse cash. Saved to casino_gstate (player 0, crt:CODE). Test: server/casino-craps.test.js (50 checks incl. pass line RTP ~98.6%), in npm test.
- Client: slots_site/craps.html + craps.js. Her camera on top (art/craps: idle ping-pong + 5 voiced clips out/win7/yo/craps/sevenout, mp4 muted + mp3 through Web Audio), layout below, grab the dice in the bottom spot and flick up; the throw sends the roll, the dice bounce off the back wall and land on the server's numbers. Other players see the throw on their next poll (1.2 s). Lobby card in slots.js; index.html bar for a friend's craps invite (cr-join) after sign-in. sw.js frontier-v18.
- Art sources (Steve's PC, Rio Showdown Art): Craps_table.jpg (Canva MAHea3ngho4), Craps_stickman.mp4 (Canva VAHea1ovPEs). The video model turned the table into a pool table with balls, so only the top 620 px (her, above the rail) is used.
- 2026-12-21 10:30 PM CT — Steve: "Need the whole table. Dice real" + "Turn phone sideways". craps.html is now a LANDSCAPE 3D table (three.js 0.188 + cannon-es 0.20, bundled): whole double-ended table from the players' rail (felt layout drawn in code, pyramid rubber walls, padded rail, wood trim), her camera top-center, portrait shows "turn your phone sideways". Real 3D dice: each throw is simulated first with physics (re-rolled until both dice hit the far wall and lie flat), then the faces are set so the top faces show the server's numbers (host and guests checked). Your chips on the left end, friends' small gold chips on the right end, ON/OFF pucks on both ends; with a point on, tapping Pass/Don't Pass adds odds. SOURCE IS slots_site/craps.src.js; craps.js is the build: `cd slots_site && NODE_PATH=<dir with three + cannon-es node_modules> esbuild craps.src.js --bundle --minify --format=iife --outfile=craps.js` (npm pack three cannon-es). Test hook window.__craps (throwTest, shown).
- 2026-12-21 10:40 PM CT — Steve: "Make it also free to play" / "Both and play with friends with wager. Like golf." FREE PLAY: anyone, no sign-in — practice alone ($1,000 practice chips on the phone, rolled on the phone with craps-rules.js = a copy of server/casino-craps.js, keep in step) or a FREE TABLE for friends on the server (mode free: $1,000 practice chips per seat, refill, never the casino balance; guests sit with just a name, token cr-gt). Live tables with the casino balance still there. WAGERS like golf on every server table: Most won (whole table) / Every point made (shooter collects from each) / Every seven-out (shooter pays each), any player adds, adder or host removes, max 20, tracked only; tally in the view. Tests in casino-craps.test.js (59).
- 2026-12-21 10:35 PM CT — Steve (iPad): "Can't see the dice". Dice 33% bigger (DS .16); every roll shows a big 2D readout under her camera (both dice + total, 5 s) and gold rings under the 3D dice; the physics re-plan also rejects throws that stop where the near rail hides a die. Note: headless full-page screenshots show a black box over the bottom center (capture artifact; clip screenshots and the real page are fine).
- 2026-12-21 11:10 PM CT — Steve: "Place come bet. Won't take". Come was refused on the come-out roll (correct rule) with only a small line of text. Now a big center notice explains it with a one-tap "Bet on the Pass Line" button; every refused bet shows the reason the same way; a come bet that moves to its number lights the number and says so. Come with a point on was checked working (free solo and server tables).
- 2026-12-21 11:15 PM CT — Steve: "Can't make a come bet still". Come with a point on is taken (checked again with his exact layout and iPad touch). On the come-out a COME tap now puts the chip on the Pass Line (same bet) and says so, instead of refusing.
- 2026-12-21 11:35 PM CT — Steve: "Not taking a come bet and can't odd against the line. Look this up". REAL BUG FOUND: once a come bet moved to a number (c6 etc.), the phone sent the layout back including c6 and check() refused it as "unknown bet c6" — so every later bet (new Come, odds) failed. Fixed: c#/d# from the phone are ignored (they come from the table). Also added the standard layout pieces: Don't Come (dc -> d4..d10, 12 pushes), odds on come bets (o#, true odds 3-4-5x, off on the come-out), lay odds on don't come (l#, 6x). Tap a number box where you have a come/don't come bet -> choose odds or place. Don't Pass tap with a point and no DP offers Don't Come. Toasts no longer block taps on the felt and their buttons ignore the tap that opened them (iPad ghost tap). Tests: casino-craps.test.js 74.
- 2026-12-22 6:30 PM CT — KIDS LEARNING GAMES (Steve asked for game ideas for a 3- and 5-year-old, then picked "1" = Number Line Hop). kids_site/ -> /kids/ (build.js copies it). kids_site/index.html = hub; kids_site/hop.html = Number Line Hop: a frog hops along lily pads 0-10 (sideways = left to right, upright phone = climbs bottom to top). Level 1 hop and count (adding to 5), 2 where will Frog land (tap the pad, adding to 10; a wrong tap shows the hops counting together, then try again — no losing), 3 hop back (taking away), 4 mixed. 5 stars moves up a level. Grown-ups menu = hold the gear 2 s (level pick, voice on/off, problems solved). Pull down on the top bar to refresh. Voice is the phone's own speaking voice for now: making Bella (Kokoro af_bella) clips needs the Kokoro download, which auto mode blocked in the cloud workspace (Dec 22) — needs Steve's OK or a run on his PC. Progress saved on the device (hop-save).
- 2026-12-22 6:50 PM CT — Steve: "Make this much better." Number Line Hop v2: living pond (sun, drifting clouds, cattails, shimmering water), real lily pads with flowers, a frog that blinks/breathes/squashes and shoots its tongue to catch a buzzing fly (the goal sits over the answer pad in counting rounds; appears after the right guess in "where will Frog land"), the number pops up on every hop with splash rings, start/from pads colored, a pointing finger after ~6 s idle, stars fly into the bar, a sticker book (12 pond friends, one every 5 stars, 📒 button), Play start screen, gentle music bed (grown-ups can turn it off), start-over in the grown-ups menu.
- 2026-12-22 11:10 PM CT — Steve (phone screenshot, level 2): "How does I make it hop". Level 2 had no button and nothing said to tap a pad; pads were ~25 px. Fixes: "Where will Frog land" rounds show 3 big yellow number buttons (they pulse when idle; pads still work); in counting rounds tapping Frog or the next pad also hops; taps work while the question is still being read out; upright pads are a two-column zigzag, nearly twice as big; round number badges (were ovals in Safari); compact card on a sideways phone.
- 2026-12-22 11:55 PM CT — Steve: "Setting button does not work". The gear needed a 2 s hold (a tap did nothing) and the Play screen covered it. Now one tap opens a times-table question (grown-up gate), right answer opens settings; the top bar sits above the Play screen; picking a level mid-hop reloads into that level.
- 2026-12-23 12:20 AM CT — Steve: "Build the other two". kids_site/balloons.html (Balloon Pop Colors) and kids_site/ducks.html (Count the Ducks), ages 2-4. Shared code: kids.js (voice, sounds, stars, sticker book, one-tap gear behind a times-table question, pull-down refresh, K.win auto-starts the next round; K.gen guards stale timers) + kids.css; bump ?v= when they change. Balloons levels: 2 colors, 3, 5, count (pop N). Ducks levels: to 3, to 5, to 10, count without tapping. Wrong taps never lose. hop.html is still standalone (does not use kids.js). Voice is the device voice until Bella clips are made.

- 2026-12-25 1:00 PM CT — Golf: GAME TYPE can change mid-game (take turns anytime <-> play live), from the scorecard, the "Type:" button while waiting, or the lobby. Steve: "Need the ability to change game type mid-game." Going live waits until every player has the game open. golf_site is a copy of LONE-STAR-LINKS dist/ (fe8f74f); details in that repo HANDOFF.md. siege_site/net.js was left as it is (Siege does not use the new call).
- 2026-12-25 — Golf: one swing is one stroke: shots survive dead signal, reconnects and a closed app (details in LONE-STAR-LINKS HANDOFF.md)
- 2026-12-25 — Golf: trees in the way go see-through, and LOOK lets you move the camera on your shot and while waiting (details in LONE-STAR-LINKS HANDOFF.md)
- 2026-12-25 — Golf: both scores always on screen, scorecard opens while waiting (details in LONE-STAR-LINKS HANDOFF.md)
- 2026-12-25 — Golf: a slip of the thumb or an interrupted touch no longer fires a shot (details in LONE-STAR-LINKS HANDOFF.md)
- 2026-12-25 — Golf: one connection per phone, frozen games reopen themselves, screen stays awake; invites open in the app and join (details in LONE-STAR-LINKS HANDOFF.md)
- 2026-12-25 — Golf: INVITE by name sends an alert that opens the app and joins; invite links no longer offer a dead app button (details in LONE-STAR-LINKS HANDOFF.md)
- 2026-12-25 — Golf: invite anyone who has signed up, by name, with the one-tap alert; invites can be switched off (details in LONE-STAR-LINKS HANDOFF.md)
- 2026-12-25 — Golf: joined in the browser, then the app: it finds your spot and moves it over; START warns when someone isn't here in live mode (details in LONE-STAR-LINKS HANDOFF.md)
- 2026-12-25 — Golf: the pace log shows how each swing was made (details in LONE-STAR-LINKS HANDOFF.md)

- 2026-12-25 9:45 PM CT — Golf site: straighter swings (8 degrees of thumb tilt forgiven), TIME RAN OUT note, late swings no longer re-sent.
- 2026-12-25 10:20 PM CT — Golf site: always draws the hole the match is on (Steve's hole 8 / hole 7 mix-up).
- 2026-12-25 11:00 PM CT — Golf site: audit fixes (lost shots, stuck screens, accidental swings, first club, ties). Details in LONE-STAR-LINKS HANDOFF.md.
- 2026-12-26 3:40 PM CT — Golf site: faster handoff between players, tap to skip.
- 2026-12-26 11:55 PM CT — Golf site: reconnects fast on a weak signal.
- Dec 27 2026 8:15 PM: golf_site updated — round pictures are the golfer (not the photo) and zoom on touch (LONE-STAR-LINKS).
- Dec 27 2026 9:18 PM: golf_site updated — outfits in MY GOLFER (shirt, style, pants, shoes, belt) (LONE-STAR-LINKS 3eafffc).
- Dec 27 2026 10:30 PM: GAMEDAY CARDS: slots_site/sports.html + sports.js (one page, five games: ?g=gameday|stud|squares|line21|draw, &table=CODE) and five lobby cards in slots.js. Cards are real game lines from Oddable; play money only; PRACTICE tables use made-up games. Server and full notes: LONE-STAR-LINKS HANDOFF + SX-SPEC.md. Names for David's list: Gameday Hold'em, Parlay Stud, Scoreboard Poker, Line 21, Draw Duel, Gameday Cards.
- Dec 28 2026 12 AM: golf_site updated: waking the app from an alert or after 40 s away starts fresh into the same game (dead buttons, see LONE-STAR-LINKS HANDOFF).
- Dec 28 2026 1:50 AM: golf_site updated: a set backswing no longer locks the arrows, clubs and drag (LONE-STAR-LINKS HANDOFF).
- Dec 29 2026: golf_site updated: scorecard top right, touch fix after wake-up (LONE-STAR-LINKS HANDOFF).
- Dec 29 2026: golf_site updated: Laguna Madre skyline, causeway, launch (LONE-STAR-LINKS HANDOFF).
- Dec 29 2026: golf_site updated: launch bigger and slower (LONE-STAR-LINKS HANDOFF).
- Dec 29 2026: golf_site updated: rocket landings, LAUNCH / LANDING button (LONE-STAR-LINKS HANDOFF).
- Dec 29 2026: golf_site updated: fire on the returning booster (LONE-STAR-LINKS HANDOFF).
- Dec 29 2026: golf_site updated: shorter launch towers (LONE-STAR-LINKS HANDOFF).
- Dec 29 2026: golf_site updated: rocket fire centered (LONE-STAR-LINKS HANDOFF).
- Dec 29 2026: golf_site updated: rocket sound, rumble, sonic boom (LONE-STAR-LINKS HANDOFF).
- Dec 29 2026: golf_site updated: look during the swing, clean rocket view, menu fits the unfolded phone (LONE-STAR-LINKS HANDOFF).
- Dec 30 2026: golf_site updated: cleaner, clearer picture, HUD without boxes (LONE-STAR-LINKS HANDOFF).
- Dec 31 2026: golf_site updated: real 3D trees (LONE-STAR-LINKS HANDOFF).
- Dec 31 2026: golf_site updated: fringe putts, putt line, tree flicker (LONE-STAR-LINKS HANDOFF; games server deployed with it).
- Jan 2 2027: golf_site updated: shots missed while away are shown, ball sized to the screen (LONE-STAR-LINKS HANDOFF).

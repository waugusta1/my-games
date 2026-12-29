# 30 New Games: plan and progress

Started 2026-12-13. Built one at a time, tested in headless Chromium (1080x810, touch), then published.
If work stops, pick up at the first game below that is not marked **done**.

## Notes for whoever picks this up
- No play report issue existed on 2026-12-13 (the `play-report` label has no issues), so the order below leans on what the player has said they like: Fortnite, Minecraft redstone, horror, robotics and sumo bots, long RPGs with lore, Donkey Kong Country, Geometry Dash, fishing, 2-player games for one iPad. Check again for a report before planning changes.
- CC0 asset hosts (Poly Haven, Quaternius, Kenney, ambientCG) can't be reached from the build machine, so 3D games reuse CC0 models already in this repo (Kenney kits, Quaternius animals and animations, MakeHuman human, Poly Haven textures), copied into `assets/<gameid>/`.
- Conventions copied from existing games: mg-fit viewport script + `mg_stats` (`__mgt`) on line 1, gesture blocker, `window.__BACKMODE='own'` with a `#pause` element that gets the "Back to games" button, `mg_hub` play-time tracker, localStorage save key `<gameid>-v1`.
- **Developer mode (since v169): every new game goes to testing first.** Add its id to `const DEV=[...]` near the top of the first script in index.html (next to `const OBSFIX`), in addition to everything below. It then only shows on the owner's iPad in Developer mode until he taps Publish. Publishes and observations reach Claude in the Drive play report as `hub.dev.pub` / `hub.dev.obs`; see the project doc claude/developer-mode.md. When `hub.dev.pub` lists an id that is still in DEV, remove it from DEV (that makes it live for everyone).
- Publishing: new GAMES entry first with `"new":1`, LOGO (160x90 SVG body), NEWS line first, GBT (4 badges, type `m`), GBI (save key + metric mapper), EXTRA (path + first 8 of md5), sw.js FILES, bump `mygames-vNN` in sw.js and index.html (NEWS_ID). Never touch lastlight-pc.html.

## Plan (most likely favourites first)

| # | id | Name | Genre | Status |
|---|----|------|-------|--------|
| 1 | stormdrop | Stormdrop | 3D battle royale: drop on an island, loot, build walls and ramps, last one standing as the storm closes | live (v166) |
| 2 | redwire | Redwire | Redstone-style contraption puzzles: wires, torches, repeaters, pistons, doors | live (v167) |
| 3 | nightshift | Night Shift | Security-camera horror in a closed toy factory: cameras, doors, power, 7 nights | in testing (DEV) |
| 4 | sumocircuit | Sumo Circuit | removed by the owner (v179); do not rebuild | removed |
| 5 | rootworld | Rootworld | 2D sandbox survival: dig, build, craft, day and night, bosses | in testing (DEV) |
| 6 | voltagerun | Voltage Run | One-touch rhythm runner: jump spikes to the beat across 12 levels | in testing (DEV) |
| 7 | lonewolf | Lone Wolf | 3D wolf life RPG: hunt, find a mate, raise pups, hold your territory | in testing (DEV) |
| 8 | canopycrash | Canopy Crash | Jungle platformer: barrel cannons, mine carts, animal buddies | in testing (v170, another session) |
| 9 | thornwake | Thornwake | Top-down action adventure: overworld, dungeons, items, long story | in testing (DEV) |
| 10 | beringline | Bering Line | Crab fishing boat career: pots, storms, crew, bigger boats | in testing (DEV) |
| 11 | dodgecourt | Dodge Court | 3D dodgeball tournaments | planned |
| 12 | siegesling | Siege Sling | Catapult physics: knock down castles with the fewest shots | in testing (DEV) |
| 13 | dustwater | Dustwater | 3D western town: sheriff, quick-draw duels, bounties | in testing (DEV) |
| 14 | slapshot | Slapshot | Ice hockey career, 3 on 3 | in testing (DEV) |
| 15 | span | Span | Bridge builder with real stress physics | in testing (DEV) |
| 16 | shellshock | Shellshock | Turn-based artillery tanks on destructible hills; 2 players | in testing (DEV) |
| 17 | coastercrest | Coaster Crest | Theme park tycoon with a coaster builder | in testing (DEV) |
| 18 | grindline | Grindline | Skateboard tricks career | in testing (DEV) |
| 19 | acesquadron | Ace Squadron | 1917 biplane dogfight career | in testing (DEV) |
| 20 | casefile | Casefile | Detective cases: search scenes, question suspects, name the culprit | in testing (DEV) |
| 21 | ironfists | Iron Fists | 1v1 fighting game; 2 players on one iPad | in testing (DEV) |
| 22 | driftkings | Drift Kings | Top-down micro racing, up to 4 players on one iPad | in testing (DEV) |
| 23 | pixelloom | Pixel Loom | Picture logic puzzles (nonograms) | planned |
| 24 | reddust | Red Dust | Mars colony management | in testing (DEV) |
| 25 | longbow | Longbow | Archery tournaments with wind | in testing (DEV) |
| 26 | ironfront | Ironfront | Real-time strategy: base, units, campaign | in testing (DEV) |
| 27 | lockbox | Lockbox | Escape room puzzles | in testing (DEV) |
| 28 | rootkit | Rootkit | Hacking puzzle career | planned |
| 29 | shadowline | Shadowline | Stealth ninja platformer | in testing (DEV) |
| 30 | sandspike | Sandspike | Beach volleyball; 2 players on one iPad | planned |

## Log
- 2026-12-13: plan written.
- 2026-12-13: Stormdrop live (commit a9986cc, Pages deploy succeeded). The site host can't be fetched from the build machine, so "live" is checked through the Pages deploy run. Build tools are kept in the project folder at /mnt/project-files/games-build (build/ with build.js, common/, each game source, publish.py; pw/ with the test scripts, npm i playwright-core @sparticuz/chromium).
- 2026-12-13: Redwire live (v167, commit 92d6ae5). Tested in headless Chromium: all 30 puzzles pass through the in-game test, bronze (5 solved) recorded in save and mg_stats, sandbox save, pause, every sheet's close or back button, and Go back to games. Pages deploy succeeded; the live URL itself can't be fetched from the build machine.
- 2026-12-13: Paused before game 3 (nightshift). The usage readout shows the plan's own limits rising while this work runs (5-hour window 0% to 25%, week 46% to 50%), and no Duet credit figure is visible, so the work may be drawing on normal plan limits. Waiting for the owner's word before going on. Next game: 3, nightshift.
- 2026-12-13: Canopy Crash (game 8) built in another chat session and published to Developer mode as v170 (in DEV). Skip it when continuing the plan.
- 2026-12-15: Two extra games made in a chat session (not from the plan list): Fresh Cut (freshcut, barbershop) and Code Red (codered, ambulance driving), both added to Developer mode (DEV) in v184.
- 2026-12-24: 12 games built in one chat session and put in Developer mode (v233, v234): sudschrome, bonebed, nightshift, rootworld, voltagerun, shellshock, ironfists, span, coastercrest, ironfront, driftkings, lonewolf. Tested in headless Chromium at iPad and phone size, touch and keyboard. Not tested on the real iPad.
- 2026-12-24: 12 more games built in one chat session and put in Developer mode (v238): thornwake, dustwater, beringline, casefile, slapshot, grindline, acesquadron, siegesling, shadowline, reddust, longbow, lockbox. Dustwater uses CC0 Quaternius models (assets/dustwater). Tested in headless Chromium at iPad and phone size, touch and keyboard, with Spanish. Not tested on the real iPad.
- 2026-12-28: Xbox controller layer in every game (tools/mg-pad, v249) and 5 more games in Developer mode: The Long Way Home, Room Service, Nine Masks, Boostball, Backseat Battles. All use the same toolkit (`K`, `SCR`, `ACT`); edit the html directly. v250: hub controller page, road trip, sticker album, year in games (tools/hub-plus/hub-more.js), more developer tools (dev-more.js, mg-dev), updates to Midnight Highway, Smile Studio, Duskspire and Pet Life. Tested in headless Chromium with a simulated controller, not on a real iPad or controller.

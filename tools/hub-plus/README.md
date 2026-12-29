# hub-plus
Quests, prizes, my week, what to play, my lists, the message bar and the Developer tools (game lab, message, visitor view, storage).
Edit `hub-plus.js`, `hub-plus.css` or `pets.js`, then run `python3 tools/hub-plus/build.py`: it writes them into index.html between the `<!--hub-plus-->` marks.

## hub-more.js, dev-more.js, hub-more.css (v250)
- hub-more: controller page (`openPadPage`, live test, settings from mg-pad, button lists from `PADS`, which `tools/mg-pad/labels.js` writes), button list on every game sheet, road trip (`hub.trip`: offline check, timer, bingo, score board, picks), sticker album (`hub.hp.sk`, `sh` shiny, `skd` day of the free pack, `skg` rewards), the year in games (`openYear`, dock button Dec 15 to Jan 24).
- dev-more (full Developer mode only, every handler checks `devOn()`): robot tester (loads games in an iframe and puts localStorage back after each one; results in `mg_bot`), publish several, edit names and tags (`const OVR` in index.html through the publishing key, `mg_ovr` until the site has it), order a game (goes to the Idea board starting with ORDER), this device, raw saves, hub cheats, site log.


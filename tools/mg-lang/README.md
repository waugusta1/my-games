# Spanish mode
Settings > Language in the hub sets localStorage `mg_lang` ('es' or 'en'). `mg-lang.js` is pasted into every page and swaps text as it appears (page and canvas).

- Word lists: `common.txt` (all games), `index.txt` (hub), `<gameid>.txt`. One `English = Español` per line. `#` is any number, `*` is any name (order must stay the same).
- After editing: `python3 tools/mg-lang/mk.py` (makes lang/*.js), `python3 tools/mg-lang/inject.py`, add a new `lang/es-<id>.js` to FILES in sw.js, bump the version.
- To find text that is still English: open the game with `mg_lang='es'` and `window.__mgLog=1` set before the page loads, go through its screens, then read `window.__mgMiss`.
- Put `data-nt` on anything people type (names, chat messages) so it is never translated.
- Use natural, neutral Latin American Spanish. Game names stay in English.

Done: hub, Loro, Huellitas Vet, Fritanga!, shared words (menus, pause, settings) in every game.

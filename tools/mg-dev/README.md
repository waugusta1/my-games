# mg-dev

`mg-dev.js` is pasted into every game (not `lastlight-pc.html`, `index.html` or `loro.html`), before the mg-fit script.

- On every device it keeps a small log per game in localStorage `mg_gl`: errors, speed samples and crashes. A crash is a run (`mg_run`) that was never closed. The hub copies it into `hub.log`, so it travels with the play report, and shows it under Developer > Health check.
- Only in Developer or Junior developer mode it adds a pencil tab on the screen edge. Tap it to freeze the game and write a note with a picture of the whole screen (every 3D canvas is read until it is not black, then the buttons and menus are copied on top through an SVG). Drag it to move it (saved per game in `mg_dvpos`).

After editing, and for every new game: `python3 tools/mg-dev/inject.py`

# Skin Deep Spa: 3D Faces

- `build.py` makes `assets/skindeep/heads-<md5>.bin` (six heads with one shared mesh, hairline, collar, soft shading, blackhead spots, eyebrow hairs). Source: MakeHuman base mesh and targets (CC0), `MHDATA` = `makehuman/data` of github.com/makehumancommunity/makehuman.
- `src/h3.js` and `src/h3.css` are the mode. `inject.py` pastes them into `skindeep.html` between the h3 markers and fills in the heads file name. Edit src, then inject.
- `assets/skindeep/three-r128.js` is three.js r128 (MIT), loaded only when 3D Faces is opened.
- When the heads file changes, update its name and md5 in EXTRA (index.html).
- For tests: `H3.dbg` (tick(dt, n), draw, play3, I ...) and `TS=0` to stop the live clock.

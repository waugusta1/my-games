# Seedscope
Minecraft seed map. `seedscope.html` is built from `app/` by `app/build.py` (head scripts come from tracelight.html, then run `tools/mg-lang/inject.py seedscope.html`).
- `engine.c`: wasm engine (terrain, block tiles, jigsaw assembly, structure drawing) on top of cubiomes (github.com/xpple/cubiomes, commit c469489, MIT). Build with `build.sh` (needs `pip install ziglang`); `build.sh so` makes a native library for the Python checks.
- `build_data.py`: makes `structs.bin` (piece sizes, joints, a top view and an inside view per building) and the material list from the `data` branch of github.com/misode/mcmeta (26.4.1). `mat_ids.h` must come from the same run as `structs.bin`.
- Paths in the scripts point at /home/claude/ss and /home/claude/w (cloud workspace).
- Checks: `cmp.py` + `gt.mjs` compare surface height with deepslate (519 of 520 exact); `cmp2.py` compares biomes and structure positions with github.com/Fezumlix/cubiomes (same, except about 1 stronghold in 17 one chunk off and a few structures in thousands).
- New Minecraft version: update cubiomes, add it to VERS in engine.c and VERS in app.js, and rebuild the data.

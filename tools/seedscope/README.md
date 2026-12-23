# Seedscope
Minecraft seed map. `seedscope.html` is built from `app/` by `app/build.py` (head scripts come from tracelight.html, then run `tools/mg-lang/inject.py seedscope.html`).
- `engine.c`: wasm engine (terrain, block tiles, jigsaw assembly, structure drawing) on top of cubiomes (github.com/xpple/cubiomes, commit c469489, MIT). Build with `build.sh` (needs `pip install ziglang`); `build.sh so` makes a native library for the Python checks.
- `build_data.py`: makes `structs.bin` (piece sizes, joints, a top view and an inside view per building) and the material list from the `data` branch of github.com/misode/mcmeta (26.4.1). `mat_ids.h` must come from the same run as `structs.bin`.
- Paths in the scripts point at /home/claude/ss and /home/claude/w (cloud workspace).
- Checks: `cmp.py` + `gt.mjs` compare surface height with deepslate (519 of 520 exact); `cmp2.py` compares biomes and structure positions with github.com/Fezumlix/cubiomes (same, except about 1 stronghold in 17 one chunk off and a few structures in thousands).
- New Minecraft version: update cubiomes, add it to VERS in engine.c and VERS in app.js, and rebuild the data.

## Real worlds (My world, v222)
- `app/world.js` reads a Java world (1.18+): chunks with an entities file and InhabitedTime > 0. Over 1200 ticks = every block (runs per column), else only the top. Hidden ores become plain stone. Output: one `.seedworld` file, stored on the device in IndexedDB `seedscope` (tiles, worlds; key = seed).
- `app/rgb.js` = colours for the zoomed-out picture. `mats2.py` maps all 1,311 blocks to a picture (`out/blocks.json`; page 2 pictures are index 256+). `cfg.py` writes `cfg.js` for the exporter.
- `export.mjs "<world>" out.seedworld`: same thing from the command line. In a sandbox with a time limit use `K=8 PARTS=0,1,2,3`, then `PARTS=4,5,6,7`, then join the parts (join code is at the end of the file).
- Never commit a `.seedworld` file: the repo is public.
- The engine file is published as `engine-<md5>.wasm` (build.py names it, pub.sh updates EXTRA). The iPad's saved assets are matched by path without the `?v=`, so a changed asset with the same name can stay old.

## Flying in 3D (v224)
- `engine.c` `vox()` gives the land as columns plus a tree list, starting anywhere (144 x 144). Nether and End also get a solid/air bit per block.
- `app/vox.js`: `ssVox` = shape and pictures of every block (stairs, slabs, fences, torches...). `ssMesh` = light, corner shading, merged faces; 5 groups per 32 x 32 part (solid, holes, plants, dark, see-through). Runs in the workers (`vmesh` in worker.js).
- `app/fly.js`: second WebGL canvas, side pictures, sky, movement, collisions, buttons. Put inside app.js at `__FLY__`.
- World files v2 (`head.v===2`) keep block states ("oak_stairs|facing=east,half=bottom") and small things. Old files still work: stair directions are guessed.
- export: parts get their own block list, the join step renumbers them.

## Using things in 3D (v225)
- `app/items.js`: doors, trapdoors, gates, buttons, levers, plates, chests and bells are left out of the big meshes (`D.ia` in vox.js, `items` in the mesh result) and drawn as small moving boxes. Blocks moved by pistons become loose `cubes`: the tile is rebuilt once without them (`holes`), then they slide.
- `app/redstone.js` (in the first worker): box of 35 blocks round the button. Settles the circuit as saved, flips the source, then acts only on pistons and devices whose power changed. Repeaters have 1 tick, comparators act like repeaters, no observers, no slime blocks, clocks stop at 60 ticks.
- Changes last until you leave 3D. Nothing is written to the saved copy or to the real world.

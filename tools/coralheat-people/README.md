# Coral Heat models (source)

Everything here makes the people, cars and guns in `coralheat.html`.

- `build_mh.py`, `mh.py`, `mhsdf.py` (current people, since v177): the bodies and faces are the
  MakeHuman hm08 base mesh with its CC0 macro targets (sex, ethnic mix, muscle, weight, proportions),
  MakeHuman's high-poly eyes (iris texture baked to vertex colours) and eyelashes, and MPFB2's CC0
  Mixamo rig and skin weights (fingers folded into the hand). Arms are posed to 45 degrees and legs
  straight so the rest pose matches the old one. Clothes, hair and hats are signed-distance shells
  around a blurred copy of that body. Same part and bone names as before, so the game code is unchanged.
  Data: `git clone https://github.com/makehumancommunity/makehuman` (makehuman/data) and
  `https://github.com/makehumancommunity/mpfb2` (src/mpfb/data), point MHDATA / MPFBDATA at them, then
  `python3 build_mh.py OUTDIR` (needs numpy, scipy, scikit-image, fast-simplification, Pillow).
  All MakeHuman and MPFB assets used are CC0.

- `sdf.py`, `body.py`, `build.py`, `glb.py`: (old people, up to v176; `sdf.py` and `glb.py` are still used) sculpt the man and woman from signed distance fields
  (body, face, hands, clothes, hair, caps), mesh them, decimate, bake ambient occlusion into vertex
  colours, compute skin weights (clothes copy the weights of the body under them) and write
  `assets/coralheat/{man,man_lo,woman,woman_lo}.glb`.
  Run: `python3 build.py m out/man` and `python3 build.py f out/woman` (needs numpy, scikit-image,
  fast-simplification).
- `anims.js` (HumanAnims): every animation, generated in code for our skeleton. Legs use IK so the
  feet plant; the spine stays upright.
- `people.js`: merges the parts a person wears into one skinned mesh; colours come from a slot per vertex.
- `guns.js`: the older code-built guns, kept as a fallback if `guns.glb` fails to load.
- `gunsgen.py`: sculpts the pistol, SMG, pump shotgun and carbine into `assets/coralheat/guns.glb`.
  Run: `python3 gunsgen.py out/guns.glb`.
- `carsgen.py`: sculpts every car body (paint with a hollow cabin, glass, headlights, taillights,
  bumpers, grille, wheel-well liners, sills, mirrors, door handles), with crease-aware normals and baked AO.
  Run: `python3 carsgen.py out/cars_a.glb sedan compact sports super` and
  `python3 carsgen.py out/cars_b.glb pickup muscle suv van`. Police and taxi use the sedan, SWAT uses the van.
- `peoplemat.js`: the people shader (skin pores, hair strands, denim, leather and cloth weave by slot).
- `driver.js`: the seated driver in every car, baked from the low-detail man.
- `patch.py`, `carpatch.py`, `gunpatch.py`: how these were put into `coralheat.html` (each applied once, to the version before it).

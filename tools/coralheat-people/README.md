# Coral Heat people (source)

Everything here makes the people and guns in `coralheat.html`. Nothing is borrowed.

- `sdf.py`, `body.py`, `build.py`, `glb.py`: sculpt the man and woman from signed distance fields
  (body, face, hands, clothes, hair, caps), mesh them, decimate, bake ambient occlusion into vertex
  colours, compute skin weights (clothes copy the weights of the body under them) and write
  `assets/coralheat/{man,man_lo,woman,woman_lo}.glb`.
  Run: `python3 build.py m out/man` and `python3 build.py f out/woman` (needs numpy, scikit-image,
  fast-simplification).
- `anims.js` (HumanAnims): every animation, generated in code for our skeleton. Legs use IK so the
  feet plant; the spine stays upright.
- `people.js`: merges the parts a person wears into one skinned mesh; colours come from a slot per vertex.
- `guns.js`: pistol, SMG, pump shotgun and carbine, built from shapes in code.
- `driver.js`: the seated driver in every car, baked from the low-detail man.
- `patch.py`: how these were put into `coralheat.html` (applied to the version before them).

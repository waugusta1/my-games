# Crumple Zone models

`assets/crumplezone/models.bin` holds the derby cars and scenery trees.
- `gen_new.py` sculpts the wagon, land yacht and school bus with tools/coralheat-people/carsgen.py (copy it and sdf.py next to it, takes about 20 minutes).
- `pack.py` turns those and the Coral Heat cars into light shells split into body, hood, trunk and bumpers, evenly tessellated so they can bend. Needs numpy, scipy and fast-simplification.

After repacking, update the file's md5 in EXTRA in index.html.
crumplezone.html and loosescrews.html are not minified: edit them directly.

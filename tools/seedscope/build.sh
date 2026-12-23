C=../w/cub-xpple
SRC="engine.c $C/finders.c $C/generator.c $C/layers.c $C/biomenoise.c $C/biomes.c $C/noise.c $C/util.c $C/quadbase.c $C/xrms.c $C/xradv.c $C/sin.c $C/carver.c $(ls $C/features/*.c)"
if [ "$1" = so ]; then clang -O2 -g -fwrapv -w -I$C -shared -fPIC -o libss.so $SRC -lm -lpthread; else
python3 -m ziglang cc -target wasm32-wasi -include shim.h -mexec-model=reactor -O3 -fwrapv -w -I$C -ffunction-sections -fdata-sections -Wl,--gc-sections -Wl,-z,stack-size=1048576 -s -o out/engine.wasm $SRC -lm; ls -la out/engine.wasm; fi

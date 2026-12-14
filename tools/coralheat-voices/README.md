# Coral Heat voices (source)

Every fixed line of dialogue is spoken offline by the Kokoro-82M neural voice model (Apache-2.0),
then packed as small MP3s into `assets/coralheat/vo.bin`; the index (`const VO=...` in coralheat.html)
maps `speaker|text` to [offset, length, seconds]. Lines that change at run time still use the iPad's
own speech voices.

- `extract.py coralheat.html lines.json`: finds every fixed line.
- `voice.py lines.json vo.bin vo.json`: speaks them (cast per speaker in `CAST`, some voices blended
  for an accent). Needs `pip install kokoro-onnx soundfile` and the model files
  `kokoro-v1.0.onnx` + `voices-v1.0.bin` from github.com/thewh1teagle/kokoro-onnx releases (set KOKORO=dir).
After changing dialogue, rerun both and paste vo.json into the `const VO=` line.

"""Speak lines.json with Kokoro (Apache-2.0 model, local) -> one small MP3 per line packed into vo.bin + vo.json index"""
import json, sys, os, subprocess, io, time
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
K = os.environ.get('KOKORO', '/home/claude/kokoro')
kk = Kokoro(f'{K}/kokoro-v1.0.onnx', f'{K}/voices-v1.0.bin')
# speaker -> (voice or blend, speed, lang)
CAST = {
    'nico': ('am_michael', 1.0, 'en-us'),
    'rosa': ('af_sarah:7,ef_dora:3', 0.94, 'en-us'),
    'marisol': ('af_heart:7,ef_dora:3', 1.0, 'en-us'),
    'dex': ('bm_george', 1.06, 'en-gb'),
    'vince': ('bm_fable:6,am_onyx:4', 0.95, 'en-gb'),
    'shaw': ('am_fenrir', 0.98, 'en-us'),
    'king': ('bm_lewis', 0.9, 'en-gb'),
    'thug': ('am_onyx:7,em_alex:3', 1.02, 'en-us'),
    'boss': ('am_onyx:6,em_santa:4', 0.9, 'en-us'),
    'radio': ('af_kore', 1.08, 'en-us'),
    'cop': ('am_eric', 1.0, 'en-us'),
    'fare': ('bf_emma', 1.03, 'en-gb'),
    'guard': ('am_adam', 1.0, 'en-us'),
    'racer': ('am_puck', 1.08, 'en-us'),
}


def style(v):
    if ':' not in v:
        return kk.get_voice_style(v)
    acc = 0; tot = 0
    for part in v.split(','):
        n, w = part.split(':'); w = float(w)
        acc = acc + kk.get_voice_style(n) * w; tot += w
    return acc / tot


def main(lines_json, out_bin, out_idx):
    L = json.load(open(lines_json))
    blob = bytearray(); idx = {}
    t0 = time.time()
    for i, (k, t) in enumerate(L):
        v, sp, lang = CAST.get(k, CAST['nico'])
        txt = t.replace('cabrón', 'cabron').replace('Tía', 'Tia').replace('mijo', 'mee-ho').replace('Mijo', 'Mee-ho')
        a, sr = kk.create(txt, voice=style(v), speed=sp, lang=lang)
        a = np.asarray(a, np.float32)
        # trim silence, short fades
        nz = np.where(np.abs(a) > 0.008)[0]
        if len(nz): a = a[max(0, nz[0] - int(.03 * sr)):nz[-1] + int(.12 * sr)]
        f = min(len(a) // 4, int(.01 * sr)); a[:f] *= np.linspace(0, 1, f); a[-f:] *= np.linspace(1, 0, f)
        a = a / max(1e-4, np.abs(a).max()) * 0.89
        wav = io.BytesIO(); sf.write(wav, a, sr, format='WAV', subtype='PCM_16')
        mp3 = subprocess.run(['ffmpeg', '-v', 'error', '-i', '-', '-ac', '1', '-ar', '24000', '-c:a', 'libmp3lame', '-b:a', '40k', '-f', 'mp3', '-'], input=wav.getvalue(), capture_output=True, check=True).stdout
        idx[k + '|' + t] = [len(blob), len(mp3), round(len(a) / sr, 2)]
        blob += mp3
        print(f'{i+1}/{len(L)} {k} {len(a)/sr:.1f}s {time.time()-t0:.0f}s', flush=True)
    open(out_bin, 'wb').write(blob)
    json.dump(idx, open(out_idx, 'w'), ensure_ascii=False, separators=(',', ':'))
    print('bytes', len(blob))


if __name__ == '__main__':
    main(*sys.argv[1:4])

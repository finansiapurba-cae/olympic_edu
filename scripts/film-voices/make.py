"""Records Bibi's Indonesian and English lines for the topic videos. Existing files are kept.

pip install supertonic numpy, and download Supertone/supertonic-3 (OpenRAIL-M) into the model folder.
"""
import argparse, json, pathlib, subprocess
import numpy as np
from supertonic import TTS
from words import words

ap = argparse.ArgumentParser()
ap.add_argument("lines"); ap.add_argument("--model", required=True)
ap.add_argument("--part", default="0/1", help="run several parts side by side: 0/4, 1/4 ...")
ap.add_argument("--steps", type=int, default=12)
args = ap.parse_args()
part, parts = map(int, args.part.split("/"))
root = pathlib.Path(__file__).parents[2] / "public/sounds"
tts = TTS(model_dir=args.model, auto_download=False, intra_op_num_threads=max(1, 4 // parts))
voice = tts.get_voice_style(voice_name="F2")
# Bibi sounds like a child: she speaks slowly, and the recording plays faster. Pitch and
# voice colour rise together, and the pace comes out normal.
CHILD = 1.28

for lang, lines in json.loads(pathlib.Path(args.lines).read_text()).items():
    folder = root / lang
    folder.mkdir(parents=True, exist_ok=True)
    for n, (name, text) in enumerate(sorted(lines.items())):
        file = folder / (name + ".mp3")
        if n % parts != part or file.exists(): continue
        wav, _ = tts.synthesize(words(text, lang), voice_style=voice, lang=lang, speed=1.0 / CHILD, total_steps=args.steps)
        wav = np.asarray(wav, dtype=np.float32).squeeze()
        loud = np.flatnonzero(np.abs(wav) > .012)
        wav = wav[max(0, loud[0] - 1800):loud[-1] + 5300]
        # As loud as the Chinese recordings, measured on the spoken parts only. The limiter softens peaks.
        level = np.sqrt((wav[np.abs(wav) > .012] ** 2).mean())
        wav *= .24 / level
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "f32le", "-ar", str(round(tts.sample_rate * CHILD)), "-ac", "1", "-i", "-",
                        "-af", "alimiter=limit=.89:attack=2:release=40:level=0", "-ar", "24000", "-c:a", "libmp3lame", "-b:a", "32k", str(file)], input=wav.astype("<f4").tobytes(), check=True)

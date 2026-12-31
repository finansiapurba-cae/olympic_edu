"""Records Bibi's Indonesian and English lines for the topic videos. Existing files are kept.

pip install supertonic numpy, and download Supertone/supertonic-3 (OpenRAIL-M) into the model folder.
"""
import argparse, json, pathlib, subprocess
import numpy as np
from supertonic import TTS
from words import pieces, syllables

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
# Young children need time to follow. Lines faster than this many syllables a second are slowed to PACE.
FASTEST, PACE = 5.6, 5.0



def say(text, lang, last):
    wav, _ = tts.synthesize(text, voice_style=voice, lang=lang, speed=.9 / CHILD, total_steps=args.steps)
    wav = np.asarray(wav, dtype=np.float32).squeeze()
    loud = np.flatnonzero(np.abs(wav) > .012)
    count = syllables(text, lang)
    rate = count / ((loud[-1] - loud[0]) / tts.sample_rate / CHILD)
    if count >= 6 and rate > FASTEST:
        # The model stutters when it is asked to speak very slowly, so the recording is stretched.
        wav = np.frombuffer(subprocess.run(["ffmpeg", "-loglevel", "error", "-f", "f32le", "-ar", str(tts.sample_rate), "-ac", "1", "-i", "-",
            "-af", f"atempo={max(.72, PACE / rate):.3f}", "-f", "f32le", "-"], input=wav.tobytes(), capture_output=True, check=True).stdout, dtype=np.float32)
        loud = np.flatnonzero(np.abs(wav) > .012)
    # Longer rests after a sentence than inside one.
    rest = 5300 if last else 11000 if text[-1] in ".?!" else 4200 if text[-1] == "," else 2500
    wav = wav[max(0, loud[0] - 1800):loud[-1] + 2500]
    level = np.sqrt((wav[np.abs(wav) > .012] ** 2).mean())
    return np.concatenate([wav * .13 / level, np.zeros(rest - 2500, np.float32)])


for lang, lines in json.loads(pathlib.Path(args.lines).read_text()).items():
    folder = root / lang
    folder.mkdir(parents=True, exist_ok=True)
    for count, (name, text) in enumerate(sorted(lines.items())):
        file = folder / (name + ".mp3")
        if count % parts != part or file.exists(): continue
        parts_said = pieces(text, lang)
        wav = np.concatenate([say(said, spoken_in, n == len(parts_said) - 1) for n, (spoken_in, said) in enumerate(parts_said)])
        # As loud as the Chinese recordings, measured on the spoken parts only. The limiter softens peaks.
        level = np.sqrt((wav[np.abs(wav) > .012] ** 2).mean())
        wav *= .24 / level
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "f32le", "-ar", str(round(tts.sample_rate * CHILD)), "-ac", "1", "-i", "-",
                        "-af", "alimiter=limit=.89:attack=2:release=40:level=0", "-ar", "24000", "-c:a", "libmp3lame", "-b:a", "32k", str(file)], input=wav.astype("<f4").tobytes(), check=True)

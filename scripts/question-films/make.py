"""Makes one landscape film per question: Bibi reads it, lets the child try, then explains each step.

python scripts/question-films/make.py <question id> <voices folder> <output folder> --music <wav> --url <Vite address of index.html> [--langs id,en]
The voices come from record.py.
"""
import argparse, json, math, os, pathlib, subprocess, sys, tempfile
import numpy as np
from PIL import Image
here = pathlib.Path(__file__).parent; root = here.parents[1]
ap = argparse.ArgumentParser()
for x in ("id", "voices", "out"): ap.add_argument(x)
ap.add_argument("--music", required=True); ap.add_argument("--url", required=True); ap.add_argument("--langs", default="id,en")
a = ap.parse_args(); langs = a.langs.split(","); SR, FPS, W, H = 48000, 30, 1920, 1080
packs = json.loads((root / "src/data/bank/paket.json").read_text())
q = next(q for p in (packs.values() if isinstance(packs, dict) else packs) for q in p["soal"] if q["id"] == a.id)


def sound(p):
    return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", str(p), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, "<f4").copy()


def voice(key):
    p = pathlib.Path(a.voices) / f"{a.id}_{key}.wav"
    x = sound(p if p.exists() else pathlib.Path(a.voices) / f"{key}.wav")
    loud = np.where(np.abs(x) > .012)[0]
    return x[max(0, loud[0] - 1500):loud[-1] + 6000]


# The plan: pictures and what is heard while each one shows.
plan, heard, chimes, t = [], [], [], 0.0
def show(seconds, **state):
    global t
    plan.append((t, state)); t += seconds
def talk(key, before=.25, after=.35, **state):
    for n, lang in enumerate(langs):
        v = voice(f"{key}_{lang}"); lead = before if n == 0 else .1
        heard.append((t + lead, v, key, lang)); show(lead + len(v) / SR + (after if n == len(langs) - 1 else .25), say=lang, **state)
steps = len(q["teks"]["id"]["pembahasan"])
talk("ask", .6, .5, phase="ask", step=0, count=0)
talk("think", phase="think", step=0, count=0)
for n in range(5, 0, -1): show(1, phase="think", step=0, count=n, say="")
for k in range(steps):
    end = k == steps - 1
    if end: chimes.append(t + .05)
    talk(f"step{k}", .75 if end else .3, .9 if end else .6, phase="answer" if end else "step", step=k, count=0)
talk("end", .2, .5, phase="end", step=steps - 1, count=0); show(.9, phase="end", step=steps - 1, count=0, say="")
total = t

tmp = pathlib.Path(tempfile.mkdtemp(prefix="qf-"))
shots = [dict(file=str(tmp / f"{n}.png"), state=dict(id=a.id, langs=langs, **s)) for n, (_, s) in enumerate(plan)]
(tmp / "jobs.json").write_text(json.dumps(dict(url=a.url, shots=shots)))
subprocess.run(["node", str(here / "shots.cjs"), str(tmp / "jobs.json")], check=True)
stills = [np.asarray(Image.open(s["file"]).convert("RGB")) for s in shots]

# Voice, a soft chime at the answer, and music that steps back while Bibi talks.
track = np.zeros(int((total + 1) * SR), "f4"); duck = np.ones(len(track), "f4")
for at, v, *_ in heard:
    p = int(at * SR); track[p:p + len(v)] += v * .9; duck[max(0, p - 7000):p + len(v) + 7000] = .3
ding = sound(root / "public/sounds/correct.mp3") * .35; tick = sound(root / "public/sounds/tap.mp3") * .25
for at, s in [(c, ding) for c in chimes] + [(at, tick) for at, s in plan if s["count"]]:
    p = int(at * SR); s = s[:len(track) - p]; track[p:p + len(s)] += s
music = sound(a.music); music = music[:np.where(np.abs(music) > .004)[0][-1]]; fade = 2 * SR; r = np.linspace(0, 1, fade, dtype="f4"); loop = music.copy()
while len(loop) < len(track): loop = np.concatenate([loop[:-fade], loop[-fade:] * (1 - r) + music[:fade] * r, music[fade:]])
track = (track + loop[:len(track)] * .4 * np.convolve(duck, np.ones(9600, "f4") / 9600, "same"))[:int(total * SR)]; track[-SR:] *= np.linspace(1, 0, SR)
wav = tmp / "a.wav"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-af", "loudnorm=I=-15:TP=-1.5", "-ar", "48000", "-ac", "2", str(wav)], input=track.astype("<f4").tobytes(), check=True)

# Bibi hovers, and nods while talking.
bee = Image.open(root / "src/assets/bee.webp").convert("RGBA"); bee = bee.crop(bee.getbbox()); bee.thumbnail((270, 255), Image.LANCZOS)
pad = 24; canvas = Image.new("RGBA", (bee.width + 2 * pad, bee.height + 2 * pad)); canvas.paste(bee, (pad, pad))
poses = []
for d in range(-6, 7):
    p = np.asarray(canvas.rotate(d, Image.BICUBIC)).astype("f4"); poses.append((p[..., :3], p[..., 3:] / 255))
cx, cy = 1560, 712  # middle of the free space below the options
os.makedirs(a.out, exist_ok=True); film = pathlib.Path(a.out) / f"{a.id}-{'-'.join(langs)}.mp4"
enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-i", str(wav), "-vf", "scale=out_color_matrix=bt709",
                        "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
                        "-c:a", "aac", "-b:a", "160k", "-t", f"{total:.3f}", "-movflags", "+faststart", str(film)], stdin=subprocess.PIPE)
now, soft = 0, 7
for f in range(int(total * FPS)):
    s = f / FPS
    while now + 1 < len(plan) and plan[now + 1][0] <= s: now += 1
    since = (s - plan[now][0]) * FPS
    if now and since < soft:
        m = (since + 1) / (soft + 1); m = m * m * (3 - 2 * m)
        pic = (stills[now - 1] * np.float32(1 - m) + stills[now] * np.float32(m)).astype("u1")
    else: pic = stills[now].copy()
    talking = any(at <= s <= at + len(v) / SR for at, v, *_ in heard)
    rgb, alpha = poses[round(6 + (4.5 * math.sin(s * 7) if talking else 2 * math.sin(s * 1.8)))]
    h, w = alpha.shape[:2]; x = cx - w // 2; y = cy - h // 2 + round(9 * math.sin(s * 2.4))
    spot = pic[y:y + h, x:x + w]; spot[:] = (spot * (1 - alpha) + rgb * alpha).astype("u1")
    enc.stdin.write(pic.tobytes())
enc.stdin.close(); assert enc.wait() == 0
json.dump([(k, l, round(at, 2), round(at + len(v) / SR, 2)) for at, v, k, l in heard], open(film.with_suffix(".json"), "w"))
print(film, round(total, 1), "s", round(film.stat().st_size / 1e6, 1), "MB")

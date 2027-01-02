"""Records Bibi's lines for the question films with the same voice as the topic videos.

python scripts/question-films/record.py <pack id> <output folder> --model <Supertonic 3 folder> --ears <faster-whisper folder>
Every take is listened to by speech recognition. A line with a stutter is recorded again, and the clearest take stays.
Lines that read badly get their own wording in spoken.json.
"""
import argparse, difflib, json, pathlib, re, subprocess, sys
here = pathlib.Path(__file__).parent
sys.path.insert(0, str(here.parent / "film-voices"))
from words import words, syllables, indonesian, english  # noqa: E402

EMOJI = {"🔺": ("segitiga merah", "red triangle"), "🔵": ("lingkaran biru", "blue circle"), "🟩": ("kotak hijau", "green square"), "⭐": ("bintang", "star"),
         "🟥": ("kotak merah", "red square"), "🟦": ("kotak biru", "blue square")}
ORDINAL = {1: "first", 2: "second", 3: "third", 5: "fifth", 8: "eighth", 9: "ninth", 12: "twelfth"}


def spoken(text, lang):
    """The sentence the way a teacher says it."""
    i = lang == "en"
    t = re.sub(r"\\d?frac\{([^{}]+)\}\{([^{}]+)\}", r"\1/\2", text)
    t = t.replace("\\times", "×").replace("\\div", "÷").replace("{,}", ",").replace("\\", "").replace("…", "...")
    for k, v in EMOJI.items(): t = re.sub(k + r"\s*", v[i] + ", ", t)
    t = re.sub(r",\s*([.?!:)])", r"\1", t).replace(", ... ", ", ").replace(", (", " (")
    t = re.sub(r"\s*=\s*", " = ", t.replace("$", ""))
    t = re.sub(r"(?<=\d) : (?=\d)", " ÷ ", t)
    t = re.sub(r"(?<=\d) [-−] (?=\d)", " minus " if i else " dikurangi ", t)
    t = re.sub(r"Rp([\d.,]*\d)", r"\1 rupiah", t)
    if i: t = re.sub(r"\b(\d+)(?:st|nd|rd|th)\b", lambda m: ORDINAL.get(int(m[1]), english(int(m[1])) + "th"), t)
    else: t = re.sub(r"\bke-(\d+)", lambda m: "pertama" if m[1] == "1" else "ke" + indonesian(int(m[1])), t)
    t = re.sub(r"\s*\.\.\.\s*$", " what?" if i else " berapa?", t)
    t = re.sub(r",?\s*\.\.\.", ".", t)
    return re.sub(r"\s*\(([^()]*)\)\s*\.", r", \1.", t)


SAY = {"think": ("Coba jawab dulu, ya!", "Try it first!"), "end": ("Hebat! Ayo coba soal berikutnya.", "Great work! Let's try the next one.")}


def script(question):
    fix = json.loads((here / "spoken.json").read_text())
    out = {}
    for n, lang in enumerate(("id", "en")):
        t = question["teks"][lang]
        rows = {"ask": t["pertanyaan"], **{f"step{k}": s for k, s in enumerate(t["pembahasan"])}}
        for k, s in rows.items(): out[f"{k}_{lang}"] = fix.get(f"{question['id']}_{k}_{lang}") or spoken(s, lang)
        for k, s in SAY.items(): out[f"{k}_{lang}"] = s[n]
    return out


CHILD, FASTEST, PACE = 1.28, 5.6, 5.0  # as in film-voices/make.py


def plain(s, lang):
    """Only the letters, with numbers and signs as words, to compare what was heard with what was meant."""
    i = lang == "en"
    s = re.sub(r"(?<=\d)[.,](?=\d{3})", "", s).lower().replace("-", " ").replace("kaos", "kaus").replace("rp", "")
    for a, b in (("+", ("tambah", "plus")), ("=", ("sama dengan", "equals")), ("÷", ("dibagi", "divided by")), ("cm", ("senti", "centimeters"))): s = s.replace(a, f" {b[i]} ")
    s = re.sub(r"(?<=\d)\s*[x×]\s*(?=\d)", " times " if i else " kali ", s)
    return re.sub("[^a-z]", "", words(re.sub(r"(\d)(?=[a-z])", r"\1 ", s), lang).lower())


if __name__ == "__main__":
    ap = argparse.ArgumentParser(); ap.add_argument("pack"); ap.add_argument("out"); ap.add_argument("--model"); ap.add_argument("--ears")
    ap.add_argument("--list", action="store_true"); ap.add_argument("--part", default="0/1"); ap.add_argument("--takes", type=int, default=6)
    a = ap.parse_args(); part, parts = map(int, a.part.split("/"))
    packs = json.loads((here.parents[1] / "src/data/bank/paket.json").read_text())
    pack = next(p for p in (packs.values() if isinstance(packs, dict) else packs) if p["id"] == a.pack)
    lines = {f"{q['id']}_{k}": v for q in pack["soal"] for k, v in script(q).items() if k[:3] not in ("thi", "end")}
    lines |= {f"{k}_{lang}": v[n] for k, v in SAY.items() for n, lang in enumerate(("id", "en"))}
    if a.list:
        for k, v in lines.items(): print(k, "|", words(v, k[-2:]))
        sys.exit()
    import numpy as np
    from supertonic import TTS
    from faster_whisper import WhisperModel
    tts = TTS(model_dir=a.model, auto_download=False, intra_op_num_threads=max(1, 4 // parts)); voice = tts.get_voice_style(voice_name="F2")
    ears = WhisperModel(a.ears, device="cpu", compute_type="int8", cpu_threads=max(1, 4 // parts))

    def pipe(x, rate, filters, out):
        return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(rate), "-ac", "1", "-i", "-", "-af", filters, "-ar", str(out), "-f", "f32le", "-"],
                                            input=x.astype("<f4").tobytes(), capture_output=True, check=True).stdout, "<f4")

    def say(text, lang, last, speed):
        wav = np.asarray(tts.synthesize(text, voice_style=voice, lang=lang, speed=speed / CHILD, total_steps=12)[0], "f4").squeeze()
        loud = np.flatnonzero(np.abs(wav) > .012); count = syllables(text, lang)
        rate = count / ((loud[-1] - loud[0]) / tts.sample_rate / CHILD)
        if count >= 6 and rate > FASTEST:
            wav = pipe(wav, tts.sample_rate, f"atempo={max(.72, PACE / rate):.3f}", tts.sample_rate); loud = np.flatnonzero(np.abs(wav) > .012)
        wav = wav[max(0, loud[0] - 1800):loud[-1] + 2500]
        return np.concatenate([wav * .13 / np.sqrt((wav[np.abs(wav) > .012] ** 2).mean()), np.zeros(2800 if last else 8500 if text[-1] in ".?!" else 3000, "f4")])

    folder = pathlib.Path(a.out); folder.mkdir(parents=True, exist_ok=True)
    for count, (name, text) in enumerate(lines.items()):
        file = folder / (name + ".wav"); lang = name[-2:]
        if count % parts != part or file.exists(): continue
        # One short piece at a time: the voice stumbles in long sentences.
        said = [p.strip() for p in re.findall(r".+?(?:[.?!:]+(?=\s|$)|$)", words(text, lang)) if p.strip()]
        for n in range(len(said) - 2, -1, -1):
            if len(said[n].split()) < 3 and said[n][-1] == ":": said[n:n + 2] = [said[n] + " " + said[n + 1]]
        best, note = [], []
        for n, piece in enumerate(said):
            kept = (-1, None, "")
            for take in range(a.takes):
                wav = pipe(say(piece.replace(":", ","), lang, n == len(said) - 1, .9 + .06 * (take % 4)), round(tts.sample_rate * CHILD), "anull", 48000)
                hear = "".join(x.text for x in ears.transcribe(np.pad(pipe(wav, 48000, "anull", 16000), 4000), language=lang, beam_size=3)[0])
                clear = difflib.SequenceMatcher(None, plain(piece, lang), plain(hear, lang), autojunk=False).ratio()
                if clear > kept[0]: kept = (clear, wav, hear.strip())
                if clear > .985: break
            best.append(kept[1])
            if kept[0] <= .985: note.append(f"{kept[0]:.2f} [{piece}] heard [{kept[2]}]")
        wav = np.concatenate(best); wav = wav * .2 / np.sqrt((wav[np.abs(wav) > .012] ** 2).mean())
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", "48000", "-ac", "1", "-i", "-", "-af", "alimiter=limit=.89:attack=2:release=40:level=0", str(file)], input=wav.astype("<f4").tobytes(), check=True)
        print(name, *note, flush=True)

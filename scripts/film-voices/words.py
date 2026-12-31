"""Spell out numbers and signs, so the voice reads them the way a teacher would say them."""
import re

ID = "nol satu dua tiga empat lima enam tujuh delapan sembilan sepuluh sebelas".split()
EN = ("zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen "
      "sixteen seventeen eighteen nineteen").split()
TENS = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split()


def indonesian(n):
    if n < 12: return ID[n]
    if n < 20: return ID[n - 10] + " belas"
    for size, one, many in ((1000000, "satu juta", "juta"), (1000, "seribu", "ribu"), (100, "seratus", "ratus"), (10, "", "puluh")):
        if n >= size:
            head = one if n // size == 1 else indonesian(n // size) + " " + many
            return (head + " " + (indonesian(n % size) if n % size else "")).strip()


def english(n):
    if n < 20: return EN[n]
    if n < 100: return TENS[n // 10] + ("-" + EN[n % 10] if n % 10 else "")
    for size, name in ((1000000, "million"), (1000, "thousand"), (100, "hundred")):
        if n >= size:
            return (english(n // size) + " " + name + " " + (english(n % size) if n % size else "")).strip()


SIGNS = {
    "id": {"×": "kali", "+": "tambah", "÷": "dibagi", "−": "negatif", "=": "sama dengan", "≈": "kira-kira", "∶": "banding", "%": "persen",
           "°": "derajat", "²": "kuadrat", "π": "pi", "/": "per", "–": "sampai", "🍌": "pisang",
           "cm": "senti", "km": "kilometer", "kg": "kilogram", "m": "meter"},
    "en": {"×": "times", "+": "plus", "÷": "divided by", "−": "negative", "=": "equals", "≈": "about", "∶": "to", "%": "percent",
           "°": "degrees", "²": "squared", "π": "pi", "/": "over", "–": "to", "🍌": "banana",
           "cm": "centimeters", "km": "kilometers", "kg": "kilograms", "m": "meters"},
}


def words(text, lang):
    say = indonesian if lang == "id" else english
    group, point = (r"\.", ",") if lang == "id" else (",", r"\.")
    t = text.replace("“", '"').replace("”", '"').replace("’", "'")
    if lang == "id": t = re.sub(r"\b0?(\d{1,2})\.00\b", r"\1", t)
    t = re.sub(r"(?<=\d)" + group + r"(?=\d{3}\b)", "", t)
    t = re.sub(r"(\d+)" + point + r"(\d+)", lambda m: say(int(m[1])) + (" koma " if lang == "id" else " point ")
               + " ".join(say(int(d)) for d in m[2]), t)
    # "3 koma 1 4" from the shared math reader already has separate digits.
    t = re.sub(r"\d+", lambda m: say(int(m[0])), t)
    signs = SIGNS[lang]
    t = re.sub(r"(?<![^\W\d_])(cm|km|kg|m)(?![^\W\d_])(?!')", lambda m: signs[m[1]], t)
    t = re.sub("[" + "".join(k for k in signs if len(k) == 1 and k != "m") + "]", lambda m: " " + signs[m[0]] + " ", t)
    if lang == "en": t = re.sub(r"\b(one (?:centi|kilo)?meter)s\b", r"\1", t)
    if lang == "id": t = t.replace("(x, y)", "eks, ye")
    t = re.sub(r"\((\w+, \w+)\)", r"\1", t)  # A point is read without a pause before it.
    t = re.sub(r"[()]", ", ", t).replace('"', "").replace("→", "")
    # Roman numerals are read letter by letter.
    t = re.sub(r"\b[IVX]{2,}\b", lambda m: ", ".join(m[0]), t)
    t = re.sub(r"\s+([,.!?:;])", r"\1", re.sub(r"\s+", " ", t)).strip(" ,;:")
    t = re.sub(r",(\s*,)+", ",", t)
    t = t[:1].upper() + t[1:]
    return t if re.search(r"[.!?…]$", t) else t + "."


# English words that the Indonesian lines explain. They need the English pronunciation.
ENGLISH = r"""good night this that can't can like my with put on wear the let's there is are eat drink feel teen triangle
square down up in under am you he she it we they have has an at read reader to some should enjoy go o['’]clock half past
first second third audience conductor see saw hear heard sun around by foot who where when went than his her think into
out of turn off made big large small many much will going was were did then finally because predict found need want
always never""".split()
_WORD = "(?:" + "|".join(sorted((w.replace("'", "['’]") if "[" not in w else w for w in ENGLISH), key=len, reverse=True)) + ")"
_ONE = rf"(?:\b{_WORD}\b|\bI(?= (?:like|feel|think|temannya|dan kata)|, you)|(?<=[Pp]akai )a\b(?=[ .,])|(?<=[Aa]tau )a\b)"
_RUN = re.compile(rf"({_ONE}(?:,? (?!see jadi){_ONE})*)", re.I)
# Word endings are read by their Indonesian letter names.
ENDINGS = {"s": "es", "es": "e, es", "ed": "e, de", "er": "e, er", "th": "te, ha", "ly": "el, ye", "est": "e, es, te", "x": "eks"}
_ENDING = re.compile(r"(?:(?<=ambah )|(?<=atau )|(?<=pakai )|(?<=khiran )|(?<=ujungnya ))(?:s|es|ed|er|th|ly|est|x)\b")


def pieces(text, lang):
    """The parts of a line with the language that each one is read in."""
    if lang != "id": return [(lang, words(text, lang))]
    if not _RUN.search(text) and not _ENDING.search(text): return [("id", words(text, "id"))]
    out = []
    for i, part in enumerate(_RUN.split(_ENDING.sub(lambda m: ENDINGS[m[0]], text))):
        if not re.search(r"\w", part):
            if out: out[-1] = (out[-1][0], out[-1][1] + part.strip())
            continue
        lead = re.match(r"\s*([,.?!:;]*)\s*", part)
        if lead[1] and out: out[-1] = (out[-1][0], out[-1][1] + lead[1])
        kind = "en" if i % 2 else "id"
        body = part[lead.end():].strip()
        said = words(body, kind)
        out.append((kind, said if re.search(r"[.,!?:;]$", body) else said.rstrip(".")))
    # A comma keeps the voice up when the sentence goes on.
    return [(kind, t if re.search(r"[.,!?:;]$", t) or n == len(out) - 1 else t + ",") for n, (kind, t) in enumerate(out)]


def syllables(said, lang):
    return len(re.findall("[aiueoy]+" if lang == "en" else "ai|au|[aiueo]", said.lower()))

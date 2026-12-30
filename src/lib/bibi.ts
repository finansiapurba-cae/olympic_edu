import type { Bahasa, Huruf, Soal } from "../types";
import { acakPilihan } from "./permainan";
import { acak } from "./util";

export const labels: Huruf[] = ["A", "B", "C", "D"];
export const translate = (language: Bahasa) => (id: string, en: string, zh: string) => ({ id, en, zh })[language];

// Pick the opponent's answer and time before the student sees the question.
export const levels = [
  { seconds: 24, accuracy: .45 },
  { seconds: 15, accuracy: .68 },
  { seconds: 8, accuracy: .88 },
];

/** The wording of a question without its numbers, names of characters and quoted words. */
const shape = (q: Soal) => new Set((q.teks.en.pertanyaan.toLowerCase()
  .replace(/[“"‘'][^”"’']*[”"’']/g, " _ ").replace(/\d[\d.,{}]*/g, "#").replace(/[^a-z#_\s-]/g, " ")
  .match(/\S+/g) ?? []));
/** 1 for the same kind of question, 0 for nothing in common. */
export function alike(a: Soal, b: Soal) {
  const x = shape(a), y = shape(b);
  const both = [...x].filter(word => y.has(word)).length;
  return both / Math.max(1, x.size + y.size - both);
}

/** Two questions this alike differ only in their numbers. */
const SAME_KIND = 0.75;

/**
 * Questions of different kinds. Anything in `recent` only returns when the topic has nothing else left.
 * A topic with few kinds borrows some from `earlier`, topics the child has already passed.
 */
export function pickVaried(pool: Soal[], count: number, recent: (q: Soal) => boolean = () => false, earlier: Soal[] = []) {
  const spare = acak(earlier.filter(q => !recent(q))).slice(0, 80);
  const mixed = acak(pool);
  const waiting = [...mixed.filter(q => !recent(q)), ...mixed.filter(recent)];
  const chosen: Soal[] = [];
  while (chosen.length < count && waiting.length) {
    const fresh = waiting.filter(q => !recent(q)).slice(0, 60);
    const options = fresh.length ? fresh : waiting.slice(0, 60);
    const score = (q: Soal) => Math.max(0, ...chosen.map(c => alike(q, c)));
    const best = options.reduce((a, b) => score(b) < score(a) ? b : a);
    if (score(best) > SAME_KIND && chosen.length >= Math.ceil(count / 2)) {
      const other = spare.find(q => score(q) <= SAME_KIND);
      if (other) { chosen.push(other); continue; }
    }
    chosen.push(best);
    waiting.splice(waiting.indexOf(best), 1);
  }
  return chosen;
}

export function planRace(pool: Soal[], level: number, recent?: (q: Soal) => boolean, earlier?: Soal[]) {
  const { seconds, accuracy } = levels[level];
  return pickVaried(pool, 5, recent, earlier).map(source => {
    const { soal: q, asal } = acakPilihan(source);
    const wrong = labels.filter(h => h !== q.kunci);
    const bot = Math.random() < accuracy ? q.kunci : wrong[Math.floor(Math.random() * wrong.length)];
    const extra = q.tingkat === "sulit" ? 1.8 : q.tingkat === "sedang" ? 1.35 : 1;
    return { q, asal, source, bot, ms: Math.round(seconds * extra * (.85 + Math.random() * .3)) * 1000 };
  });
}

export type Round = ReturnType<typeof planRace>[number];

/** Some questions cannot be answered without their picture. */
export const needsPicture = (q: Soal) => q.mapel === "eng" || /\bpicture\b/i.test(q.teks.en.pertanyaan);

/** Asking for help gives up the point for being fastest. */
export function scoreRound(round: Pick<Round, "q" | "bot" | "ms">, pick: Huruf, elapsed: number, helped = false) {
  const right = pick === round.q.kunci;
  const botRight = round.bot === round.q.kunci;
  const first = elapsed < round.ms;
  return {
    pick,
    you: right ? 2 + Number(botRight && first && !helped) : 0,
    bibi: botRight ? 2 + Number(right && !first) : 0,
  };
}

// No evaluation of input. Only accept a single operation on small whole numbers.
export function arithmetic(input: string, lang: Bahasa) {
  const tr = translate(lang);
  const expression = input.normalize("NFKC").trim().toLowerCase()
    .replace(/^(?:what(?:'s| is)|calculate|solve|berapa|hitung|幫我算)\s*/, "")
    .replace(/\s*(?:=|是多少)?\s*\??$/, "");
  const match = /^(\d{1,4})\s*(\+|−|-|×|x|\*|÷|\/|plus|minus|times|divided by|tambah|kurang|kali|bagi|加|減|乘|除以)\s*(\d{1,4})$/.exec(expression);
  if (!match) return;
  const [, left, op, right] = match;
  const a = Number(left), b = Number(right);
  if (["+", "plus", "tambah", "加"].includes(op)) {
    const tens = b - b % 10;
    const hint = tens && b % 10
      ? tr(`Tambah ${tens} dulu jadi ${a + tens}, baru tambah ${b % 10}.`, `Add ${tens} first to get ${a + tens}, then add ${b % 10}.`, `先加 ${tens} 得到 ${a + tens}，再加 ${b % 10}。`)
      : tr(`Mulai dari ${a}, maju ${b} langkah.`, `Start at ${a} and move ${b} steps to the right.`, `從 ${a} 開始，向右走 ${b} 步。`);
    return hint + `\n${a} + ${b} = ${a + b}`;
  }
  if (["-", "−", "minus", "kurang", "減"].includes(op)) {
    return tr(`Mulai dari ${a}, mundur ${b} langkah.`, `Start at ${a} and move ${b} steps left.`, `從 ${a} 開始，向左走 ${b} 步。`)
      + `\n${a} − ${b} = ${a - b}\n` + tr("Cek", "Check", "驗算") + `   ${a - b} + ${b} = ${a}`;
  }
  if (["x", "*", "×", "times", "kali", "乘"].includes(op)) {
    const n = Math.min(a,b), group = Math.max(a,b);
    const hint = n > 1 && n <= 6 ? Array(n).fill(group).join(" + ")
      : tr(`${n} kelompok, masing-masing ${group}.`, `Think of ${n} groups of ${group}.`, `有 ${n} 組，每組 ${group} 個。`);
    return hint + `\n${a} × ${b} = ${a * b}`;
  }
  if (b === 0) return tr("Dibagi nol itu tidak bisa, ya.", "Division by zero is undefined. Try a different divisor.", "不能除以零，請換一個除數。");
  const quotient = Math.floor(a / b), rest = a % b;
  return tr(`Bagi ${a} jadi ${b} kelompok yang sama banyak.`, `Share ${a} equally among ${b} groups.`, `把 ${a} 平均分成 ${b} 組。`)
    + `\n${a} ÷ ${b} = ${quotient}` + (rest ? tr(" sisa ", " remainder ", " 餘 ") + rest : "")
    + `\n${quotient} × ${b} + ${rest} = ${a}`;
}

export function normalize(text: string) {
  return text.toLowerCase().normalize("NFKD").replace(/u\u0308/g, "ü").replace(/\p{M}/gu, "")
    .replace(/[?？!！。.,，"“”「」]/g, "").trim().replace(/\s+/g, " ");
}

export function lookup(input: string, words: Soal[]) {
  const search = normalize(input)
    .replace(/^(?:how (?:do (?:you|i) say|to say)|what is|what does|translate|pinyin|apa arti|apa bahasa mandarin(?:nya)?|arti|terjemahkan) /, "")
    .replace(/(?: in (?:traditional )?chinese| mean| dalam bahasa mandarin|是什麼意思|怎麼說|的拼音)$/, "").trim();
  if (!search) return;
  return words.find(q => {
    const [word, reading, en] = q.teks.en.pembahasan[0].split(" · ");
    const id = q.teks.id.pembahasan[0].split(" · ")[2];
    return [word, en, id, reading].some(value => normalize(value) === search)
      || normalize(reading).replace(/ /g, "") === search.replace(/ /g, "");
  });
}

export function wordHint(q: Soal, lang: Bahasa) {
  const tr = translate(lang);
  const [word, reading] = q.teks.en.pembahasan[0].split(" · ");
  if (q.susunan) {
    const last = q.susunan[q.susunan.length - 1];
    return tr(`Kalimat ini berakhir dengan “${last}”.`, `The sentence ends with “${last}”.`, `這個句子的最後是「${last}」。`);
  }
  if (q.pola === "baca" && lang !== "zh") {
    const letter = q.teks[lang].pilihan[q.kunci][0];
    return tr(`Artinya dimulai dengan huruf “${letter}”.`, `The meaning starts with the letter “${letter}”.`, "");
  }
  const first = reading.split(" ")[0];
  const initial = normalize(first)[0];
  return tr(`Cari ${word.length} karakter. Bunyi pertama dimulai dengan “${initial}”.`,
    `Look for ${word.length} ${word.length === 1 ? "character" : "characters"}. The first sound starts with “${initial}”.`,
    `找一個有 ${word.length} 個字的答案。第一個音節以「${initial}」開頭。`);
}

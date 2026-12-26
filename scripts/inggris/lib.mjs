// Templat soal mata pelajaran Bahasa Inggris (dipakai scripts/inggris/kelasN.mjs).
// Materi (kata, kalimat) selalu berbahasa Inggris; perintah dan pembahasan mengikuti bahasa aplikasi (id/en/zh).
// Setiap templat tetap dijalankan sekali per bahasa dengan keadaan acak yang sama (lihat soal/lib.mjs).
import { T } from "../soal/lib.mjs";

export const KAT = "English";

/** Daftar kata: [inggris, indonesia, mandarin, emoji?] */
export const W = (daftar) => daftar.map(([en, id, zh, e]) => ({ en, id, zh, e }));

const eja = (w) => w.split("").filter((c) => c !== " ").join("-");

/** Ejaan keliru yang masuk akal: tukar huruf, hilang huruf, huruf ganda, ganti vokal. */
export function salahEja(r, kata) {
  const calon = [];
  const huruf = kata.split("");
  for (let i = 0; i < huruf.length - 1; i++) {
    if (huruf[i] === " " || huruf[i + 1] === " " || huruf[i] === huruf[i + 1]) continue;
    const b = [...huruf];
    [b[i], b[i + 1]] = [b[i + 1], b[i]];
    calon.push(b.join(""));
  }
  for (let i = 1; i < huruf.length; i++) if (huruf[i] !== " ") calon.push(kata.slice(0, i) + kata.slice(i + 1));
  for (let i = 1; i < huruf.length; i++) if (/[a-z]/.test(huruf[i]) && huruf[i] !== huruf[i - 1]) calon.push(kata.slice(0, i) + huruf[i] + kata.slice(i));
  const VOKAL = { a: "e", e: "a", i: "e", o: "u", u: "o" };
  for (let i = 0; i < huruf.length; i++) if (VOKAL[huruf[i]]) calon.push(kata.slice(0, i) + VOKAL[huruf[i]] + kata.slice(i + 1));
  const bersih = [...new Set(calon)].filter((x) => x !== kata && !x.includes("  ") && x.trim() === x);
  return r.shuffle(bersih).slice(0, 3);
}

const tiga = (r, daftar, w) => r.sample(daftar.filter((x) => x !== w), 3);

/** Gambar → kata Inggris. */
export const tGambar = (topik, kata, n = 4, tingkat = "mudah") =>
  T(KAT, topik, tingkat, (r, { t }) => {
    const ada = kata.filter((x) => x.e);
    const w = r.pick(ada);
    return {
      pertanyaan: t("Gambar ini bahasa Inggrisnya apa, ya?", "What is this in English?", "圖中的東西，英文怎麼說？"),
      jawaban: w.en,
      salah: tiga(r, ada, w).map((x) => x.en),
      visual: { j: "gambar", e: [w.e] },
      suara: w.en,
      suaraAkhir: true,
      pembahasan: [t(`${w.e} adalah ${w.id}.`, `${w.e} is "${w.en}".`, `${w.e} 是「${w.zh}」。`), t(`Bahasa Inggrisnya: "${w.en}".`, `Say it: "${w.en}".`, `英文是 "${w.en}"。`)],
    };
  }, n);

/** Kata Inggris → arti (id/zh) atau gambar (en). */
export const tArti = (topik, kata, n = 3, tingkat = "mudah") =>
  T(KAT, topik, tingkat, (r, { t, lang }) => {
    const ada = kata.filter((x) => x.e);
    // Kata yang sama dalam dua bahasa (bus, hotel) terlalu mudah ditebak.
    const w = r.pick(ada.filter((x) => x.id !== x.en));
    const lain = tiga(r, ada, w);
    const opsi = (x) => (lang === "id" ? x.id : lang === "en" ? x.e : x.zh);
    return {
      pertanyaan: t(`"${w.en}" artinya apa, ya?`, `Which picture shows "${w.en}"?`, `"${w.en}" 是什麼意思？`),
      jawaban: opsi(w),
      salah: lain.map(opsi),
      suara: w.en,
      pembahasan: [t(`"${w.en}" artinya ${w.id} ${w.e}.`, `"${w.en}" ${w.e}`, `"${w.en}" 的意思是「${w.zh}」${w.e}。`)],
    };
  }, n);

/** Arti (id/zh) atau gambar (en) → kata Inggris. */
export const tInggris = (topik, kata, n = 3, tingkat = "mudah") =>
  T(KAT, topik, tingkat, (r, { t, lang }) => {
    const w = r.pick(kata.filter((x) => x.id !== x.en));
    return {
      pertanyaan: t(`"${w.id}" bahasa Inggrisnya apa, ya?`, w.e ? "Find the English word for this picture." : `Which word means "${w.en}"?`, `「${w.zh}」的英文是什麼？`),
      jawaban: w.en,
      salah: tiga(r, kata, w).map((x) => x.en),
      visual: lang === "en" && w.e ? { j: "gambar", e: [w.e] } : undefined,
      suara: w.en,
      suaraAkhir: true,
      pembahasan: [t(`${w.id} = "${w.en}"${w.e ? " " + w.e : ""}.`, `${w.e ?? ""} = "${w.en}".`, `「${w.zh}」= "${w.en}"${w.e ? " " + w.e : ""}。`)],
    };
  }, n);

/** Dengarkan kata → pilih gambar. */
export const tDengar = (topik, kata, n = 3, tingkat = "mudah") =>
  T(KAT, topik, tingkat, (r, { t }) => {
    const ada = kata.filter((x) => x.e);
    const w = r.pick(ada);
    return {
      pertanyaan: t("Dengarkan 🔊, lalu pilih gambarnya, ya.", "Listen 🔊 and choose the right picture.", "聽一聽 🔊，選出正確的圖。"),
      jawaban: w.e,
      salah: tiga(r, ada, w).map((x) => x.e),
      suara: w.en,
      pembahasan: [t(`Kata yang diucapkan: "${w.en}", artinya ${w.id} ${w.e}.`, `The word was "${w.en}" ${w.e}.`, `聽到的字是 "${w.en}"，意思是「${w.zh}」${w.e}。`)],
    };
  }, n);

/** Ejaan yang benar. */
export const tEja = (topik, kata, n = 3, tingkat = "sedang") =>
  T(KAT, topik, tingkat, (r, { t }) => {
    const ada = kata.filter((x) => x.en.replace(/ /g, "").length >= 4);
    const w = r.pick(ada);
    const tanda = w.e ? ` ${w.e}` : "";
    return {
      pertanyaan: t(`Tulisan bahasa Inggris yang benar untuk "${w.id}"${tanda} yang mana, ya?`, w.e ? `Which spelling is correct for ${w.e}?` : `Which spelling of "${w.en}" is correct?`, `「${w.zh}」${tanda} 的正確英文拼寫是？`),
      jawaban: w.en,
      salah: salahEja(r, w.en),
      suara: w.en,
      suaraAkhir: true,
      pembahasan: [t(`Dieja: ${eja(w.en)}.`, `Spell it: ${eja(w.en)}.`, `拼法：${eja(w.en)}。`)],
    };
  }, n);

/** Mana yang bukan anggota kelompok. kel = [id, en, zh] mis. ["hewan", "an animal", "動物"]. */
export const tGanjil = (topik, kata, luar, kel, n = 2, tingkat = "sedang") =>
  T(KAT, topik, tingkat, (r, { t }) => {
    const x = r.pick(luar);
    const tiga3 = r.sample(kata, 3);
    const daftar = tiga3.map((w) => `"${w.en}"`).join(", ");
    return {
      pertanyaan: t(`Kata mana yang BUKAN ${kel[0]}?`, `Which word is NOT ${kel[1]}?`, `哪一個字不是${kel[2]}？`),
      jawaban: x.en,
      salah: tiga3.map((w) => w.en),
      pembahasan: [
        t(`${daftar} adalah ${kel[0]}.`, `${daftar}: each one is ${kel[1]}.`, `${daftar} 都是${kel[2]}。`),
        t(`"${x.en}" artinya ${x.id}${x.e ? " " + x.e : ""}, bukan ${kel[0]}.`, `"${x.en}"${x.e ? " " + x.e : ""} is not ${kel[1]}.`, `"${x.en}" 是「${x.zh}」，不是${kel[2]}。`),
      ],
    };
  }, n);

/**
 * Soal pilihan ganda yang ditulis tangan. butir = { q: [id, en, zh], a, x: [3 pengecoh], why?: [id, en, zh], e?: emoji, suara? }
 * Pilihan jawabannya sama di ketiga bahasa (biasanya kata/kalimat Inggris).
 */
export const tButir = (topik, tingkat, butir, n) =>
  T(KAT, topik, tingkat, (r, { t }) => {
    const b = r.pick(butir);
    return {
      pertanyaan: t(...b.q),
      jawaban: b.a,
      salah: b.x,
      visual: b.e ? { j: "gambar", e: [].concat(b.e) } : b.v,
      suara: b.suara ?? (b.a.length > 1 && /^[A-Za-z' .,!?-]+$/.test(b.a) ? b.isi ?? b.a : undefined),
      suaraAkhir: true,
      pembahasan: b.why ? [t(...b.why)] : [t(`Jawaban yang tepat: "${b.a}".`, `The right answer is "${b.a}".`, `正確答案是 "${b.a}"。`)],
    };
  }, n ?? butir.length);

/**
 * Kalimat rumpang yang dibuat dari fungsi buat(r) → { s: "She ___ a cat.", a, x: [3], why: [id, en, zh] }.
 * Kalimat lengkapnya diucapkan setelah dijawab.
 */
export const tKalimat = (topik, tingkat, buat, n = 4) =>
  T(KAT, topik, tingkat, (r, { t }) => {
    const k = buat(r);
    const penuh = k.s.replace("___", k.a);
    return {
      pertanyaan: t(`Yuk, lengkapi kalimatnya: ${k.s}`, `Complete the sentence: ${k.s}`, `完成句子：${k.s}`),
      jawaban: k.a,
      salah: k.x,
      visual: k.e ? { j: "gambar", e: [].concat(k.e) } : k.v,
      suara: penuh,
      suaraAkhir: true,
      pembahasan: [t(...k.why), `"${penuh}"`],
    };
  }, n);

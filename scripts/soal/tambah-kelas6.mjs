import { T, KAT, NAMA, frac, gcd, lcm, factors } from "./lib.mjs";

// Soal tambahan kelas 6: pemanasan (mudah) untuk setiap topik di jalur belajar.
const bagi = (t) => t(":", "\\div", "\\div");
const kelipatan = (a, sampai) => Array.from({ length: Math.floor(sampai / a) }, (_, i) => a * (i + 1));

export default [
  T(KAT.KMNR, ["Luas lingkaran", "Area of a circle", "圓面積"], "mudah", (r, { t, fmt, dec }) => {
    const rr = r.pick([10, 20, 30]), ans = (314 * rr * rr) / 100, pi = t("3,14", "3.14", "3.14");
    return {
      pertanyaan: t(`Sebuah lingkaran berjari-jari ${rr} cm. Berapa luasnya? (gunakan π = ${pi})`, `A circle has a radius of ${rr} cm. What is its area? (use π = ${pi})`, `一個圓的半徑是 ${rr} 公分，面積是多少？（π 取 ${pi}）`),
      jawaban: ans,
      satuan: "cm²",
      salah: [(314 * 2 * rr) / 100, ans * 2, ans / 2, ans + 100],
      visual: { j: "lingkaran", r: rr, satuan: "cm", ukur: "luas", hasil: `${pi} × ${rr} × ${rr} = ${fmt(ans)}` },
      pembahasan: [t(`Luas lingkaran = π × r × r.`, `Area of a circle = π × r × r.`, `圓面積 = π × 半徑 × 半徑。`), `$${pi} \\times ${rr} \\times ${rr} = ${fmt(ans)}$`],
    };
  }, 3),
  T(KAT.KMNR, ["Keliling lingkaran", "Circumference", "圓周長"], "mudah", (r, { t }) => {
    const k = r.int(1, 5), rr = 7 * k, ans = 44 * k;
    return {
      pertanyaan: t(`Sebuah lingkaran berjari-jari ${rr} cm. Berapa kelilingnya? (gunakan π = $\\frac{22}{7}$)`, `A circle has a radius of ${rr} cm. What is its circumference? (use π = $\\frac{22}{7}$)`, `一個圓的半徑是 ${rr} 公分，周長是多少？（π 取 $\\frac{22}{7}$）`),
      jawaban: ans,
      satuan: "cm",
      salah: [22 * k, 154 * k * k, ans + 7, 2 * rr],
      visual: { j: "lingkaran", d: 2 * rr, satuan: "cm", ukur: "keliling", hasil: `$\\frac{22}{7} \\times ${2 * rr} = ${ans}$` },
      pembahasan: [t(`Diameter = 2 × jari-jari = ${2 * rr} cm.`, `Diameter = 2 × radius = ${2 * rr} cm.`, `直徑 = 2 × 半徑 = ${2 * rr} 公分。`), `$\\frac{22}{7} \\times ${2 * rr} = ${ans}$`],
    };
  }, 4),
  T(KAT.KMNR, ["Volume tabung", "Volume of a cylinder", "圓柱體積"], "mudah", (r, { t, fmt }) => {
    const rr = r.pick([7, 14]), alas = (22 * rr * rr) / 7, h = r.int(2, 10), ans = alas * h;
    return {
      pertanyaan: t(`Luas alas sebuah tabung ${fmt(alas)} cm² dan tingginya ${h} cm. Berapa volumenya?`, `A cylinder has a base area of ${fmt(alas)} cm² and a height of ${h} cm. What is its volume?`, `一個圓柱的底面積是 ${fmt(alas)} 平方公分，高 ${h} 公分，體積是多少？`),
      jawaban: ans,
      satuan: "cm³",
      salah: [alas + h, ans + alas, ans - alas, alas * 2],
      visual: { j: "tabung", r: rr, t: h, satuan: "cm", hasil: `${fmt(alas)} × ${h} = ${fmt(ans)}` },
      pembahasan: [t(`Volume tabung = luas alas × tinggi.`, `Volume of a cylinder = base area × height.`, `圓柱體積 = 底面積 × 高。`), `$${fmt(alas)} \\times ${h} = ${fmt(ans)}$`],
    };
  }, 4),
  T(KAT.KMNR, ["Bilangan bulat", "Integers", "整數"], "mudah", (r, { t, fmt }) => {
    const a = r.int(2, 9), b = r.int(a + 2, 15), ans = a - b;
    return {
      pertanyaan: t(`Hasil dari $${a} - ${b}$ adalah ...`, `What is $${a} - ${b}$?`, `$${a} - ${b}$ 等於多少？`),
      jawaban: ans,
      negatif: true,
      salah: [b - a, a + b, ans - 1, ans + 1],
      visual: { j: "garis", min: ans - 1, max: a + 1, mulai: a, lompat: [{ ke: ans, label: `−${b}` }], tanya: ans, tanyaNanti: true },
      pembahasan: [t(`Mulai dari ${a}, mundur ${b} langkah melewati 0.`, `Start at ${a} and move ${b} steps left, past 0.`, `從 ${a} 開始往左走 ${b} 格，會經過 0。`), `$${a} - ${b} = ${fmt(ans)}$`],
    };
  }, 4),
  T(KAT.KMNR, ["Statistika", "Statistics", "統計"], "mudah", (r, { t }) => {
    const modus = r.int(5, 9), lain = r.sample([5, 6, 7, 8, 9, 10].filter((x) => x !== modus), 3);
    const data = r.shuffle([modus, modus, modus, lain[0], lain[0], lain[1], lain[2]]);
    return {
      pertanyaan: t(`Nilai ulangan beberapa siswa: ${data.join(", ")}. Modus data tersebut adalah ...`, `Some students' test scores: ${data.join(", ")}. What is the mode?`, `幾位學生的考試成績：${data.join("、")}。眾數是多少？`),
      jawaban: modus,
      salah: [lain[0], lain[1], lain[2], 3],
      visual: { j: "data", nilai: data },
      pembahasan: [t(`Modus adalah nilai yang paling sering muncul.`, `The mode is the value that appears most often.`, `眾數是出現次數最多的數。`), t(`${modus} muncul 3 kali, paling banyak.`, `${modus} appears 3 times, the most.`, `${modus} 出現 3 次，最多。`)],
    };
  }, 4),
  T(KAT.KMNR, ["KPK", "LCM", "最小公倍數"], "mudah", (r, { t }) => {
    const x = r.pick([[2, 3, 4], [2, 4, 6], [3, 4, 6], [2, 5, 10], [3, 6, 9], [2, 3, 5], [4, 6, 8], [2, 6, 9]]), L = x.reduce(lcm), sep = t(", ", ", ", "、");
    return {
      pertanyaan: t(`Tentukan KPK (kelipatan persekutuan terkecil) dari ${x.join(", ")}.`, `Find the LCM (least common multiple) of ${x.join(", ")}.`, `求 ${x.join("、")} 的最小公倍數。`),
      jawaban: L,
      salah: [x[0] * x[1] * x[2], L * 2, x[2], L + x[0]],
      visual: { j: "daftar", baris: x.map((v) => ({ label: `×${v}`, angka: kelipatan(v, L) })), sorot: [L] },
      pembahasan: [...x.map((v) => t(`Kelipatan ${v}: `, `Multiples of ${v}: `, `${v} 的倍數：`) + kelipatan(v, L).join(sep)), t(`Kelipatan sama yang terkecil: ${L}.`, `The smallest common multiple: ${L}.`, `最小的公倍數：${L}。`)],
    };
  }, 4),
  T(KAT.KMNR, ["FPB", "GCF", "最大公因數"], "mudah", (r, { t }) => {
    const x = r.pick([[12, 18, 24], [8, 12, 20], [10, 20, 30], [6, 9, 15], [14, 21, 28], [16, 24, 40], [9, 12, 15], [20, 30, 50]]), G = x.reduce(gcd), sep = t(", ", ", ", "、");
    return {
      pertanyaan: t(`Tentukan FPB (faktor persekutuan terbesar) dari ${x.join(", ")}.`, `Find the GCF (greatest common factor) of ${x.join(", ")}.`, `求 ${x.join("、")} 的最大公因數。`),
      jawaban: G,
      salah: [1, G * 2, x[0], G + 1],
      visual: { j: "daftar", baris: x.map((v) => ({ label: v, angka: factors(v) })), sorot: factors(G) },
      pembahasan: [...x.map((v) => t(`Faktor ${v}: `, `Factors of ${v}: `, `${v} 的因數：`) + factors(v).join(sep)), t(`Faktor sama yang terbesar: ${G}.`, `The greatest common factor: ${G}.`, `最大的公因數：${G}。`)],
    };
  }, 4),
  T(KAT.KMNR, ["Peluang", "Probability", "機率"], "mudah", (r, { t }) => {
    const jenis = r.int(0, 2), k = r.int(2, 4);
    const isi = [[2, 4, 6], [1, 3, 5], Array.from({ length: 6 - k }, (_, i) => k + 1 + i)][jenis];
    const kata = [t("genap", "an even number", "偶數"), t("ganjil", "an odd number", "奇數"), t(`lebih dari ${k}`, `more than ${k}`, `大於 ${k}`)][jenis];
    const f = (a) => frac(a, 6);
    return {
      pertanyaan: t(`Sebuah dadu dilempar sekali. Berapa peluang muncul mata dadu ${kata}?`, `A dice is rolled once. What is the probability of rolling ${kata}?`, `擲一顆骰子一次，擲出${kata}的機率是多少？`),
      jawaban: f(isi.length),
      salah: [f(isi.length + 1), f(6 - isi.length === isi.length ? 1 : 6 - isi.length), frac(isi.length, 12, { sederhanakan: false }), f(isi.length === 1 ? 2 : 1)],
      visual: { j: "grid", dari: 1, sampai: 6, sorot: isi },
      pembahasan: [
        t(`Mata dadu yang mungkin: 1, 2, 3, 4, 5, 6 (ada 6).`, `Possible results: 1, 2, 3, 4, 5, 6 (6 in all).`, `可能的點數：1、2、3、4、5、6（共 6 種）。`),
        t(`Yang ${kata}: ${isi.join(", ")} (ada ${isi.length}).`, `Results that are ${kata}: ${isi.join(", ")} (${isi.length} of them).`, `${kata}的有：${isi.join("、")}（共 ${isi.length} 種）。`),
        t(`Peluang = $\\frac{${isi.length}}{6}$ = ${f(isi.length)}.`, `Probability = $\\frac{${isi.length}}{6}$ = ${f(isi.length)}.`, `機率 = $\\frac{${isi.length}}{6}$ = ${f(isi.length)}。`),
      ],
    };
  }, 4),
  T(KAT.KMNR, ["Kaidah pencacahan", "Counting", "計數原理"], "mudah", (r, { t }) => {
    const nm = r.pick(NAMA), a = r.int(2, 5), b = r.int(2, 4), ans = a * b;
    return {
      pertanyaan: t(`${nm} punya ${a} kaus dan ${b} celana. Berapa banyak pasangan kaus dan celana berbeda yang bisa dipakai?`, `${nm} has ${a} T-shirts and ${b} pairs of trousers. How many different outfits (one T-shirt and one pair of trousers) can ${nm} wear?`, `${nm} 有 ${a} 件 T 恤和 ${b} 條褲子。一件 T 恤配一條褲子，共有幾種不同的穿法？`),
      jawaban: ans,
      salah: [a + b, ans + 1, a * b * 2, ans - 1],
      visual: { j: "susunan", baris: a, kolom: b, eBaris: "👕", eKolom: "👖", hasil: ans },
      pembahasan: [t(`Setiap kaus bisa dipasangkan dengan ${b} celana.`, `Each T-shirt can go with ${b} pairs of trousers.`, `每件 T 恤都能配 ${b} 條褲子。`), `$${a} \\times ${b} = ${ans}$`],
    };
  }, 4),
  T(KAT.KMNR, ["Koordinat", "Coordinates", "坐標"], "mudah", (r, { t }) => {
    const x = r.int(1, 5), y = r.int(1, 5), a = r.int(1, 4), kanan = r.next() < 0.5;
    const nx = kanan ? x + a : x, ny = kanan ? y : y + a, p = (u, v) => `(${u}, ${v})`;
    return {
      pertanyaan: kanan
        ? t(`Titik A berada di ${p(x, y)}. Titik A digeser ${a} satuan ke kanan. Koordinat titik A yang baru adalah ...`, `Point A is at ${p(x, y)}. It moves ${a} units to the right. What are its new coordinates?`, `A 點在 ${p(x, y)}，向右移動 ${a} 格後，新坐標是多少？`)
        : t(`Titik A berada di ${p(x, y)}. Titik A digeser ${a} satuan ke atas. Koordinat titik A yang baru adalah ...`, `Point A is at ${p(x, y)}. It moves ${a} units up. What are its new coordinates?`, `A 點在 ${p(x, y)}，向上移動 ${a} 格後，新坐標是多少？`),
      jawaban: p(nx, ny),
      salah: [kanan ? p(x, y + a) : p(x + a, y), p(ny, nx) === p(nx, ny) ? p(nx + 1, ny) : p(ny, nx), p(x + a, y + a)],
      visual: { j: "koordinat", dari: [x, y], ke: [nx, ny] },
      pembahasan: [kanan ? t(`Ke kanan berarti koordinat x bertambah ${a}: $${x} + ${a} = ${nx}$. Koordinat y tetap.`, `Moving right adds ${a} to x: $${x} + ${a} = ${nx}$. y stays the same.`, `向右移動 x 加 ${a}：$${x} + ${a} = ${nx}$，y 不變。`) : t(`Ke atas berarti koordinat y bertambah ${a}: $${y} + ${a} = ${ny}$. Koordinat x tetap.`, `Moving up adds ${a} to y: $${y} + ${a} = ${ny}$. x stays the same.`, `向上移動 y 加 ${a}：$${y} + ${a} = ${ny}$，x 不變。`)],
    };
  }, 4),
  T(KAT.KMNR, ["Barisan bilangan", "Sequences", "數列"], "mudah", (r, { t, ke }) => {
    const a = r.int(1, 9), d = r.int(2, 5), n = r.int(6, 10), seq = [0, 1, 2, 3].map((i) => a + i * d), ans = a + (n - 1) * d;
    return {
      pertanyaan: t(`Suku ke-${n} dari barisan ${seq.join(", ")}, ... adalah ...`, `What is the ${ke(n)} term of the sequence ${seq.join(", ")}, ...?`, `數列 ${seq.join("、")}、……的第 ${n} 項是多少？`),
      jawaban: ans,
      salah: [a + n * d, n * d, ans + 1, ans - d],
      visual: { j: "pola", suku: seq, beda: `+${d}`, ke: n, jawab: ans, catatan: `$${a} + (${n} - 1) \\times ${d} = ${ans}$` },
      pembahasan: [t(`Suku pertama ${a}, setiap suku bertambah ${d}.`, `The first term is ${a} and each term adds ${d}.`, `首項是 ${a}，每項加 ${d}。`), `$${a} + (${n} - 1) \\times ${d} = ${ans}$`],
    };
  }, 4),
  T(KAT.KMNR, ["Perpangkatan", "Powers", "次方"], "mudah", (r, { t }) => {
    const a = r.int(11, 15), ans = a * a;
    return {
      pertanyaan: t(`Hasil dari $${a}^2$ adalah ...`, `What is $${a}^2$?`, `$${a}^2$ 等於多少？`),
      jawaban: ans,
      salah: [2 * a, ans + a, ans - 1, ans + 10],
      visual: { j: "pp", p: a, l: a, satuan: "", ukur: "luas", hasil: `${a} × ${a} = ${ans}` },
      pembahasan: [t(`$${a}^2$ artinya ${a} dikali ${a}, bukan ${a} × 2.`, `$${a}^2$ means ${a} times ${a}, not ${a} × 2.`, `$${a}^2$ 表示 ${a} 乘 ${a}，不是 ${a} × 2。`), `$${a} \\times ${a} = ${ans}$`],
    };
  }, 4),
  T(KAT.KMNR, ["Angka satuan", "Last digit", "個位數字"], "mudah", (r, { t }) => {
    const dasar = r.pick([4, 9]), n = r.int(5, 30), cyc = [dasar, (dasar * dasar) % 10], ans = cyc[(n - 1) % 2];
    return {
      pertanyaan: t(`Angka satuan dari $${dasar}^{${n}}$ adalah ...`, `What is the last digit of $${dasar}^{${n}}$?`, `$${dasar}^{${n}}$ 的個位數字是多少？`),
      jawaban: ans,
      salah: [cyc[n % 2], (ans + 2) % 10, 0, (ans + 5) % 10],
      visual: { j: "siklus", dasar, isi: cyc, n },
      pembahasan: [
        t(`Angka satuan pangkat ${dasar} berulang: ${cyc.join(", ")}, ${cyc.join(", ")}, ...`, `The last digits of powers of ${dasar} repeat: ${cyc.join(", ")}, ${cyc.join(", ")}, ...`, `${dasar} 的次方個位數字循環：${cyc.join("、")}、${cyc.join("、")}……`),
        n % 2 ? t(`Pangkat ganjil berakhiran ${cyc[0]}.`, `Odd powers end in ${cyc[0]}.`, `奇數次方的個位是 ${cyc[0]}。`) : t(`Pangkat genap berakhiran ${cyc[1]}.`, `Even powers end in ${cyc[1]}.`, `偶數次方的個位是 ${cyc[1]}。`),
      ],
    };
  }, 4),
  T(KAT.KMNR, ["Perbandingan berbalik nilai", "Inverse proportion", "反比"], "mudah", (r, { t }) => {
    const [p, d, q] = r.pick([[4, 6, 8], [6, 4, 8], [3, 8, 6], [5, 6, 10], [8, 3, 6], [4, 9, 6], [6, 10, 12], [2, 12, 8]]), ans = (p * d) / q;
    return {
      pertanyaan: t(`${p} pekerja dapat menyelesaikan sebuah pekerjaan dalam ${d} hari. Jika dikerjakan ${q} pekerja, berapa hari pekerjaan itu selesai?`, `${p} workers can finish a job in ${d} days. How many days would ${q} workers take?`, `${p} 個工人 ${d} 天能完成一項工作。如果有 ${q} 個工人，要幾天？`),
      jawaban: ans,
      satuan: t("hari", "days", "天"),
      salah: [(q * d) / p, d + q - p, ans + 1, d],
      bulat: true,
      visual: { j: "model", total: p * d, bagian: Array.from({ length: q }, () => ({ nilai: ans, label: "?" })), jawab: ans },
      pembahasan: [t(`Total pekerjaan: $${p} \\times ${d} = ${p * d}$ hari-orang.`, `Total work: $${p} \\times ${d} = ${p * d}$ worker-days.`, `總工作量：$${p} \\times ${d} = ${p * d}$ 人天。`), `$${p * d} ${bagi(t)} ${q} = ${ans}$`],
    };
  }, 4),
  T(KAT.KMNR, ["Geometri", "Geometry", "幾何"], "mudah", (r, { t }) => {
    const a = 5 * r.int(6, 16), b = 5 * r.int(6, 16), c = 180 - a - b;
    if (c < 15) return null;
    return {
      pertanyaan: t(`Dua sudut sebuah segitiga besarnya ${a}° dan ${b}°. Berapa besar sudut ketiga?`, `Two angles of a triangle are ${a}° and ${b}°. How big is the third angle?`, `三角形的兩個角是 ${a}° 和 ${b}°，第三個角是幾度？`),
      jawaban: c,
      akhiran: "°",
      salah: [360 - a - b, c + 10, 90 - c > 0 ? 90 - c : c - 5, a + b],
      visual: { j: "model", total: "180°", bagian: [{ nilai: a, label: `${a}°` }, { nilai: b, label: `${b}°` }, { nilai: c, label: "?" }], jawab: `${c}°` },
      pembahasan: [t(`Jumlah sudut dalam segitiga adalah 180°.`, `The angles in a triangle add up to 180°.`, `三角形內角和是 180°。`), `$180° - ${a}° - ${b}° = ${c}°$`],
    };
  }, 4),
  T(KAT.KMNR, ["Akar kuadrat", "Square roots", "平方根"], "mudah", (r, { t }) => {
    const s = r.int(11, 20), L = s * s;
    return {
      pertanyaan: t(`Sebuah persegi luasnya ${L} cm². Berapa panjang sisinya?`, `A square has an area of ${L} cm². How long is each side?`, `一個正方形的面積是 ${L} 平方公分，邊長是多少？`),
      jawaban: s,
      satuan: "cm",
      salah: [L / 4, s + 1, s - 1, L / 2],
      bulat: true,
      visual: { j: "pp", p: s, l: s, satuan: "cm", ukur: "keliling", tanyaSisi: true, label: `${L} cm²`, hasil: `${s} × ${s} = ${L}` },
      pembahasan: [t(`Cari bilangan yang jika dikali dirinya sendiri hasilnya ${L}.`, `Find the number that times itself gives ${L}.`, `找一個數，自己乘自己等於 ${L}。`), `$\\sqrt{${L}} = ${s}$`],
    };
  }, 4),
  T(KAT.KMNR, ["Bunga tabungan", "Savings interest", "存款利息"], "mudah", (r, { t, rp, fmt }) => {
    const Tt = r.int(1, 10) * 500000, p = r.pick([5, 6, 8, 10, 12]), bunga = (Tt * p) / 100;
    return {
      pertanyaan: t(`Tabungan ${rp(Tt)} mendapat bunga ${p}% per tahun. Berapa besar bunga dalam satu tahun?`, `Savings of ${rp(Tt)} earn ${p}% interest per year. How much interest is earned in one year?`, `存款 ${rp(Tt)}，年利率 ${p}%。一年的利息是多少？`),
      prefix: "Rp",
      langkah: 1000,
      jawaban: bunga,
      salah: [Tt + bunga, bunga * 2, bunga / 2, p * 1000],
      visual: { j: "persen", p, total: fmt(Tt), hasil: `${fmt(Tt)} + ${fmt(bunga)} = ${fmt(Tt + bunga)}` },
      pembahasan: [`$\\frac{${p}}{100} \\times ${fmt(Tt)} = ${fmt(bunga)}$`],
    };
  }, 4),
  T(KAT.KMNR, ["Rata-rata gabungan", "Combined average", "合併平均數"], "mudah", (r, { t }) => {
    const n = r.int(3, 5), m = r.int(6, 12), x = m + n + 1, baru = m + 1, nm = r.pick(NAMA);
    return {
      pertanyaan: t(`Rata-rata nilai ${n} siswa adalah ${m}. ${nm} menyusul dengan nilai ${x}. Berapa rata-rata nilai sekarang?`, `The average score of ${n} students is ${m}. ${nm} joins with a score of ${x}. What is the new average?`, `${n} 位學生的平均分數是 ${m}。${nm} 加入，分數是 ${x}。現在的平均分數是多少？`),
      jawaban: baru,
      salah: [(m + x) / 2, m, baru + 1, x],
      bulat: true,
      visual: { j: "rata", data: [...Array(n).fill(m), x], hasil: baru },
      pembahasan: [`$${n} \\times ${m} = ${n * m}$`, `$${n * m} + ${x} = ${n * m + x}$`, `$${n * m + x} ${bagi(t)} ${n + 1} = ${baru}$`],
    };
  }, 4),
];

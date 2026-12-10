import { T, KAT, NAMA, frac, gcd, lcm, isPrime, factors, roman } from "./lib.mjs";

// Soal tambahan kelas 4: pemanasan (mudah) untuk setiap topik di jalur belajar.
const kelipatan = (a, sampai) => Array.from({ length: Math.floor(sampai / a) }, (_, i) => a * (i + 1));

export default [
  T(KAT.KMNR, ["KPK", "LCM", "最小公倍數"], "mudah", (r, { t }) => {
    const [a, b] = r.pick([[2, 3], [2, 5], [3, 4], [3, 5], [4, 5], [2, 7], [3, 7], [5, 6], [2, 9], [4, 7]]), L = lcm(a, b), sep = t(", ", ", ", "、");
    return {
      pertanyaan: t(`Bilangan terkecil yang merupakan kelipatan ${a} dan juga kelipatan ${b} adalah ...`, `What is the smallest number that is a multiple of both ${a} and ${b}?`, `同時是 ${a} 和 ${b} 的倍數的最小數是多少？`),
      jawaban: L,
      salah: [a + b, L * 2, L + a, Math.max(a, b)],
      visual: { j: "daftar", baris: [a, b].map((x) => ({ label: `×${x}`, angka: kelipatan(x, L) })), sorot: [L] },
      pembahasan: [
        t(`Kelipatan ${a}: `, `Multiples of ${a}: `, `${a} 的倍數：`) + kelipatan(a, L).join(sep),
        t(`Kelipatan ${b}: `, `Multiples of ${b}: `, `${b} 的倍數：`) + kelipatan(b, L).join(sep),
        t(`Yang pertama muncul di kedua daftar adalah ${L}.`, `The first number in both lists is ${L}.`, `兩邊都有的第一個數是 ${L}。`),
      ],
    };
  }, 4),
  T(KAT.KMNR, ["FPB", "GCF", "最大公因數"], "mudah", (r, { t }) => {
    const [a, b] = r.pick([[6, 9], [8, 12], [10, 15], [12, 16], [14, 21], [9, 15], [6, 10], [15, 20], [8, 20], [6, 15]]), G = gcd(a, b), sep = t(", ", ", ", "、");
    return {
      pertanyaan: t(`Bilangan terbesar yang dapat membagi habis ${a} dan ${b} adalah ...`, `What is the largest number that divides both ${a} and ${b} exactly?`, `能同時整除 ${a} 和 ${b} 的最大數是多少？`),
      jawaban: G,
      salah: [1, G + 1, lcm(a, b), Math.min(a, b)],
      visual: { j: "daftar", baris: [a, b].map((x) => ({ label: x, angka: factors(x) })), sorot: factors(G) },
      pembahasan: [
        t(`Faktor ${a}: `, `Factors of ${a}: `, `${a} 的因數：`) + factors(a).join(sep),
        t(`Faktor ${b}: `, `Factors of ${b}: `, `${b} 的因數：`) + factors(b).join(sep),
        t(`Faktor sama yang terbesar adalah ${G}.`, `The greatest common factor is ${G}.`, `最大的公因數是 ${G}。`),
      ],
    };
  }, 4),
  T(KAT.KMNR, ["Faktor", "Factors", "因數"], "mudah", (r, { t }) => {
    const n = r.pick([12, 18, 20, 24, 30, 36, 28, 40]), fs = factors(n).filter((x) => x > 1 && x < n);
    const bukan = Array.from({ length: n / 2 }, (_, i) => i + 2).filter((x) => n % x !== 0);
    const ans = r.pick(bukan), pilih = r.sample(fs, 3), sep = t(", ", ", ", "、");
    return {
      pertanyaan: t(`Manakah yang BUKAN faktor dari ${n}?`, `Which one is NOT a factor of ${n}?`, `下面哪一個「不是」${n} 的因數？`),
      jawaban: String(ans),
      salah: pilih.map(String),
      visual: { j: "faktor", n, hasil: factors(n).length },
      pembahasan: [
        t(`Faktor ${n}: ${factors(n).join(sep)}.`, `Factors of ${n}: ${factors(n).join(sep)}.`, `${n} 的因數：${factors(n).join(sep)}。`),
        t(`${n} tidak habis dibagi ${ans}, jadi ${ans} bukan faktor ${n}.`, `${n} cannot be divided exactly by ${ans}, so ${ans} is not a factor.`, `${n} 不能被 ${ans} 整除，所以 ${ans} 不是因數。`),
      ],
    };
  }, 4),
  T(KAT.KMNR, ["Bilangan prima", "Prime numbers", "質數"], "mudah", (r, { t }) => {
    const prima = Array.from({ length: 40 }, (_, i) => i + 10).filter(isPrime), komposit = Array.from({ length: 40 }, (_, i) => i + 10).filter((x) => !isPrime(x));
    const ans = r.pick(prima), lain = r.sample(komposit, 3), nums = r.shuffle([ans, ...lain]);
    const faktorKecil = (x) => factors(x)[1];
    return {
      pertanyaan: t(`Di antara ${nums.join(", ")}, manakah bilangan prima?`, `Which of ${nums.join(", ")} is a prime number?`, `${nums.join("、")} 之中，哪一個是質數？`),
      jawaban: String(ans),
      salah: lain.map(String),
      visual: { j: "kartu", angka: nums, jawab: ans },
      pembahasan: [
        t(`Bilangan prima hanya punya dua faktor: 1 dan dirinya sendiri.`, `A prime number has exactly two factors: 1 and itself.`, `質數只有兩個因數：1 和它自己。`),
        lain.map((x) => `$${x} = ${faktorKecil(x)} \\times ${x / faktorKecil(x)}$`).join(t(", ", ", ", "、")) + t(` (bukan prima).`, ` (not prime).`, `（不是質數）。`),
        t(`${ans} hanya habis dibagi 1 dan ${ans}, jadi ${ans} prima.`, `${ans} can only be divided by 1 and ${ans}, so it is prime.`, `${ans} 只能被 1 和 ${ans} 整除，所以是質數。`),
      ],
    };
  }, 4),
  T(KAT.KMNR, ["Bilangan Romawi", "Roman numerals", "羅馬數字"], "mudah", (r, { t }) => {
    const n = r.int(4, 39), { s, parts } = roman(n);
    return {
      tingkat: /IV|IX/.test(s) ? "sedang" : "mudah",
      pertanyaan: t(`Bilangan ${n} jika ditulis dengan angka Romawi adalah ...`, `How is ${n} written in Roman numerals?`, `${n} 用羅馬數字怎麼寫？`),
      jawaban: s,
      salah: [roman(n + 1).s, roman(n - 1).s, roman(n + 10 > 39 ? n - 10 : n + 10).s, roman(n + 5 > 39 ? n - 5 : n + 5).s],
      visual: { j: "romawi", bagian: parts },
      pembahasan: [
        t(`I = 1, V = 5, X = 10. Lambang kecil di kiri lambang besar berarti dikurangi (IV = 4, IX = 9).`, `I = 1, V = 5, X = 10. A smaller symbol left of a bigger one is subtracted (IV = 4, IX = 9).`, `I = 1、V = 5、X = 10。小的符號在大的左邊表示相減（IV = 4、IX = 9）。`),
        parts.map(([rr, v]) => `${rr} = ${v}`).join(t(", ", ", ", "、")) + ` → ${s}`,
      ],
    };
  }, 4),
  T(KAT.KMNR, ["Sudut", "Angles", "角度"], "mudah", (r, { t }) => {
    const lurus = r.next() < 0.5, total = lurus ? 180 : 90, a = lurus ? 10 * r.int(3, 15) : 5 * r.int(3, 15), ans = total - a;
    return {
      pertanyaan: lurus
        ? t(`Dua sudut bersebelahan membentuk garis lurus (180°). Jika satu sudut ${a}°, berapa besar sudut yang lain?`, `Two angles next to each other make a straight line (180°). If one is ${a}°, how big is the other?`, `兩個相鄰的角組成一條直線（180°）。一個角是 ${a}°，另一個角是幾度？`)
        : t(`Dua sudut bersebelahan membentuk sudut siku-siku (90°). Jika satu sudut ${a}°, berapa besar sudut yang lain?`, `Two angles next to each other make a right angle (90°). If one is ${a}°, how big is the other?`, `兩個相鄰的角組成一個直角（90°）。一個角是 ${a}°，另一個角是幾度？`),
      jawaban: ans,
      akhiran: "°",
      salah: [lurus ? 90 - a > 0 ? 90 - a : a + 10 : 180 - a, ans + 10, ans - 5, a],
      visual: { j: "model", total: `${total}°`, bagian: [{ nilai: a, label: `${a}°` }, { nilai: ans, label: "?" }], jawab: `${ans}°` },
      pembahasan: [`$${total}° - ${a}° = ${ans}°$`],
    };
  }, 4),
  T(KAT.KMNR, ["Pecahan senilai", "Equivalent fractions", "等值分數"], "mudah", (r, { t }) => {
    const [n, d] = r.pick([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [1, 5], [3, 5]]), k = r.int(2, 5);
    const f = (a, b) => frac(a, b, { sederhanakan: false, campuran: false });
    return {
      pertanyaan: t(`Pecahan yang senilai dengan ${f(n, d)} adalah ...`, `Which fraction is equivalent to ${f(n, d)}?`, `哪一個分數和 ${f(n, d)} 相等？`),
      jawaban: f(n * k, d * k),
      salah: [f(n + k, d + k), f(n * k, d + k), f(n + 1, d * k)],
      visual: { j: "pecahan", bar: [{ a: n, b: d }, { a: n * k, b: d * k, sembunyi: true }], op: "=" },
      pembahasan: [
        t(`Kalikan pembilang dan penyebut dengan bilangan yang sama.`, `Multiply the numerator and denominator by the same number.`, `分子和分母同時乘以同一個數。`),
        `$\\frac{${n}}{${d}} = \\frac{${n} \\times ${k}}{${d} \\times ${k}} = \\frac{${n * k}}{${d * k}}$`,
      ],
    };
  }, 4),
  T(KAT.KMNR, ["Penjumlahan pecahan", "Adding fractions", "分數加法"], "mudah", (r, { t }) => {
    const d = r.int(5, 12), a = r.int(1, d - 2), b = r.int(1, d - 1 - a), s = a + b;
    const f = (x, y) => frac(x, y, { sederhanakan: false, campuran: false });
    return {
      pertanyaan: t(`Hasil dari $\\frac{${a}}{${d}} + \\frac{${b}}{${d}}$ adalah ...`, `What is $\\frac{${a}}{${d}} + \\frac{${b}}{${d}}$?`, `$\\frac{${a}}{${d}} + \\frac{${b}}{${d}}$ 等於多少？`),
      jawaban: f(s, d),
      salah: [f(s, 2 * d), f(s + 1, d), f(a * b, d), f(s, d + 1)],
      visual: { j: "pecahan", bar: [{ a, b: d }, { a: b, b: d }], op: "+", hasil: { a: s, b: d } },
      pembahasan: [
        t(`Penyebutnya sama, jadi jumlahkan pembilangnya saja. Penyebut tetap ${d}.`, `The denominators are the same, so add only the numerators. The denominator stays ${d}.`, `分母相同，只把分子相加，分母還是 ${d}。`),
        `$\\frac{${a} + ${b}}{${d}} = \\frac{${s}}{${d}}$`,
      ],
    };
  }, 4),
  T(KAT.KMNR, ["Desimal", "Decimals", "小數"], "mudah", (r, { t, dec }) => {
    const k = r.int(1, 9), nol = t("0,0", "0.0", "0.0");
    return {
      pertanyaan: t(`Pecahan $\\frac{${k}}{10}$ jika ditulis sebagai bilangan desimal adalah ...`, `How is $\\frac{${k}}{10}$ written as a decimal?`, `$\\frac{${k}}{10}$ 寫成小數是多少？`),
      jawaban: dec(k),
      salah: [`${nol}${k}`, dec(k * 10), dec(10 + k)],
      visual: { j: "pecahan", bar: [{ a: k, b: 10 }] },
      pembahasan: [
        t(`Persepuluhan ditulis satu angka di belakang koma.`, `Tenths are written with one digit after the decimal point.`, `十分之幾寫成小數點後一位。`),
        t(`$\\frac{${k}}{10}$ = ${dec(k)}`, `$\\frac{${k}}{10}$ = ${dec(k)}`, `$\\frac{${k}}{10}$ = ${dec(k)}`),
      ],
    };
  }, 4),
  T(KAT.KMNR, ["Luas gabungan", "Composite area", "組合圖形面積"], "mudah", (r, { t }) => {
    const a = r.int(2, 6), b = r.int(a + 1, 9), ans = a * a + b * b;
    return {
      pertanyaan: t(`Dua persegi dengan sisi ${a} cm dan ${b} cm ditempel berdampingan. Berapa luas bangun gabungannya?`, `Two squares with sides ${a} cm and ${b} cm are placed side by side. What is the total area?`, `邊長 ${a} 公分和 ${b} 公分的兩個正方形並排在一起，總面積是多少？`),
      jawaban: ans,
      satuan: "cm²",
      salah: [(a + b) * (a + b), 4 * (a + b), ans + a, a * b],
      visual: { j: "model", total: "?", bagian: [{ nilai: a * a, label: `${a}×${a}` }, { nilai: b * b, label: `${b}×${b}` }], jawab: ans },
      pembahasan: [`$${a} \\times ${a} = ${a * a}$`, `$${b} \\times ${b} = ${b * b}$`, `$${a * a} + ${b * b} = ${ans}$`],
    };
  }, 4),
  T(KAT.KMNR, ["Pembulatan", "Rounding", "四捨五入"], "mudah", (r, { t }) => {
    let n = r.int(101, 989);
    if (n % 10 === 0) n += 4;
    const fl = n - (n % 10), ans = n % 10 >= 5 ? fl + 10 : fl;
    return {
      pertanyaan: t(`${n} dibulatkan ke puluhan terdekat menjadi ...`, `Round ${n} to the nearest ten.`, `把 ${n} 四捨五入到十位是多少？`),
      jawaban: ans,
      salah: [ans === fl ? fl + 10 : fl, n - (n % 100), ans + 100, fl - 10],
      visual: { j: "garis", min: fl, max: fl + 10, titik: [n], tanya: ans, tanyaNanti: true },
      pembahasan: [
        t(`${n} ada di antara ${fl} dan ${fl + 10}. Angka satuannya ${n % 10}.`, `${n} is between ${fl} and ${fl + 10}. Its ones digit is ${n % 10}.`, `${n} 在 ${fl} 和 ${fl + 10} 之間，個位是 ${n % 10}。`),
        n % 10 >= 5 ? t(`5 atau lebih dibulatkan ke atas: ${ans}.`, `5 or more rounds up: ${ans}.`, `5 或以上進位：${ans}。`) : t(`Kurang dari 5 dibulatkan ke bawah: ${ans}.`, `Less than 5 rounds down: ${ans}.`, `小於 5 捨去：${ans}。`),
      ],
    };
  }, 4),
  T(KAT.KMNR, ["Keliling dan luas", "Perimeter and area", "周長與面積"], "mudah", (r, { t }) => {
    const p = r.int(5, 15), l = r.int(2, p - 1), ans = 2 * (p + l);
    return {
      pertanyaan: t(`Sebuah persegi panjang berukuran ${p} m × ${l} m. Berapa kelilingnya?`, `A rectangle measures ${p} m by ${l} m. What is its perimeter?`, `一個長方形長 ${p} 公尺、寬 ${l} 公尺，周長是多少？`),
      jawaban: ans,
      satuan: "m",
      salah: [p * l, p + l, ans + 2, 2 * p + l],
      visual: { j: "pp", p, l, satuan: "m", ukur: "keliling", hasil: `2 × (${p} + ${l}) = ${ans}` },
      pembahasan: [t(`Keliling persegi panjang = 2 × (panjang + lebar).`, `Perimeter of a rectangle = 2 × (length + width).`, `長方形周長 = 2 × (長 + 寬)。`), `$2 \\times (${p} + ${l}) = ${ans}$`],
    };
  }, 4),
  T(KAT.KMNR, ["Pola bilangan", "Number patterns", "數字規律"], "mudah", (r, { t }) => {
    const s = r.pick([4, 6, 7, 8, 9, 11, 12]), a = r.int(60, 120), seq = [0, 1, 2, 3].map((i) => a - i * s), ans = a - 4 * s;
    return {
      pertanyaan: t(`Bilangan berikutnya pada pola ${seq.join(", ")}, ... adalah ...`, `What comes next in the pattern ${seq.join(", ")}, ...?`, `接下來是哪個數？${seq.join("、")}、……`),
      jawaban: ans,
      salah: [ans - s, ans + 1, seq[3] + s, ans - 1],
      visual: { j: "pola", suku: seq, beda: `−${s}`, jawab: ans },
      pembahasan: [t(`Setiap langkah berkurang ${s}.`, `Each step subtracts ${s}.`, `每一步減 ${s}。`), `$${seq[3]} - ${s} = ${ans}$`],
    };
  }, 4),
  T(KAT.KMNR, ["Operasi hitung campuran", "Order of operations", "四則混合運算"], "mudah", (r, { t }) => {
    const a = r.int(5, 30), b = r.int(2, 9), c = r.int(2, 6), ans = a + b * c;
    return {
      pertanyaan: t(`Hasil dari $${a} + ${b} \\times ${c}$ adalah ...`, `What is $${a} + ${b} \\times ${c}$?`, `$${a} + ${b} \\times ${c}$ 等於多少？`),
      jawaban: ans,
      salah: [(a + b) * c, ans + 1, a * b + c, ans - c],
      visual: { j: "model", total: "?", bagian: [{ nilai: a, label: a }, ...Array.from({ length: c }, () => ({ nilai: b, label: b, warna: true }))], jawab: ans },
      pembahasan: [t(`Kerjakan perkalian dulu, baru penjumlahan.`, `Do the multiplication first, then the addition.`, `先乘後加。`), `$${b} \\times ${c} = ${b * c}$`, `$${a} + ${b * c} = ${ans}$`],
    };
  }, 4),
  T(KAT.KMNR, ["Kelipatan", "Multiples", "倍數"], "mudah", (r, { t }) => {
    const k = r.int(3, 9), ans = k * r.int(3, 9), lain = new Set();
    while (lain.size < 3) { const v = r.int(15, 90); if (v % k) lain.add(v); }
    const nums = r.shuffle([ans, ...lain]);
    return {
      pertanyaan: t(`Di antara ${nums.join(", ")}, manakah kelipatan ${k}?`, `Which of ${nums.join(", ")} is a multiple of ${k}?`, `${nums.join("、")} 之中，哪一個是 ${k} 的倍數？`),
      jawaban: String(ans),
      salah: [...lain].map(String),
      visual: { j: "kartu", angka: nums, jawab: ans },
      pembahasan: [
        t(`Kelipatan ${k} habis dibagi ${k}.`, `A multiple of ${k} can be divided by ${k} exactly.`, `${k} 的倍數能被 ${k} 整除。`),
        `$${ans} = ${k} \\times ${ans / k}$`,
      ],
    };
  }, 4),
  T(KAT.KMNR, ["Satuan panjang", "Units of length", "長度單位"], "mudah", (r, { t, fmt }) => {
    const k = r.int(1, 6), m = r.pick([0, 250, 500, 750]), ans = 1000 * k + m;
    const soal = m ? `${k} km ${m} m` : `${k} km`;
    return {
      pertanyaan: t(`${soal} sama dengan berapa meter?`, `How many metres is ${soal}?`, `${soal} 等於幾公尺？`),
      jawaban: ans,
      satuan: "m",
      salah: [100 * k + m, 10 * k + m, ans + 1000, k + m],
      visual: { j: "model", total: "?", bagian: [...Array.from({ length: k }, () => ({ nilai: 1000, label: "1000 m" })), ...(m ? [{ nilai: m, label: `${m} m` }] : [])], jawab: `${fmt(ans)} m` },
      pembahasan: [t(`1 km = 1.000 m.`, `1 km = 1,000 m.`, `1 公里 = 1,000 公尺。`), `$${k} \\times ${fmt(1000)}${m ? ` + ${m}` : ""} = ${fmt(ans)}$`],
    };
  }, 4),
  T(KAT.KMNR, ["Uang", "Money", "錢"], "mudah", (r, { t, rp, fmt }) => {
    const nm = r.pick(NAMA), punya = r.pick([20000, 50000]), a = r.int(3, 9) * 1500, b = r.int(2, 8) * 1000, ans = punya - a - b;
    return {
      pertanyaan: t(
        `${nm} membawa ${rp(punya)}. Ia membeli buku ${rp(a)} dan pulpen ${rp(b)}. Berapa sisa uang ${nm}?`,
        `${nm} has ${rp(punya)}. ${nm} buys a book for ${rp(a)} and a pen for ${rp(b)}. How much money is left?`,
        `${nm} 帶了 ${rp(punya)}，買了一本 ${rp(a)} 的書和一枝 ${rp(b)} 的筆。還剩多少錢？`,
      ),
      prefix: "Rp",
      langkah: 500,
      jawaban: ans,
      salah: [punya - a + b, a + b, ans + 1000, ans - 500],
      visual: { j: "model", total: fmt(punya), bagian: [{ nilai: a, label: fmt(a) }, { nilai: b, label: fmt(b) }, { nilai: ans, label: "?" }], jawab: fmt(ans) },
      pembahasan: [`$${fmt(a)} + ${fmt(b)} = ${fmt(a + b)}$`, `$${fmt(punya)} - ${fmt(a + b)} = ${fmt(ans)}$`],
    };
  }, 4),
  T(KAT.KMNR, ["Angka satuan", "Last digit", "個位數字"], "mudah", (r, { t }) => {
    const ns = [r.int(100, 999), r.int(100, 999), r.int(100, 999)], ans = ns.reduce((s, x) => s + (x % 10), 0) % 10;
    return {
      pertanyaan: t(`Angka satuan dari $${ns.join(" + ")}$ adalah ...`, `What is the last digit of $${ns.join(" + ")}$?`, `$${ns.join(" + ")}$ 的個位數字是多少？`),
      jawaban: ans,
      salah: [(ans + 1) % 10, (ans + 9) % 10, ns.reduce((s, x) => s * (x % 10), 1) % 10, (ans + 5) % 10],
      visual: { j: "kartu", angka: ns.map((x) => x % 10), jawab: ans },
      pembahasan: [
        t(`Cukup jumlahkan angka satuannya: $${ns.map((x) => x % 10).join(" + ")} = ${ns.reduce((s, x) => s + (x % 10), 0)}$.`, `Just add the last digits: $${ns.map((x) => x % 10).join(" + ")} = ${ns.reduce((s, x) => s + (x % 10), 0)}$.`, `只要把個位相加：$${ns.map((x) => x % 10).join(" + ")} = ${ns.reduce((s, x) => s + (x % 10), 0)}$。`),
        t(`Angka satuannya ${ans}.`, `The last digit is ${ans}.`, `個位是 ${ans}。`),
      ],
    };
  }, 4),
];

import { T, KAT, NAMA, frac } from "./lib.mjs";

// Soal tambahan kelas 2: pemanasan (mudah) untuk setiap topik di jalur belajar.
const bagi = (t) => t(":", "\\div", "\\div");

export default [
  T(KAT.KMNR, ["Perkalian", "Multiplication", "乘法"], "mudah", (r, { t }) => {
    const a = r.int(2, 5), b = r.int(2, 10), ans = a * b;
    return {
      pertanyaan: t(`Hasil dari $${a} \\times ${b}$ adalah ...`, `What is $${a} \\times ${b}$?`, `$${a} \\times ${b}$ 等於多少？`),
      jawaban: ans,
      salah: [a + b, ans + a, ans - b, ans + 1],
      visual: { j: "kelompok", grup: [{ n: a, e: "📦", isi: b, titik: "●" }], hasil: ans },
      pembahasan: [
        t(`$${a} \\times ${b}$ artinya ada ${a} kelompok, masing-masing ${b}.`, `$${a} \\times ${b}$ means ${a} groups of ${b}.`, `$${a} \\times ${b}$ 表示 ${a} 組，每組 ${b} 個。`),
        `$${Array(a).fill(b).join(" + ")} = ${ans}$`,
      ],
    };
  }, 4),
  T(KAT.KMNR, ["Pembagian", "Division", "除法"], "mudah", (r, { t }) => {
    const a = r.int(2, 5), q = r.int(2, 9), c = a * q;
    return {
      pertanyaan: t(`Hasil dari $${c} ${bagi(t)} ${a}$ adalah ...`, `What is $${c} ${bagi(t)} ${a}$?`, `$${c} ${bagi(t)} ${a}$ 等於多少？`),
      jawaban: q,
      salah: [c - a, q + 1, q - 1, a],
      visual: { j: "kelompok", grup: [{ n: a, e: "🧺", isi: q, titik: "●" }], sembunyi: true, hasil: q },
      pembahasan: [
        t(`Bagi ${c} benda sama rata ke ${a} keranjang.`, `Share ${c} things equally into ${a} baskets.`, `把 ${c} 個東西平分到 ${a} 個籃子。`),
        t(`Setiap keranjang mendapat ${q}, karena $${a} \\times ${q} = ${c}$.`, `Each basket gets ${q}, because $${a} \\times ${q} = ${c}$.`, `每籃 ${q} 個，因為 $${a} \\times ${q} = ${c}$。`),
      ],
    };
  }, 4),
  T(KAT.KMNR, ["Nilai tempat", "Place value", "位值"], "mudah", (r, { t }) => {
    const [a, b, c] = [r.int(1, 9), r.int(0, 9), r.int(1, 9)], n = 100 * a + 10 * b + c;
    return {
      pertanyaan: t(`${a} ratusan, ${b} puluhan, dan ${c} satuan membentuk bilangan ...`, `${a} hundreds, ${b} tens and ${c} ones make the number ...`, `${a} 個百、${b} 個十和 ${c} 個一合起來是多少？`),
      jawaban: n,
      salah: [100 * c + 10 * b + a, a + b + c, 100 * a + c, 10 * a + 100 * b + c],
      visual: { j: "nilaiTempat", angka: n },
      pembahasan: [`$${a * 100} + ${b * 10} + ${c} = ${n}$`],
    };
  }, 4),
  T(KAT.KMNR, ["Pola bilangan", "Number patterns", "數字規律"], "mudah", (r, { t }) => {
    const s = r.pick([3, 4, 5, 10, 100]), a = s === 100 ? 100 * r.int(1, 4) : r.int(1, 20), seq = [0, 1, 2, 3].map((i) => a + i * s), ans = a + 4 * s;
    return {
      pertanyaan: t(`Bilangan berikutnya pada pola ${seq.join(", ")}, ... adalah ...`, `What comes next in the pattern ${seq.join(", ")}, ...?`, `接下來是哪個數？${seq.join("、")}、……`),
      jawaban: ans,
      salah: [ans + s, ans - 1, ans + 1, seq[3] + 1],
      visual: { j: "pola", suku: seq, beda: `+${s}`, jawab: ans },
      pembahasan: [
        t(`Setiap langkah bertambah ${s}.`, `Each step adds ${s}.`, `每一步加 ${s}。`),
        `$${seq[3]} + ${s} = ${ans}$`,
      ],
    };
  }, 4),
  T(KAT.KMNR, ["Uang", "Money", "錢"], "mudah", (r, { t, rp, fmt }) => {
    const k = r.int(2, 4), besar = r.pick([5000, 10000]), ans = k * 2000 + besar, nm = r.pick(NAMA);
    return {
      pertanyaan: t(
        `${nm} punya ${k} lembar uang ${rp(2000)} dan 1 lembar uang ${rp(besar)}. Berapa jumlah uang ${nm}?`,
        `${nm} has ${k} notes of ${rp(2000)} and 1 note of ${rp(besar)}. How much money does ${nm} have?`,
        `${nm} 有 ${k} 張 ${rp(2000)} 和 1 張 ${rp(besar)}。${nm} 一共有多少錢？`,
      ),
      prefix: "Rp",
      langkah: 1000,
      jawaban: ans,
      salah: [ans + 2000, ans - 2000, k * 2000, 2000 + besar],
      visual: { j: "model", total: "?", bagian: [...Array.from({ length: k }, () => ({ nilai: 2000, label: fmt(2000) })), { nilai: besar, label: fmt(besar) }], jawab: fmt(ans) },
      pembahasan: [
        `$${k} \\times ${fmt(2000)} = ${fmt(k * 2000)}$`,
        `$${fmt(k * 2000)} + ${fmt(besar)} = ${fmt(ans)}$`,
      ],
    };
  }, 4),
  T(KAT.KMNR, ["Waktu", "Time", "時間"], "mudah", (r, { t }) => {
    const k = r.int(1, 3), m = r.pick([0, 15, 30]), ans = 60 * k + m;
    const soal = m === 0 ? t(`${k} jam`, `${k} hour${k > 1 ? "s" : ""}`, `${k} 小時`) : t(`${k} jam ${m} menit`, `${k} hour${k > 1 ? "s" : ""} ${m} minutes`, `${k} 小時 ${m} 分`);
    return {
      pertanyaan: t(`${soal} sama dengan berapa menit?`, `How many minutes are in ${soal}?`, `${soal}等於幾分鐘？`),
      jawaban: ans,
      satuan: t("menit", "minutes", "分"),
      salah: [k * 100 + m, k + m, ans + 60, ans - 10],
      visual: { j: "model", total: "?", bagian: [...Array.from({ length: k }, () => ({ nilai: 60, label: "60" })), ...(m ? [{ nilai: m, label: m }] : [])], jawab: ans },
      pembahasan: [
        t(`1 jam = 60 menit, jadi ${k} jam = $${k} \\times 60 = ${60 * k}$ menit.`, `1 hour = 60 minutes, so ${k} hours = $${k} \\times 60 = ${60 * k}$ minutes.`, `1 小時 = 60 分，所以 ${k} 小時 = $${k} \\times 60 = ${60 * k}$ 分。`),
        ...(m ? [`$${60 * k} + ${m} = ${ans}$`] : []),
      ],
    };
  }, 4),
  T(KAT.KMNR, ["Satuan panjang", "Units of length", "長度單位"], "mudah", (r, { t }) => {
    const k = r.int(1, 5), c = r.pick([0, 20, 50]), ans = 100 * k + c;
    const soal = c ? `${k} m ${c} cm` : `${k} m`;
    return {
      pertanyaan: t(`${soal} sama dengan berapa cm?`, `How many centimetres is ${soal}?`, `${soal} 等於幾公分？`),
      jawaban: ans,
      satuan: "cm",
      salah: [10 * k + c, k + c, ans + 100, 1000 * k + c],
      visual: { j: "model", total: "?", bagian: [...Array.from({ length: k }, () => ({ nilai: 100, label: "100 cm" })), ...(c ? [{ nilai: c, label: `${c} cm` }] : [])], jawab: `${ans} cm` },
      pembahasan: [
        t(`1 m = 100 cm, jadi ${k} m = ${100 * k} cm.`, `1 m = 100 cm, so ${k} m = ${100 * k} cm.`, `1 公尺 = 100 公分，所以 ${k} 公尺 = ${100 * k} 公分。`),
        ...(c ? [`$${100 * k} + ${c} = ${ans}$`] : []),
      ],
    };
  }, 4),
  T(KAT.KMNR, ["Soal cerita", "Word problems", "應用題"], "mudah", (r, { t }) => {
    const [n1, n2] = r.sample(NAMA, 2), a = r.int(10, 40), b = r.int(3, 15), ans = a + b;
    return {
      pertanyaan: t(
        `${n1} punya ${a} kelereng. Kelereng ${n2} ${b} lebih banyak daripada kelereng ${n1}. Berapa kelereng ${n2}?`,
        `${n1} has ${a} marbles. ${n2} has ${b} more marbles than ${n1}. How many marbles does ${n2} have?`,
        `${n1} 有 ${a} 顆彈珠，${n2} 比 ${n1} 多 ${b} 顆。${n2} 有幾顆彈珠？`,
      ),
      jawaban: ans,
      salah: [a - b, ans + 1, b, ans + 10],
      visual: { j: "banding", baris: [{ label: n1, nilai: a }, { label: n2, nilai: ans, tanya: true }], selisih: b },
      pembahasan: [
        t(`"Lebih banyak" berarti ditambah.`, `"More than" means we add.`, `「多」就用加法。`),
        `$${a} + ${b} = ${ans}$`,
      ],
    };
  }, 4),
  T(KAT.KMNR, ["Menyusun bilangan", "Making numbers", "組數"], "mudah", (r, { t }) => {
    const ds = r.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], 3), d = [...ds].sort((a, b) => b - a), besar = r.next() < 0.5;
    const ans = besar ? d[0] * 100 + d[1] * 10 + d[2] : d[2] * 100 + d[1] * 10 + d[0];
    const lawan = besar ? d[2] * 100 + d[1] * 10 + d[0] : d[0] * 100 + d[1] * 10 + d[2];
    return {
      pertanyaan: t(
        `Dari kartu angka ${ds.join(", ")}, bilangan tiga angka ${besar ? "terbesar" : "terkecil"} yang dapat disusun adalah ...`,
        `Using the digit cards ${ds.join(", ")}, what is the ${besar ? "largest" : "smallest"} three-digit number you can make?`,
        `用數字卡 ${ds.join("、")} 排出的${besar ? "最大" : "最小"}三位數是多少？`,
      ),
      jawaban: ans,
      salah: [lawan, besar ? d[0] * 100 + d[2] * 10 + d[1] : d[2] * 100 + d[0] * 10 + d[1], besar ? d[1] * 100 + d[0] * 10 + d[2] : d[1] * 100 + d[2] * 10 + d[0]],
      visual: { j: "kartu", angka: ds, jawab: ans },
      pembahasan: [
        besar
          ? t(`Letakkan angka dari yang terbesar ke terkecil: ratusan ${d[0]}, puluhan ${d[1]}, satuan ${d[2]}.`, `Place the digits from largest to smallest: hundreds ${d[0]}, tens ${d[1]}, ones ${d[2]}.`, `數字由大到小排：百位 ${d[0]}、十位 ${d[1]}、個位 ${d[2]}。`)
          : t(`Letakkan angka dari yang terkecil ke terbesar: ratusan ${d[2]}, puluhan ${d[1]}, satuan ${d[0]}.`, `Place the digits from smallest to largest: hundreds ${d[2]}, tens ${d[1]}, ones ${d[0]}.`, `數字由小到大排：百位 ${d[2]}、十位 ${d[1]}、個位 ${d[0]}。`),
      ],
    };
  }, 4),
  T(KAT.KMNR, ["Penjumlahan berurutan", "Adding consecutive numbers", "連續數相加"], "mudah", (r, { t }) => {
    const n = r.int(4, 8), ans = (n * (n + 1)) / 2, suku = Array.from({ length: n }, (_, i) => i + 1);
    return {
      tingkat: n <= 5 ? "mudah" : "sedang",
      pertanyaan: t(`Hasil dari $${suku.join(" + ")}$ adalah ...`, `What is $${suku.join(" + ")}$?`, `$${suku.join(" + ")}$ 等於多少？`),
      jawaban: ans,
      salah: [ans + 1, ans - 1, n * n, ans + n],
      visual: { j: "pasangan", suku, jawab: ans },
      pembahasan: [
        t(`Pasangkan bilangan dari ujung: ${n % 2 ? `$1 + ${n - 1} = ${n}$, $2 + ${n - 2} = ${n}$, ...` : `$1 + ${n} = ${n + 1}$, $2 + ${n - 1} = ${n + 1}$, ...`}`, `Pair numbers from both ends: ${n % 2 ? `$1 + ${n - 1} = ${n}$, $2 + ${n - 2} = ${n}$, ...` : `$1 + ${n} = ${n + 1}$, $2 + ${n - 1} = ${n + 1}$, ...`}`, `從兩端配對：${n % 2 ? `$1 + ${n - 1} = ${n}$、$2 + ${n - 2} = ${n}$……` : `$1 + ${n} = ${n + 1}$、$2 + ${n - 1} = ${n + 1}$……`}`),
        t(`Atau jumlahkan satu per satu. Hasilnya ${ans}.`, `Or add them one by one. The total is ${ans}.`, `也可以一個一個加，結果是 ${ans}。`),
      ],
    };
  }, 4),
  T(KAT.KMNR, ["Pecahan sederhana", "Simple fractions", "簡單分數"], "mudah", (r, { t }) => {
    const d = r.int(2, 8), a = r.int(1, Math.min(3, d - 1)), lain = [2, 3, 4, 5, 6, 8].filter((x) => x !== d);
    return {
      pertanyaan: t(
        `Sebuah kue dipotong menjadi ${d} bagian yang sama besar. ${a} bagian dimakan. Pecahan kue yang dimakan adalah ...`,
        `A cake is cut into ${d} equal pieces. ${a} piece${a > 1 ? "s are" : " is"} eaten. What fraction of the cake is eaten?`,
        `一個蛋糕切成 ${d} 等份，吃了 ${a} 份。吃掉的是蛋糕的幾分之幾？`,
      ),
      jawaban: frac(a, d, { sederhanakan: false }),
      salah: [frac(d, a + d, { sederhanakan: false, campuran: false }), frac(a, r.pick(lain), { sederhanakan: false }), frac(d - a, d, { sederhanakan: false })],
      visual: { j: "pecahan", bar: [{ a, b: d }] },
      pembahasan: [
        t(`Penyebut = banyak bagian seluruhnya = ${d}. Pembilang = bagian yang dimakan = ${a}.`, `Denominator = total pieces = ${d}. Numerator = pieces eaten = ${a}.`, `分母 = 全部的份數 = ${d}，分子 = 吃掉的份數 = ${a}。`),
      ],
    };
  }, 4),
  T(KAT.KMNR, ["Umur", "Ages", "年齡問題"], "mudah", (r, { t }) => {
    const nm = r.pick(NAMA), a = r.int(6, 12), k = r.int(2, 9), lalu = r.next() < 0.5, ans = lalu ? a - k : a + k;
    if (ans < 1) return null;
    return {
      pertanyaan: lalu
        ? t(`Umur ${nm} sekarang ${a} tahun. Berapa umur ${nm} ${k} tahun yang lalu?`, `${nm} is ${a} years old now. How old was ${nm} ${k} years ago?`, `${nm} 今年 ${a} 歲。${k} 年前 ${nm} 幾歲？`)
        : t(`Umur ${nm} sekarang ${a} tahun. Berapa umur ${nm} ${k} tahun lagi?`, `${nm} is ${a} years old now. How old will ${nm} be in ${k} years?`, `${nm} 今年 ${a} 歲。${k} 年後 ${nm} 幾歲？`),
      jawaban: ans,
      satuan: t("tahun", "years", "歲"),
      salah: [lalu ? a + k : a - k, a, ans + 1, ans - 1],
      visual: { j: "garis", min: Math.min(a, ans) - 1, max: Math.max(a, ans) + 1, mulai: a, lompat: [{ ke: ans, label: lalu ? `−${k}` : `+${k}` }], tanya: ans, tanyaNanti: true },
      pembahasan: [lalu ? t(`Tahun yang lalu berarti dikurangi.`, `Years ago means subtract.`, `幾年前用減法。`) : t(`Tahun lagi berarti ditambah.`, `Years from now means add.`, `幾年後用加法。`), `$${a} ${lalu ? "-" : "+"} ${k} = ${ans}$`],
    };
  }, 4),
  T(KAT.KMNR, ["Kalimat matematika", "Number sentences", "填空算式"], "mudah", (r, { t }) => {
    const a = r.int(2, 5), b = r.int(2, 9), c = a * b;
    return {
      pertanyaan: t(`Perhatikan: $${a} \\times \\square = ${c}$. Bilangan di dalam kotak adalah ...`, `Look: $${a} \\times \\square = ${c}$. Which number goes in the box?`, `$${a} \\times \\square = ${c}$，方格裡應該填多少？`),
      jawaban: b,
      salah: [c - a, c + a, b + 1, b - 1],
      visual: { j: "kelompok", grup: [{ n: a, e: "📦", isi: b, titik: "●" }], sembunyi: true, hasil: b },
      pembahasan: [
        t(`Cari bilangan yang jika dikali ${a} hasilnya ${c}: $${c} ${bagi(t)} ${a} = ${b}$.`, `Find the number that gives ${c} when multiplied by ${a}: $${c} ${bagi(t)} ${a} = ${b}$.`, `找一個數乘 ${a} 等於 ${c}：$${c} ${bagi(t)} ${a} = ${b}$。`),
      ],
    };
  }, 4),
  T(KAT.KMNR, ["Jarak dan tiang", "Posts and gaps", "植樹問題"], "sedang", (r, { t }) => {
    const n = r.int(3, 7), d = r.pick([2, 3, 4, 5, 10]), ans = (n - 1) * d;
    return {
      pertanyaan: t(
        `Ada ${n} tiang bendera berjajar lurus. Jarak antara dua tiang yang berdekatan ${d} m. Berapa jarak tiang pertama ke tiang terakhir?`,
        `${n} flagpoles stand in a straight line, ${d} m apart. How far is it from the first pole to the last pole?`,
        `${n} 根旗桿排成一直線，相鄰兩根相距 ${d} 公尺。第一根到最後一根相距幾公尺？`,
      ),
      jawaban: ans,
      satuan: "m",
      salah: [n * d, (n + 1) * d, ans - 1, n + d],
      visual: { j: "tiang", celah: n - 1, jarak: d },
      pembahasan: [
        t(`${n} tiang membentuk ${n - 1} celah.`, `${n} poles make ${n - 1} gaps.`, `${n} 根旗桿之間有 ${n - 1} 個間隔。`),
        `$${n - 1} \\times ${d} = ${ans}$`,
      ],
    };
  }, 4),
  T(KAT.KMNR, ["Pembulatan", "Rounding", "四捨五入"], "mudah", (r, { t }) => {
    let n = r.int(11, 99);
    if (n % 10 === 0) n += 3;
    const fl = n - (n % 10), ans = n % 10 >= 5 ? fl + 10 : fl;
    return {
      pertanyaan: t(`${n} dibulatkan ke puluhan terdekat menjadi ...`, `Round ${n} to the nearest ten.`, `把 ${n} 四捨五入到十位是多少？`),
      jawaban: ans,
      salah: [ans === fl ? fl + 10 : fl, n, ans + 20, fl === 10 ? 90 : fl - 10],
      visual: { j: "garis", min: fl, max: fl + 10, titik: [n], tanya: ans, tanyaNanti: true },
      pembahasan: [
        t(`${n} ada di antara ${fl} dan ${fl + 10}.`, `${n} is between ${fl} and ${fl + 10}.`, `${n} 在 ${fl} 和 ${fl + 10} 之間。`),
        t(`Angka satuannya ${n % 10}. ${n % 10 >= 5 ? "Karena 5 atau lebih, dibulatkan ke atas" : "Karena kurang dari 5, dibulatkan ke bawah"}: ${ans}.`, `The ones digit is ${n % 10}. ${n % 10 >= 5 ? "Since it is 5 or more, round up" : "Since it is less than 5, round down"}: ${ans}.`, `個位是 ${n % 10}，${n % 10 >= 5 ? "5 或以上要進位" : "小於 5 要捨去"}：${ans}。`),
      ],
    };
  }, 4),
  T(KAT.KMNR, ["Kalender", "Calendar", "日曆"], "mudah", (r, { t }) => {
    const k = r.int(1, 4), d = r.int(0, 6), ans = 7 * k + d;
    const soal = d ? t(`${k} minggu ${d} hari`, `${k} week${k > 1 ? "s" : ""} and ${d} day${d > 1 ? "s" : ""}`, `${k} 週 ${d} 天`) : t(`${k} minggu`, `${k} week${k > 1 ? "s" : ""}`, `${k} 週`);
    return {
      pertanyaan: t(`${soal} sama dengan berapa hari?`, `How many days are in ${soal}?`, `${soal}是幾天？`),
      jawaban: ans,
      satuan: t("hari", "days", "天"),
      salah: [10 * k + d, k + d, ans + 7, ans - 1],
      visual: { j: "model", total: "?", bagian: [...Array.from({ length: k }, () => ({ nilai: 7, label: "7" })), ...(d ? [{ nilai: d, label: d }] : [])], jawab: ans },
      pembahasan: [
        t(`1 minggu = 7 hari, jadi ${k} minggu = $${k} \\times 7 = ${7 * k}$ hari.`, `1 week = 7 days, so ${k} weeks = $${k} \\times 7 = ${7 * k}$ days.`, `1 週 = 7 天，所以 ${k} 週 = $${k} \\times 7 = ${7 * k}$ 天。`),
        ...(d ? [`$${7 * k} + ${d} = ${ans}$`] : []),
      ],
    };
  }, 4),
  T(KAT.KMNR, ["Keliling", "Perimeter", "周長"], "mudah", (r, { t }) => {
    const [a, b, c] = [r.int(3, 9), r.int(3, 9), r.int(3, 9)], ans = a + b + c;
    if (a >= b + c || b >= a + c || c >= a + b) return null;
    return {
      pertanyaan: t(`Sebuah segitiga memiliki sisi ${a} cm, ${b} cm, dan ${c} cm. Berapa kelilingnya?`, `A triangle has sides of ${a} cm, ${b} cm and ${c} cm. What is its perimeter?`, `一個三角形的三邊是 ${a} 公分、${b} 公分和 ${c} 公分。周長是多少？`),
      jawaban: ans,
      satuan: "cm",
      salah: [a * b, ans + 1, a + b, ans - 2],
      visual: { j: "model", total: "?", bagian: [{ nilai: a, label: a }, { nilai: b, label: b }, { nilai: c, label: c }], jawab: ans },
      pembahasan: [t(`Keliling = jumlah panjang semua sisi.`, `Perimeter = the sum of all the sides.`, `周長 = 所有邊長的和。`), `$${a} + ${b} + ${c} = ${ans}$`],
    };
  }, 4),
  T(KAT.KMNR, ["Operasi hitung", "Arithmetic", "四則運算"], "mudah", (r, { t }) => {
    const a = r.int(20, 60), b = r.int(5, 30), c = r.int(5, a + b - 1), ans = a + b - c;
    return {
      pertanyaan: t(`Hasil dari $${a} + ${b} - ${c}$ adalah ...`, `What is $${a} + ${b} - ${c}$?`, `$${a} + ${b} - ${c}$ 等於多少？`),
      jawaban: ans,
      salah: [a + b + c, a - b + c, ans + 10, ans - 1],
      visual: { j: "garis", min: Math.min(a, ans) - 2, max: a + b + 2, mulai: a, lompat: [{ ke: a + b, label: `+${b}` }, { ke: ans, label: `−${c}` }], langkah: 5, tanya: ans, tanyaNanti: true },
      pembahasan: [t(`Kerjakan dari kiri ke kanan.`, `Work from left to right.`, `由左往右計算。`), `$${a} + ${b} = ${a + b}$`, `$${a + b} - ${c} = ${ans}$`],
    };
  }, 4),
];

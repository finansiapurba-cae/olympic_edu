import { T, KAT, NAMA, frac } from "./lib.mjs";

// Soal tambahan kelas 3: pemanasan (mudah) untuk setiap topik di jalur belajar.
const bagi = (t) => t(":", "\\div", "\\div");
const BULAN = [
  ["Januari", "January", "一月", 31], ["Maret", "March", "三月", 31], ["April", "April", "四月", 30], ["Mei", "May", "五月", 31],
  ["Juni", "June", "六月", 30], ["Juli", "July", "七月", 31], ["Agustus", "August", "八月", 31], ["September", "September", "九月", 30],
  ["Oktober", "October", "十月", 31], ["November", "November", "十一月", 30], ["Desember", "December", "十二月", 31],
];

export default [
  T(KAT.KMNR, ["Luas", "Area", "面積"], "mudah", (r, { t }) => {
    const s = r.int(3, 10), ans = s * s;
    return {
      pertanyaan: t(`Sebuah persegi memiliki sisi ${s} cm. Berapa luasnya?`, `A square has sides of ${s} cm. What is its area?`, `一個正方形邊長 ${s} 公分，面積是多少？`),
      jawaban: ans,
      satuan: "cm²",
      salah: [4 * s, 2 * s, ans + s, ans - 1],
      visual: { j: "pp", p: s, l: s, satuan: "cm", ukur: "luas", grid: true, hasil: `${s} × ${s} = ${ans}` },
      pembahasan: [t(`Luas persegi = sisi × sisi.`, `Area of a square = side × side.`, `正方形面積 = 邊長 × 邊長。`), `$${s} \\times ${s} = ${ans}$`],
    };
  }, 4),
  T(KAT.KMNR, ["Keliling", "Perimeter", "周長"], "mudah", (r, { t }) => {
    const s = r.int(3, 12), K = 4 * s;
    return {
      pertanyaan: t(`Keliling sebuah persegi ${K} cm. Berapa panjang sisinya?`, `The perimeter of a square is ${K} cm. How long is each side?`, `一個正方形的周長是 ${K} 公分，邊長是多少？`),
      jawaban: s,
      satuan: "cm",
      salah: [K / 2, s + 1, s - 1, K - 4],
      visual: { j: "pp", p: s, l: s, satuan: "cm", ukur: "keliling", tanyaSisi: true, label: `${K} cm`, hasil: `${K} : 4 = ${s}` },
      pembahasan: [
        t(`Persegi punya 4 sisi yang sama panjang.`, `A square has 4 equal sides.`, `正方形有 4 條一樣長的邊。`),
        t(`Panjang sisi = $${K} ${bagi(t)} 4 = ${s}$ cm.`, `Side = $${K} ${bagi(t)} 4 = ${s}$ cm.`, `邊長 = $${K} ${bagi(t)} 4 = ${s}$ 公分。`),
      ],
    };
  }, 4),
  T(KAT.KMNR, ["Pecahan", "Fractions", "分數"], "mudah", (r, { t }) => {
    const d = r.pick([2, 3, 4, 5]), q = r.int(2, 6), n = d * q;
    return {
      pertanyaan: t(`Berapakah ${frac(1, d)} dari ${n}?`, `What is ${frac(1, d)} of ${n}?`, `${n} 的 ${frac(1, d)} 是多少？`),
      jawaban: q,
      salah: [n - d, q + 1, n * d, q * 2],
      visual: { j: "kelompok", grup: [{ n: d, e: "🧺", isi: q, titik: "●" }], hasil: q },
      pembahasan: [
        t(`${frac(1, d)} dari ${n} berarti ${n} dibagi menjadi ${d} bagian sama besar, lalu ambil satu bagian.`, `${frac(1, d)} of ${n} means splitting ${n} into ${d} equal parts and taking one part.`, `${n} 的 ${frac(1, d)} 就是把 ${n} 平分成 ${d} 份，取其中 1 份。`),
        `$${n} ${bagi(t)} ${d} = ${q}$`,
      ],
    };
  }, 4),
  T(KAT.KMNR, ["Membandingkan pecahan", "Comparing fractions", "比較分數"], "mudah", (r, { t }) => {
    const d = r.int(6, 12), ns = r.sample(Array.from({ length: d - 1 }, (_, i) => i + 1), 4), mn = Math.min(...ns);
    return {
      pertanyaan: t(
        `Manakah pecahan yang paling kecil: ${ns.map((x) => frac(x, d, { sederhanakan: false })).join(", ")}?`,
        `Which fraction is the smallest: ${ns.map((x) => frac(x, d, { sederhanakan: false })).join(", ")}?`,
        `哪一個分數最小？${ns.map((x) => frac(x, d, { sederhanakan: false })).join("、")}`,
      ),
      jawaban: frac(mn, d, { sederhanakan: false }),
      salah: ns.filter((x) => x !== mn).map((x) => frac(x, d, { sederhanakan: false })),
      visual: { j: "pecahan", bar: ns.map((x) => ({ a: x, b: d })), sorot: ns.indexOf(mn) },
      pembahasan: [
        t(`Penyebutnya sama (${d}), jadi bandingkan pembilangnya saja.`, `The denominators are the same (${d}), so just compare the numerators.`, `分母都是 ${d}，只要比較分子。`),
        t(`Pembilang terkecil adalah ${mn}.`, `The smallest numerator is ${mn}.`, `最小的分子是 ${mn}。`),
      ],
    };
  }, 4),
  T(KAT.KMNR, ["Satuan berat", "Units of weight", "重量單位"], "mudah", (r, { t, fmt }) => {
    const k = r.int(1, 5), g = r.pick([0, 250, 500]), ans = 1000 * k + g;
    const soal = g ? `${k} kg ${g} g` : `${k} kg`;
    return {
      pertanyaan: t(`${soal} sama dengan berapa gram?`, `How many grams is ${soal}?`, `${soal} 等於幾公克？`),
      jawaban: ans,
      satuan: "g",
      salah: [100 * k + g, k + g, ans + 1000, 10 * k + g],
      visual: { j: "model", total: "?", bagian: [...Array.from({ length: k }, () => ({ nilai: 1000, label: "1000 g" })), ...(g ? [{ nilai: g, label: `${g} g` }] : [])], jawab: `${fmt(ans)} g` },
      pembahasan: [
        t(`1 kg = 1.000 g, jadi ${k} kg = ${fmt(1000 * k)} g.`, `1 kg = 1,000 g, so ${k} kg = ${fmt(1000 * k)} g.`, `1 公斤 = 1,000 公克，所以 ${k} 公斤 = ${fmt(1000 * k)} 公克。`),
        ...(g ? [`$${fmt(1000 * k)} + ${g} = ${fmt(ans)}$`] : []),
      ],
    };
  }, 4),
  T(KAT.KMNR, ["Pola bilangan", "Number patterns", "數字規律"], "mudah", (r, { t }) => {
    const a = r.int(1, 6), seq = [a, 2 * a, 4 * a, 8 * a], ans = 16 * a;
    return {
      pertanyaan: t(`Setiap bilangan adalah 2 kali bilangan sebelumnya: ${seq.join(", ")}, ... Bilangan berikutnya adalah ...`, `Each number is double the one before: ${seq.join(", ")}, ... What comes next?`, `每個數是前一個數的 2 倍：${seq.join("、")}、……下一個數是多少？`),
      jawaban: ans,
      salah: [10 * a, 12 * a, 8 * a + 2, 32 * a],
      visual: { j: "pola", suku: seq, beda: "×2", jawab: ans },
      pembahasan: [`$${8 * a} \\times 2 = ${ans}$`],
    };
  }, 4),
  T(KAT.KMNR, ["Kelipatan", "Multiples", "倍數"], "mudah", (r, { t, ke }) => {
    const a = r.int(3, 9), k = r.int(4, 9), ans = a * k;
    return {
      pertanyaan: t(`Kelipatan ${a} yang ke-${k} adalah ...`, `What is the ${ke(k)} multiple of ${a}?`, `${a} 的第 ${k} 個倍數是多少？`),
      jawaban: ans,
      salah: [a + k, ans + a, ans - a, ans + 1],
      visual: { j: "kelompok", grup: [{ n: k, e: "📦", isi: a, titik: "●" }], hasil: ans },
      pembahasan: [t(`Kelipatan ${a}: ${a}, ${2 * a}, ${3 * a}, ... Kelipatan ke-${k} adalah ${a} × ${k}.`, `Multiples of ${a}: ${a}, ${2 * a}, ${3 * a}, ... The ${ke(k)} one is ${a} × ${k}.`, `${a} 的倍數：${a}、${2 * a}、${3 * a}……第 ${k} 個是 ${a} × ${k}。`), `$${a} \\times ${k} = ${ans}$`],
    };
  }, 4),
  T(KAT.KMNR, ["Pembagian bersisa", "Division with remainders", "有餘數的除法"], "mudah", (r, { t }) => {
    const d = r.int(2, 5), q = r.int(2, 6), s = r.int(1, d - 1), n = d * q + s;
    return {
      pertanyaan: t(
        `${n} permen dibagikan sama banyak kepada ${d} anak. Setiap anak mendapat paling banyak berapa permen?`,
        `${n} candies are shared equally among ${d} children. At most how many candies does each child get?`,
        `${n} 顆糖平分給 ${d} 個小朋友，每人最多分到幾顆？`,
      ),
      jawaban: q,
      satuan: t("permen", "candies", "顆"),
      salah: [q + 1, s, n - d, q - 1],
      visual: { j: "kelompok", grup: [{ n: d, e: "🧒", isi: q, titik: "🍬" }], sisa: s, sembunyi: true, hasil: q },
      pembahasan: [
        t(`$${d} \\times ${q} = ${d * q}$, dan $${d} \\times ${q + 1} = ${d * (q + 1)}$ sudah lebih dari ${n}.`, `$${d} \\times ${q} = ${d * q}$, and $${d} \\times ${q + 1} = ${d * (q + 1)}$ is more than ${n}.`, `$${d} \\times ${q} = ${d * q}$，而 $${d} \\times ${q + 1} = ${d * (q + 1)}$ 已超過 ${n}。`),
        t(`Jadi setiap anak mendapat ${q} permen, dan sisa ${s}.`, `So each child gets ${q} candies, with ${s} left over.`, `所以每人 ${q} 顆，還剩 ${s} 顆。`),
      ],
    };
  }, 4),
  T(KAT.KMNR, ["Uang", "Money", "錢"], "mudah", (r, { t, rp, fmt }) => {
    const h = r.pick([1500, 2500, 3500, 4500, 2000, 3000]), k = r.int(2, 4), ans = h * k, nm = r.pick(NAMA);
    return {
      pertanyaan: t(`Harga sebuah buku tulis ${rp(h)}. ${nm} membeli ${k} buku tulis. Berapa yang harus dibayar?`, `A notebook costs ${rp(h)}. ${nm} buys ${k} notebooks. How much must ${nm} pay?`, `一本筆記本 ${rp(h)}，${nm} 買了 ${k} 本，要付多少錢？`),
      prefix: "Rp",
      langkah: 500,
      jawaban: ans,
      salah: [ans + h, ans - 500, h + k, ans + 1000],
      visual: { j: "model", total: "?", bagian: Array.from({ length: k }, () => ({ nilai: h, label: fmt(h) })), jawab: fmt(ans) },
      pembahasan: [`$${k} \\times ${fmt(h)} = ${fmt(ans)}$`],
    };
  }, 4),
  T(KAT.KMNR, ["Waktu", "Time", "時間"], "mudah", (r, { t, pukul }) => {
    const h = r.int(6, 15), m = r.pick([15, 30, 45]), nm = r.pick(NAMA);
    return {
      pertanyaan: t(`${nm} mulai belajar ${pukul(h, 0)} selama ${m} menit. Pukul berapa ${nm} selesai belajar?`, `${nm} starts studying at ${pukul(h, 0)} for ${m} minutes. What time does ${nm} finish?`, `${nm} 在 ${pukul(h, 0)} 開始讀書，讀了 ${m} 分鐘。幾點讀完？`),
      jawaban: pukul(h, m),
      salah: [pukul(h + 1, m), pukul(h, 60 - m === m ? 0 : 60 - m), pukul(h + 1, 0), pukul(h - 1, m)],
      visual: { j: "jam", waktu: [[h, 0], [h, m]], tanya: 1, durasi: m },
      pembahasan: [t(`Tambahkan ${m} menit ke ${pukul(h, 0)}: ${pukul(h, m)}.`, `Add ${m} minutes to ${pukul(h, 0)}: ${pukul(h, m)}.`, `${pukul(h, 0)} 加 ${m} 分鐘：${pukul(h, m)}。`)],
    };
  }, 4),
  T(KAT.KMNR, ["Jabat tangan", "Handshakes", "握手問題"], "mudah", (r, { t }) => {
    const n = r.int(3, 5), ans = (n * (n - 1)) / 2, nama = r.sample(NAMA, n);
    return {
      pertanyaan: t(
        `${nama.join(", ")} saling berjabat tangan. Setiap dua orang berjabat tangan tepat satu kali. Berapa kali jabat tangan terjadi?`,
        `${nama.join(", ")} shake hands. Every two people shake hands exactly once. How many handshakes are there?`,
        `${nama.join("、")} 互相握手，每兩人恰好握一次。一共握了幾次手？`,
      ),
      jawaban: ans,
      salah: [n * (n - 1), n, ans + 1, n * n],
      visual: { j: "jabat", n, hasil: ans },
      pembahasan: [
        t(`Orang pertama berjabat tangan dengan ${n - 1} orang, orang kedua dengan ${n - 2} orang baru, dan seterusnya.`, `The first person shakes ${n - 1} hands, the second shakes ${n - 2} new hands, and so on.`, `第一個人和 ${n - 1} 人握手，第二個人再和 ${n - 2} 個新的人握手，依此類推。`),
        `$${Array.from({ length: n - 1 }, (_, i) => n - 1 - i).join(" + ")} = ${ans}$`,
      ],
    };
  }, 4),
  T(KAT.KMNR, ["Umur", "Ages", "年齡問題"], "mudah", (r, { t }) => {
    const nm = r.pick(NAMA), a = r.int(28, 45), b = r.int(6, 12), ans = a - b;
    return {
      pertanyaan: t(`Umur Ayah ${a} tahun dan umur ${nm} ${b} tahun. Berapa selisih umur mereka?`, `Father is ${a} and ${nm} is ${b}. What is the difference in their ages?`, `爸爸 ${a} 歲，${nm} ${b} 歲。兩人相差幾歲？`),
      jawaban: ans,
      satuan: t("tahun", "years", "歲"),
      salah: [a + b, ans + 1, ans - 10, ans - 1],
      visual: { j: "banding", baris: [{ label: t("Ayah", "Father", "爸爸"), nilai: a }, { label: nm, nilai: b }], selisih: "?", jawab: ans },
      pembahasan: [`$${a} - ${b} = ${ans}$`, t(`Selisih umur selalu sama setiap tahun.`, `The age difference stays the same every year.`, `兩人的年齡差每年都一樣。`)],
    };
  }, 4),
  T(KAT.KMNR, ["Menghitung bangun", "Counting shapes", "數圖形"], "mudah", (r, { t }) => {
    const p = r.int(2, 5), l = r.int(2, 4), ans = p * l;
    return {
      pertanyaan: t(`Sebuah persegi panjang dibagi menjadi ${p} kolom dan ${l} baris kotak kecil yang sama. Ada berapa kotak kecil?`, `A rectangle is divided into ${p} columns and ${l} rows of equal small squares. How many small squares are there?`, `一個長方形被分成 ${p} 行、${l} 列一樣大的小方格。一共有幾個小方格？`),
      jawaban: ans,
      salah: [p + l, 2 * (p + l), ans + 1, ans - 1],
      visual: { j: "pp", p, l, satuan: "", ukur: "luas", grid: true, hasil: `${p} × ${l} = ${ans}` },
      pembahasan: [t(`Setiap baris berisi ${p} kotak, dan ada ${l} baris.`, `Each row has ${p} squares and there are ${l} rows.`, `每列有 ${p} 格，共有 ${l} 列。`), `$${p} \\times ${l} = ${ans}$`],
    };
  }, 4),
  T(KAT.KMNR, ["Kalender", "Calendar", "日曆"], "mudah", (r, { t }) => {
    const [bi, be, bz, ans] = r.pick(BULAN);
    return {
      pertanyaan: t(`Ada berapa hari dalam bulan ${bi}?`, `How many days are there in ${be}?`, `${bz}有幾天？`),
      jawaban: ans,
      satuan: t("hari", "days", "天"),
      salah: [28, 29, 30, 31].filter((x) => x !== ans),
      visual: { j: "kartu", angka: [28, 29, 30, 31], jawab: ans },
      pembahasan: [
        t(`Bulan yang punya 30 hari: April, Juni, September, November. Februari 28 atau 29 hari. Bulan lainnya 31 hari.`, `Months with 30 days: April, June, September, November. February has 28 or 29. All other months have 31.`, `30 天的月份：四月、六月、九月、十一月。二月有 28 或 29 天，其他月份都是 31 天。`),
        t(`Jadi ${bi} ada ${ans} hari.`, `So ${be} has ${ans} days.`, `所以${bz}有 ${ans} 天。`),
      ],
    };
  }, 4),
  T(KAT.KMNR, ["Angka satuan", "Last digit", "個位數字"], "mudah", (r, { t }) => {
    const a = r.int(12, 49), b = r.int(12, 49), ans = ((a % 10) * (b % 10)) % 10;
    return {
      pertanyaan: t(`Angka satuan dari hasil $${a} \\times ${b}$ adalah ...`, `What is the last digit of $${a} \\times ${b}$?`, `$${a} \\times ${b}$ 的個位數字是多少？`),
      jawaban: ans,
      salah: [(a + b) % 10, (ans + 1) % 10, (ans + 5) % 10, a % 10],
      bulat: true,
      visual: { j: "kartu", angka: [a % 10, b % 10], jawab: ans },
      pembahasan: [
        t(`Angka satuan hasil kali hanya bergantung pada angka satuan kedua bilangan: ${a % 10} dan ${b % 10}.`, `The last digit of a product only depends on the last digits: ${a % 10} and ${b % 10}.`, `乘積的個位只和兩數的個位 ${a % 10} 和 ${b % 10} 有關。`),
        t(`$${a % 10} \\times ${b % 10} = ${(a % 10) * (b % 10)}$, angka satuannya ${ans}.`, `$${a % 10} \\times ${b % 10} = ${(a % 10) * (b % 10)}$, whose last digit is ${ans}.`, `$${a % 10} \\times ${b % 10} = ${(a % 10) * (b % 10)}$，個位是 ${ans}。`),
      ],
    };
  }, 4),
  T(KAT.KMNR, ["Banyak angka", "Counting digits", "數字個數"], "sedang", (r, { t }) => {
    const d = r.int(1, 9), n = r.int(20, 40);
    const isi = Array.from({ length: n }, (_, i) => i + 1).filter((x) => String(x).includes(String(d)));
    const ans = isi.reduce((s, x) => s + [...String(x)].filter((c) => c === String(d)).length, 0);
    return {
      pertanyaan: t(`Jika kita menulis bilangan 1 sampai ${n}, berapa kali angka ${d} ditulis?`, `If we write the numbers from 1 to ${n}, how many times do we write the digit ${d}?`, `寫出 1 到 ${n} 的所有數，數字 ${d} 一共寫了幾次？`),
      jawaban: ans,
      salah: [isi.length === ans ? ans + 1 : isi.length, ans - 1, ans + 2, 3],
      visual: { j: "grid", dari: 1, sampai: n, sorot: isi },
      pembahasan: [
        t(`Bilangan yang memuat angka ${d}: ${isi.join(", ")}.`, `Numbers containing the digit ${d}: ${isi.join(", ")}.`, `含有數字 ${d} 的數：${isi.join("、")}。`),
        t(`Hitung setiap angka ${d} (bilangan seperti ${d}${d} dihitung dua kali): ${ans} kali.`, `Count every ${d} (a number like ${d}${d} counts twice): ${ans} times.`, `每個 ${d} 都要數（像 ${d}${d} 要算兩次）：共 ${ans} 次。`),
      ],
    };
  }, 4),
  T(KAT.KMNR, ["Soal cerita", "Word problems", "應用題"], "mudah", (r, { t }) => {
    const a = r.int(20, 30), b = r.int(2, 5), c = r.int(5, 12), ans = a - b - c;
    return {
      pertanyaan: t(
        `Ibu membeli ${a} butir telur. ${b} butir pecah di jalan dan ${c} butir dimasak untuk sarapan. Berapa butir telur yang tersisa?`,
        `Mom buys ${a} eggs. ${b} break on the way home and ${c} are cooked for breakfast. How many eggs are left?`,
        `媽媽買了 ${a} 顆蛋，路上破了 ${b} 顆，早餐煮了 ${c} 顆。還剩幾顆蛋？`,
      ),
      jawaban: ans,
      salah: [a - b + c, a - c, ans + 1, b + c],
      visual: { j: "model", total: a, bagian: [{ nilai: b, label: b }, { nilai: c, label: c }, { nilai: ans, label: "?" }], jawab: ans },
      pembahasan: [`$${b} + ${c} = ${b + c}$`, `$${a} - ${b + c} = ${ans}$`],
    };
  }, 4),
  T(KAT.KMNR, ["Bilangan berurutan", "Consecutive numbers", "連續整數"], "mudah", (r, { t }) => {
    const m = r.int(5, 40), ans = 3 * m;
    return {
      pertanyaan: t(`Tiga bilangan berurutan, bilangan yang di tengah adalah ${m}. Berapa jumlah ketiga bilangan itu?`, `Three consecutive numbers have ${m} in the middle. What is their sum?`, `三個連續整數，中間的是 ${m}。三數的和是多少？`),
      jawaban: ans,
      salah: [ans + 1, ans - 3, 2 * m + 1, ans + 3],
      visual: { j: "model", total: "?", bagian: [{ nilai: m - 1, label: m - 1 }, { nilai: m, label: m }, { nilai: m + 1, label: m + 1 }], jawab: ans },
      pembahasan: [t(`Ketiga bilangan itu ${m - 1}, ${m}, dan ${m + 1}.`, `The three numbers are ${m - 1}, ${m} and ${m + 1}.`, `三個數是 ${m - 1}、${m}、${m + 1}。`), `$${m - 1} + ${m} + ${m + 1} = ${ans}$`],
    };
  }, 4),
  T(KAT.KMNR, ["Perkalian", "Multiplication", "乘法"], "mudah", (r, { t }) => {
    let a = r.int(11, 30);
    if (a % 10 === 0) a++;
    const b = r.int(2, 5), ans = a * b;
    return {
      pertanyaan: t(`Hasil dari $${a} \\times ${b}$ adalah ...`, `What is $${a} \\times ${b}$?`, `$${a} \\times ${b}$ 等於多少？`),
      jawaban: ans,
      salah: [ans + 10, ans - b, a + b, ans + 1],
      visual: { j: "areaKali", a, b },
      pembahasan: [
        t(`Pecah ${a} menjadi ${a - (a % 10)} + ${a % 10}.`, `Split ${a} into ${a - (a % 10)} + ${a % 10}.`, `把 ${a} 拆成 ${a - (a % 10)} + ${a % 10}。`),
        `$${a - (a % 10)} \\times ${b} + ${a % 10} \\times ${b} = ${(a - (a % 10)) * b} + ${(a % 10) * b} = ${ans}$`,
      ],
    };
  }, 4),
];

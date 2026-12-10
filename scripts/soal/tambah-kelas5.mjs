import { T, KAT, NAMA, frac } from "./lib.mjs";

// Soal tambahan kelas 5: pemanasan (mudah) untuk setiap topik di jalur belajar.
const bagi = (t) => t(":", "\\div", "\\div");

export default [
  T(KAT.KMNR, ["Volume kubus", "Volume of a cube", "正方體體積"], "mudah", (r, { t, fmt }) => {
    const s = r.int(2, 7), ans = s ** 3;
    return {
      pertanyaan: t(`Sebuah kubus memiliki rusuk ${s} cm. Berapa volumenya?`, `A cube has edges of ${s} cm. What is its volume?`, `一個正方體的邊長是 ${s} 公分，體積是多少？`),
      jawaban: ans,
      satuan: "cm³",
      salah: [s * s, 6 * s * s, 3 * s, ans + s],
      visual: { j: "balok", p: s, l: s, t: s, satuan: "cm", hasil: `${s} × ${s} × ${s} = ${fmt(ans)}` },
      pembahasan: [t(`Volume kubus = rusuk × rusuk × rusuk.`, `Volume of a cube = edge × edge × edge.`, `正方體體積 = 邊長 × 邊長 × 邊長。`), `$${s} \\times ${s} \\times ${s} = ${ans}$`],
    };
  }, 4),
  T(KAT.KMNR, ["Volume balok", "Volume of a cuboid", "長方體體積"], "mudah", (r, { t }) => {
    const p = r.int(3, 8), l = r.int(2, 5), h = r.int(2, 6), ans = p * l * h;
    return {
      pertanyaan: t(`Sebuah kotak berbentuk balok berukuran panjang ${p} cm, lebar ${l} cm, dan tinggi ${h} cm. Berapa volumenya?`, `A box is ${p} cm long, ${l} cm wide and ${h} cm high. What is its volume?`, `一個長方體盒子長 ${p} 公分、寬 ${l} 公分、高 ${h} 公分，體積是多少？`),
      jawaban: ans,
      satuan: "cm³",
      salah: [p + l + h, p * l, ans + p, 2 * (p * l + l * h + p * h)],
      visual: { j: "balok", p, l, t: h, satuan: "cm", hasil: `${p} × ${l} × ${h} = ${ans}` },
      pembahasan: [t(`Volume balok = panjang × lebar × tinggi.`, `Volume of a cuboid = length × width × height.`, `長方體體積 = 長 × 寬 × 高。`), `$${p} \\times ${l} \\times ${h} = ${ans}$`],
    };
  }, 4),
  T(KAT.KMNR, ["Kecepatan", "Speed", "速率"], "mudah", (r, { t }) => {
    const v = r.pick([30, 40, 45, 50, 60, 70, 80]), h = r.int(2, 4), d = v * h;
    return {
      pertanyaan: t(`Sebuah bus menempuh jarak ${d} km dalam ${h} jam. Berapa kecepatan rata-ratanya?`, `A bus travels ${d} km in ${h} hours. What is its average speed?`, `一輛公車 ${h} 小時行駛 ${d} 公里，平均速率是多少？`),
      jawaban: v,
      satuan: "km/" + t("jam", "h", "小時"),
      salah: [d * h, d - h, v + 10, v - 5],
      visual: { j: "model", total: `${d} km`, bagian: Array.from({ length: h }, () => ({ nilai: v, label: "?" })), jawab: `${v} km` },
      pembahasan: [t(`Kecepatan = jarak : waktu.`, `Speed = distance ÷ time.`, `速率 = 距離 ÷ 時間。`), `$${d} ${bagi(t)} ${h} = ${v}$`],
    };
  }, 4),
  T(KAT.KMNR, ["Persen", "Percentages", "百分率"], "mudah", (r, { t }) => {
    const nm = r.pick(NAMA), b = r.int(10, 20), ans = b * 5;
    return {
      pertanyaan: t(`${nm} menjawab benar ${b} dari 20 soal. Berapa persen jawaban ${nm} yang benar?`, `${nm} answered ${b} out of 20 questions correctly. What percentage is correct?`, `${nm} 20 題答對了 ${b} 題，答對的百分率是多少？`),
      jawaban: ans,
      akhiran: "%",
      salah: [b, ans - 5, 100 - ans, ans + 10],
      visual: { j: "persen", p: ans, total: 20, hasil: b },
      pembahasan: [t(`Persen berarti per seratus. $\\frac{${b}}{20} = \\frac{${b} \\times 5}{20 \\times 5} = \\frac{${ans}}{100}$.`, `Percent means out of 100. $\\frac{${b}}{20} = \\frac{${b} \\times 5}{20 \\times 5} = \\frac{${ans}}{100}$.`, `百分率就是每一百之中有多少。$\\frac{${b}}{20} = \\frac{${b} \\times 5}{20 \\times 5} = \\frac{${ans}}{100}$。`), `= ${ans}%`],
    };
  }, 4),
  T(KAT.KMNR, ["Diskon", "Discounts", "折扣"], "mudah", (r, { t, rp, fmt }) => {
    const p = r.pick([10, 20, 25, 50]), harga = r.int(2, 12) * 20000, disk = (harga * p) / 100;
    return {
      pertanyaan: t(`Sebuah tas seharga ${rp(harga)} mendapat diskon ${p}%. Berapa besar potongan harganya?`, `A bag costs ${rp(harga)} and has a ${p}% discount. How much is taken off the price?`, `一個 ${rp(harga)} 的包包減價 ${p}%，便宜了多少錢？`),
      prefix: "Rp",
      langkah: 1000,
      jawaban: disk,
      salah: [harga - disk, disk * 2, p * 1000, disk + 5000],
      visual: { j: "persen", p, total: fmt(harga), diskon: true, hasil: fmt(harga - disk) },
      pembahasan: [`$${p}\\% \\times ${fmt(harga)} = \\frac{${p}}{100} \\times ${fmt(harga)} = ${fmt(disk)}$`],
    };
  }, 4),
  T(KAT.KMNR, ["Perbandingan", "Ratios", "比"], "mudah", (r, { t }) => {
    const [n1, n2] = r.sample(NAMA, 2), a = r.int(1, 4), b = r.int(a + 1, 6), k = r.int(2, 6);
    if (gcd2(a, b) !== 1) return null;
    return {
      pertanyaan: t(`Perbandingan kelereng ${n1} dan ${n2} adalah ${a} : ${b}. Jika kelereng ${n1} ada ${a * k}, berapa kelereng ${n2}?`, `The ratio of ${n1}'s marbles to ${n2}'s is ${a} : ${b}. If ${n1} has ${a * k}, how many does ${n2} have?`, `${n1} 和 ${n2} 的彈珠數比是 ${a} : ${b}。${n1} 有 ${a * k} 顆，${n2} 有幾顆？`),
      jawaban: b * k,
      salah: [a * k + b, (a + b) * k, b * k + k, b + k],
      visual: { j: "bagian", baris: [{ label: n1, n: a }, { label: n2, n: b }], nilai: k, hasil: b * k },
      pembahasan: [
        t(`${n1} punya ${a} bagian $= ${a * k}$, jadi 1 bagian $= ${a * k} ${bagi(t)} ${a} = ${k}$.`, `${n1} has ${a} parts $= ${a * k}$, so 1 part $= ${a * k} ${bagi(t)} ${a} = ${k}$.`, `${n1} 有 ${a} 份 $= ${a * k}$，所以 1 份 $= ${a * k} ${bagi(t)} ${a} = ${k}$。`),
        t(`${n2} punya ${b} bagian: $${b} \\times ${k} = ${b * k}$.`, `${n2} has ${b} parts: $${b} \\times ${k} = ${b * k}$.`, `${n2} 有 ${b} 份：$${b} \\times ${k} = ${b * k}$。`),
      ],
    };
  }, 4),
  T(KAT.KMNR, ["Rata-rata", "Averages", "平均數"], "mudah", (r, { t }) => {
    const n = r.int(3, 4), m = r.int(5, 20), v = Array.from({ length: n - 1 }, () => m + r.int(-4, 4));
    v.push(m * n - v.reduce((s, x) => s + x, 0));
    if (v[n - 1] < 1) return null;
    const S = m * n;
    return {
      pertanyaan: t(`Rata-rata dari ${v.join(", ")} adalah ...`, `What is the average (mean) of ${v.join(", ")}?`, `${v.join("、")} 的平均數是多少？`),
      jawaban: m,
      salah: [S, m + 1, m - 1, Math.max(...v)],
      visual: { j: "rata", data: v, hasil: m },
      pembahasan: [t(`Jumlahkan semua data: $${v.join(" + ")} = ${S}$.`, `Add all the data: $${v.join(" + ")} = ${S}$.`, `把所有數加起來：$${v.join(" + ")} = ${S}$。`), t(`Bagi dengan banyak data: $${S} ${bagi(t)} ${n} = ${m}$.`, `Divide by how many there are: $${S} ${bagi(t)} ${n} = ${m}$.`, `除以個數：$${S} ${bagi(t)} ${n} = ${m}$。`)],
    };
  }, 4),
  T(KAT.KMNR, ["Bilangan bulat", "Integers", "整數"], "mudah", (r, { t, fmt }) => {
    const a = r.int(1, 8), b = r.int(2, 12), ans = b - a;
    return {
      pertanyaan: t(`Suhu pagi hari ${fmt(-a)}°C. Siang hari suhu naik ${b}°C. Berapa suhu pada siang hari?`, `The morning temperature is ${fmt(-a)}°C. By noon it rises by ${b}°C. What is the temperature at noon?`, `早上氣溫是 ${fmt(-a)}°C，到中午上升了 ${b}°C。中午氣溫是多少？`),
      jawaban: ans,
      negatif: true,
      akhiran: "°C",
      salah: [a + b, -(a + b), ans + 1, -ans || 1],
      visual: { j: "garis", min: -a - 1, max: Math.max(ans, 0) + 1, mulai: -a, lompat: [{ ke: ans, label: `+${b}` }], tanya: ans, tanyaNanti: true },
      pembahasan: [`$${fmt(-a)} + ${b} = ${fmt(ans)}$`, t(`Pada garis bilangan, mulai dari ${fmt(-a)} lalu maju ${b} langkah ke kanan.`, `On a number line, start at ${fmt(-a)} and move ${b} steps right.`, `在數線上從 ${fmt(-a)} 開始，往右走 ${b} 格。`)],
    };
  }, 4),
  T(KAT.KMNR, ["Akar pangkat tiga", "Cube roots", "立方根"], "mudah", (r, { t, fmt }) => {
    const s = r.int(2, 10), V = s ** 3;
    return {
      pertanyaan: t(`Sebuah kubus volumenya ${fmt(V)} cm³. Berapa panjang rusuknya?`, `A cube has a volume of ${fmt(V)} cm³. How long is each edge?`, `一個正方體的體積是 ${fmt(V)} 立方公分，邊長是多少？`),
      jawaban: s,
      satuan: "cm",
      salah: [s + 1, s - 1, V / s, 3 * s],
      visual: { j: "balok", p: s, l: s, t: s, tanyaSisi: true, satuan: "cm", hasil: `${s} × ${s} × ${s} = ${fmt(V)}` },
      pembahasan: [t(`Cari bilangan yang jika dipangkatkan tiga hasilnya ${fmt(V)}.`, `Find the number that, multiplied by itself three times, gives ${fmt(V)}.`, `找一個數，自己乘三次等於 ${fmt(V)}。`), `$${s} \\times ${s} \\times ${s} = ${fmt(V)}$`],
    };
  }, 4),
  T(KAT.KMNR, ["Pola bilangan", "Number patterns", "數字規律"], "mudah", (r, { t }) => {
    const k = r.int(1, 5), seq = [0, 1, 2, 3].map((i) => (k + i) ** 2), ans = (k + 4) ** 2;
    return {
      pertanyaan: t(`Perhatikan pola bilangan persegi: ${seq.join(", ")}, ... Bilangan berikutnya adalah ...`, `Look at the square numbers: ${seq.join(", ")}, ... What comes next?`, `觀察平方數：${seq.join("、")}、……下一個數是多少？`),
      jawaban: ans,
      salah: [seq[3] + (seq[3] - seq[2]), ans + 1, ans - 1, seq[3] + 2],
      visual: { j: "pola", suku: seq, beda: "n × n", jawab: ans },
      pembahasan: [t(`Bilangannya adalah ${seq.map((_, i) => `${k + i}×${k + i}`).join(", ")}.`, `The numbers are ${seq.map((_, i) => `${k + i}×${k + i}`).join(", ")}.`, `這些數是 ${seq.map((_, i) => `${k + i}×${k + i}`).join("、")}。`), `$${k + 4} \\times ${k + 4} = ${ans}$`],
    };
  }, 4),
  T(KAT.KMNR, ["Skala", "Map scale", "比例尺"], "mudah", (r, { t }) => {
    const k = r.pick([2, 3, 5, 10]), c = r.int(2, 9), ans = c * k;
    return {
      pertanyaan: t(`Pada sebuah peta, 1 cm mewakili ${k} km. Jarak dua kota di peta ${c} cm. Berapa jarak sebenarnya?`, `On a map, 1 cm stands for ${k} km. Two towns are ${c} cm apart on the map. How far apart are they really?`, `地圖上 1 公分代表 ${k} 公里。兩個城鎮在地圖上相距 ${c} 公分，實際相距多遠？`),
      jawaban: ans,
      satuan: "km",
      salah: [c + k, ans * 10, ans + k, c],
      visual: { j: "bagian", baris: [{ label: `${c} cm`, n: c }], nilai: `${k} km`, hasil: `${ans} km` },
      pembahasan: [`$${c} \\times ${k} = ${ans}$ km`],
    };
  }, 4),
  T(KAT.KMNR, ["Debit", "Flow rate", "流量"], "mudah", (r, { t }) => {
    const d = r.int(2, 9), m = r.int(3, 10), ans = d * m;
    return {
      pertanyaan: t(`Sebuah keran mengalirkan ${d} liter air setiap menit. Berapa liter air yang keluar dalam ${m} menit?`, `A tap lets out ${d} litres of water every minute. How many litres come out in ${m} minutes?`, `一個水龍頭每分鐘流出 ${d} 公升水，${m} 分鐘流出幾公升？`),
      jawaban: ans,
      satuan: "L",
      salah: [d + m, ans + d, ans - m, ans + 10],
      visual: { j: "bagian", baris: [{ label: `${m}′`, n: m }], nilai: `${d} L`, hasil: `${ans} L` },
      pembahasan: [t(`Volume = debit × waktu.`, `Volume = flow rate × time.`, `水量 = 流量 × 時間。`), `$${d} \\times ${m} = ${ans}$`],
    };
  }, 4),
  T(KAT.KMNR, ["Perkalian pecahan", "Multiplying fractions", "分數乘法"], "mudah", (r, { t }) => {
    const d = r.pick([2, 3, 4, 5]), a = r.int(1, d - 1), satu = r.int(2, 8), n = d * satu, ans = a * satu;
    return {
      pertanyaan: t(`Hasil dari ${frac(a, d, { sederhanakan: false })} $\\times ${n}$ adalah ...`, `What is ${frac(a, d, { sederhanakan: false })} $\\times ${n}$?`, `${frac(a, d, { sederhanakan: false })} $\\times ${n}$ 等於多少？`),
      jawaban: ans,
      salah: [satu, n * a, ans + a, n - ans],
      visual: { j: "model", total: n, bagian: Array.from({ length: d }, (_, i) => ({ nilai: 1, label: i < a ? "?" : satu })), jawab: satu, hasil: ans },
      pembahasan: [`$${n} ${bagi(t)} ${d} = ${satu}$`, `$${a} \\times ${satu} = ${ans}$`],
    };
  }, 4),
  T(KAT.KMNR, ["Pembagian pecahan", "Dividing fractions", "分數除法"], "mudah", (r, { t }) => {
    const n = r.int(2, 6), k = r.int(2, 4), ans = n * k;
    return {
      pertanyaan: t(`Ada ${n} buah pizza. Setiap pizza dipotong menjadi potongan ${frac(1, k)} bagian. Berapa banyak potongan pizza?`, `There are ${n} pizzas. Each is cut into pieces of ${frac(1, k)}. How many pieces are there?`, `有 ${n} 個披薩，每個切成 ${frac(1, k)} 大小的小塊。一共有幾塊？`),
      jawaban: ans,
      salah: [n + k, ans + 1, n, ans * 2],
      visual: { j: "kelompok", grup: [{ n, e: "🍕", isi: k, titik: "◔" }], hasil: ans },
      pembahasan: [`$${n} ${bagi(t)} \\frac{1}{${k}} = ${n} \\times ${k} = ${ans}$`],
    };
  }, 4),
  T(KAT.KMNR, ["Bangun ruang", "3D shapes", "立體圖形"], "mudah", (r, { t }) => {
    const jenis = r.int(0, 2), kubus = r.next() < 0.5, ans = [12, 6, 8][jenis];
    const nama = t(["rusuk", "sisi", "titik sudut"][jenis], ["edges", "faces", "vertices"][jenis], ["邊", "面", "頂點"][jenis]);
    const bangun = kubus ? t("kubus", "cube", "正方體") : t("balok", "cuboid", "長方體");
    return {
      pertanyaan: t(`Sebuah ${bangun} memiliki berapa ${nama}?`, `How many ${nama} does a ${bangun} have?`, `${bangun}有幾個${nama}？`),
      jawaban: ans,
      salah: [12, 6, 8, 4].filter((v) => v !== ans),
      visual: { j: "prisma", n: 4, tanya: jenis, hasil: ans },
      pembahasan: [t(`Kubus dan balok sama-sama punya 6 sisi, 12 rusuk, dan 8 titik sudut.`, `Cubes and cuboids both have 6 faces, 12 edges and 8 vertices.`, `正方體和長方體都有 6 個面、12 條邊、8 個頂點。`)],
    };
  }, 4),
  T(KAT.KMNR, ["Pekerjaan bersama", "Working together", "工程問題"], "mudah", (r, { t }) => {
    const p = r.int(2, 4), q = r.int(2, 6), T1 = p * q;
    return {
      pertanyaan: t(`Seorang tukang dapat mengecat pagar dalam ${T1} hari. Jika ada ${p} tukang yang sama cepatnya bekerja bersama, berapa hari pagar selesai dicat?`, `One painter can paint a fence in ${T1} days. If ${p} painters who work at the same speed work together, how many days will it take?`, `一個油漆工 ${T1} 天能漆完一道籬笆。${p} 個一樣快的油漆工一起做，要幾天？`),
      jawaban: q,
      satuan: t("hari", "days", "天"),
      salah: [T1 * p, T1 - p, q + 1, T1 + p],
      visual: { j: "kelompok", grup: [{ n: p, e: "👷", isi: q, titik: "●" }], sembunyi: true, hasil: q },
      pembahasan: [t(`Semakin banyak tukang, semakin cepat selesai. Pekerjaannya dibagi rata.`, `More painters finish faster. The work is shared equally.`, `人越多做得越快，工作平均分配。`), `$${T1} ${bagi(t)} ${p} = ${q}$`],
    };
  }, 4),
  T(KAT.KMNR, ["Umur", "Ages", "年齡問題"], "mudah", (r, { t }) => {
    const nm = r.pick(NAMA), a = r.int(10, 16), b = r.int(4, a - 2), S = a + b;
    return {
      pertanyaan: t(`Jumlah umur kakak dan ${nm} adalah ${S} tahun. Umur kakak ${a} tahun. Berapa umur ${nm}?`, `The sum of the ages of big brother and ${nm} is ${S}. Big brother is ${a}. How old is ${nm}?`, `哥哥和 ${nm} 的年齡和是 ${S} 歲，哥哥 ${a} 歲。${nm} 幾歲？`),
      jawaban: b,
      satuan: t("tahun", "years", "歲"),
      salah: [S + a, b + 1, a - b, S - b],
      visual: { j: "model", total: S, bagian: [{ nilai: a, label: a }, { nilai: b, label: "?" }], jawab: b },
      pembahasan: [`$${S} - ${a} = ${b}$`],
    };
  }, 4),
];

function gcd2(a, b) {
  return b === 0 ? a : gcd2(b, a % b);
}

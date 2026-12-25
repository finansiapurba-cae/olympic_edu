// Templat tambahan untuk topik yang variasi angkanya sedikit, supaya setiap topik di peta punya banyak latihan.
// Hanya dipakai oleh src/data/bank/more.ts. Jangan mengubah urutan atau angka acaknya: id soal murid tersimpan.
import { T, KAT, NAMA, EMOJI, gcd, lcm, factors } from "./lib.mjs";

const BENDA = [["kelereng", "marbles", "顆", "彈珠"], ["permen", "candies", "顆", "糖果"], ["stiker", "stickers", "張", "貼紙"], ["jeruk", "oranges", "個", "橘子"], ["pensil", "pencils", "枝", "鉛筆"]];
const s = (kat, topik, tingkat, gen) => T(kat, topik, tingkat, gen);

const SETENGAH = ["Setengah", "Halves", "一半"];
const BERURUTAN = ["Penjumlahan berurutan", "Adding consecutive numbers", "連續數相加"];
const POLA = ["Pola bilangan", "Number patterns", "數字規律"];
const BANGUN = ["Menghitung bangun", "Counting shapes", "數圖形"];
const FAKTOR = ["Faktor", "Factors", "因數"];
const SUDUT = ["Sudut", "Angles", "角度"];
const KUBUS = ["Volume kubus", "Volume of a cube", "正方體體積"];
const AKAR3 = ["Akar pangkat tiga", "Cube roots", "立方根"];
const RUANG = ["Bangun ruang", "3D shapes", "立體圖形"];
const LUAS_L = ["Luas lingkaran", "Area of a circle", "圓面積"];
const KELILING_L = ["Keliling lingkaran", "Circumference", "圓周長"];

export default {
  1: [
    s(KAT.KMNR, SETENGAH, "mudah", (r, { t }) => {
      const h = r.int(1, 10), n = r.pick(NAMA), [bi, be, bc, bz] = r.pick(BENDA);
      return {
        pertanyaan: t(`${n} membagi ${2 * h} ${bi} sama rata dengan adiknya. Berapa ${bi} untuk setiap anak?`, `${n} shares ${2 * h} ${be} equally with a little brother. How many ${be} does each child get?`, `${n} 把 ${2 * h} ${bc}${bz}和弟弟平分。每人有幾${bc}${bz}？`),
        jawaban: h, salah: [2 * h, h + 1, h - 1, h + 2], min: 1,
        visual: { j: "hitung", grup: [{ n: 2 * h, e: EMOJI[bi] }], hasil: h },
        pembahasan: [t(`Dibagi untuk 2 anak berarti setiap anak mendapat setengahnya.`, `Sharing between 2 children gives each child half.`, `平分給 2 個人，每人得到一半。`), `$${h} + ${h} = ${2 * h}$`],
      };
    }),
    s(KAT.KMNR, SETENGAH, "sedang", (r, { t }) => {
      const h = r.int(2, 10), n = r.pick(NAMA), [bi, be, bc, bz] = r.pick(BENDA);
      return {
        pertanyaan: t(`Setengah dari ${bi} milik ${n} ada ${h}. Berapa semua ${bi} ${n}?`, `Half of the ${be} that belong to ${n} is ${h}. How many ${be} are there in all?`, `${n} 的${bz}，一半是 ${h} ${bc}。全部有幾${bc}？`),
        jawaban: 2 * h, salah: [h, 2 * h + 1, 2 * h - 1, h + 2],
        pembahasan: [t(`Dua bagian yang sama membentuk semuanya.`, `Two equal halves make the whole.`, `兩個一半合起來就是全部。`), `$${h} + ${h} = ${2 * h}$`],
      };
    }),
  ],
  2: [
    s(KAT.OSN, BERURUTAN, "mudah", (r, { t }) => {
      const a = r.int(1, 30), x = [a, a + 1, a + 2], j = 3 * a + 3;
      return {
        pertanyaan: t(`Berapa hasil $${x.join(" + ")}$?`, `What is $${x.join(" + ")}$?`, `$${x.join(" + ")}$ 等於多少？`),
        jawaban: j, salah: [j - 1, j + 1, j + 3],
        pembahasan: [t(`Ambil 1 dari bilangan terbesar dan berikan ke yang terkecil: semuanya menjadi ${a + 1}.`, `Move 1 from the largest number to the smallest: every number becomes ${a + 1}.`, `從最大的數拿 1 給最小的數，三個數都變成 ${a + 1}。`), `$3 \\times ${a + 1} = ${j}$`],
      };
    }),
    s(KAT.OSN, BERURUTAN, "sedang", (r, { t }) => {
      const a = r.int(1, 25), x = [a, a + 1, a + 2, a + 3], j = 4 * a + 6;
      return {
        pertanyaan: t(`Berapa hasil $${x.join(" + ")}$?`, `What is $${x.join(" + ")}$?`, `$${x.join(" + ")}$ 等於多少？`),
        jawaban: j, salah: [j - 2, j + 2, j + 1],
        pembahasan: [t(`Pasangkan yang pertama dengan yang terakhir: $${a} + ${a + 3} = ${2 * a + 3}$.`, `Pair the first with the last: $${a} + ${a + 3} = ${2 * a + 3}$.`, `第一個配最後一個：$${a} + ${a + 3} = ${2 * a + 3}$。`), t(`Ada 2 pasang: $${2 * a + 3} + ${2 * a + 3} = ${j}$.`, `There are 2 pairs: $${2 * a + 3} + ${2 * a + 3} = ${j}$.`, `共有 2 對：$${2 * a + 3} + ${2 * a + 3} = ${j}$。`)],
      };
    }),
    s(KAT.OSN, BERURUTAN, "sulit", (r, { t }) => {
      const m = r.int(3, 25), j = 3 * m;
      return {
        pertanyaan: t(`Jumlah tiga bilangan berurutan adalah ${j}. Berapa bilangan yang di tengah?`, `Three numbers in a row add up to ${j}. What is the middle number?`, `三個連續的數加起來是 ${j}。中間的數是多少？`),
        jawaban: m, salah: [m - 1, m + 1, m + 3],
        pembahasan: [t(`Bilangan tengah adalah sepertiga dari jumlahnya.`, `The middle number is one third of the sum.`, `中間的數是總和的三分之一。`), `$${m - 1} + ${m} + ${m + 1} = ${j}$`],
      };
    }),
  ],
  3: [
    s(KAT.SEAMO, POLA, "mudah", (r, { t }) => {
      const d = r.int(3, 12), a = r.int(2, 40), x = [0, 1, 2, 3].map((i) => a + i * d), j = a + 4 * d;
      return {
        pertanyaan: t(`Lanjutkan pola: ${x.join(", ")}, ... Berapa bilangan berikutnya?`, `Continue the pattern: ${x.join(", ")}, ... What comes next?`, `找出規律：${x.join("、")}、……下一個數是多少？`),
        jawaban: j, salah: [j + 1, j - 1, j + d],
        visual: { j: "pola", suku: x, beda: `+${d}`, jawab: j },
        pembahasan: [t(`Selisihnya selalu $${x[1]} - ${x[0]} = ${d}$.`, `The step is always $${x[1]} - ${x[0]} = ${d}$.`, `每次都相差 $${x[1]} - ${x[0]} = ${d}$。`), `$${x[3]} + ${d} = ${j}$`],
      };
    }),
    s(KAT.SEAMO, POLA, "sedang", (r, { t }) => {
      const d = r.int(3, 12), j = r.int(5, 40), x = [4, 3, 2, 1].map((i) => j + i * d);
      return {
        pertanyaan: t(`Pola ini makin kecil: ${x.join(", ")}, ... Berapa bilangan berikutnya?`, `This pattern goes down: ${x.join(", ")}, ... What comes next?`, `這組數越來越小：${x.join("、")}、……下一個數是多少？`),
        jawaban: j, salah: [j + 1, j - 1, j + 2],
        visual: { j: "pola", suku: x, beda: `−${d}`, jawab: j },
        pembahasan: [t(`Setiap langkah berkurang ${d}.`, `Each step takes away ${d}.`, `每一步都減 ${d}。`), `$${x[3]} - ${d} = ${j}$`],
      };
    }),
    s(KAT.SEAMO, POLA, "sulit", (r, { t }) => {
      const a = r.int(2, 9), k = r.pick([2, 3]), x = [1, k, k * k].map((i) => i * a), j = a * k ** 3;
      return {
        pertanyaan: t(`Setiap bilangan dikali angka yang sama: ${x.join(", ")}, ... Berapa bilangan berikutnya?`, `Each number is multiplied by the same amount: ${x.join(", ")}, ... What comes next?`, `每個數都乘以相同的數：${x.join("、")}、……下一個數是多少？`),
        jawaban: j, salah: [x[2] + x[1], j + a, j - k],
        pembahasan: [t(`$${x[1]} \\div ${x[0]} = ${k}$, jadi selalu dikali ${k}.`, `$${x[1]} \\div ${x[0]} = ${k}$, so multiply by ${k} each time.`, `$${x[1]} \\div ${x[0]} = ${k}$，每次都乘以 ${k}。`), `$${x[2]} \\times ${k} = ${j}$`],
      };
    }),
    s(KAT.KMNR, BANGUN, "mudah", (r, { t }) => {
      const a = r.int(1, 8), b = r.int(1, 8), j = 3 * a + 4 * b;
      return {
        pertanyaan: t(`Budi menyusun ${a} segitiga dan ${b} persegi terpisah dari batang es krim, satu batang untuk setiap sisi. Berapa batang yang dipakai?`, `Budi builds ${a} separate ${a > 1 ? "triangles" : "triangle"} and ${b} separate ${b > 1 ? "squares" : "square"}, using one stick for each side. How many sticks is that?`, `Budi 用冰棒棍排出分開的 ${a} 個三角形和 ${b} 個正方形，每條邊用一枝。一共用了幾枝？`),
        jawaban: j, salah: [4 * a + 3 * b, j + 1, j - 1, a + b],
        pembahasan: [t(`Segitiga punya 3 sisi dan persegi punya 4 sisi.`, `A triangle has 3 sides and a square has 4.`, `三角形有 3 條邊，正方形有 4 條邊。`), `$${a} \\times 3 + ${b} \\times 4 = ${j}$`],
      };
    }),
    s(KAT.KMNR, BANGUN, "sulit", (r, { t }) => {
      const n = r.int(4, 12), j = n * (n - 1) / 2;
      return {
        pertanyaan: t(`Pada sebuah garis lurus ada ${n} titik. Berapa ruas garis berbeda yang ujungnya dua dari titik itu?`, `There are ${n} points on a straight line. How many different line segments have two of these points as their ends?`, `一條直線上有 ${n} 個點。以其中兩點為端點的線段共有幾條？`),
        jawaban: j, salah: [n - 1, n * (n - 1), j + 1, j - 1],
        pembahasan: [t(`Setiap titik bisa dipasangkan dengan ${n - 1} titik lain.`, `Each point pairs with ${n - 1} others.`, `每個點都能和其他 ${n - 1} 個點配對。`), t(`Setiap ruas terhitung dua kali: $${n} \\times ${n - 1} \\div 2 = ${j}$.`, `Every segment is counted twice: $${n} \\times ${n - 1} \\div 2 = ${j}$.`, `每條線段都算了兩次：$${n} \\times ${n - 1} \\div 2 = ${j}$。`)],
      };
    }),
  ],
  4: [
    s(KAT.OSN, FAKTOR, "mudah", (r, { t }) => {
      const n = r.pick([12, 16, 18, 20, 24, 28, 30, 32, 36, 40, 42, 45, 48, 50, 54, 56, 60, 64, 70, 72]), f = factors(n).filter((x) => x > 2 && x < n), a = r.pick(f);
      const bukan = r.shuffle(Array.from({ length: 20 }, (_, i) => i + 3).filter((x) => n % x)).slice(0, 3);
      return {
        pertanyaan: t(`Manakah yang merupakan faktor dari ${n}? (${[a, ...bukan].sort((p, q) => p - q).join(", ")})`, `Which of these is a factor of ${n}? (${[a, ...bukan].sort((p, q) => p - q).join(", ")})`, `哪一個是 ${n} 的因數？（${[a, ...bukan].sort((p, q) => p - q).join("、")}）`),
        jawaban: String(a), salah: bukan.map(String),
        pembahasan: [t(`Faktor membagi habis bilangan itu, tanpa sisa.`, `A factor divides the number with nothing left over.`, `因數可以整除這個數，沒有餘數。`), `$${n} \\div ${a} = ${n / a}$`],
      };
    }),
    s(KAT.OSN, FAKTOR, "sedang", (r, { t }) => {
      const n = r.int(8, 60), a = r.pick(factors(n).filter((x) => x > 1 && x < n).concat(1));
      return {
        pertanyaan: t(`$${a} \\times \\square = ${n}$. Faktor pasangan dari ${a} adalah ...`, `$${a} \\times \\square = ${n}$. Which factor goes with ${a}?`, `$${a} \\times \\square = ${n}$，和 ${a} 配對的因數是多少？`),
        jawaban: n / a, salah: [n - a, n / a + 1, n / a - 1, n / a + 2], min: 1,
        pembahasan: [t(`Faktor selalu berpasangan.`, `Factors come in pairs.`, `因數總是成對出現。`), `$${n} \\div ${a} = ${n / a}$`],
      };
    }),
    s(KAT.KMNR, SUDUT, "mudah", (r, { t }) => {
      const a = r.int(20, 160);
      return {
        pertanyaan: t(`Dua sudut membentuk garis lurus. Satu sudut besarnya ${a}°. Berapa besar sudut lainnya?`, `Two angles make a straight line. One of them is ${a}°. How big is the other?`, `兩個角組成一直線，其中一個是 ${a}°。另一個是幾度？`),
        jawaban: 180 - a, akhiran: "°", langkah: 5, salah: [190 - a, 170 - a, 360 - a],
        pembahasan: [t(`Sudut pada garis lurus berjumlah 180°.`, `Angles on a straight line add up to 180°.`, `一直線上的角加起來是 180°。`), `$180 - ${a} = ${180 - a}$`],
      };
    }),
    s(KAT.KMNR, SUDUT, "sedang", (r, { t }) => {
      const a = r.int(12, 78);
      return {
        pertanyaan: t(`Sudut siku-siku dibagi dua oleh sebuah garis. Satu bagian besarnya ${a}°. Berapa bagian lainnya?`, `A line cuts a right angle into two parts. One part is ${a}°. How big is the other part?`, `一條線把直角分成兩部分，其中一部分是 ${a}°。另一部分是幾度？`),
        jawaban: 90 - a, akhiran: "°", langkah: 5, salah: [100 - a, 180 - a, 91 - a],
        pembahasan: [t(`Sudut siku-siku besarnya 90°.`, `A right angle is 90°.`, `直角是 90°。`), `$90 - ${a} = ${90 - a}$`],
      };
    }),
    s(KAT.KMNR, SUDUT, "sulit", (r, { t }) => {
      const a = 5 * r.int(12, 30), b = 5 * r.int(10, 28), j = 360 - a - b;
      return {
        pertanyaan: t(`Tiga sudut mengelilingi satu titik. Dua di antaranya ${a}° dan ${b}°. Berapa sudut ketiga?`, `Three angles go all the way round a point. Two of them are ${a}° and ${b}°. How big is the third?`, `三個角圍繞同一個點一圈，其中兩個是 ${a}° 和 ${b}°。第三個角是幾度？`),
        jawaban: j, akhiran: "°", langkah: 5, salah: [j + 10, j - 10, 360 - a],
        pembahasan: [t(`Satu putaran penuh adalah 360°.`, `A full turn is 360°.`, `轉一整圈是 360°。`), `$360 - ${a} - ${b} = ${j}$`],
      };
    }),
  ],
  5: [
    s(KAT.OSN, KUBUS, "sedang", (r, { t }) => {
      const a = r.int(2, 10), n = r.int(2, 8), j = n * a ** 3;
      return {
        pertanyaan: t(`Ada ${n} kubus yang sama dengan rusuk ${a} cm. Berapa volume semuanya?`, `There are ${n} identical cubes with sides of ${a} cm. What is their total volume?`, `有 ${n} 個相同的正方體，邊長 ${a} 公分。總體積是多少？`),
        jawaban: j, satuan: "cm³", salah: [a ** 3, n * a * a, j + a * a],
        pembahasan: [t(`Volume satu kubus: $${a} \\times ${a} \\times ${a} = ${a ** 3}$.`, `One cube: $${a} \\times ${a} \\times ${a} = ${a ** 3}$.`, `一個正方體：$${a} \\times ${a} \\times ${a} = ${a ** 3}$。`), `$${n} \\times ${a ** 3} = ${j}$`],
      };
    }),
    s(KAT.OSN, KUBUS, "sulit", (r, { t }) => {
      const a = r.int(2, 6), n = r.int(2, 6), j = n ** 3;
      return {
        pertanyaan: t(`Kotak kubus dengan rusuk ${a * n} cm diisi penuh kubus kecil dengan rusuk ${a} cm. Berapa kubus kecil yang muat?`, `A cube-shaped box with sides of ${a * n} cm is packed with small cubes with sides of ${a} cm. How many fit?`, `邊長 ${a * n} 公分的正方體盒子，裝滿邊長 ${a} 公分的小正方體。可以裝幾個？`),
        jawaban: j, salah: [n * n, 3 * n, j + n],
        pembahasan: [t(`Setiap rusuk memuat $${a * n} \\div ${a} = ${n}$ kubus kecil.`, `Each edge holds $${a * n} \\div ${a} = ${n}$ small cubes.`, `每條邊可以放 $${a * n} \\div ${a} = ${n}$ 個。`), `$${n} \\times ${n} \\times ${n} = ${j}$`],
      };
    }),
    s(KAT.OSN, AKAR3, "sedang", (r, { t }) => {
      const a = r.int(2, 10), b = r.int(2, 10), tambah = a <= b || r.int(0, 1) === 1, j = tambah ? a + b : a - b, op = tambah ? "+" : "-";
      return {
        pertanyaan: t(`Hitung $\\sqrt[3]{${a ** 3}} ${op} \\sqrt[3]{${b ** 3}}$.`, `Work out $\\sqrt[3]{${a ** 3}} ${op} \\sqrt[3]{${b ** 3}}$.`, `計算 $\\sqrt[3]{${a ** 3}} ${op} \\sqrt[3]{${b ** 3}}$。`),
        jawaban: j, salah: [j + 1, j - 1, a * b],
        pembahasan: [`$${a} \\times ${a} \\times ${a} = ${a ** 3}$`, `$${b} \\times ${b} \\times ${b} = ${b ** 3}$`, `$${a} ${op} ${b} = ${j}$`],
      };
    }),
    s(KAT.SEAMO, POLA, "sedang", (r, { t }) => {
      const a = r.int(1, 15), d = r.int(1, 6), e = r.int(1, 4), x = [a, a + d, a + 2 * d + e, a + 3 * d + 3 * e], j = a + 4 * d + 6 * e;
      return {
        pertanyaan: t(`Selisih pada pola ini bertambah teratur: ${x.join(", ")}, ... Berapa bilangan berikutnya?`, `The gaps in this pattern grow steadily: ${x.join(", ")}, ... What comes next?`, `這組數的差距會規律地變大：${x.join("、")}、……下一個數是多少？`),
        jawaban: j, salah: [x[3] + d + 2 * e, j + 1, j - 1],
        pembahasan: [t(`Selisihnya ${d}, ${d + e}, ${d + 2 * e}, jadi berikutnya ${d + 3 * e}.`, `The gaps are ${d}, ${d + e}, ${d + 2 * e}, so the next gap is ${d + 3 * e}.`, `差距是 ${d}、${d + e}、${d + 2 * e}，下一個差距是 ${d + 3 * e}。`), `$${x[3]} + ${d + 3 * e} = ${j}$`],
      };
    }),
    s(KAT.OSN, RUANG, "sedang", (r, { t }) => {
      const a = r.int(3, 15), b = r.int(2, 12), c = r.int(2, 12), j = 4 * (a + b + c);
      return {
        pertanyaan: t(`Kerangka balok berukuran ${a} cm × ${b} cm × ${c} cm dibuat dari kawat. Berapa panjang kawatnya?`, `A wire frame has the shape of a cuboid measuring ${a} cm × ${b} cm × ${c} cm. How much wire does it need?`, `用鐵絲做一個長方體框架，大小是 ${a} × ${b} × ${c} 公分。需要多長的鐵絲？`),
        jawaban: j, satuan: "cm", salah: [a + b + c, 2 * (a + b + c), a * b * c],
        pembahasan: [t(`Balok punya 12 rusuk: masing-masing 4 untuk panjang, lebar, dan tinggi.`, `A cuboid has 12 edges: 4 each for length, width and height.`, `長方體有 12 條邊：長、寬、高各 4 條。`), `$4 \\times (${a} + ${b} + ${c}) = ${j}$`],
      };
    }),
  ],
  6: [
    s(KAT.OSN, LUAS_L, "sedang", (r, { t }) => {
      const k = r.int(1, 10), d = 14 * k, j = 22 * 7 * k * k;
      return {
        pertanyaan: t(`Lingkaran berdiameter ${d} cm. Berapa luasnya? ($\\pi = \\frac{22}{7}$)`, `A circle has a diameter of ${d} cm. What is its area? ($\\pi = \\frac{22}{7}$)`, `圓的直徑是 ${d} 公分。面積是多少？（$\\pi = \\frac{22}{7}$）`),
        jawaban: j, satuan: "cm²", salah: [44 * k, 4 * j, j + 22],
        pembahasan: [t(`Jari-jari adalah setengah diameter: ${7 * k} cm.`, `The radius is half the diameter: ${7 * k} cm.`, `半徑是直徑的一半：${7 * k} 公分。`), `$\\frac{22}{7} \\times ${7 * k} \\times ${7 * k} = ${j}$`],
      };
    }),
    s(KAT.OSN, LUAS_L, "sedang", (r, { t }) => {
      const k = r.int(1, 8), q = r.pick([2, 4]), R = 14 * k, j = 616 * k * k / q;
      return {
        pertanyaan: t(`Berapa luas ${q === 2 ? "setengah" : "seperempat"} lingkaran dengan jari-jari ${R} cm? ($\\pi = \\frac{22}{7}$)`, `What is the area of a ${q === 2 ? "half" : "quarter"} circle with a radius of ${R} cm? ($\\pi = \\frac{22}{7}$)`, `半徑 ${R} 公分的${q === 2 ? "半圓" : "四分之一圓"}，面積是多少？（$\\pi = \\frac{22}{7}$）`),
        jawaban: j, satuan: "cm²", salah: [j * q, j * 2 / q, j + 14].filter((x) => x !== j).concat(j + 28),
        pembahasan: [t(`Luas lingkaran penuh: $\\frac{22}{7} \\times ${R} \\times ${R} = ${j * q}$.`, `Full circle: $\\frac{22}{7} \\times ${R} \\times ${R} = ${j * q}$.`, `整個圓：$\\frac{22}{7} \\times ${R} \\times ${R} = ${j * q}$。`), `$${j * q} \\div ${q} = ${j}$`],
      };
    }),
    s(KAT.OSN, LUAS_L, "sulit", (r, { t }) => {
      const a = r.int(1, 7), b = a + r.int(1, 4), j = 154 * (b * b - a * a);
      return {
        pertanyaan: t(`Taman berbentuk lingkaran berjari-jari ${7 * b} m. Di tengahnya ada kolam lingkaran berjari-jari ${7 * a} m. Berapa luas taman di luar kolam? ($\\pi = \\frac{22}{7}$)`, `A round garden has a radius of ${7 * b} m. In its centre is a round pond with a radius of ${7 * a} m. What is the area of the garden outside the pond? ($\\pi = \\frac{22}{7}$)`, `圓形花園的半徑是 ${7 * b} 公尺，中間有半徑 ${7 * a} 公尺的圓形水池。水池以外的面積是多少？（$\\pi = \\frac{22}{7}$）`),
        jawaban: j, satuan: "m²", salah: [154 * b * b, 154 * (b - a) ** 2, j + 154],
        pembahasan: [`$\\frac{22}{7} \\times ${7 * b} \\times ${7 * b} = ${154 * b * b}$`, `$\\frac{22}{7} \\times ${7 * a} \\times ${7 * a} = ${154 * a * a}$`, `$${154 * b * b} - ${154 * a * a} = ${j}$`],
      };
    }),
    s(KAT.OSN, KELILING_L, "sedang", (r, { t }) => {
      const k = r.int(2, 12), n = r.pick([5, 10, 20, 50, 100]), j = 22 * k * n;
      return {
        pertanyaan: t(`Roda berdiameter ${7 * k} cm berputar ${n} kali. Berapa cm jarak yang ditempuh? ($\\pi = \\frac{22}{7}$)`, `A wheel with a diameter of ${7 * k} cm turns ${n} times. How far does it roll in cm? ($\\pi = \\frac{22}{7}$)`, `直徑 ${7 * k} 公分的輪子轉了 ${n} 圈。共前進幾公分？（$\\pi = \\frac{22}{7}$）`),
        jawaban: j, satuan: "cm", salah: [22 * k, 7 * k * n, 2 * j],
        pembahasan: [t(`Satu putaran = keliling: $\\frac{22}{7} \\times ${7 * k} = ${22 * k}$ cm.`, `One turn is the circumference: $\\frac{22}{7} \\times ${7 * k} = ${22 * k}$ cm.`, `轉一圈就是圓周長：$\\frac{22}{7} \\times ${7 * k} = ${22 * k}$ 公分。`), `$${22 * k} \\times ${n} = ${j}$`],
      };
    }),
    s(KAT.OSN, KELILING_L, "sulit", (r, { t }) => {
      const k = r.int(1, 30);
      return {
        pertanyaan: t(`Keliling lingkaran ${22 * k} cm. Berapa diameternya? ($\\pi = \\frac{22}{7}$)`, `The circumference of a circle is ${22 * k} cm. What is its diameter? ($\\pi = \\frac{22}{7}$)`, `圓周長是 ${22 * k} 公分。直徑是多少？（$\\pi = \\frac{22}{7}$）`),
        jawaban: 7 * k, satuan: "cm", salah: [14 * k, 11 * k, 7 * k + 7],
        pembahasan: [t(`Diameter = keliling ÷ $\\pi$.`, `Diameter = circumference ÷ $\\pi$.`, `直徑＝圓周長 ÷ $\\pi$。`), `$${22 * k} \\div \\frac{22}{7} = ${7 * k}$`],
      };
    }),
    s(KAT.OSN, ["KPK", "LCM", "最小公倍數"], "sedang", (r, { t }) => {
      const a = r.int(6, 24), b = r.int(8, 36), j = lcm(a, b);
      if (a === b || j > 360) return null;
      return {
        pertanyaan: t(`Lampu merah berkedip setiap ${a} detik dan lampu biru setiap ${b} detik. Keduanya baru saja berkedip bersama. Berapa detik lagi keduanya berkedip bersama?`, `A red light blinks every ${a} seconds and a blue light every ${b} seconds. They have just blinked together. In how many seconds will they blink together again?`, `紅燈每 ${a} 秒閃一次，藍燈每 ${b} 秒閃一次。剛剛兩燈同時閃了，再過幾秒會再次同時閃？`),
        jawaban: j, salah: [a * b, a + b, 2 * j, j + a],
        pembahasan: [t(`Cari kelipatan terkecil yang dimiliki ${a} dan ${b}.`, `Find the smallest multiple that ${a} and ${b} share.`, `找出 ${a} 和 ${b} 最小的共同倍數。`), `$${j} \\div ${a} = ${j / a}$`, `$${j} \\div ${b} = ${j / b}$`],
      };
    }),
    s(KAT.OSN, ["FPB", "GCF", "最大公因數"], "sedang", (r, { t }) => {
      const j = r.int(3, 12), p = r.int(2, 9), q = r.int(2, 9), a = j * p, b = j * q;
      if (p === q || gcd(p, q) > 1) return null;
      return {
        pertanyaan: t(`Ada ${a} apel dan ${b} jeruk. Semua dibagi ke kantong yang isinya sama persis. Paling banyak berapa kantong?`, `There are ${a} apples and ${b} oranges. All of them go into bags with exactly the same contents. What is the largest number of bags?`, `有 ${a} 個蘋果和 ${b} 個橘子，全部分裝成內容完全相同的袋子。最多可以裝幾袋？`),
        jawaban: j, salah: [p + q, j * 2, j - 1, j + 1],
        pembahasan: [t(`Cari bilangan terbesar yang membagi habis ${a} dan ${b}.`, `Find the largest number that divides both ${a} and ${b}.`, `找出能同時整除 ${a} 和 ${b} 的最大數。`), `$${a} \\div ${j} = ${p}$`, `$${b} \\div ${j} = ${q}$`],
      };
    }),
  ],
};

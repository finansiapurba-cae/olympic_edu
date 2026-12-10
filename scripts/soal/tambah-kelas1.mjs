import { T, KAT, NAMA, EMOJI } from "./lib.mjs";

// Soal tambahan kelas 1: pemanasan (mudah) untuk setiap topik di jalur belajar.
const BENDA = [
  ["kelereng", "marbles", "顆", "彈珠"],
  ["permen", "candies", "顆", "糖果"],
  ["stiker", "stickers", "張", "貼紙"],
  ["kue", "cookies", "片", "餅乾"],
  ["apel", "apples", "個", "蘋果"],
];

export default [
  T(KAT.KMNR, ["Penjumlahan", "Addition", "加法"], "mudah", (r, { t }) => {
    const a = r.int(2, 9), b = r.int(2, 9), s = a + b;
    return {
      pertanyaan: t(`Hasil dari $${a} + ${b}$ adalah ...`, `What is $${a} + ${b}$?`, `$${a} + ${b}$ 等於多少？`),
      jawaban: s,
      salah: [s + 1, s - 1, Math.abs(a - b), s + 2],
      visual: { j: "hitung", grup: [{ n: a, e: "🍎" }, { n: b, e: "🍎" }], op: "+", hasil: s },
      pembahasan: [
        t(`Mulai dari ${a}, lalu hitung maju ${b} langkah.`, `Start at ${a} and count on ${b} more.`, `從 ${a} 開始，再往後數 ${b} 個。`),
        `$${a} + ${b} = ${s}$`,
      ],
    };
  }, 4),
  T(KAT.KMNR, ["Pengurangan", "Subtraction", "減法"], "mudah", (r, { t }) => {
    const a = r.int(6, 15), b = r.int(1, Math.min(6, a - 1)), s = a - b;
    return {
      pertanyaan: t(`Hasil dari $${a} - ${b}$ adalah ...`, `What is $${a} - ${b}$?`, `$${a} - ${b}$ 等於多少？`),
      jawaban: s,
      salah: [a + b, s + 1, s - 1, s + 2],
      visual: { j: "hitung", grup: [{ n: a, e: "🔵", coret: b }], hasil: s },
      pembahasan: [
        t(`Ada ${a} benda, ${b} diambil (dicoret).`, `There are ${a} things and ${b} are taken away (crossed out).`, `有 ${a} 個，拿走（劃掉）${b} 個。`),
        t(`Sisanya: $${a} - ${b} = ${s}$.`, `What is left: $${a} - ${b} = ${s}$.`, `剩下：$${a} - ${b} = ${s}$。`),
      ],
    };
  }, 4),
  T(KAT.KMNR, ["Pola bilangan", "Number patterns", "數字規律"], "mudah", (r, { t }) => {
    const s = r.pick([1, 2, 5, 10]), a = r.int(1, 20), seq = [a, a + s, a + 2 * s, a + 3 * s], ans = seq[2];
    const tampil = [seq[0], seq[1], "...", seq[3]].join(", ");
    return {
      pertanyaan: t(`Bilangan yang hilang pada pola ${tampil} adalah ...`, `What is the missing number in the pattern ${tampil}?`, `這個規律中缺少的數是多少？${[seq[0], seq[1], "＿", seq[3]].join("、")}`),
      jawaban: ans,
      salah: [ans + 1, ans - 1, ans + s, seq[1] + 1],
      visual: { j: "garis", min: a - 1, max: seq[3] + 1, langkah: s === 10 ? 5 : 1, titik: [seq[0], seq[1], seq[3]], tanya: ans, tanyaNanti: true },
      pembahasan: [
        t(`Dari ${seq[0]} ke ${seq[1]} bertambah ${s}.`, `From ${seq[0]} to ${seq[1]} we add ${s}.`, `從 ${seq[0]} 到 ${seq[1]} 加了 ${s}。`),
        t(`Bilangan yang hilang: $${seq[1]} + ${s} = ${ans}$. Cek: $${ans} + ${s} = ${seq[3]}$.`, `The missing number: $${seq[1]} + ${s} = ${ans}$. Check: $${ans} + ${s} = ${seq[3]}$.`, `缺少的數：$${seq[1]} + ${s} = ${ans}$。驗算：$${ans} + ${s} = ${seq[3]}$。`),
      ],
    };
  }, 4),
  T(KAT.KMNR, ["Bilangan", "Numbers", "數的認識"], "mudah", (r, { t }) => {
    const [e, en, zh] = r.pick([["⭐", "stars", "星星"], ["🐟", "fish", "魚"], ["🌸", "flowers", "花"], ["🎈", "balloons", "氣球"]]), n = r.int(6, 15);
    return {
      pertanyaan: t(`Hitunglah banyaknya ${e} pada gambar. Ada berapa?`, `Count the ${en} (${e}) in the picture. How many are there?`, `數一數圖中的${zh}（${e}），一共有幾個？`),
      jawaban: n,
      salah: [n + 1, n - 1, n + 2, n - 2],
      visual: { j: "hitung", grup: [{ n, e }], hasil: n },
      pembahasan: [
        t(`Hitung satu per satu, beri tanda pada yang sudah dihitung agar tidak terhitung dua kali.`, `Count them one by one and mark each one so you do not count it twice.`, `一個一個數，數過的做記號，才不會重複數。`),
        t(`Banyaknya ada ${n}.`, `There are ${n}.`, `一共有 ${n} 個。`),
      ],
    };
  }, 4),
  T(KAT.KMNR, ["Membandingkan bilangan", "Comparing numbers", "比較大小"], "mudah", (r, { t }) => {
    const nums = r.sample(Array.from({ length: 89 }, (_, i) => i + 11), 4), min = Math.min(...nums);
    const urut = [...nums].sort((p, q) => p - q);
    return {
      pertanyaan: t(`Di antara bilangan ${nums.join(", ")}, manakah yang paling kecil?`, `Which is the smallest of the numbers ${nums.join(", ")}?`, `${nums.join("、")} 之中，哪一個數最小？`),
      jawaban: String(min),
      salah: nums.filter((v) => v !== min).map(String),
      visual: { j: "kartu", angka: nums, jawab: min },
      pembahasan: [
        t(`Bandingkan angka puluhan dulu. Angka puluhan terkecil menunjukkan bilangan terkecil.`, `Compare the tens digits first. The smallest tens digit gives the smallest number.`, `先比較十位數字，十位數字最小的數最小。`),
        t(`Urutan dari yang terkecil: ${urut.join(", ")}.`, `From smallest to largest: ${urut.join(", ")}.`, `由小到大：${urut.join("、")}。`),
      ],
    };
  }, 4),
  T(KAT.KMNR, ["Nilai tempat", "Place value", "位值"], "mudah", (r, { t }) => {
    const p = r.int(1, 9), s = r.int(0, 9), n = 10 * p + s, tanyaPuluh = r.next() < 0.5;
    const ans = tanyaPuluh ? p : s;
    return {
      pertanyaan: tanyaPuluh
        ? t(`Bilangan ${n} terdiri atas berapa puluhan?`, `How many tens are in the number ${n}?`, `${n} 有幾個十？`)
        : t(`Bilangan ${n} terdiri atas ${p} puluhan dan berapa satuan?`, `The number ${n} has ${p} tens and how many ones?`, `${n} 是 ${p} 個十和幾個一？`),
      jawaban: ans,
      salah: [tanyaPuluh ? s : p, n, ans + 1, ans === 0 ? 2 : ans - 1],
      visual: { j: "nilaiTempat", angka: n },
      pembahasan: [
        t(`Pada ${n}, angka ${p} ada di tempat puluhan dan angka ${s} di tempat satuan.`, `In ${n}, the digit ${p} is in the tens place and ${s} is in the ones place.`, `${n} 的十位是 ${p}，個位是 ${s}。`),
        t(`$${n} = ${p * 10} + ${s}$, yaitu ${p} puluhan dan ${s} satuan.`, `$${n} = ${p * 10} + ${s}$, that is ${p} tens and ${s} ones.`, `$${n} = ${p * 10} + ${s}$，也就是 ${p} 個十和 ${s} 個一。`),
      ],
    };
  }, 4),
  T(KAT.KMNR, ["Kalimat matematika", "Number sentences", "填空算式"], "mudah", (r, { t }) => {
    const a = r.int(2, 9), b = r.int(2, 9), ans = a + b;
    return {
      pertanyaan: t(`Perhatikan: $\\square - ${a} = ${b}$. Bilangan di dalam kotak adalah ...`, `Look: $\\square - ${a} = ${b}$. Which number goes in the box?`, `$\\square - ${a} = ${b}$，方格裡應該填多少？`),
      jawaban: ans,
      salah: [Math.abs(b - a) || 10, ans + 1, ans - 1, a * b],
      visual: { j: "model", total: "?", bagian: [{ nilai: a, label: a }, { nilai: b, label: b }], jawab: ans },
      pembahasan: [
        t(`Bilangan di kotak dikurangi ${a} hasilnya ${b}. Jadi bilangan itu adalah ${b} ditambah ${a}.`, `The box minus ${a} gives ${b}, so the box is ${b} plus ${a}.`, `方格減 ${a} 等於 ${b}，所以方格是 ${b} 加 ${a}。`),
        t(`$${b} + ${a} = ${ans}$. Cek: $${ans} - ${a} = ${b}$.`, `$${b} + ${a} = ${ans}$. Check: $${ans} - ${a} = ${b}$.`, `$${b} + ${a} = ${ans}$。驗算：$${ans} - ${a} = ${b}$。`),
      ],
    };
  }, 4),
  T(KAT.KMNR, ["Hari dan waktu", "Days of the week", "星期"], "mudah", (r, { t, hari }) => {
    const i = r.int(0, 6), n = r.int(1, 2), ans = hari[(i + n) % 7];
    const kata = n === 1 ? t("Besok", "Tomorrow", "明天") : t("Lusa", "The day after tomorrow", "後天");
    return {
      pertanyaan: t(`Hari ini hari ${hari[i]}. ${kata} hari apa?`, `Today is ${hari[i]}. What day is it ${n === 1 ? "tomorrow" : "the day after tomorrow"}?`, `今天是${hari[i]}。${kata}是星期幾？`),
      jawaban: ans,
      salah: [hari[(i + n + 1) % 7], hari[(i + 6) % 7], hari[i], hari[(i + n + 2) % 7]],
      visual: { j: "kalender", mulai: i, maju: n },
      pembahasan: [
        n === 1
          ? t(`Besok berarti 1 hari setelah hari ini.`, `Tomorrow is 1 day after today.`, `明天就是今天的後 1 天。`)
          : t(`Lusa berarti 2 hari setelah hari ini.`, `The day after tomorrow is 2 days after today.`, `後天就是今天的後 2 天。`),
        t(`Hitung maju ${n} hari dari ${hari[i]}: ${ans}.`, `Count forward ${n} day(s) from ${hari[i]}: ${ans}.`, `從${hari[i]}往後數 ${n} 天：${ans}。`),
      ],
    };
  }, 4),
  T(KAT.KMNR, ["Soal cerita", "Word problems", "應用題"], "mudah", (r, { t }) => {
    const a = r.int(4, 10), b = r.int(2, 6), c = r.int(1, a), ans = a + b - c;
    return {
      pertanyaan: t(
        `Ada ${a} burung di pohon. Lalu ${b} burung datang, kemudian ${c} burung terbang pergi. Berapa burung di pohon sekarang?`,
        `There are ${a} birds in a tree. Then ${b} birds arrive, and ${c} birds fly away. How many birds are in the tree now?`,
        `樹上有 ${a} 隻鳥。又飛來 ${b} 隻，接著飛走 ${c} 隻。現在樹上有幾隻鳥？`,
      ),
      jawaban: ans,
      salah: [a + b + c, a - c, ans + 1, ans - 1],
      visual: { j: "garis", min: 0, max: a + b + 1, mulai: a, lompat: [{ ke: a + b, label: `+${b}` }, { ke: ans, label: `−${c}` }], tanya: ans, tanyaNanti: true },
      pembahasan: [
        t(`Datang berarti ditambah: $${a} + ${b} = ${a + b}$.`, `Arriving means add: $${a} + ${b} = ${a + b}$.`, `飛來用加法：$${a} + ${b} = ${a + b}$。`),
        t(`Pergi berarti dikurangi: $${a + b} - ${c} = ${ans}$.`, `Flying away means subtract: $${a + b} - ${c} = ${ans}$.`, `飛走用減法：$${a + b} - ${c} = ${ans}$。`),
      ],
    };
  }, 4),
  T(KAT.KMNR, ["Urutan dan posisi", "Order and position", "排隊問題"], "mudah", (r, { t, ke }) => {
    const nm = r.pick(NAMA), a = r.int(2, 7), b = r.int(1, 4), pos = a + 1;
    return {
      pertanyaan: t(
        `Di depan ${nm} ada ${a} anak dalam barisan. ${nm} berada di urutan ke berapa dari depan?`,
        `There are ${a} children in front of ${nm} in a line. What position is ${nm} from the front?`,
        `排隊時 ${nm} 前面有 ${a} 個小朋友。${nm} 從前面數是第幾個？`,
      ),
      jawaban: ke(pos),
      salah: [ke(a), ke(a + 2), ke(a + b + 1), ke(a + 3)],
      visual: { j: "antrian", total: a + 1 + b, posisi: pos },
      pembahasan: [
        t(`Ada ${a} anak di depan, lalu ${nm} sendiri.`, `There are ${a} children in front, then ${nm}.`, `前面有 ${a} 個人，接著就是 ${nm}。`),
        t(`Jadi ${nm} di urutan $${a} + 1 = ${pos}$ dari depan.`, `So ${nm} is number $${a} + 1 = ${pos}$ from the front.`, `所以 ${nm} 從前面數是第 $${a} + 1 = ${pos}$ 個。`),
      ],
    };
  }, 4),
  T(KAT.KMNR, ["Jam", "Telling time", "時間"], "mudah", (r, { t, pukul }) => {
    const h = r.int(1, 12), m = r.pick([0, 30]), nx = (h % 12) + 1, pv = ((h + 10) % 12) + 1, nm = r.pick(NAMA);
    return {
      pertanyaan: t(`Jam dinding di kamar ${nm} tampak seperti pada gambar. Jam itu menunjukkan pukul berapa?`, `The wall clock in ${nm}'s room looks like the picture. What time does it show?`, `${nm} 房間的時鐘如圖所示。現在是幾點？`),
      jawaban: pukul(h, m),
      salah: m === 0 ? [pukul(nx, 0), pukul(pv, 0), pukul(h, 30), pukul(12, h === 12 ? 30 : 0)] : [pukul(nx, 30), pukul(h, 0), pukul(nx, 0), pukul(6, h === 6 ? 0 : 30)],
      visual: { j: "jam", waktu: [[h, m]], bacaJam: true },
      pembahasan:
        m === 0
          ? [
              t(`Jarum panjang menunjuk angka 12, artinya tepat jam.`, `The long hand points to 12, so it is exactly on the hour.`, `長針指著 12，表示整點。`),
              t(`Jarum pendek menunjuk angka ${h}, jadi ${pukul(h, 0)}.`, `The short hand points to ${h}, so it is ${pukul(h, 0)}.`, `短針指著 ${h}，所以是 ${pukul(h, 0)}。`),
            ]
          : [
              t(`Jarum panjang menunjuk angka 6, artinya lewat 30 menit (setengah jam).`, `The long hand points to 6, which means 30 minutes past (half past).`, `長針指著 6，表示過了 30 分（半點）。`),
              t(`Jarum pendek ada di antara ${h} dan ${nx}, jadi ${pukul(h, 30)}.`, `The short hand is between ${h} and ${nx}, so it is ${pukul(h, 30)}.`, `短針在 ${h} 和 ${nx} 之間，所以是 ${pukul(h, 30)}。`),
            ],
    };
  }, 4),
  T(KAT.KMNR, ["Uang", "Money", "錢"], "mudah", (r, { t, rp, fmt }) => {
    const bayar = r.pick([5000, 10000, 20000]), harga = r.int(1, bayar / 1000 - 1) * 1000, ans = bayar - harga, nm = r.pick(NAMA);
    return {
      pertanyaan: t(
        `${nm} membeli mainan seharga ${rp(harga)} dan membayar dengan uang ${rp(bayar)}. Berapa uang kembaliannya?`,
        `${nm} buys a toy for ${rp(harga)} and pays with ${rp(bayar)}. How much change does ${nm} get?`,
        `${nm} 買了一個 ${rp(harga)} 的玩具，付了 ${rp(bayar)}。應該找回多少錢？`,
      ),
      prefix: "Rp",
      langkah: 1000,
      jawaban: ans,
      salah: [ans + 1000, ans - 1000, bayar + harga, harga],
      visual: { j: "model", total: fmt(bayar), bagian: [{ nilai: harga, label: fmt(harga) }, { nilai: ans, label: "?" }], jawab: fmt(ans) },
      pembahasan: [t(`Kembalian = uang yang dibayar − harga.`, `Change = money paid − price.`, `找回的錢 = 付的錢 − 價錢。`), `$${fmt(bayar)} - ${fmt(harga)} = ${fmt(ans)}$`],
    };
  }, 4),
  T(KAT.KMNR, ["Bilangan ganjil dan genap", "Odd and even numbers", "奇數與偶數"], "mudah", (r, { t }) => {
    const cariGenap = r.next() < 0.5;
    const pas = (v) => (v % 2 === 0) === cariGenap;
    const ans = (() => { let v; do v = r.int(10, 60); while (!pas(v)); return v; })();
    const lain = new Set();
    while (lain.size < 3) { const v = r.int(10, 60); if (!pas(v)) lain.add(v); }
    const nums = r.shuffle([ans, ...lain]);
    const jenis = t(cariGenap ? "genap" : "ganjil", cariGenap ? "even" : "odd", cariGenap ? "偶數" : "奇數");
    return {
      pertanyaan: t(`Di antara ${nums.join(", ")}, manakah yang merupakan bilangan ${jenis}?`, `Which of ${nums.join(", ")} is an ${jenis} number?`, `${nums.join("、")} 之中，哪一個是${jenis}？`),
      jawaban: String(ans),
      salah: [...lain].map(String),
      visual: { j: "kartu", angka: nums, jawab: ans },
      pembahasan: [
        t(`Bilangan genap berakhiran 0, 2, 4, 6, atau 8. Bilangan ganjil berakhiran 1, 3, 5, 7, atau 9.`, `Even numbers end in 0, 2, 4, 6 or 8. Odd numbers end in 1, 3, 5, 7 or 9.`, `個位是 0、2、4、6、8 的是偶數；個位是 1、3、5、7、9 的是奇數。`),
        t(`Hanya ${ans} yang ${jenis}.`, `Only ${ans} is ${jenis}.`, `只有 ${ans} 是${jenis}。`),
      ],
    };
  }, 4),
  T(KAT.KMNR, ["Pengelompokan", "Grouping", "分組"], "mudah", (r, { t }) => {
    const k = r.int(2, 4), p = r.int(2, 5), ans = k * p, [bi, be, bc, bz] = r.pick(BENDA);
    return {
      pertanyaan: t(
        `Ada ${k} piring. Setiap piring berisi ${p} ${bi}. Berapa ${bi} semuanya?`,
        `There are ${k} plates with ${p} ${be} on each plate. How many ${be} are there altogether?`,
        `有 ${k} 個盤子，每個盤子放 ${p} ${bc}${bz}。一共有幾${bc}${bz}？`,
      ),
      jawaban: ans,
      salah: [k + p, ans + p, ans - 1, ans + 1],
      visual: { j: "kelompok", grup: [{ n: k, e: "🍽️", isi: p, titik: EMOJI[bi] }], hasil: ans },
      pembahasan: [
        t(`Jumlahkan isi setiap piring: $${Array(k).fill(p).join(" + ")} = ${ans}$.`, `Add up every plate: $${Array(k).fill(p).join(" + ")} = ${ans}$.`, `把每個盤子的數量加起來：$${Array(k).fill(p).join(" + ")} = ${ans}$。`),
      ],
    };
  }, 4),
  T(KAT.KMNR, ["Menyusun bilangan", "Making numbers", "組數"], "sedang", (r, { t }) => {
    const ds = r.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], 3), urut = [...ds].sort((a, b) => b - a), ans = urut[0] * 10 + urut[1];
    return {
      pertanyaan: t(
        `Ada tiga kartu angka: ${ds.join(", ")}. Ambil dua kartu untuk membuat bilangan dua angka. Bilangan terbesar yang bisa dibuat adalah ...`,
        `There are three digit cards: ${ds.join(", ")}. Use two of them to make a two-digit number. What is the largest number you can make?`,
        `有三張數字卡：${ds.join("、")}。用其中兩張排成二位數，最大是多少？`,
      ),
      jawaban: ans,
      salah: [urut[1] * 10 + urut[0], urut[0] * 10 + urut[2], urut[2] * 10 + urut[1], urut[0] + urut[1]],
      visual: { j: "kartu", angka: ds, jawab: ans },
      pembahasan: [
        t(`Kartu terbesar (${urut[0]}) diletakkan di tempat puluhan.`, `Put the biggest card (${urut[0]}) in the tens place.`, `最大的卡 ${urut[0]} 放在十位。`),
        t(`Kartu terbesar kedua (${urut[1]}) di tempat satuan, sehingga bilangannya ${ans}.`, `Put the second biggest (${urut[1]}) in the ones place, so the number is ${ans}.`, `第二大的 ${urut[1]} 放在個位，所以是 ${ans}。`),
      ],
    };
  }, 4),
  T(KAT.KMNR, ["Setengah", "Halves", "一半"], "mudah", (r, { t }) => {
    const h = r.int(2, 9), ans = 2 * h;
    return {
      tingkat: h <= 5 ? "mudah" : "sedang",
      pertanyaan: t(`Setengah dari sebuah bilangan adalah ${h}. Bilangan itu adalah ...`, `Half of a number is ${h}. What is the number?`, `某數的一半是 ${h}，這個數是多少？`),
      jawaban: ans,
      salah: [h, h + 2, ans + 1, ans - 2],
      visual: { j: "kelompok", grup: [{ n: 2, e: "🧺", isi: h, titik: "●" }], hasil: ans },
      pembahasan: [
        t(`Setengah berarti 1 dari 2 bagian yang sama. Jadi bilangan itu terdiri dari 2 bagian, masing-masing ${h}.`, `Half is 1 of 2 equal parts, so the number is 2 parts of ${h}.`, `一半就是平分成 2 份中的 1 份，所以這個數是 2 個 ${h}。`),
        `$${h} + ${h} = ${ans}$`,
      ],
    };
  }, 4),
];

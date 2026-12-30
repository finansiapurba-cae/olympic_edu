import { W, tGambar, tArti, tInggris, tDengar, tEja, tButir, tKalimat } from "./lib.mjs";

// Bahasa Inggris kelas 3.
const ANGKA = ["Angka sampai 100 (Numbers to 100)", "Numbers to 100", "數字到 100 (Numbers to 100)"];
const BULAN = ["Nama bulan (Months)", "Months of the year", "月份 (Months)"];
const RUMAH = ["Ruangan di rumah (Rooms)", "Rooms in a house", "家裡的房間 (Rooms)"];
const KERJA = ["Pekerjaan (Jobs)", "Jobs", "職業 (Jobs)"];
const HARIAN = ["Kegiatan sehari-hari (Daily activities)", "Daily activities", "日常活動 (Daily activities)"];
const BE = ["am / is / are", "am / is / are", "am / is / are"];
const HAVE = ["have / has", "have / has", "have / has"];
const PREP = ["Kata depan (Prepositions)", "Prepositions", "介系詞 (Prepositions)"];

const SATU = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];
const PULUH = ["", "ten", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
const BELAS = ["ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
export const kataAngka = (n) => (n === 100 ? "one hundred" : n < 10 ? SATU[n] : n < 20 ? BELAS[n - 10] : PULUH[Math.floor(n / 10)] + (n % 10 ? "-" + SATU[n % 10] : ""));

const BULAN_EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const BULAN_ID = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
const BULAN_ZH = ["一月", "二月", "三月", "四月", "五月", "六月", "七月", "八月", "九月", "十月", "十一月", "十二月"];
const KE = ["first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth", "eleventh", "twelfth"];

const rumah = W([
  ["bedroom", "kamar tidur", "臥室", "🛏️"], ["bathroom", "kamar mandi", "浴室", "🛁"], ["kitchen", "dapur", "廚房", "🍳"],
  ["living room", "ruang tamu", "客廳", "🛋️"], ["garden", "kebun", "花園", "🌻"], ["garage", "garasi", "車庫", "🚗"], ["dining room", "ruang makan", "飯廳", "🍽️"],
]);
const kerja = W([
  ["doctor", "dokter", "醫生", "🧑‍⚕️"], ["teacher", "guru", "老師", "🧑‍🏫"], ["cook", "juru masak", "廚師", "🧑‍🍳"], ["police officer", "polisi", "警察", "👮"],
  ["firefighter", "pemadam kebakaran", "消防員", "🧑‍🚒"], ["farmer", "petani", "農夫", "🧑‍🌾"], ["pilot", "pilot", "飛行員", "🧑‍✈️"], ["mechanic", "montir", "技師", "🧑‍🔧"],
  ["singer", "penyanyi", "歌手", "🧑‍🎤"], ["painter", "pelukis", "畫家", "🧑‍🎨"],
]);
const harian = W([
  ["wake up", "bangun tidur", "起床", "⏰"], ["take a bath", "mandi", "洗澡", "🛁"], ["brush my teeth", "menggosok gigi", "刷牙", "🪥"], ["have breakfast", "sarapan", "吃早餐", "🥣"],
  ["go to school", "pergi ke sekolah", "去上學", "🏫"], ["study", "belajar", "讀書", "📖"], ["watch TV", "menonton TV", "看電視", "📺"], ["go to bed", "pergi tidur", "去睡覺", "🛌"],
  ["play football", "bermain sepak bola", "踢足球", "⚽"], ["read a book", "membaca buku", "看書", "📚"],
]);

// Subjek untuk am/is/are dan have/has.
const SUBJ = [
  ["I", "am", "have", "aku"], ["You", "are", "have", "kamu"], ["He", "is", "has", "dia (laki-laki)"], ["She", "is", "has", "dia (perempuan)"], ["It", "is", "has", "benda/hewan itu"],
  ["We", "are", "have", "kami/kita"], ["They", "are", "have", "mereka"], ["Rina", "is", "has", "satu orang"], ["My parents", "are", "have", "lebih dari satu orang"], ["The cat", "is", "has", "satu hewan"],
];
const ALASAN_BE = {
  am: ["Subjek \"I\" selalu memakai \"am\".", "\"I\" always goes with \"am\".", "主詞 \"I\" 一定用 \"am\"。"],
  is: ["Subjek tunggal (he, she, it, satu orang/benda) memakai \"is\".", "One person or thing (he, she, it) uses \"is\".", "單數主詞（he、she、it、一個人或東西）用 \"is\"。"],
  are: ["Subjek you, we, they, atau lebih dari satu memakai \"are\".", "\"You\", \"we\", \"they\" and plural subjects use \"are\".", "you、we、they 和複數主詞用 \"are\"。"],
};
const ALASAN_HAVE = {
  has: ["Subjek he, she, it, atau satu orang/hewan memakai \"has\".", "He, she, it and one person or animal use \"has\".", "he、she、it 或單數主詞用 \"has\"。"],
  have: ["Subjek I, you, we, they, atau lebih dari satu memakai \"have\".", "I, you, we, they and plural subjects use \"have\".", "I、you、we、they 和複數主詞用 \"have\"。"],
};

export default [
  tButir(ANGKA, "mudah", [21, 34, 45, 56, 67, 78, 89, 92, 40, 15, 13, 30, 50, 71].map((n) => ({
    q: [`Angka ${n} dalam bahasa Inggris adalah ...`, `How do we write ${n} in words?`, `${n} 的英文怎麼寫？`],
    a: kataAngka(n), x: [kataAngka(n % 10 ? (n % 10) * 10 + Math.floor(n / 10) : n + 1 > 100 ? 99 : n + 1), kataAngka(Math.max(1, n - 1)), kataAngka(n >= 20 && n < 100 ? (n % 10) + 10 : Math.min(99, n + 10))],
    why: [`${n} = "${kataAngka(n)}".`, `${n} = "${kataAngka(n)}".`, `${n} = "${kataAngka(n)}"。`],
  })), 6),
  tButir(ANGKA, "sedang", [23, 38, 47, 51, 64, 72, 85, 96, 19, 60].map((n) => ({
    q: [`"${kataAngka(n)}" adalah angka ...`, `"${kataAngka(n)}" is the number ...`, `"${kataAngka(n)}" 是數字 ...`], a: String(n), suara: kataAngka(n),
    x: [String((n % 10) * 10 + Math.floor(n / 10) || n + 2), String(n + 10 > 100 ? n - 10 : n + 10), String(n - 1)].filter((x) => x !== String(n)).concat(String(n + 1)),
    why: [`"${kataAngka(n)}" = ${n}.`, `"${kataAngka(n)}" = ${n}.`, `"${kataAngka(n)}" = ${n}。`],
  })), 4),
  tButir(ANGKA, "sulit", [[20, 30], [15, 25], [40, 12], [35, 25], [60, 20], [45, 33], [18, 26]].map(([a, b]) => ({
    q: [`${kataAngka(a)} + ${kataAngka(b)} = ...`, `${kataAngka(a)} + ${kataAngka(b)} = ...`, `${kataAngka(a)} + ${kataAngka(b)} = ？`], a: kataAngka(a + b),
    x: [kataAngka(a + b + 10), kataAngka(a + b - 1), kataAngka(Math.abs(a - b) || 5)],
    why: [`${a} + ${b} = ${a + b} = "${kataAngka(a + b)}".`, `${a} + ${b} = ${a + b}: "${kataAngka(a + b)}".`, `${a} + ${b} = ${a + b}，英文是 "${kataAngka(a + b)}"。`],
  })), 3),

  tButir(BULAN, "mudah", BULAN_EN.map((m, i) => ({
    q: [`Bahasa Inggris dari bulan ${BULAN_ID[i]} adalah ...`, `Which is the ${KE[i]} month of the year?`, `「${BULAN_ZH[i]}」的英文是？`],
    a: m, x: [BULAN_EN[(i + 1) % 12], BULAN_EN[(i + 11) % 12], BULAN_EN[(i + 6) % 12]], why: [`${BULAN_ID[i]} = ${m}.`, `${m} is month number ${i + 1}.`, `${BULAN_ZH[i]} = ${m}。`],
  })), 6),
  tButir(BULAN, "sedang", BULAN_EN.map((m, i) => ({
    q: [`Bulan sesudah ${m} adalah ...`, `Which month comes after ${m}?`, `${m} 的下一個月是？`],
    a: BULAN_EN[(i + 1) % 12], x: [BULAN_EN[(i + 11) % 12], BULAN_EN[(i + 2) % 12], BULAN_EN[(i + 5) % 12]],
    why: [`${m} (${BULAN_ID[i]}) → ${BULAN_EN[(i + 1) % 12]} (${BULAN_ID[(i + 1) % 12]}).`, `${m} → ${BULAN_EN[(i + 1) % 12]}.`, `${m}（${BULAN_ZH[i]}）→ ${BULAN_EN[(i + 1) % 12]}（${BULAN_ZH[(i + 1) % 12]}）。`],
  })), 4),
  tButir(BULAN, "sulit", [
    { q: ["Hari Kemerdekaan Indonesia (17-8) ada di bulan ...", "Indonesia's Independence Day (17/8) is in ...", "印尼獨立紀念日（8月17日）在哪個月？"], a: "August", x: ["April", "October", "June"], e: "🇮🇩", why: ["Bulan ke-8 = Agustus = August.", "The 8th month is August.", "第 8 個月是八月 = August。"] },
    { q: ["Tahun baru dimulai pada bulan ...", "The new year starts in ...", "新年從哪個月開始？"], a: "January", x: ["December", "June", "March"], e: "🎆", why: ["Bulan pertama = Januari = January.", "The first month is January.", "第一個月是一月 = January。"] },
    { q: ["Bulan terakhir dalam setahun adalah ...", "The last month of the year is ...", "一年的最後一個月是？"], a: "December", x: ["January", "November", "October"], e: "📅", why: ["Bulan ke-12 = Desember = December.", "The 12th month is December.", "第 12 個月是十二月 = December。"] },
    { q: ["Hari Kartini (21 April) ada di bulan ...", "Kartini Day (21 April) is in ...", "卡蒂妮節（4月21日）在哪個月？"], a: "April", x: ["August", "March", "May"], e: "👩", why: ["21 April → April.", "21 April → April.", "4月21日 → April。"] },
    { q: ["Bulan yang paling pendek (28 atau 29 hari) adalah ...", "The shortest month (28 or 29 days) is ...", "最短的月份（28 或 29 天）是？"], a: "February", x: ["January", "November", "September"], e: "🗓️", why: ["Februari = February hanya 28/29 hari.", "February has only 28 or 29 days.", "二月（February）只有 28 或 29 天。"] },
  ], 4),

  tGambar(RUMAH, rumah, 4),
  tArti(RUMAH, rumah, 3),
  tButir(RUMAH, "sedang", [
    ["We cook in the ___.", "kitchen", ["bathroom", "garage", "bedroom"], "Kita memasak di dapur", "We cook in the kitchen", "我們在廚房煮飯"],
    ["We sleep in the ___.", "bedroom", ["kitchen", "garden", "garage"], "Kita tidur di kamar tidur", "We sleep in the bedroom", "我們在臥室睡覺"],
    ["We take a bath in the ___.", "bathroom", ["living room", "kitchen", "garden"], "Kita mandi di kamar mandi", "We take a bath in the bathroom", "我們在浴室洗澡"],
    ["We watch TV in the ___.", "living room", ["bathroom", "garage", "garden"], "Kita menonton TV di ruang tamu", "We watch TV in the living room", "我們在客廳看電視"],
    ["Dad parks the car in the ___.", "garage", ["bedroom", "kitchen", "bathroom"], "Ayah memarkir mobil di garasi", "Dad parks the car in the garage", "爸爸把車停在車庫"],
    ["Flowers grow in the ___.", "garden", ["bathroom", "bedroom", "garage"], "Bunga tumbuh di kebun", "Flowers grow in the garden", "花長在花園裡"],
  ].map(([s, a, x, id, en, zh]) => ({ q: [`Lengkapi: ${s}`, `Complete: ${s}`, `完成句子：${s}`], a, x, isi: s.replace("___", a), why: [`${id} = ${a}.`, `${en}.`, `${zh} = ${a}。`] })), 5),

  tGambar(KERJA, kerja, 4),
  tInggris(KERJA, kerja, 3),
  tButir(KERJA, "sedang", [
    ["A ___ works in a hospital.", "doctor", ["farmer", "pilot", "singer"], "Dokter bekerja di rumah sakit", "A doctor helps sick people in a hospital", "醫生在醫院工作"],
    ["A ___ teaches students at school.", "teacher", ["cook", "mechanic", "pilot"], "Guru mengajar murid di sekolah", "A teacher teaches students", "老師在學校教學生"],
    ["A ___ grows rice and vegetables.", "farmer", ["doctor", "singer", "police officer"], "Petani menanam padi dan sayur", "A farmer grows food", "農夫種稻米和蔬菜"],
    ["A ___ flies a plane.", "pilot", ["farmer", "teacher", "cook"], "Pilot menerbangkan pesawat", "A pilot flies a plane", "飛行員開飛機"],
    ["A ___ cooks food in a restaurant.", "cook", ["pilot", "doctor", "firefighter"], "Juru masak memasak di restoran", "A cook makes food", "廚師在餐廳煮菜"],
    ["A ___ puts out fires.", "firefighter", ["teacher", "singer", "farmer"], "Pemadam kebakaran memadamkan api", "A firefighter puts out fires", "消防員滅火"],
    ["A ___ fixes cars.", "mechanic", ["doctor", "painter", "teacher"], "Montir memperbaiki mobil", "A mechanic fixes cars", "技師修理汽車"],
    ["A ___ helps people and catches thieves.", "police officer", ["cook", "farmer", "singer"], "Polisi menangkap pencuri", "A police officer keeps us safe", "警察抓小偷"],
  ].map(([s, a, x, id, en, zh]) => ({ q: [`Lengkapi: ${s}`, `Complete: ${s}`, `完成句子：${s}`], a, x, isi: s.replace("___", a), why: [`${id} = ${a}.`, `${en}.`, `${zh} = ${a}。`] })), 5),

  tGambar(HARIAN, harian, 4),
  tDengar(HARIAN, harian, 3),
  tButir(HARIAN, "sedang", [
    ["I ___ at 5 o'clock in the morning.", "wake up", ["go to bed", "watch TV", "have dinner"], "bangun tidur jam 5 pagi"],
    ["I ___ with a toothbrush.", "brush my teeth", ["take a bath", "read a book", "wake up"], "menggosok gigi dengan sikat gigi"],
    ["I ___ at 9 o'clock at night.", "go to bed", ["wake up", "have breakfast", "go to school"], "pergi tidur jam 9 malam"],
    ["I ___ in the morning before school.", "have breakfast", ["go to bed", "have dinner", "watch the stars"], "sarapan pagi sebelum sekolah"],
    ["I ___ with soap and water.", "take a bath", ["read a book", "play football", "go to bed"], "mandi dengan sabun dan air"],
  ].map(([s, a, x, id]) => ({ q: [`Lengkapi: ${s}`, `Complete: ${s}`, `完成句子：${s}`], a, x, isi: s.replace("___", a), why: [`Artinya: aku ${id}.`, `${s.replace("___", a)}`, `${s.replace("___", a)}`] })), 4),

  tKalimat(BE, "mudah", (r) => {
    const [s, be, , id] = r.pick(SUBJ);
    const [isi, e] = r.pick([["happy.", "😀"], ["at school.", "🏫"], ["in the garden.", "🌻"], ["hungry.", "🍽️"], ["very tall.", "🦒"], ["ten years old.", "🎂"]]);
    return { s: `${s} ___ ${isi}`, a: be, x: ["am", "is", "are", "be"].filter((x) => x !== be), e, why: [`${ALASAN_BE[be][0]} (${s} = ${id})`, ALASAN_BE[be][1], ALASAN_BE[be][2]] };
  }, 8),
  tKalimat(BE, "sedang", (r) => {
    const [s, be] = r.pick([["The books", "are"], ["My sister", "is"], ["Ani and Budi", "are"], ["The bird", "is"], ["Two dogs", "are"], ["My teacher", "is"]]);
    const isi = r.pick(["on the table.", "in the room.", "very nice.", "here."]);
    return { s: `${s} ___ ${isi}`, a: be, x: ["am", "is", "are", "be"].filter((x) => x !== be), why: be === "is" ? ALASAN_BE.is : ALASAN_BE.are };
  }, 4),

  tKalimat(HAVE, "mudah", (r) => {
    const [subject, , h, gloss] = r.pick(SUBJ);
    const [isi, e] = r.pick([["a red bag.", "🎒"], ["two cats.", "🐱"], ["a new bike.", "🚲"], ["long hair.", "💇"], ["many books.", "📚"], ["a big house.", "🏠"]]);
    // A person can own a house. "It ___ a big house" also accepted "is".
    const s = subject === "It" ? (e === "🏠" ? "Rina" : "Budi") : subject;
    const id = subject === "It" ? "satu orang" : gloss;
    return { s: `${s} ___ ${isi}`, a: h, x: ["have", "has", "is", "are"].filter((x) => x !== h), e, why: [`${ALASAN_HAVE[h][0]} (${s} = ${id})`, ALASAN_HAVE[h][1], ALASAN_HAVE[h][2]] };
  }, 8),
  tKalimat(HAVE, "sedang", (r) => {
    const [s, h, isi, e] = r.pick([["An elephant", "has", "a long trunk.", "🐘"], ["Spiders", "have", "eight legs.", "🕷️"], ["A bird", "has", "two wings.", "🐦"], ["Fish", "have", "fins.", "🐟"], ["A rabbit", "has", "long ears.", "🐰"], ["Cows", "have", "four legs.", "🐄"]]);
    return { s: `${s} ___ ${isi}`, a: h, x: ["have", "has", "is", "are"].filter((x) => x !== h), e, why: h === "has" ? ALASAN_HAVE.has : ALASAN_HAVE.have };
  }, 5),

  tKalimat(PREP, "mudah", (r) => {
    const [a, an] = r.pick([["🐱", "cat"], ["⚽", "ball"], ["🐶", "dog"], ["🧸", "teddy bear"]]);
    const p = r.pick(["in", "on", "under", "next to"]);
    const [b, bn] = r.pick(p === "in" ? [["📦", "box"], ["🧺", "basket"]] : [["📦", "box"], ["🪑", "chair"], ["🛏️", "bed"], ["🧺", "basket"]]);
    const ID = { in: "di dalam", on: "di atas", under: "di bawah", "next to": "di samping" };
    const ZH = { in: "在裡面", on: "在上面", under: "在下面", "next to": "在旁邊" };
    return { s: `The ${an} is ___ the ${bn}.`, a: p, x: ["in", "on", "under", "next to", "behind"].filter((x) => x !== p).slice(0, 3), v: { j: "posisi", a, b, p },
      why: [`Lihat gambar: ${an} ada ${ID[p]} ${bn} = "${p}".`, `Look at the picture: the ${an} is ${p} the ${bn}.`, `看圖：${an} ${ZH[p]} = "${p}"。`] };
  }, 10),
];

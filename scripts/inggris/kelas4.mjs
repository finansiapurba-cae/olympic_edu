import { W, tGambar, tArti, tInggris, tDengar, tEja, tButir, tKalimat } from "./lib.mjs";
import { kataAngka } from "./kelas3.mjs";

// Bahasa Inggris kelas 4.
const JAM = ["Membaca jam (Telling the time)", "Telling the time", "看時鐘 (Telling the time)"];
const CUACA = ["Cuaca (Weather)", "Weather", "天氣 (Weather)"];
const TEMPAT = ["Tempat di kota (Places in town)", "Places in town", "城市裡的地方 (Places in town)"];
const URUTAN = ["Bilangan urutan (Ordinal numbers)", "Ordinal numbers", "序數 (Ordinal numbers)"];
const CAN = ["can / can't", "can / can't", "can / can't"];
const AAN = ["a / an", "a / an", "a / an"];
const ING = ["Sedang terjadi (Present continuous)", "Present continuous", "現在進行式 (Present continuous)"];
const HOBI = ["Hobi dan olahraga (Hobbies and sports)", "Hobbies and sports", "嗜好和運動 (Hobbies and sports)"];

const cuaca = W([
  ["sunny", "cerah", "晴天", "☀️"], ["rainy", "hujan", "下雨", "🌧️"], ["cloudy", "berawan", "多雲", "☁️"], ["windy", "berangin", "颳風", "🌬️"],
  ["snowy", "bersalju", "下雪", "❄️"], ["stormy", "badai", "暴風雨", "⛈️"], ["foggy", "berkabut", "有霧", "🌫️"],
]);
const tempat = W([
  ["hospital", "rumah sakit", "醫院", "🏥"], ["school", "sekolah", "學校", "🏫"], ["bank", "bank", "銀行", "🏦"], ["post office", "kantor pos", "郵局", "🏤"],
  ["library", "perpustakaan", "圖書館", "📚"], ["market", "pasar", "市場", "🛒"], ["mosque", "masjid", "清真寺", "🕌"], ["church", "gereja", "教堂", "⛪"],
  ["hotel", "hotel", "飯店", "🏨"], ["airport", "bandara", "機場", "🛫"], ["train station", "stasiun kereta", "火車站", "🚉"], ["restaurant", "restoran", "餐廳", "🍽️"],
  ["park", "taman", "公園", "🏞️"], ["zoo", "kebun binatang", "動物園", "🦁"],
]);
const hobi = W([
  ["football", "sepak bola", "足球", "⚽"], ["badminton", "bulu tangkis", "羽毛球", "🏸"], ["swimming", "berenang", "游泳", "🏊"], ["cycling", "bersepeda", "騎腳踏車", "🚴"],
  ["painting", "melukis", "畫畫", "🎨"], ["singing", "menyanyi", "唱歌", "🎤"], ["reading", "membaca", "閱讀", "📖"], ["dancing", "menari", "跳舞", "💃"],
  ["basketball", "bola basket", "籃球", "🏀"], ["fishing", "memancing", "釣魚", "🎣"], ["table tennis", "tenis meja", "桌球", "🏓"], ["cooking", "memasak", "做菜", "🍳"],
]);

const KE = ["first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth"];
const KE_ID = ["pertama", "kedua", "ketiga", "keempat", "kelima", "keenam", "ketujuh", "kedelapan", "kesembilan", "kesepuluh"];
const BARISAN = [["🐱", "cat"], ["🐶", "dog"], ["🐰", "rabbit"], ["🐸", "frog"], ["🐵", "monkey"], ["🐷", "pig"], ["🐮", "cow"]];

/** Waktu dalam kata: 7:00 → seven o'clock, 7:30 → half past seven, 7:15 → quarter past seven, 7:45 → quarter to eight. */
function waktu(h, m) {
  const j = (x) => kataAngka(((x + 11) % 12) + 1);
  if (m === 0) return `${j(h)} o'clock`;
  if (m === 30) return `half past ${j(h)}`;
  if (m === 15) return `quarter past ${j(h)}`;
  if (m === 45) return `quarter to ${j(h + 1)}`;
  return m < 30 ? `${kataAngka(m)} past ${j(h)}` : `${kataAngka(60 - m)} to ${j(h + 1)}`;
}

const BISA = [
  ["A fish", "swim", true, "🐟"], ["A fish", "walk", false, "🐟"], ["A bird", "fly", true, "🐦"], ["A cat", "fly", false, "🐱"], ["A monkey", "climb trees", true, "🐒"],
  ["An elephant", "fly", false, "🐘"], ["A snake", "run", false, "🐍"], ["A kangaroo", "jump", true, "🦘"], ["A dog", "swim", true, "🐶"], ["A cow", "climb trees", false, "🐄"],
  ["A frog", "jump", true, "🐸"], ["A turtle", "run fast", false, "🐢"], ["A horse", "run fast", true, "🐴"], ["A penguin", "fly", false, "🐧"],
];
const AN = [["apple", "🍎"], ["egg", "🥚"], ["orange", "🍊"], ["umbrella", "☂️"], ["elephant", "🐘"], ["ice cream", "🍦"], ["owl", "🦉"], ["octopus", "🐙"], ["ant", "🐜"], ["hour", "⏳"]];
const A = [["banana", "🍌"], ["cat", "🐱"], ["book", "📕"], ["pencil", "✏️"], ["dog", "🐶"], ["car", "🚗"], ["house", "🏠"], ["uniform", "👔"], ["tiger", "🐯"], ["kite", "🪁"]];

// Kata kerja + bentuk -ing.
const ING_V = [
  ["read", "reading", "📖"], ["eat", "eating", "🍽️"], ["play", "playing", "⚽"], ["sing", "singing", "🎤"], ["swim", "swimming", "🏊"], ["run", "running", "🏃"],
  ["write", "writing", "✍️"], ["dance", "dancing", "💃"], ["sleep", "sleeping", "😴"], ["cook", "cooking", "🍳"], ["sit", "sitting", "🪑"], ["ride", "riding", "🚲"],
];
const PELAKU = [["I", "am"], ["She", "is"], ["He", "is"], ["They", "are"], ["We", "are"], ["My brother", "is"], ["The children", "are"]];

export default [
  tButir(JAM, "mudah", [[7, 0], [3, 0], [9, 0], [12, 0], [5, 30], [10, 30], [2, 30], [6, 0]].map(([h, m]) => ({
    q: ["What time is it? (Jam berapa sekarang?)", "What time is it?", "現在幾點？What time is it?"], a: `It's ${waktu(h, m)}`,
    x: [`It's ${waktu(h, m === 0 ? 30 : 0)}`, `It's ${waktu(h + 1, m)}`, `It's ${waktu(h + 11, m)}`],
    v: { j: "jam", waktu: [[h, m]], bacaJam: true },
    why: [m === 0 ? `Jarum panjang di angka 12, jarum pendek di angka ${h}: "${waktu(h, m)}".` : `Jarum panjang di angka 6 (setengah jam) dan jarum pendek di antara ${h} dan ${(h % 12) + 1}: "${waktu(h, m)}".`,
      m === 0 ? `The long hand is on 12 and the short hand is on ${h}: "${waktu(h, m)}".` : `The long hand is on 6 (half an hour) after ${h}: "${waktu(h, m)}".`,
      m === 0 ? `長針指 12，短針指 ${h}："${waktu(h, m)}"。` : `長針指 6（半小時），在 ${h} 點之後："${waktu(h, m)}"。`],
  })), 6),
  tButir(JAM, "sedang", [[4, 15], [8, 15], [11, 45], [1, 45], [6, 45], [9, 15], [3, 10], [7, 50]].map(([h, m]) => ({
    q: ["What time is it? (Jam berapa sekarang?)", "What time is it?", "現在幾點？What time is it?"], a: `It's ${waktu(h, m)}`,
    x: [`It's ${waktu(h, 60 - m)}`, `It's ${waktu(h + 1, m)}`, `It's ${waktu(h, 30)}`],
    v: { j: "jam", waktu: [[h, m]], bacaJam: true },
    why: [`${h}:${String(m).padStart(2, "0")} → "${waktu(h, m)}". "past" = lewat, "to" = kurang, "quarter" = 15 menit.`, `${h}:${String(m).padStart(2, "0")} → "${waktu(h, m)}". "Quarter" means 15 minutes.`, `${h}:${String(m).padStart(2, "0")} → "${waktu(h, m)}"。past = 過，to = 差，quarter = 15 分鐘。`],
  })), 5),

  tGambar(CUACA, cuaca, 4),
  tDengar(CUACA, cuaca, 3),
  tButir(CUACA, "sedang", [
    ["It is ___. Take your umbrella!", "rainy", ["sunny", "windy", "foggy"], "Hujan → bawa payung", "We need an umbrella when it is rainy", "下雨要帶傘"],
    ["It is ___. Let's fly a kite!", "windy", ["rainy", "snowy", "foggy"], "Berangin → main layang-layang", "Kites fly well when it is windy", "颳風適合放風箏"],
    ["It is ___. Wear your sunglasses!", "sunny", ["rainy", "stormy", "snowy"], "Cerah/terik → pakai kacamata hitam", "We wear sunglasses when it is sunny", "晴天要戴太陽眼鏡"],
    ["It is ___. Let's make a snowman!", "snowy", ["sunny", "rainy", "windy"], "Bersalju → membuat boneka salju", "We make a snowman when it is snowy", "下雪可以堆雪人"],
    ["There is thunder. It is ___.", "stormy", ["sunny", "foggy", "snowy"], "Ada petir → badai", "Thunder means it is stormy", "打雷表示暴風雨"],
  ].map(([s, a, x, id, en, zh]) => ({ q: [`Yuk, lengkapi: ${s}`, `Complete: ${s}`, `完成句子：${s}`], a, x, isi: s.replace("___", a), why: [`${id} = ${a}.`, `${en}.`, `${zh} = ${a}。`] })), 5),

  tGambar(TEMPAT, tempat, 4),
  tArti(TEMPAT, tempat, 3),
  tButir(TEMPAT, "sedang", [
    ["We borrow books at the ___.", "library", ["bank", "hospital", "airport"], "Meminjam buku di perpustakaan", "We borrow books at the library", "我們在圖書館借書"],
    ["We buy vegetables at the ___.", "market", ["library", "post office", "school"], "Membeli sayur di pasar", "We buy vegetables at the market", "我們在市場買菜"],
    ["We see animals at the ___.", "zoo", ["bank", "hospital", "library"], "Melihat hewan di kebun binatang", "We see animals at the zoo", "我們在動物園看動物"],
    ["We send letters at the ___.", "post office", ["zoo", "market", "park"], "Mengirim surat di kantor pos", "We send letters at the post office", "我們在郵局寄信"],
    ["We take a plane at the ___.", "airport", ["train station", "hotel", "market"], "Naik pesawat di bandara", "Planes leave from the airport", "我們在機場搭飛機"],
    ["We save money at the ___.", "bank", ["zoo", "library", "park"], "Menabung di bank", "We save money at the bank", "我們在銀行存錢"],
    ["Sick people go to the ___.", "hospital", ["hotel", "zoo", "park"], "Orang sakit pergi ke rumah sakit", "Sick people go to the hospital", "生病的人去醫院"],
  ].map(([s, a, x, id, en, zh]) => ({ q: [`Yuk, lengkapi: ${s}`, `Complete: ${s}`, `完成句子：${s}`], a, x, isi: s.replace("___", a), why: [`${id} = ${a}.`, `${en}.`, `${zh} = ${a}。`] })), 5),

  tButir(URUTAN, "mudah", KE.map((k, i) => ({
    q: [`"${KE_ID[i]}" bahasa Inggrisnya apa, ya?`, `How do we say "${i + 1}${["st", "nd", "rd"][i] ?? "th"}" in words?`, `「第${["一", "二", "三", "四", "五", "六", "七", "八", "九", "十"][i]}」的英文是？`],
    a: k, x: [KE[(i + 1) % 10], KE[(i + 9) % 10], kataAngka(i + 1)], why: [`${KE_ID[i]} = ${k} (${i + 1}${["st", "nd", "rd"][i] ?? "th"}).`, `Number ${i + 1} in a line is the ${k} (${i + 1}${["st", "nd", "rd"][i] ?? "th"}).`, `第 ${i + 1} = ${k}（${i + 1}${["st", "nd", "rd"][i] ?? "th"}）。`],
  })), 5),
  tKalimat(URUTAN, "sedang", (r) => {
    const baris = r.sample(BARISAN, 5);
    const i = r.int(0, 4);
    return { s: `The ${baris[i][1]} is ___ in the line.`, a: KE[i] , x: [KE[(i + 1) % 5], KE[(i + 4) % 5], KE[i + 5]], v: { j: "gambar", e: baris.map((b) => b[0]), label: ["1", "2", "3", "4", "5"] },
      why: [`Dari kiri, ${baris[i][1]} ada di urutan ke-${i + 1} = ${KE[i]}.`, `From the left, the ${baris[i][1]} is number ${i + 1}: ${KE[i]}.`, `從左邊數，${baris[i][1]} 排第 ${i + 1} = ${KE[i]}。`] };
  }, 6),

  tKalimat(CAN, "mudah", (r) => {
    const [s, v, bisa, e] = r.pick(BISA);
    const a = bisa ? "can" : "can't";
    return { s: `${s} ___ ${v}.`, a, x: [bisa ? "can't" : "can", "is", "are"], e,
      why: bisa ? [`${s} bisa ${v} → "can" (bisa).`, `${s} is able to ${v}, so we use "can".`, `${s} 會 ${v}，所以用 "can"（會）。`] : [`${s} tidak bisa ${v} → "can't" (tidak bisa).`, `${s} is not able to ${v}, so we use "can't".`, `${s} 不會 ${v}，所以用 "can't"（不會）。`] };
  }, 10),

  tKalimat(AAN, "mudah", (r) => {
    const pakaiAn = r.next() < 0.5;
    const [w, e] = r.pick(pakaiAn ? AN : A);
    const a = pakaiAn ? "an" : "a";
    const khusus = w === "hour" || w === "uniform";
    return { s: `I see ___ ${w}.`, a, x: [pakaiAn ? "a" : "an", "two", "many"], e,
      why: khusus
        ? (w === "hour" ? ["\"hour\" dibaca \"aur\" (bunyi vokal), jadi memakai \"an\".", "\"hour\" starts with a vowel sound (\"our\"), so we use \"an\".", "\"hour\" 的 h 不發音，開頭是母音，所以用 \"an\"。"] : ["\"uniform\" dibaca \"yu-niform\" (bunyi konsonan), jadi memakai \"a\".", "\"uniform\" starts with a \"y\" sound, so we use \"a\".", "\"uniform\" 開頭發 \"y\" 的音（子音），所以用 \"a\"。"])
        : pakaiAn ? [`"${w}" diawali bunyi vokal (a, i, u, e, o), jadi memakai "an".`, `"${w}" starts with a vowel sound, so we use "an".`, `"${w}" 以母音開頭，所以用 "an"。`] : [`"${w}" diawali bunyi konsonan, jadi memakai "a".`, `"${w}" starts with a consonant sound, so we use "a".`, `"${w}" 以子音開頭，所以用 "a"。`] };
  }, 12),

  tKalimat(ING, "sedang", (r) => {
    const [s, be] = r.pick(PELAKU);
    const [v, ing, e] = r.pick(ING_V);
    const salah = [v, v + "s", v.endsWith("e") ? v + "ing" : ing === v + "ing" ? v + v.slice(-1) + "ing" : v + "ing"].filter((x) => x !== ing);
    return { s: `${s} ${be} ___ now.`, a: ing, x: salah, e,
      why: [`Sedang terjadi sekarang: ${be} + kata kerja-ing → ${ing}.`, `Happening now: ${be} + verb-ing → ${ing}.`, `正在發生：${be} + 動詞-ing → ${ing}。`] };
  }, 8),
  tKalimat(ING, "sedang", (r) => {
    const [s, be] = r.pick(PELAKU);
    const [v, ing, e] = r.pick(ING_V);
    return { s: `${s} ___ ${ing} now.`, a: be, x: ["am", "is", "are", "be"].filter((x) => x !== be), e,
      why: [`Subjek "${s}" memakai "${be}".`, `"${s}" goes with "${be}".`, `主詞 "${s}" 要用 "${be}"。`] };
  }, 4),

  tGambar(HOBI, hobi, 4),
  tDengar(HOBI, hobi, 3),
  tInggris(HOBI, hobi, 3),
  tEja(HOBI, hobi, 2),
];

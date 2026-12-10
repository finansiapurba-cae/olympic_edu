import { W, tGambar, tArti, tInggris, tDengar, tEja, tGanjil, tButir, tKalimat } from "./lib.mjs";

// Bahasa Inggris kelas 2.
const ANGKA = ["Angka 11–20 (Numbers)", "Numbers 11–20", "數字 11–20 (Numbers)"];
const HARI = ["Nama hari (Days of the week)", "Days of the week", "星期 (Days of the week)"];
const BENTUK = ["Bentuk (Shapes)", "Shapes", "形狀 (Shapes)"];
const MAKAN = ["Makanan dan minuman (Food and drinks)", "Food and drinks", "食物和飲料 (Food and drinks)"];
const PAKAIAN = ["Pakaian (Clothes)", "Clothes", "衣服 (Clothes)"];
const PERASAAN = ["Perasaan (Feelings)", "Feelings", "心情 (Feelings)"];
const LAWAN = ["Lawan kata (Opposites)", "Opposites", "反義詞 (Opposites)"];
const JAMAK = ["Bentuk jamak (Plurals)", "Plurals", "複數 (Plurals)"];

const KATA = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty", "twenty-one", "twenty-two"];
const EMO = ["⭐", "🍬", "🌸", "🐟", "🎈", "🍪"];

const HARI_EN = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const HARI_ID = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];
const HARI_ZH = ["星期一", "星期二", "星期三", "星期四", "星期五", "星期六", "星期日"];
const KE_EN = ["first", "second", "third", "fourth", "fifth", "sixth", "seventh"];

const bentuk = [
  ["circle", "lingkaran", "圓形", 0], ["square", "persegi", "正方形", 4], ["rectangle", "persegi panjang", "長方形", 4], ["triangle", "segitiga", "三角形", 3],
  ["oval", "oval (elips)", "橢圓形", 0], ["star", "bintang", "星形", 10], ["pentagon", "segi lima", "五邊形", 5], ["hexagon", "segi enam", "六邊形", 6],
];
const WARNA = ["#93C5FD", "#FCA5A5", "#FDE68A", "#86EFAC", "#C4B5FD", "#FDBA74"];

const makan = W([
  ["rice", "nasi", "米飯", "🍚"], ["bread", "roti", "麵包", "🍞"], ["egg", "telur", "蛋", "🥚"], ["milk", "susu", "牛奶", "🥛"],
  ["tea", "teh", "茶", "🍵"], ["water", "air", "水", "💧"], ["noodles", "mi", "麵", "🍜"], ["cheese", "keju", "起司", "🧀"],
  ["cake", "kue", "蛋糕", "🍰"], ["ice cream", "es krim", "冰淇淋", "🍦"], ["carrot", "wortel", "紅蘿蔔", "🥕"], ["corn", "jagung", "玉米", "🌽"],
  ["juice", "jus", "果汁", "🧃"], ["soup", "sup", "湯", "🍲"],
]);
const minuman = makan.filter((w) => ["milk", "tea", "water", "juice"].includes(w.en));
const makanan = makan.filter((w) => !minuman.includes(w));
const pakaian = W([
  ["T-shirt", "kaus", "T恤", "👕"], ["trousers", "celana panjang", "長褲", "👖"], ["dress", "gaun", "洋裝", "👗"], ["shoes", "sepatu", "鞋子", "👟"],
  ["socks", "kaus kaki", "襪子", "🧦"], ["cap", "topi pet", "鴨舌帽", "🧢"], ["hat", "topi", "帽子", "👒"], ["jacket", "jaket", "夾克", "🧥"],
  ["shorts", "celana pendek", "短褲", "🩳"], ["gloves", "sarung tangan", "手套", "🧤"], ["scarf", "syal", "圍巾", "🧣"], ["tie", "dasi", "領帶", "👔"],
]);
const perasaan = W([
  ["happy", "senang", "開心", "😀"], ["sad", "sedih", "難過", "😢"], ["angry", "marah", "生氣", "😠"], ["sleepy", "mengantuk", "想睡覺", "😴"],
  ["scared", "takut", "害怕", "😨"], ["surprised", "terkejut", "驚訝", "😮"], ["sick", "sakit", "生病", "🤒"], ["hungry", "lapar", "餓", "🤤"],
]);
const lawan = [
  ["big", "small", "besar", "kecil", "大", "小"], ["tall", "short", "tinggi", "pendek", "高", "矮"], ["hot", "cold", "panas", "dingin", "熱", "冷"],
  ["fast", "slow", "cepat", "lambat", "快", "慢"], ["happy", "sad", "senang", "sedih", "開心", "難過"], ["open", "closed", "terbuka", "tertutup", "開著", "關著"],
  ["full", "empty", "penuh", "kosong", "滿", "空"], ["heavy", "light", "berat", "ringan", "重", "輕"], ["old", "new", "lama/tua", "baru", "舊", "新"],
  ["clean", "dirty", "bersih", "kotor", "乾淨", "髒"], ["long", "short", "panjang", "pendek", "長", "短"], ["day", "night", "siang", "malam", "白天", "晚上"],
  ["up", "down", "atas", "bawah", "上", "下"], ["wet", "dry", "basah", "kering", "濕", "乾"],
];
const benda = [
  ["cat", "cats", "kucing", "貓", "🐱"], ["book", "books", "buku", "書", "📕"], ["apple", "apples", "apel", "蘋果", "🍎"], ["pencil", "pencils", "pensil", "鉛筆", "✏️"],
  ["bird", "birds", "burung", "鳥", "🐦"], ["ball", "balls", "bola", "球", "⚽"], ["car", "cars", "mobil", "汽車", "🚗"], ["duck", "ducks", "bebek", "鴨子", "🦆"],
];
const bendaEs = [["box", "boxes", "kotak", "箱子", "📦"], ["bus", "buses", "bus", "公車", "🚌"], ["watch", "watches", "jam tangan", "手錶", "⌚"], ["dish", "dishes", "piring", "盤子", "🍽️"]];
const bendaIes = [["baby", "babies", "bayi", "嬰兒", "👶"], ["cherry", "cherries", "ceri", "櫻桃", "🍒"], ["butterfly", "butterflies", "kupu-kupu", "蝴蝶", "🦋"], ["strawberry", "strawberries", "stroberi", "草莓", "🍓"]];
const bendaTak = [["mouse", "mice", "tikus", "老鼠", "🐭"], ["child", "children", "anak", "小孩", "🧒"], ["tooth", "teeth", "gigi", "牙齒", "🦷"], ["foot", "feet", "kaki", "腳", "🦶"], ["man", "men", "pria", "男人", "👨"], ["woman", "women", "wanita", "女人", "👩"], ["sheep", "sheep", "domba", "綿羊", "🐑"], ["fish", "fish", "ikan", "魚", "🐟"]];

export default [
  tButir(ANGKA, "mudah", Array.from({ length: 10 }, (_, i) => {
    const n = 11 + i;
    return { q: ["Ada berapa? Pilih dalam bahasa Inggris.", "How many are there?", "有幾個？請選出英文。"], a: KATA[n], x: [KATA[n + 1], KATA[n - 1], KATA[n + 2]],
      v: { j: "gambar", e: Array(n).fill(EMO[i % EMO.length]) }, why: [`Ada ${n} = "${KATA[n]}".`, `There are ${n}: "${KATA[n]}".`, `有 ${n} 個 = "${KATA[n]}"。`] };
  }), 5),
  tButir(ANGKA, "mudah", Array.from({ length: 10 }, (_, i) => {
    const n = 11 + i;
    return { q: [`Angka berapakah "${KATA[n]}"?`, `Which number is "${KATA[n]}"?`, `"${KATA[n]}" 是哪個數字？`], a: String(n), x: [String(n + 1), String(n - 1), String(n > 12 ? n - 10 : n + 10)], suara: KATA[n],
      why: [`"${KATA[n]}" = ${n}.`, `"${KATA[n]}" = ${n}.`, `"${KATA[n]}" = ${n}。`] };
  }), 4),
  tButir(ANGKA, "sedang", [[13, 30], [14, 40], [15, 50], [16, 60], [17, 70], [18, 80], [19, 90]].map(([n, m]) => ({
    q: [`"${KATA[n]}" adalah angka ...`, `"${KATA[n]}" is the number ...`, `"${KATA[n]}" 是數字 ...`], a: String(n), x: [String(m), String(n + 1), String(n - 1)], suara: KATA[n],
    why: [`Akhiran "-teen" berarti belasan (13–19), jadi "${KATA[n]}" = ${n}, bukan ${m}.`, `Words ending in "-teen" are 13–19, so "${KATA[n]}" = ${n}, not ${m}.`, `"-teen" 結尾表示 13–19，所以 "${KATA[n]}" = ${n}，不是 ${m}。`],
  })), 4),
  tEja(ANGKA, W(KATA.slice(11, 21).map((k, i) => [k, `angka ${11 + i}`, `數字 ${11 + i}`])), 2),

  tButir(HARI, "mudah", HARI_EN.map((d, i) => ({
    q: [`Bahasa Inggris dari hari ${HARI_ID[i]} adalah ...`, `Which is the ${KE_EN[i]} day of the week? (The week starts on Monday.)`, `「${HARI_ZH[i]}」的英文是？`],
    a: d, x: [HARI_EN[(i + 1) % 7], HARI_EN[(i + 6) % 7], HARI_EN[(i + 3) % 7]], why: [`${HARI_ID[i]} = ${d}.`, `Monday is first, so the ${KE_EN[i]} day is ${d}.`, `${HARI_ZH[i]} = ${d}。`],
  })), 5),
  tButir(HARI, "sedang", HARI_EN.map((d, i) => ({
    q: [`Hari sesudah ${d} adalah ...`, `Which day comes after ${d}?`, `${d} 的下一天是？`],
    a: HARI_EN[(i + 1) % 7], x: [HARI_EN[(i + 6) % 7], HARI_EN[(i + 2) % 7], d], why: [`${d} (${HARI_ID[i]}) → ${HARI_EN[(i + 1) % 7]} (${HARI_ID[(i + 1) % 7]}).`, `${d} → ${HARI_EN[(i + 1) % 7]}.`, `${d}（${HARI_ZH[i]}）→ ${HARI_EN[(i + 1) % 7]}（${HARI_ZH[(i + 1) % 7]}）。`],
  })), 4),
  tButir(HARI, "sulit", HARI_EN.map((d, i) => ({
    q: [`Hari ini ${d}. Besok lusa (2 hari lagi) adalah ...`, `Today is ${d}. What day is it in two days?`, `今天是 ${d}，兩天後是星期幾？`],
    a: HARI_EN[(i + 2) % 7], x: [HARI_EN[(i + 1) % 7], HARI_EN[(i + 3) % 7], HARI_EN[(i + 6) % 7]], why: [`${d} → ${HARI_EN[(i + 1) % 7]} → ${HARI_EN[(i + 2) % 7]}.`, `${d} → ${HARI_EN[(i + 1) % 7]} → ${HARI_EN[(i + 2) % 7]}.`, `${d} → ${HARI_EN[(i + 1) % 7]} → ${HARI_EN[(i + 2) % 7]}。`],
  })), 3),

  tButir(BENTUK, "mudah", bentuk.map(([en, id, zh], i) => ({
    q: ["Apa nama bentuk ini dalam bahasa Inggris?", "What shape is this?", "這是什麼形狀？請選出英文。"], a: en,
    x: bentuk.filter((b) => b[0] !== en).slice(i % 4, (i % 4) + 3).map((b) => b[0]), v: { j: "bentuk", b: en, warna: WARNA[i % WARNA.length] },
    why: [`Bentuk ini ${id} = ${en}.`, `This shape is a ${en}.`, `這是${zh} = ${en}。`],
  })), 6),
  tButir(BENTUK, "sedang", bentuk.filter((b) => b[3] >= 3 && b[0] !== "star").map(([en, id, zh, n]) => ({
    q: [`A ${en} has ___ sides. (Berapa sisinya?)`, `A ${en} has how many sides?`, `${en}（${zh}）有幾條邊？`], a: KATA[n], x: [KATA[n + 1], KATA[n - 1], KATA[n + 2]],
    v: { j: "bentuk", b: en }, why: [`${id[0].toUpperCase() + id.slice(1)} punya ${n} sisi = ${KATA[n]}.`, `A ${en} has ${n} sides: ${KATA[n]}.`, `${zh}有 ${n} 條邊 = ${KATA[n]}。`],
  })), 4),

  tGambar(MAKAN, makan, 4),
  tDengar(MAKAN, makan, 3),
  tArti(MAKAN, makan, 3),
  tButir(MAKAN, "sedang", Array.from({ length: 4 }, (_, i) => {
    const m = minuman[i], f = makanan.slice(i * 2, i * 2 + 3);
    return { q: [`Mana yang bisa kita minum (drink)?`, `Which one can we drink?`, `哪一個是可以喝的（drink）？`], a: m.en, x: f.map((w) => w.en), v: { j: "gambar", e: [m.e, ...f.map((w) => w.e)].sort() },
      why: [`${m.en} (${m.id}) adalah minuman. ${f.map((w) => w.en).join(", ")} adalah makanan.`, `${m.en} is a drink. ${f.map((w) => w.en).join(", ")} are food.`, `${m.en}（${m.zh}）是飲料，其他是食物。`] };
  }), 3),

  tGambar(PAKAIAN, pakaian, 4),
  tInggris(PAKAIAN, pakaian, 3),
  tEja(PAKAIAN, pakaian, 2),
  tButir(PAKAIAN, "sedang", [
    { q: ["It is cold. I wear a ___. (Dingin, aku memakai ...)", "It is cold. I wear a ...", "天氣很冷，我穿 ..."], a: "jacket", x: ["shorts", "cap", "tie"], e: "🥶", why: ["Saat dingin kita memakai jaket = jacket.", "When it is cold we wear a jacket.", "天冷要穿夾克 = jacket。"] },
    { q: ["I wear ___ on my feet. (Di kaki aku memakai ...)", "I wear ... on my feet.", "我在腳上穿 ..."], a: "shoes", x: ["gloves", "hat", "scarf"], e: "🦶", why: ["Di kaki kita memakai sepatu = shoes.", "We wear shoes on our feet.", "腳上穿鞋子 = shoes。"] },
    { q: ["I wear ___ on my hands. (Di tangan aku memakai ...)", "I wear ... on my hands.", "我在手上戴 ..."], a: "gloves", x: ["socks", "shoes", "trousers"], e: "✋", why: ["Di tangan kita memakai sarung tangan = gloves.", "We wear gloves on our hands.", "手上戴手套 = gloves。"] },
    { q: ["I wear a ___ on my head. (Di kepala aku memakai ...)", "I wear a ... on my head.", "我在頭上戴 ..."], a: "hat", x: ["dress", "sock", "jacket"], e: "🙂", why: ["Di kepala kita memakai topi = hat.", "We wear a hat on our head.", "頭上戴帽子 = hat。"] },
  ], 4),

  tGambar(PERASAAN, perasaan, 4),
  tDengar(PERASAAN, perasaan, 3),
  tButir(PERASAAN, "sedang", [
    { q: ["Rina dapat hadiah ulang tahun. She is ___.", "Rina gets a birthday present. She is ...", "Rina 收到生日禮物，她很 ..."], a: "happy", x: ["sad", "angry", "sick"], e: "🎁", why: ["Dapat hadiah membuat senang = happy.", "A present makes her happy.", "收到禮物很開心 = happy。"] },
    { q: ["Budi belum makan sejak pagi. He is ___.", "Budi has not eaten since morning. He is ...", "Budi 從早上到現在都沒吃東西，他很 ..."], a: "hungry", x: ["sleepy", "happy", "scared"], e: "🍽️", why: ["Belum makan = lapar = hungry.", "No food all day: he is hungry.", "沒吃東西會餓 = hungry。"] },
    { q: ["Sudah larut malam. Dina menguap. She is ___.", "It is late at night. Dina yawns. She is ...", "已經很晚了，Dina 打哈欠，她 ..."], a: "sleepy", x: ["angry", "hungry", "surprised"], e: "🌙", why: ["Menguap di malam hari = mengantuk = sleepy.", "Yawning at night means she is sleepy.", "晚上打哈欠表示想睡覺 = sleepy。"] },
    { q: ["Mainan Tono rusak. He is ___.", "Tono's toy is broken. He is ...", "Tono 的玩具壞了，他很 ..."], a: "sad", x: ["happy", "hungry", "sleepy"], e: "🧸", why: ["Mainan rusak membuat sedih = sad.", "A broken toy makes him sad.", "玩具壞了很難過 = sad。"] },
    { q: ["Ada suara petir keras. Kiki ___.", "There is loud thunder. Kiki is ...", "打了很大的雷，Kiki 很 ..."], a: "scared", x: ["happy", "hungry", "sleepy"], e: "⛈️", why: ["Petir keras membuat takut = scared.", "Loud thunder makes her scared.", "大雷聲讓人害怕 = scared。"] },
  ], 4),

  tButir(LAWAN, "mudah", lawan.map(([a, b, ia, ib, za, zb], i) => ({
    q: [`Lawan kata "${a}" adalah ...`, `What is the opposite of "${a}"?`, `"${a}" 的反義詞是？`], a: b,
    x: (() => {
      const mirip = { tall: ["small"], big: ["short"], long: ["small"], short: ["small"] };
      const pool = lawan.flatMap((l) => [l[0], l[1]]).filter((w) => w !== a && w !== b && !(mirip[a] ?? []).includes(w));
      return [pool[(i * 3) % pool.length], pool[(i * 3 + 5) % pool.length], pool[(i * 3 + 11) % pool.length], pool[(i * 3 + 17) % pool.length]];
    })(),
    why: [`"${a}" = ${ia}, lawannya ${ib} = "${b}".`, `"${a}" ↔ "${b}".`, `"${a}"（${za}）↔ "${b}"（${zb}）。`],
  })), 9),
  tKalimat(LAWAN, "sedang", (r) => {
    const [[e1, e2], a, b, x] = r.pick([
      [["🐘", "🐭"], "big", "small", ["tall", "fast", "hot"]], [["🐢", "🐇"], "slow", "fast", ["big", "cold", "old"]], [["🦒", "🐕"], "tall", "short", ["hot", "empty", "wet"]],
      [["🔥", "🧊"], "hot", "cold", ["fast", "tall", "heavy"]], [["🐋", "🪶"], "heavy", "light", ["slow", "dirty", "open"]],
    ]);
    return { s: `The ${e1} is ${a}, but the ${e2} is ___.`, a: b, x, e: [e1, e2], why: [`Lawan kata "${a}" adalah "${b}".`, `The opposite of "${a}" is "${b}".`, `"${a}" 的反義詞是 "${b}"。`] };
  }, 4),

  tButir(JAMAK, "mudah", benda.map(([s1, p, id, zh, e]) => ({
    q: [`one ${s1}, two ___`, `one ${s1}, two ...`, `one ${s1}, two ...（${zh}）`], a: p, x: [s1, `${s1}es`, `${s1}ies`].filter((x) => x !== p), v: { j: "gambar", e: [e, e] },
    why: [`Lebih dari satu: tambahkan -s → ${p}.`, `More than one: add -s → ${p}.`, `兩個以上：加 -s → ${p}。`],
  })), 6),
  tButir(JAMAK, "sedang", [...bendaEs.map((b) => [...b, "es"]), ...bendaIes.map((b) => [...b, "ies"])].map(([s1, p, id, zh, e, jenis]) => ({
    q: [`one ${s1}, three ___`, `one ${s1}, three ...`, `one ${s1}, three ...（${zh}）`], a: p, x: [`${s1}s`, s1, jenis === "es" ? `${s1}ies` : `${s1}es`].filter((x) => x !== p), v: { j: "gambar", e: [e, e, e] },
    why: jenis === "es"
      ? [`Kata berakhiran -x, -s, -ch, -sh ditambah -es → ${p}.`, `Words ending in -x, -s, -ch or -sh add -es → ${p}.`, `字尾是 -x、-s、-ch、-sh 的字加 -es → ${p}。`]
      : [`Konsonan + y: ganti y dengan -ies → ${p}.`, `Consonant + y: change y to -ies → ${p}.`, `子音 + y 結尾：把 y 改成 -ies → ${p}。`],
  })), 4),
  tButir(JAMAK, "sulit", bendaTak.map(([s1, p, id, zh, e]) => ({
    q: [`one ${s1}, two ___`, `one ${s1}, two ...`, `one ${s1}, two ...（${zh}）`], a: p, x: p === s1 ? [`${s1}s`, `${s1}es`, `${s1}ies`] : [`${s1}s`, `${s1}es`, `${p}s`], v: { j: "gambar", e: [e, e] },
    why: [`"${s1}" bentuk jamaknya tidak beraturan: ${p}.`, `"${s1}" has an irregular plural: ${p}.`, `"${s1}" 的複數是不規則的：${p}。`],
  })), 4),
];

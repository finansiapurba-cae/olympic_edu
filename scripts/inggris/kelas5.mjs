import { W, tGambar, tArti, tInggris, tDengar, tEja, tButir, tKalimat, KAT } from "./lib.mjs";
import { T } from "../soal/lib.mjs";

// Bahasa Inggris kelas 5.
const PRESENT = ["Kebiasaan (Simple present)", "Simple present", "簡單現在式 (Simple present)"];
const PAST1 = ["Lampau beraturan (Simple past: -ed)", "Simple past: regular verbs", "過去式：規則動詞 (Simple past)"];
const PAST2 = ["Lampau tak beraturan (Simple past: irregular)", "Simple past: irregular verbs", "過去式：不規則動詞 (Simple past)"];
const BANDING = ["Perbandingan (Comparatives)", "Comparatives", "比較級 (Comparatives)"];
const TANYA = ["Kata tanya (Question words)", "Question words", "疑問詞 (Question words)"];
const KENDARAAN = ["Transportasi (Transportation)", "Transportation", "交通工具 (Transportation)"];
const GANTI = ["Kata ganti (Pronouns)", "Pronouns: my, your, his, her", "代名詞 (Pronouns)"];
const BACA = ["Membaca teks pendek (Reading)", "Reading: short texts", "閱讀短文 (Reading)"];

const VERB_S = [
  ["play", "plays", "⚽"], ["read", "reads", "📖"], ["eat", "eats", "🍽️"], ["drink", "drinks", "🥛"], ["walk", "walks", "🚶"],
  ["go", "goes", "🏫"], ["watch", "watches", "📺"], ["wash", "washes", "🍽️"], ["study", "studies", "📚"], ["fly", "flies", "🪁"], ["fix", "fixes", "🔧"],
];
const ORANG1 = ["She", "He", "My mother", "Budi", "The boy", "Dad"];
const ORANG2 = ["I", "You", "We", "They", "My friends"];
const KAPAN = ["every day", "every morning", "on Sundays", "in the afternoon"];

const REG = [["play", "played"], ["watch", "watched"], ["cook", "cooked"], ["clean", "cleaned"], ["visit", "visited"], ["walk", "walked"], ["help", "helped"], ["dance", "danced"], ["study", "studied"], ["stop", "stopped"], ["cry", "cried"], ["jump", "jumped"]];
const IRREG = [
  ["go", "went"], ["eat", "ate"], ["see", "saw"], ["buy", "bought"], ["swim", "swam"], ["drink", "drank"], ["write", "wrote"], ["sing", "sang"],
  ["run", "ran"], ["make", "made"], ["take", "took"], ["come", "came"], ["sleep", "slept"], ["get", "got"], ["give", "gave"], ["have", "had"],
];
const kecil = (s) => (/^(She|He|We|They)$/.test(s) ? s.toLowerCase() : s);
const LALU = ["Yesterday", "Last Sunday", "Last night", "Two days ago", "Last week"];

const ADJ = [
  ["big", "bigger", "biggest"], ["small", "smaller", "smallest"], ["tall", "taller", "tallest"], ["fast", "faster", "fastest"], ["long", "longer", "longest"],
  ["heavy", "heavier", "heaviest"], ["hot", "hotter", "hottest"], ["old", "older", "oldest"], ["short", "shorter", "shortest"], ["happy", "happier", "happiest"],
];
const PASANGAN = [
  ["An elephant", "a mouse", "big", ["🐘", "🐭"]], ["A giraffe", "a goat", "tall", ["🦒", "🐐"]], ["A cheetah", "a turtle", "fast", ["🐆", "🐢"]],
  ["A snake", "a worm", "long", ["🐍", "🪱"]], ["A watermelon", "an apple", "heavy", ["🍉", "🍎"]], ["The sun", "a fire", "hot", ["☀️", "🔥"]],
  ["My grandfather", "my father", "old", ["👴", "👨"]], ["A mouse", "a cat", "small", ["🐭", "🐱"]], ["A pencil", "a ruler", "short", ["✏️", "📏"]],
];

const kendaraan = W([
  ["car", "mobil", "汽車", "🚗"], ["bus", "bus", "公車", "🚌"], ["bicycle", "sepeda", "腳踏車", "🚲"], ["train", "kereta api", "火車", "🚆"],
  ["plane", "pesawat", "飛機", "✈️"], ["ship", "kapal", "船", "🚢"], ["motorcycle", "sepeda motor", "機車", "🏍️"], ["taxi", "taksi", "計程車", "🚕"],
  ["helicopter", "helikopter", "直升機", "🚁"], ["boat", "perahu", "小船", "🛶"], ["truck", "truk", "卡車", "🚚"],
]);

const NAMA = ["Rina", "Dodi", "Sinta", "Agus", "Maya", "Rudi", "Lina", "Tomi"];
const KOTA = ["Bandung", "Medan", "Surabaya", "Makassar", "Bali", "Jakarta"];
const MAKAN = ["fried rice", "noodles", "pizza", "chicken soup", "fried chicken"];
const ALAT = [["by bus", "bus"], ["by bicycle", "bicycle"], ["on foot", "on foot"], ["by car", "car"], ["by motorcycle", "motorcycle"]];
const HOBI = ["playing football", "reading comics", "drawing", "swimming", "playing badminton"];

export default [
  tKalimat(PRESENT, "sedang", (r) => {
    const s = r.pick(ORANG1), [v, vs, e] = r.pick(VERB_S), k = r.pick(KAPAN);
    const aturan = vs.endsWith("ies") ? ["konsonan + y → -ies", "consonant + y → -ies", "子音 + y → -ies"] : vs.endsWith("es") ? ["berakhiran o, ch, sh, x → -es", "ends in o, ch, sh or x → -es", "o、ch、sh、x 結尾 → -es"] : ["tambah -s", "add -s", "加 -s"];
    return { s: `${s} ___ ${v === "go" ? "to school" : v === "fly" ? "a kite" : v === "watch" ? "TV" : v === "wash" ? "the dishes" : v === "fix" ? "the bike" : v === "study" ? "English" : v === "play" ? "football" : v === "read" ? "a book" : v === "eat" ? "rice" : v === "drink" ? "milk" : "to the park"} ${k}.`, a: vs,
      x: [v, v + "ing", vs.endsWith("es") ? v + "s" : v + "es"].filter((x) => x !== vs), e,
      why: [`Subjek tunggal (he/she/it) pada kebiasaan: kata kerja + s/es (${aturan[0]}) → ${vs}.`, `For he/she/it in the simple present, the verb gets -s/-es (${aturan[1]}) → ${vs}.`, `he/she/it 的簡單現在式，動詞要加 -s/-es（${aturan[2]}）→ ${vs}。`] };
  }, 8),
  tKalimat(PRESENT, "sedang", (r) => {
    const s = r.pick(ORANG2), [v, vs, e] = r.pick(VERB_S.filter((x) => ["play", "read", "eat", "drink", "walk"].includes(x[0]))), k = r.pick(KAPAN);
    const obj = { play: "football", read: "comics", eat: "bread", drink: "water", walk: "to school" }[v];
    return { s: `${s} ___ ${obj} ${k}.`, a: v, x: [vs, v + "ing", v + "ed"], e,
      why: [`Subjek I/you/we/they: kata kerja tanpa -s → ${v}.`, `With I/you/we/they the verb has no -s → ${v}.`, `I/you/we/they 的動詞不加 -s → ${v}。`] };
  }, 4),

  tKalimat(PAST1, "sedang", (r) => {
    const w = r.pick(LALU), s = r.pick(["I", "She", "We", "My father", "They"]), [v, ved] = r.pick(REG);
    const obj = { play: "badminton", watch: "a film", cook: "rice", clean: "the room", visit: "Grandma", walk: "to the park", help: "my mother", dance: "together", study: "math", stop: "the car", cry: "a lot", jump: "high" }[v];
    const aturan = ved.endsWith("ied") ? ["konsonan + y → -ied", "consonant + y → -ied", "子音 + y → -ied"] : ved.endsWith("pped") ? ["huruf akhir digandakan + -ed", "double the last letter + -ed", "重複字尾 + -ed"] : v.endsWith("e") ? ["berakhiran e → tambah -d", "ends in e → add -d", "e 結尾 → 加 -d"] : ["tambah -ed", "add -ed", "加 -ed"];
    return { s: `${w}, ${kecil(s)} ___ ${obj}.`, a: ved, x: [v, v + "s", ved.endsWith("ied") ? v + "ed" : v + "ing"],
      why: [`"${w}" menunjukkan waktu lampau → ${aturan[0]}: ${ved}.`, `"${w}" means the past → ${aturan[1]}: ${ved}.`, `"${w}" 表示過去 → ${aturan[2]}：${ved}。`] };
  }, 10),

  tKalimat(PAST2, "sedang", (r) => {
    const w = r.pick(LALU), s = r.pick(["I", "She", "We", "Tono", "They"]), [v, v2] = r.pick(IRREG);
    const obj = { go: "to the beach", eat: "some cake", see: "a rainbow", buy: "a new bag", swim: "in the river", drink: "orange juice", write: "a letter", sing: "a song", run: "in the park", make: "a kite", take: "a photo", come: "home late", sleep: "early", get: "a present", give: "her a flower", have: "a party" }[v];
    return { s: `${w}, ${kecil(s)} ___ ${obj}.`, a: v2, x: [v, v + "ed", v.endsWith("e") ? v + "s" : v + "ing"],
      why: [`Kata kerja tak beraturan: ${v} → ${v2} (bukan "${v}ed").`, `Irregular verb: ${v} → ${v2} (not "${v}ed").`, `不規則動詞：${v} → ${v2}（不是 "${v}ed"）。`] };
  }, 10),
  tButir(PAST2, "sulit", IRREG.slice(0, 10).map(([v, v2]) => ({
    q: [`Kalau sudah lewat (past), "${v}" jadi apa, ya?`, `What is the past form of "${v}"?`, `"${v}" 的過去式是？`], a: v2, x: [v + "ed", v + "s", IRREG.find((x) => x[0] !== v && x[1][0] === v2[0])?.[1] ?? v + "ing"],
    why: [`${v} → ${v2}.`, `${v} → ${v2}.`, `${v} → ${v2}。`],
  })), 4),

  tKalimat(BANDING, "sedang", (r) => {
    const [a, b, adj, e] = r.pick(PASANGAN);
    const [, er, est] = ADJ.find((x) => x[0] === adj);
    return { s: `${a} is ___ than ${b}.`, a: er, x: [adj, est, `more ${adj}`], e,
      why: [`Membandingkan dua benda: kata sifat + -er + than → ${er}.`, `To compare two things: adjective + -er + than → ${er}.`, `比較兩個東西：形容詞 + -er + than → ${er}。`] };
  }, 8),
  tButir(BANDING, "sulit", [
    ["good", "better", ["gooder", "best", "more good"]], ["bad", "worse", ["badder", "worst", "more bad"]], ["beautiful", "more beautiful", ["beautifuler", "most beautiful", "beautifulest"]],
    ["expensive", "more expensive", ["expensiver", "expensivest", "most expensive"]], ["big", "bigger", ["biger", "more big", "biggest"]], ["easy", "easier", ["easyer", "more easy", "easiest"]],
  ].map(([adj, er, x]) => ({
    q: [`Untuk membandingkan (comparative), "${adj}" jadi apa, ya?`, `What is the comparative form of "${adj}"?`, `"${adj}" 的比較級是？`], a: er, x,
    why: er.startsWith("more") ? [`Kata sifat panjang memakai "more": ${er}.`, `Long adjectives use "more": ${er}.`, `較長的形容詞用 "more"：${er}。`] : adj === "good" || adj === "bad" ? [`"${adj}" tidak beraturan: ${er}.`, `"${adj}" is irregular: ${er}.`, `"${adj}" 是不規則的：${er}。`] : [`${adj} → ${er}.`, `${adj} → ${er}.`, `${adj} → ${er}。`],
  })), 4),

  tButir(TANYA, "sedang", [
    ["___ is your name? — My name is Sari.", "What"], ["___ do you live? — I live in Bogor.", "Where"], ["___ is your birthday? — It is in May.", "When"],
    ["___ is that man? — He is my uncle.", "Who"], ["___ old are you? — I am ten years old.", "How"], ["___ are you sad? — Because I lost my book.", "Why"],
    ["___ is your teacher? — She is in the classroom.", "Where"], ["___ do you go to school? — At 6.30.", "When"], ["___ is your favourite colour? — Blue.", "What"],
    ["___ is your best friend? — Dani is.", "Who"], ["___ do you go to school? — By bus.", "How"],
  ].map(([s, a]) => ({
    q: [`Yuk, lengkapi: ${s}`, `Complete: ${s}`, `完成句子：${s}`], a, x: ["What", "Where", "When", "Who", "How", "Why"].filter((x) => x !== a).slice(0, 3), isi: s.replace("___", a),
    why: { What: ["What = apa (menanyakan benda/nama).", "\"What\" asks about a thing or name.", "What = 什麼（問東西或名字）。"], Where: ["Where = di mana (menanyakan tempat).", "\"Where\" asks about a place.", "Where = 哪裡（問地點）。"], When: ["When = kapan (menanyakan waktu).", "\"When\" asks about time.", "When = 什麼時候（問時間）。"], Who: ["Who = siapa (menanyakan orang).", "\"Who\" asks about a person.", "Who = 誰（問人）。"], How: ["How = bagaimana (cara/keadaan); How old = berapa umur.", "\"How\" asks about the way or how something is; \"How old\" asks about age.", "How = 怎麼樣（問方法或狀態）；How old = 幾歲。"], Why: ["Why = mengapa (menanyakan alasan).", "\"Why\" asks for a reason.", "Why = 為什麼（問原因）。"] }[a],
  })).map((b) => (b.x.length === 3 ? b : b)), 9),

  tGambar(KENDARAAN, kendaraan, 4),
  tArti(KENDARAAN, kendaraan, 3),
  tButir(KENDARAAN, "sedang", [
    ["A ___ flies in the sky.", "plane", ["ship", "bus", "bicycle"], "Pesawat terbang di langit", "A plane flies in the sky", "飛機在天上飛"],
    ["A ___ sails on the sea.", "ship", ["train", "taxi", "truck"], "Kapal berlayar di laut", "A ship sails on the sea", "船在海上航行"],
    ["A ___ runs on rails.", "train", ["boat", "plane", "bicycle"], "Kereta api berjalan di rel", "A train runs on rails", "火車在鐵軌上跑"],
    ["A ___ has two wheels and no engine.", "bicycle", ["car", "bus", "truck"], "Sepeda beroda dua tanpa mesin", "A bicycle has two wheels and no engine", "腳踏車有兩個輪子，沒有引擎"],
    ["A ___ carries many people on the road.", "bus", ["helicopter", "boat", "bicycle"], "Bus mengangkut banyak orang di jalan", "A bus carries many people", "公車在路上載很多人"],
  ].map(([s, a, x, id, en, zh]) => ({ q: [`Yuk, lengkapi: ${s}`, `Complete: ${s}`, `完成句子：${s}`], a, x, isi: s.replace("___", a), why: [`${id} = ${a}.`, `${en}.`, `${zh} = ${a}。`] })), 5),

  tKalimat(GANTI, "sedang", (r) => {
    const [subj, poss, id, en, zh] = r.pick([
      ["I", "my", "aku", "I", "我"], ["You", "your", "kamu", "you", "你"], ["He", "his", "dia (laki-laki)", "he", "他"], ["She", "her", "dia (perempuan)", "she", "她"],
      ["We", "our", "kami", "we", "我們"], ["They", "their", "mereka", "they", "他們"],
    ]);
    const benda = r.pick([["bag", "🎒"], ["book", "📕"], ["cat", "🐱"], ["bike", "🚲"], ["house", "🏠"]]);
    return { s: `${subj} have a ${benda[0]}. It is ___ ${benda[0]}.`.replace(/^(He|She) have/, "$1 has"), a: poss, x: ["my", "your", "his", "her", "our", "their"].filter((x) => x !== poss).slice(0, 3), e: benda[1],
      why: [`Milik ${id} → "${poss}".`, `Something that belongs to "${en}" → "${poss}".`, `屬於${zh}的 → "${poss}"。`] };
  }, 8),
  tKalimat(GANTI, "sulit", (r) => {
    const [kal, a, x, why] = r.pick([
      ["This is Ani. ___ is my sister.", "She", ["He", "They", "Her"], ["Ani perempuan → She.", "Ani is a girl → She.", "Ani 是女生 → She。"]],
      ["This is Budi. ___ is my friend.", "He", ["She", "His", "They"], ["Budi laki-laki → He.", "Budi is a boy → He.", "Budi 是男生 → He。"]],
      ["Dina and I are friends. ___ play together.", "We", ["They", "She", "Our"], ["Dina dan aku = kami → We.", "Dina and I = we.", "Dina 和我 = 我們 → We。"]],
      ["Tom and Tim are twins. ___ are ten.", "They", ["We", "He", "Their"], ["Tom dan Tim = mereka → They.", "Tom and Tim = they.", "Tom 和 Tim = 他們 → They。"]],
      ["The dog is wagging ___ tail.", "its", ["it", "his", "their"], ["Milik hewan/benda → its.", "Something that belongs to an animal → its.", "屬於動物的 → its。"]],
      ["Look at Sara! I like ___ dress.", "her", ["she", "his", "hers"], ["Milik Sara (perempuan) → her.", "It belongs to Sara → her.", "屬於 Sara 的 → her。"]],
    ]);
    return { s: kal, a, x, why };
  }, 6),

  T(KAT, BACA, "sedang", (r, { t }) => {
    const n = r.pick(NAMA), umur = r.int(9, 12), kota = r.pick(KOTA), mk = r.pick(MAKAN), [alat, alatN] = r.pick(ALAT), hb = r.pick(HOBI);
    const teks = [`My name is ${n}. I am ${umur} years old. I live in ${kota}.`, `I go to school ${alat}. My favourite food is ${mk}.`, `In my free time, I like ${hb}.`];
    const jenis = r.int(0, 4);
    const tanya = [
      [`How old is ${n}?`, `${umur} years old`, [`${umur + 1} years old`, `${umur - 1} years old`, `${umur + 2} years old`], [`"I am ${umur} years old."`]],
      [`Where does ${n} live?`, `In ${kota}`, KOTA.filter((k) => k !== kota).slice(0, 3).map((k) => `In ${k}`), [`"I live in ${kota}."`]],
      [`How does ${n} go to school?`, alat, ALAT.filter((a) => a[0] !== alat).slice(0, 3).map((a) => a[0]), [`"I go to school ${alat}."`]],
      [`What is ${n}'s favourite food?`, mk, MAKAN.filter((m) => m !== mk).slice(0, 3), [`"My favourite food is ${mk}."`]],
      [`What does ${n} like to do?`, hb, HOBI.filter((h) => h !== hb).slice(0, 3), [`"In my free time, I like ${hb}."`]],
    ][jenis];
    return {
      pertanyaan: t(`Baca teksnya, lalu jawab: ${tanya[0]}`, `Read the text and answer: ${tanya[0]}`, `閱讀短文後回答：${tanya[0]}`),
      jawaban: tanya[1], salah: tanya[2], visual: { j: "bacaan", baris: teks },
      pembahasan: [t(`Lihat kalimat ${tanya[3][0]}`, `Look at the sentence ${tanya[3][0]}`, `看這一句：${tanya[3][0]}`)],
    };
  }, 12),
];

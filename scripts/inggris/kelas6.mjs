import { W, tGambar, tArti, tDengar, tButir, tKalimat, KAT } from "./lib.mjs";
import { T } from "../soal/lib.mjs";

// Bahasa Inggris kelas 6.
const SUPER = ["Paling (Superlatives)", "Superlatives", "最高級 (Superlatives)"];
const MASA = ["Masa depan (will / going to)", "Future: will / going to", "未來式 (will / going to)"];
const SEHAT = ["Keluhan kesehatan (Health problems)", "Health problems", "身體不舒服 (Health problems)"];
const ARAH = ["Arah dan letak (Directions)", "Directions and places", "方向和位置 (Directions)"];
const SINONIM = ["Sinonim dan antonim (Synonyms)", "Synonyms and antonyms", "同義詞和反義詞 (Synonyms)"];
const WAS = ["was / were, did", "Past: was / were, did", "過去式：was / were、did"];
const CERITA = ["Membaca cerita (Reading)", "Reading: stories", "閱讀故事 (Reading)"];
const MUCH = ["much / many", "much / many", "much / many"];

const SUP = [
  ["The cheetah", "fast", "fastest", "of all animals", "🐆"], ["The blue whale", "big", "biggest", "animal in the world", "🐋"], ["The giraffe", "tall", "tallest", "animal in the zoo", "🦒"],
  ["Mount Everest", "high", "highest", "mountain in the world", "🏔️"], ["Grandpa", "old", "oldest", "person in my family", "👴"], ["The baby", "young", "youngest", "in our house", "👶"],
  ["August", "hot", "hottest", "month here", "☀️"], ["This bag", "heavy", "heaviest", "of the three", "🎒"], ["Lina", "happy", "happiest", "girl at the party", "😀"],
  ["This road", "long", "longest", "in the city", "🛣️"], ["Ani", "short", "shortest", "student in my class", "🧍"],
];

const sakit = W([
  ["headache", "sakit kepala", "頭痛", "🤕"], ["toothache", "sakit gigi", "牙痛", "🦷"], ["stomachache", "sakit perut", "肚子痛", "🤢"], ["fever", "demam", "發燒", "🤒"],
  ["cough", "batuk", "咳嗽", "😷"], ["runny nose", "pilek", "流鼻水", "🤧"], ["sore throat", "sakit tenggorokan", "喉嚨痛", "🗣️"], ["broken arm", "patah tangan", "手臂骨折", "🦾"],
]);

const ARAH_W = W([
  ["turn left", "belok kiri", "左轉", "⬅️"], ["turn right", "belok kanan", "右轉", "➡️"], ["go straight", "jalan lurus", "直走", "⬆️"], ["turn around", "putar balik", "迴轉", "🔄"],
  ["stop", "berhenti", "停下來", "🛑"], ["cross the road", "menyeberang jalan", "過馬路", "🚸"],
]);

const SIN = [
  ["big", "large", "small"], ["small", "little", "big"], ["happy", "glad", "sad"], ["fast", "quick", "slow"], ["begin", "start", "finish"], ["smart", "clever", "stupid"],
  ["pretty", "beautiful", "ugly"], ["easy", "simple", "difficult"], ["rich", "wealthy", "poor"], ["shut", "close", "open"], ["tired", "sleepy", "fresh"], ["near", "close", "far"],
];

const COUNT = [["apples", "🍎"], ["books", "📚"], ["eggs", "🥚"], ["students", "🧒"], ["cars", "🚗"], ["bananas", "🍌"], ["pencils", "✏️"], ["chairs", "🪑"]];
const UNCOUNT = [["water", "💧"], ["sugar", "🍬"], ["milk", "🥛"], ["rice", "🍚"], ["money", "💰"], ["juice", "🧃"], ["time", "⏳"], ["salt", "🧂"]];

const NAMA = ["Rani", "Dimas", "Putri", "Bagas", "Wulan", "Fikri", "Nadia", "Yoga"];
const TEMPAT = [["the beach", "pantai"], ["the zoo", "kebun binatang"], ["the museum", "museum"], ["the mountains", "pegunungan"], ["the lake", "danau"]];
const TEMAN = ["two cousins", "Uncle Joni", "some classmates", "Grandma and Grandpa", "a best friend"];
const KENDARAAN = ["by train", "by bus", "by car", "by boat", "by motorcycle"];
const KEGIATAN = { "the beach": ["built a sandcastle", "swam in the sea", "looked for shells"], "the zoo": ["fed the deer", "saw the elephants", "watched the monkeys"], "the museum": ["saw old coins", "took many photos", "listened to a guide"], "the mountains": ["climbed a hill", "picked strawberries", "had a picnic"], "the lake": ["rode a small boat", "caught some fish", "had a picnic"] };
const JAM = ["four o'clock", "five o'clock", "six o'clock", "seven o'clock"];

export default [
  tKalimat(SUPER, "sedang", (r) => {
    const [s, adj, est, tail, e] = r.pick(SUP);
    const er = est.replace(/est$/, "er");
    return { s: `${s} is the ___ ${tail}.`, a: est, x: [adj, er, `most ${adj}`], e,
      why: [`Paling di antara banyak: the + kata sifat + -est → the ${est}.`, `The most of a group: the + adjective + -est → the ${est}.`, `一群中最…：the + 形容詞 + -est → the ${est}。`] };
  }, 10),
  tButir(SUPER, "sulit", [
    ["good", "the best", ["the goodest", "the better", "the most good"]], ["bad", "the worst", ["the baddest", "the worse", "the most bad"]],
    ["beautiful", "the most beautiful", ["the beautifulest", "the more beautiful", "the beautifullest"]], ["expensive", "the most expensive", ["the expensivest", "the more expensive", "the expensiver"]],
    ["far", "the farthest", ["the farrest", "the farer", "the most far"]],
  ].map(([adj, est, x]) => ({
    q: [`Kalau "paling" (superlative), "${adj}" jadi apa, ya?`, `What is the superlative form of "${adj}"?`, `"${adj}" 的最高級是？`], a: est, x,
    why: est.includes("most") ? [`Kata sifat panjang memakai "the most": ${est}.`, `Long adjectives use "the most": ${est}.`, `較長的形容詞用 "the most"：${est}。`] : [`"${adj}" tidak beraturan: ${est}.`, `"${adj}" is irregular: ${est}.`, `"${adj}" 是不規則的：${est}。`],
  })), 4),

  tKalimat(MASA, "sedang", (r) => {
    const w = r.pick(["Tomorrow", "Next week", "Next Sunday", "Tonight", "Next year"]), s = r.pick(["I", "She", "We", "My father", "They"]);
    const [v, v2, vs, ving] = r.pick([["visit", "visited", "visits", "visiting"], ["buy", "bought", "buys", "buying"], ["play", "played", "plays", "playing"], ["go", "went", "goes", "going"], ["clean", "cleaned", "cleans", "cleaning"]]);
    const obj = { visit: "my grandma", buy: "a new book", play: "chess", go: "to Bali", clean: "the garden" }[v].replace("my grandma", s === "I" ? "my grandma" : "Grandma");
    return { s: `${w}, ${/^(She|We|They)$/.test(s) ? s.toLowerCase() : s} ___ ${obj}.`, a: `will ${v}`, x: [v2, vs, ving],
      why: [`"${w}" = waktu yang akan datang → will + kata kerja dasar: will ${v}.`, `"${w}" is in the future → will + verb: will ${v}.`, `"${w}" 是未來 → will + 原形動詞：will ${v}。`] };
  }, 8),
  tKalimat(MASA, "sulit", (r) => {
    const [s, be] = r.pick([["I", "am"], ["She", "is"], ["We", "are"], ["They", "are"], ["Doni", "is"]]);
    const obj = r.pick(["going to swim this afternoon.", "going to watch a film tonight.", "going to study tomorrow.", "going to visit the zoo on Sunday."]);
    return { s: `${s} ___ ${obj}`, a: be, x: ["am", "is", "are", "will"].filter((x) => x !== be),
      why: [`"going to" memakai am/is/are sesuai subjek: ${s} → ${be}.`, `"going to" needs am/is/are: ${s} → ${be}.`, `"going to" 前面要用 am/is/are：${s} → ${be}。`] };
  }, 5),

  tGambar(SEHAT, sakit, 4),
  tArti(SEHAT, sakit, 3),
  tButir(SEHAT, "sedang", [
    ["I have a toothache. I should go to the ___.", "dentist", ["teacher", "mechanic", "farmer"], "Sakit gigi → ke dokter gigi (dentist)", "A dentist looks after our teeth", "牙痛要看牙醫（dentist）"],
    ["I have a fever. I should ___.", "rest and take medicine", ["play football", "eat ice cream", "swim in the river"], "Demam → istirahat dan minum obat", "With a fever you should rest and take medicine", "發燒要休息、吃藥"],
    ["I have a stomachache. I should not eat ___ food.", "spicy", ["healthy", "soft", "warm"], "Sakit perut → jangan makan makanan pedas", "Spicy food can make a stomachache worse", "肚子痛不要吃辣的食物"],
    ["I have a cough. I should drink warm ___.", "water", ["ice", "soda", "coffee"], "Batuk → minum air hangat", "Warm water is good for a cough", "咳嗽要喝溫水"],
    ["I feel sick. I should see a ___.", "doctor", ["pilot", "singer", "driver"], "Sakit → periksa ke dokter", "When we are sick we see a doctor", "生病要看醫生"],
  ].map(([s, a, x, id, en, zh]) => ({ q: [`Yuk, lengkapi: ${s}`, `Complete: ${s}`, `完成句子：${s}`], a, x, isi: s.replace("___", a), why: [`${id}.`, `${en}.`, `${zh}。`] })), 5),

  tGambar(ARAH, ARAH_W, 3),
  tDengar(ARAH, ARAH_W, 3),
  tKalimat(ARAH, "sedang", (r) => {
    const p = r.pick(["between", "next to", "behind", "in front of"]);
    const [[a, an], [b, bn], [c, cn]] = r.sample([["🏦", "bank"], ["🏫", "school"], ["🏥", "hospital"], ["🏪", "shop"], ["🏠", "house"], ["🌳", "tree"]], 3);
    const ID = { between: "di antara", "next to": "di samping", behind: "di belakang", "in front of": "di depan" };
    const ZH = { between: "在…之間", "next to": "在旁邊", behind: "在後面", "in front of": "在前面" };
    const kal = p === "between" ? `The ${an} is ___ the ${bn} and the ${cn}.` : `The ${an} is ___ the ${bn}.`;
    return { s: kal, a: p, x: ["between", "next to", "behind", "in front of", "under"].filter((x) => x !== p).slice(0, 3), v: { j: "posisi", a, b, c, p },
      why: [`Lihat gambar: ${an} ada ${ID[p]} ${bn} = "${p}".`, `Look at the picture: the ${an} is ${p} the ${bn}${p === "between" ? ` and the ${cn}` : ""}.`, `看圖：${an} ${ZH[p]} = "${p}"。`] };
  }, 8),

  tButir(SINONIM, "sedang", SIN.map(([w, sin, ant], i) => ({
    q: [`Kata apa yang artinya sama dengan "${w}" (sinonim)?`, `Which word means the same as "${w}"?`, `"${w}" 的同義詞是？`], a: sin, x: [ant, SIN[(i + 3) % SIN.length][0], SIN[(i + 7) % SIN.length][2]].filter((x) => x !== sin && x !== w),
    why: [`"${w}" dan "${sin}" artinya sama. "${ant}" justru lawan katanya.`, `"${w}" and "${sin}" mean the same. "${ant}" is the opposite.`, `"${w}" 和 "${sin}" 意思相同；"${ant}" 是反義詞。`],
  })), 6),
  tButir(SINONIM, "sedang", SIN.map(([w, sin, ant], i) => ({
    q: [`Kata apa yang artinya berlawanan dengan "${w}" (antonim)?`, `Which word is the opposite of "${w}"?`, `"${w}" 的反義詞是？`], a: ant, x: [sin, SIN[(i + 5) % SIN.length][1], SIN[(i + 2) % SIN.length][0]].filter((x) => x !== ant && x !== w),
    why: [`"${w}" lawan katanya "${ant}". "${sin}" artinya sama dengan "${w}".`, `The opposite of "${w}" is "${ant}". "${sin}" means the same as "${w}".`, `"${w}" 的反義詞是 "${ant}"；"${sin}" 是同義詞。`],
  })), 6),

  tKalimat(WAS, "sedang", (r) => {
    const [s, be] = r.pick([["I", "was"], ["She", "was"], ["He", "was"], ["We", "were"], ["They", "were"], ["You", "were"], ["My parents", "were"], ["The cat", "was"]]);
    const isi = r.pick(["at home yesterday.", "very tired last night.", "in Bali last month.", "sick two days ago."]);
    return { s: `${s} ___ ${isi}`, a: be, x: [be === "was" ? "were" : "was", "is", "are"],
      why: be === "was" ? [`Lampau, subjek I/he/she/it/tunggal → was.`, `Past, with I/he/she/it or one thing → was.`, `過去式，I/he/she/it 或單數 → was。`] : [`Lampau, subjek you/we/they/jamak → were.`, `Past, with you/we/they or many → were.`, `過去式，you/we/they 或複數 → were。`] };
  }, 6),
  tKalimat(WAS, "sulit", (r) => {
    const [kal, a, x] = r.pick([
      ["___ you go to school yesterday? — Yes, I did.", "Did", ["Do", "Does", "Were"]], ["She ___ not come to the party last night.", "did", ["does", "do", "was"]],
      ["Did he ___ the dishes last night?", "wash", ["washed", "washes", "washing"]], ["___ they at the zoo last Sunday? — Yes, they were.", "Were", ["Was", "Did", "Are"]],
      ["I didn't ___ TV yesterday.", "watch", ["watched", "watches", "watching"]], ["___ your sister at home yesterday? — No, she wasn't.", "Was", ["Were", "Did", "Is"]],
    ]);
    const kerja = /Did .* ___|didn't ___/.test(kal);
    return { s: kal, a, x,
      why: kerja ? ["Sesudah did/didn't, kata kerja kembali ke bentuk dasar.", "After did/didn't the verb goes back to its base form.", "did/didn't 後面的動詞用原形。"] : ["Lampau: did untuk kata kerja, was/were untuk keadaan/tempat.", "Past: \"did\" goes with action verbs, \"was/were\" with states and places.", "過去式：動作用 did，狀態或地點用 was/were。"] };
  }, 6),

  T(KAT, CERITA, "sulit", (r, { t }) => {
    const n = r.pick(NAMA), [tp] = r.pick(TEMPAT), tm = r.pick(TEMAN), kd = r.pick(KENDARAAN), kg = r.pick(KEGIATAN[tp]), jam = r.pick(JAM);
    const teks = [`Last Sunday, ${n} went to ${tp} with ${tm}.`, `They went there ${kd}. At ${tp}, they ${kg}.`, `They were very happy. They came home at ${jam}.`];
    const jenis = r.int(0, 4);
    const tanya = [
      [`Where did ${n} go last Sunday?`, `To ${tp}`, TEMPAT.filter((x) => x[0] !== tp).slice(0, 3).map((x) => `To ${x[0]}`), teks[0]],
      [`Who went with ${n}?`, tm, TEMAN.filter((x) => x !== tm).slice(0, 3), teks[0]],
      [`How did they go there?`, kd, KENDARAAN.filter((x) => x !== kd).slice(0, 3), `They went there ${kd}.`],
      [`What time did they come home?`, `At ${jam}`, JAM.filter((x) => x !== jam).map((x) => `At ${x}`), teks[2]],
      [`How did they feel?`, "Very happy", ["Very sad", "Very angry", "Very sick"], "They were very happy."],
    ][jenis];
    return {
      pertanyaan: t(`Baca ceritanya, lalu jawab: ${tanya[0]}`, `Read the story and answer: ${tanya[0]}`, `閱讀故事後回答：${tanya[0]}`),
      jawaban: tanya[1], salah: tanya[2], visual: { j: "bacaan", judul: "A Sunday Trip", baris: teks },
      pembahasan: [t(`Lihat kalimat "${tanya[3]}"`, `Look at the sentence "${tanya[3]}"`, `看這一句："${tanya[3]}"`)],
    };
  }, 12),

  tKalimat(MUCH, "sedang", (r) => {
    const hitung = r.next() < 0.5;
    const [w, e] = r.pick(hitung ? COUNT : UNCOUNT);
    const a = hitung ? "many" : "much";
    return { s: `How ___ ${w} do you have?`, a, x: [hitung ? "much" : "many", "long", "old"], e,
      why: hitung ? [`"${w}" bisa dihitung (jamak) → many.`, `"${w}" can be counted → many.`, `"${w}" 可以數（可數名詞）→ many。`] : [`"${w}" tidak bisa dihitung satu per satu → much.`, `"${w}" cannot be counted one by one → much.`, `"${w}" 不能一個一個數（不可數名詞）→ much。`] };
  }, 10),
];

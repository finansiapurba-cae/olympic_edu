import { W, tGambar, tArti, tInggris, tDengar, tEja, tGanjil, tButir, tKalimat } from "./lib.mjs";

// Bahasa Inggris kelas 1: kosakata dasar bergambar.
const SAPA = ["Sapaan (Greetings)", "Greetings", "打招呼 (Greetings)"];
const WARNA = ["Warna (Colours)", "Colours", "顏色 (Colours)"];
const ANGKA = ["Angka 1–10 (Numbers)", "Numbers 1–10", "數字 1–10 (Numbers)"];
const HEWAN = ["Hewan (Animals)", "Animals", "動物 (Animals)"];
const BUAH = ["Buah (Fruits)", "Fruits", "水果 (Fruits)"];
const KELUARGA = ["Keluarga (Family)", "Family", "家人 (Family)"];
const TUBUH = ["Anggota tubuh (Body parts)", "Body parts", "身體部位 (Body parts)"];
const KELAS = ["Benda di kelas (Classroom things)", "Classroom things", "教室用品 (Classroom things)"];

const warna = W([
  ["red", "merah", "紅色", "🔴"], ["orange", "oranye", "橙色", "🟠"], ["yellow", "kuning", "黃色", "🟡"],
  ["green", "hijau", "綠色", "🟢"], ["blue", "biru", "藍色", "🔵"], ["purple", "ungu", "紫色", "🟣"],
  ["brown", "cokelat", "咖啡色", "🟤"], ["black", "hitam", "黑色", "⚫"], ["white", "putih", "白色", "⚪"],
]);
export const hewan = W([
  ["cat", "kucing", "貓", "🐱"], ["dog", "anjing", "狗", "🐶"], ["chicken", "ayam", "雞", "🐔"], ["fish", "ikan", "魚", "🐟"],
  ["bird", "burung", "鳥", "🐦"], ["elephant", "gajah", "大象", "🐘"], ["monkey", "monyet", "猴子", "🐒"], ["cow", "sapi", "牛", "🐄"],
  ["goat", "kambing", "山羊", "🐐"], ["snake", "ular", "蛇", "🐍"], ["frog", "katak", "青蛙", "🐸"], ["rabbit", "kelinci", "兔子", "🐰"],
  ["duck", "bebek", "鴨子", "🦆"], ["horse", "kuda", "馬", "🐴"], ["tiger", "harimau", "老虎", "🐯"],
]);
export const buah = W([
  ["apple", "apel", "蘋果", "🍎"], ["banana", "pisang", "香蕉", "🍌"], ["orange", "jeruk", "橘子", "🍊"], ["grapes", "anggur", "葡萄", "🍇"],
  ["watermelon", "semangka", "西瓜", "🍉"], ["pineapple", "nanas", "鳳梨", "🍍"], ["mango", "mangga", "芒果", "🥭"], ["strawberry", "stroberi", "草莓", "🍓"],
  ["pear", "pir", "梨子", "🍐"], ["coconut", "kelapa", "椰子", "🥥"], ["cherry", "ceri", "櫻桃", "🍒"], ["lemon", "lemon", "檸檬", "🍋"],
]);
const keluarga = W([
  ["father", "ayah", "爸爸", "👨"], ["mother", "ibu", "媽媽", "👩"], ["brother", "saudara laki-laki", "兄弟", "👦"], ["sister", "saudara perempuan", "姊妹", "👧"],
  ["grandfather", "kakek", "爺爺", "👴"], ["grandmother", "nenek", "奶奶", "👵"], ["baby", "bayi", "嬰兒", "👶"],
]);
const tubuh = W([
  ["eye", "mata", "眼睛", "👁️"], ["ear", "telinga", "耳朵", "👂"], ["nose", "hidung", "鼻子", "👃"], ["mouth", "mulut", "嘴巴", "👄"],
  ["hand", "tangan", "手", "✋"], ["foot", "kaki (telapak)", "腳", "🦶"], ["leg", "kaki", "腿", "🦵"], ["arm", "lengan", "手臂", "💪"],
  ["tooth", "gigi", "牙齒", "🦷"], ["tongue", "lidah", "舌頭", "👅"],
]);
const kelas = W([
  ["pencil", "pensil", "鉛筆", "✏️"], ["pen", "pulpen", "原子筆", "🖊️"], ["ruler", "penggaris", "尺", "📏"], ["book", "buku", "書", "📕"],
  ["bag", "tas", "書包", "🎒"], ["scissors", "gunting", "剪刀", "✂️"], ["crayon", "krayon", "蠟筆", "🖍️"], ["chair", "kursi", "椅子", "🪑"],
  ["clock", "jam dinding", "時鐘", "🕒"], ["computer", "komputer", "電腦", "💻"], ["paper", "kertas", "紙", "📄"],
]);
const ANGKA_KATA = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
const ANGKA_ZH = ["", "一", "二", "三", "四", "五", "六", "七", "八", "九", "十"];
const BENDA_HITUNG = ["🍎", "⭐", "🐟", "🎈", "🌸", "🐤"];

const sapaan = [
  { q: ["Pagi hari kamu bertemu guru. Kamu bilang apa?", "You meet your teacher in the morning. You say ...", "早上遇到老師，你會說 ..."], a: "Good morning", x: ["Good night", "Goodbye", "Thank you"], e: "🌅",
    why: ["Pagi hari = morning, jadi sapaannya \"Good morning\".", "In the morning we say \"Good morning\".", "早上要說 \"Good morning\"（早安）。"] },
  { q: ["Siang hari kamu bertemu teman. Kamu bilang apa?", "You meet a friend in the afternoon. You say ...", "下午遇到朋友，你會說 ..."], a: "Good afternoon", x: ["Good night", "Good morning", "Sorry"], e: "🌤️",
    why: ["Siang/sore hari = afternoon, jadi \"Good afternoon\".", "In the afternoon we say \"Good afternoon\".", "下午要說 \"Good afternoon\"（午安）。"] },
  { q: ["Malam hari kamu datang ke rumah nenek. Kamu bilang apa?", "You visit Grandma in the evening. You say ...", "晚上去奶奶家，見面時你會說 ..."], a: "Good evening", x: ["Good night", "Good morning", "Goodbye"], e: "🌆",
    why: ["Bertemu di malam hari: \"Good evening\". \"Good night\" dipakai saat mau tidur.", "When we meet someone in the evening we say \"Good evening\". \"Good night\" is for bedtime.", "晚上見面說 \"Good evening\"（晚安，見面用）；\"Good night\" 是睡前說的。"] },
  { q: ["Kamu mau tidur. Kamu berkata kepada ibu ...", "You are going to bed. You say to Mum ...", "你要去睡覺了，你對媽媽說 ..."], a: "Good night", x: ["Good morning", "Hello", "Good afternoon"], e: "🛌",
    why: ["Sebelum tidur kita berkata \"Good night\".", "Before we sleep we say \"Good night\".", "睡覺前說 \"Good night\"。"] },
  { q: ["Kamu pulang sekolah dan berpisah dengan teman. Kamu bilang apa?", "School is over and you leave your friend. You say ...", "放學了，和朋友分開時你會說 ..."], a: "Goodbye", x: ["Hello", "Good morning", "Thank you"], e: "👋",
    why: ["Saat berpisah kita berkata \"Goodbye\".", "When we leave we say \"Goodbye\".", "分開時說 \"Goodbye\"（再見）。"] },
  { q: ["Temanmu memberimu hadiah. Kamu bilang apa?", "Your friend gives you a present. You say ...", "朋友送你禮物，你會說 ..."], a: "Thank you", x: ["Sorry", "Goodbye", "Good night"], e: "🎁",
    why: ["Saat menerima sesuatu kita berkata \"Thank you\" (terima kasih).", "When someone gives us something we say \"Thank you\".", "收到東西要說 \"Thank you\"（謝謝）。"] },
  { q: ["Temanmu berkata \"Thank you!\". Kamu jawab apa?", "Your friend says \"Thank you!\". You answer ...", "朋友對你說 \"Thank you!\"，你回答 ..."], a: "You're welcome", x: ["Good morning", "I'm sorry", "Goodbye"], e: "🙂",
    why: ["Jawaban untuk \"Thank you\" adalah \"You're welcome\" (sama-sama).", "We answer \"Thank you\" with \"You're welcome\".", "別人說謝謝，我們回答 \"You're welcome\"（不客氣）。"] },
  { q: ["Kamu tidak sengaja menabrak temanmu. Kamu bilang apa?", "You bump into your friend by accident. You say ...", "你不小心撞到朋友，你會說 ..."], a: "I'm sorry", x: ["Thank you", "Good morning", "You're welcome"], e: "😟",
    why: ["Untuk minta maaf kita berkata \"I'm sorry\".", "To say we feel bad about it, we say \"I'm sorry\".", "道歉要說 \"I'm sorry\"（對不起）。"] },
  { q: ["Kamu berkenalan dengan teman baru. Kamu bilang apa?", "You meet a new friend for the first time. You say ...", "第一次認識新朋友，你會說 ..."], a: "Nice to meet you", x: ["Good night", "I'm sorry", "Goodbye"], e: "🤝",
    why: ["Saat berkenalan: \"Nice to meet you\" (senang bertemu denganmu).", "When we meet someone new we say \"Nice to meet you\".", "認識新朋友時說 \"Nice to meet you\"（很高興認識你）。"] },
  { q: ["Guru bertanya \"How are you?\". Kamu jawab apa?", "Your teacher asks \"How are you?\". You answer ...", "老師問 \"How are you?\"，你回答 ..."], a: "I'm fine, thank you", x: ["My name is Ani", "Goodbye", "I'm seven"], e: "😊",
    why: ["\"How are you?\" menanyakan kabar. Jawabannya \"I'm fine, thank you\" (baik, terima kasih).", "\"How are you?\" asks how you feel, so we say \"I'm fine, thank you\".", "\"How are you?\" 是問你好不好，回答 \"I'm fine, thank you\"（我很好，謝謝）。"] },
  { q: ["Guru bertanya \"What is your name?\". Kamu jawab apa?", "Your teacher asks \"What is your name?\". You answer ...", "老師問 \"What is your name?\"，你回答 ..."], a: "My name is Budi", x: ["I'm fine", "Good night", "I'm sorry"], e: "🧒",
    why: ["\"What is your name?\" menanyakan nama, jadi jawab \"My name is ...\".", "\"What is your name?\" asks your name: \"My name is ...\".", "\"What is your name?\" 是問名字，回答 \"My name is ...\"。"] },
];

const warnaBenda = [
  ["🍌", "banana", "pisang", "香蕉", "yellow"], ["🌿", "leaf", "daun", "葉子", "green"], ["🍓", "strawberry", "stroberi", "草莓", "red"],
  ["🥕", "carrot", "wortel", "紅蘿蔔", "orange"], ["🍆", "eggplant", "terung", "茄子", "purple"], ["🍫", "chocolate", "cokelat batangan", "巧克力", "brown"],
  ["🥛", "milk", "susu", "牛奶", "white"], ["🐜", "ant", "semut", "螞蟻", "black"], ["🌊", "sea", "laut", "大海", "blue"],
];

export default [
  tButir(SAPA, "mudah", sapaan, 11),

  tGambar(WARNA, warna, 3),
  tDengar(WARNA, warna, 3),
  tInggris(WARNA, warna, 3),
  tKalimat(WARNA, "mudah", (r) => {
    const [e, en, id, zh, w] = r.pick(warnaBenda);
    const lain = r.sample(warna.filter((x) => x.en !== w), 3).map((x) => x.en);
    const ww = warna.find((x) => x.en === w);
    return { s: `The ${en} is ___.`, a: w, x: lain, e, why: [`${id[0].toUpperCase() + id.slice(1)} (${en}) berwarna ${ww.id} = ${w}.`, `A ${en} ${e} is ${w}.`, `${zh}（${en}）是${ww.zh}，英文是 ${w}。`] };
  }, 4),

  tButir(ANGKA, "mudah", Array.from({ length: 10 }, (_, i) => {
    const n = i + 1, e = BENDA_HITUNG[i % BENDA_HITUNG.length];
    const x = [n + 1, n - 1, n + 2, n - 2, n + 3].filter((v) => v >= 1 && v <= 12).slice(0, 3).map((v) => ["", ...ANGKA_KATA.slice(1), "eleven", "twelve"][v]);
    return { q: ["Ada berapa, ya? Jawab pakai bahasa Inggris!", "How many are there?", "有幾個？請選出英文。"], a: ANGKA_KATA[n], x, v: { j: "gambar", e: Array(n).fill(e) },
      why: [`Ada ${n}. ${n} = "${ANGKA_KATA[n]}".`, `There are ${n}: "${ANGKA_KATA[n]}".`, `有 ${n} 個，${ANGKA_ZH[n]} = "${ANGKA_KATA[n]}"。`] };
  }), 6),
  tButir(ANGKA, "mudah", Array.from({ length: 10 }, (_, i) => {
    const n = i + 1;
    const x = [n + 1, n - 1, n + 2, n + 3].filter((v) => v >= 1).slice(0, 3).map(String);
    return { q: [`Angka berapakah "${ANGKA_KATA[n]}"?`, `Which number is "${ANGKA_KATA[n]}"?`, `"${ANGKA_KATA[n]}" 是哪個數字？`], a: String(n), x, suara: ANGKA_KATA[n],
      why: [`"${ANGKA_KATA[n]}" = ${n}.`, `"${ANGKA_KATA[n]}" = ${n}.`, `"${ANGKA_KATA[n]}" = ${n}（${ANGKA_ZH[n]}）。`] };
  }), 4),
  tButir(ANGKA, "sedang", Array.from({ length: 8 }, (_, i) => {
    const a = (i % 4) + 1, b = Math.floor(i / 4) + 2, s = a + b;
    const x = [s + 1, s - 1, s + 2].map((v) => ANGKA_KATA[v] ?? "eleven");
    return { q: [`${ANGKA_KATA[a]} + ${ANGKA_KATA[b]} = ...`, `${ANGKA_KATA[a]} + ${ANGKA_KATA[b]} = ...`, `${ANGKA_KATA[a]} + ${ANGKA_KATA[b]} = ？`], a: ANGKA_KATA[s], x,
      why: [`${a} + ${b} = ${s} = "${ANGKA_KATA[s]}".`, `${a} + ${b} = ${s}, which is "${ANGKA_KATA[s]}".`, `${a} + ${b} = ${s}，英文是 "${ANGKA_KATA[s]}"。`] };
  }), 3),

  tGambar(HEWAN, hewan, 4),
  tDengar(HEWAN, hewan, 3),
  tArti(HEWAN, hewan, 3),
  tEja(HEWAN, hewan, 2),

  tGambar(BUAH, buah, 4),
  tDengar(BUAH, buah, 3),
  tInggris(BUAH, buah, 3),
  tGanjil(BUAH, buah, hewan, ["nama buah", "a fruit", "水果"], 2),

  tGambar(KELUARGA, keluarga, 3),
  tArti(KELUARGA, keluarga, 3),
  tButir(KELUARGA, "sedang", [
    { q: ["Ayahnya ayahku itu siapaku, ya?", "My father's father is my ...", "爸爸的爸爸是我的 ..."], a: "grandfather", x: ["brother", "mother", "baby"], e: "👴", why: ["Ayah dari ayah = kakek = grandfather.", "Your father's father is your grandfather.", "爸爸的爸爸是爺爺 = grandfather。"] },
    { q: ["Ibunya ibuku itu siapaku, ya?", "My mother's mother is my ...", "媽媽的媽媽是我的 ..."], a: "grandmother", x: ["sister", "father", "baby"], e: "👵", why: ["Ibu dari ibu = nenek = grandmother.", "Your mother's mother is your grandmother.", "媽媽的媽媽是外婆 = grandmother。"] },
    { q: ["Anak perempuan ayah dan ibuku (bukan aku) itu siapaku, ya?", "My parents' daughter (not me) is my ...", "爸媽的女兒（不是我）是我的 ..."], a: "sister", x: ["brother", "grandfather", "mother"], e: "👧", why: ["Anak perempuan orang tuaku = saudara perempuan = sister.", "A girl with the same parents as you is your sister.", "爸媽的女兒是我的姊妹 = sister。"] },
    { q: ["Anak laki-laki ayah dan ibuku (bukan aku) itu siapaku, ya?", "My parents' son (not me) is my ...", "爸媽的兒子（不是我）是我的 ..."], a: "brother", x: ["sister", "grandmother", "father"], e: "👦", why: ["Anak laki-laki orang tuaku = saudara laki-laki = brother.", "A boy with the same parents as you is your brother.", "爸媽的兒子是我的兄弟 = brother。"] },
  ], 4),

  tGambar(TUBUH, tubuh, 3),
  tDengar(TUBUH, tubuh, 3),
  tButir(TUBUH, "sedang", [
    { q: ["We see with our ___. (Kita melihat dengan ...)", "We see with our ...", "我們用什麼看東西？We see with our ..."], a: "eyes", x: ["ears", "nose", "hands"], e: "👀", why: ["Melihat memakai mata = eyes.", "We see with our eyes.", "我們用眼睛（eyes）看。"] },
    { q: ["We hear with our ___. (Kita mendengar dengan ...)", "We hear with our ...", "我們用什麼聽聲音？We hear with our ..."], a: "ears", x: ["eyes", "mouth", "legs"], e: "🎵", why: ["Mendengar memakai telinga = ears.", "We hear with our ears.", "我們用耳朵（ears）聽。"] },
    { q: ["We smell with our ___. (Kita mencium bau dengan ...)", "We smell with our ...", "我們用什麼聞味道？We smell with our ..."], a: "nose", x: ["ears", "hands", "teeth"], e: "🌷", why: ["Mencium bau memakai hidung = nose.", "We smell with our nose.", "我們用鼻子（nose）聞。"] },
    { q: ["We walk with our ___. (Kita berjalan dengan ...)", "We walk with our ...", "我們用什麼走路？We walk with our ..."], a: "legs", x: ["arms", "eyes", "ears"], e: "🚶", why: ["Berjalan memakai kaki = legs.", "We walk with our legs.", "我們用腿（legs）走路。"] },
    { q: ["We eat with our ___. (Kita makan dengan ...)", "We eat with our ...", "我們用什麼吃東西？We eat with our ..."], a: "mouth", x: ["nose", "ears", "legs"], e: "🍽️", why: ["Makan memakai mulut = mouth.", "We eat with our mouth.", "我們用嘴巴（mouth）吃東西。"] },
  ], 4),

  tGambar(KELAS, kelas, 4),
  tDengar(KELAS, kelas, 3),
  tInggris(KELAS, kelas, 3),
];

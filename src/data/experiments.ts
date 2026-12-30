import type { Kelas, Sains, Teks3 } from "../types";
import { scienceTopics } from "./bank/science";
import { topicLabs } from "./topicLabs";

type Row = [id: string, en: string, zh: string];
/** A thing to test. The note explains results that often surprise children. */
export interface Specimen { emoji: string; name: Teks3; result: number; note?: Teks3 }
export interface Experiment {
  id: string;
  /** which moving picture shows the result */
  scene: "search" | "sort" | "tank" | "cup" | "acid" | "magnet" | "bulb";
  question: Teks3;
  results: { emoji: string; label: Teks3; why: Teks3 }[];
  items: Specimen[];
  /** something a child should know before trying this at home */
  safety?: Teks3;
}

const teks = ([id, en, zh]: Row): Teks3 => ({ id, en, zh });
const side = (emoji: string, label: Row, why: Row) => ({ emoji, label: teks(label), why: teks(why) });
const a = (emoji: string, name: Row, note?: Row): Specimen => ({ emoji, name: teks(name), result: 0, note: note && teks(note) });
const b = (emoji: string, name: Row, note?: Row): Specimen => ({ ...a(emoji, name, note), result: 1 });

/** A classic experiment with things from home, for grades 1–2, 3–4 and 5–6 in every science. */
const experiments: Record<Sains, [Experiment, Experiment, Experiment]> = {
  bio: [{
    id: "hidup", scene: "sort",
    question: teks(["Makhluk hidup atau bukan?", "Living or not living?", "有生命還是沒有生命？"]),
    results: [
      side("🌱", ["Hidup", "Living", "有生命"], ["Ia tumbuh, butuh makanan, dan bernapas.", "It grows, needs food and breathes.", "它會長大、需要養分，也會呼吸。"]),
      side("🪨", ["Tidak hidup", "Not living", "沒有生命"], ["Ia tidak tumbuh dan tidak butuh makanan.", "It does not grow or need food.", "它不會長大，也不需要養分。"])],
    items: [a("🐈", ["Kucing", "Cat", "貓"]), a("🌳", ["Pohon", "Tree", "樹"], ["Pohon tidak berjalan, tetapi tumbuh dan butuh air.", "A tree cannot walk, but it grows and needs water.", "樹不會走路，但會長大，也需要水。"]),
      a("🐌", ["Siput", "Snail", "蝸牛"]), a("🍄", ["Jamur", "Mushroom", "蘑菇"], ["Jamur bukan tumbuhan, tetapi tetap makhluk hidup.", "A mushroom is not a plant, but it is alive.", "蘑菇不是植物，但也是生物。"]), a("🌻", ["Bunga matahari", "Sunflower", "向日葵"]),
      b("🪨", ["Batu", "Stone", "石頭"]), b("🚗", ["Mobil", "Car", "汽車"], ["Mobil bergerak karena mesin. Ia tidak tumbuh.", "A car moves because of its engine. It does not grow.", "汽車靠引擎移動，不會長大。"]),
      b("🤖", ["Robot", "Robot", "機器人"]), b("☁️", ["Awan", "Cloud", "雲"], ["Awan bisa membesar, tetapi hanya kumpulan tetes air.", "A cloud can get bigger, but it is only water drops.", "雲會變大，但只是很多小水滴。"]), b("🧸", ["Boneka beruang", "Teddy bear", "玩具熊"])],
  }, {
    id: "makanan", scene: "sort",
    question: teks(["Apa makanannya?", "What does it eat?", "牠吃什麼？"]),
    results: [
      side("🌿", ["Tumbuhan", "Plants", "植物"], ["Ia herbivora, pemakan tumbuhan.", "It is a herbivore, a plant-eater.", "牠是草食動物，吃植物。"]),
      side("🥩", ["Hewan lain", "Other animals", "其他動物"], ["Ia karnivora, pemakan hewan.", "It is a carnivore, a meat-eater.", "牠是肉食動物，吃動物。"])],
    items: [a("🐄", ["Sapi", "Cow", "牛"]), a("🐘", ["Gajah", "Elephant", "大象"], ["Gajah besar sekali, tetapi hanya makan tumbuhan.", "An elephant is huge but eats only plants.", "大象很大，卻只吃植物。"]),
      a("🦒", ["Jerapah", "Giraffe", "長頸鹿"]), a("🐛", ["Ulat", "Caterpillar", "毛毛蟲"]), a("🐇", ["Kelinci", "Rabbit", "兔子"]),
      b("🦁", ["Singa", "Lion", "獅子"]), b("🦅", ["Elang", "Eagle", "老鷹"]), b("🐍", ["Ular", "Snake", "蛇"], ["Semua ular memakan hewan, telur, atau serangga.", "Every snake eats animals, eggs or insects.", "所有的蛇都吃動物、蛋或昆蟲。"]),
      b("🕷️", ["Laba-laba", "Spider", "蜘蛛"], ["Laba-laba menangkap serangga.", "Spiders catch insects.", "蜘蛛會抓昆蟲。"]), b("🦈", ["Hiu", "Shark", "鯊魚"])],
  }, {
    id: "tulang", scene: "sort",
    question: teks(["Punya tulang belakang?", "Does it have a backbone?", "有脊椎嗎？"]),
    results: [
      side("🦴", ["Punya", "Backbone", "有脊椎"], ["Ia vertebrata, hewan bertulang belakang.", "It is a vertebrate, an animal with a backbone.", "牠是脊椎動物。"]),
      side("🐚", ["Tidak punya", "No backbone", "沒有脊椎"], ["Ia invertebrata, hewan tanpa tulang belakang.", "It is an invertebrate, an animal without a backbone.", "牠是無脊椎動物。"])],
    items: [a("🐍", ["Ular", "Snake", "蛇"], ["Ular sangat lentur karena punya ratusan ruas tulang.", "A snake bends so well because it has hundreds of small bones.", "蛇有好幾百節骨頭，所以很柔軟。"]),
      a("🐸", ["Katak", "Frog", "青蛙"]), a("🐟", ["Ikan", "Fish", "魚"]), a("🦇", ["Kelelawar", "Bat", "蝙蝠"]), a("🐢", ["Kura-kura", "Turtle", "烏龜"], ["Tempurungnya menyatu dengan tulang belakang.", "Its shell is joined to its backbone.", "牠的殼和脊椎連在一起。"]),
      b("🐙", ["Gurita", "Octopus", "章魚"]), b("🦋", ["Kupu-kupu", "Butterfly", "蝴蝶"]), b("🐌", ["Siput", "Snail", "蝸牛"]), b("🦀", ["Kepiting", "Crab", "螃蟹"], ["Bagian kerasnya ada di luar, bukan di dalam.", "Its hard part is outside, not inside.", "硬硬的部分在外面，不在裡面。"]), b("🕷️", ["Laba-laba", "Spider", "蜘蛛"])],
  }],
  kim: [{
    id: "wujud", scene: "sort",
    question: teks(["Padat atau cair?", "Solid or liquid?", "固體還是液體？"]),
    results: [
      side("🧱", ["Padat", "Solid", "固體"], ["Bentuknya tetap di wadah apa pun.", "It keeps its shape in any container.", "放在哪個容器裡，形狀都不變。"]),
      side("💧", ["Cair", "Liquid", "液體"], ["Ia mengalir dan mengikuti bentuk wadah.", "It flows and takes the shape of its container.", "它會流動，形狀跟著容器改變。"])],
    items: [a("🪨", ["Batu", "Stone", "石頭"]), a("🧊", ["Es batu", "Ice cube", "冰塊"], ["Es adalah air yang membeku, jadi padat.", "Ice is frozen water, so it is solid.", "冰是結凍的水，所以是固體。"]), a("🔑", ["Kunci", "Key", "鑰匙"]), a("🪵", ["Kayu", "Wood", "木頭"]), a("🍪", ["Biskuit", "Biscuit", "餅乾"]),
      b("🥛", ["Susu", "Milk", "牛奶"]), b("🍯", ["Madu", "Honey", "蜂蜜"], ["Madu mengalir pelan, tetapi tetap cair.", "Honey flows slowly, but it is still a liquid.", "蜂蜜流得很慢，但還是液體。"]), b("🧃", ["Jus", "Juice", "果汁"]), b("🌧️", ["Air hujan", "Rain water", "雨水"]), b("🫒", ["Minyak zaitun", "Olive oil", "橄欖油"])],
  }, {
    id: "larut", scene: "cup",
    question: teks(["Larut dalam air?", "Does it dissolve in water?", "會溶在水裡嗎？"]),
    results: [
      side("✨", ["Larut", "Dissolves", "會溶解"], ["Ia menyebar merata sampai tidak terlihat.", "It spreads evenly until you cannot see it.", "它均勻散開，直到看不見。"]),
      side("🪨", ["Tidak larut", "Does not dissolve", "不會溶解"], ["Ia tetap terlihat walau diaduk.", "You still see it after stirring.", "攪拌以後還是看得到。"])],
    items: [a("🧂", ["Garam", "Salt", "鹽"]), a("🍬", ["Permen gula", "Sugar candy", "糖果"]), a("🍯", ["Madu", "Honey", "蜂蜜"]), a("🥄", ["Soda kue", "Baking soda", "小蘇打"]), a("🍭", ["Lolipop", "Lollipop", "棒棒糖"], ["Lama, tetapi gulanya larut juga. Batangnya tidak!", "It takes a while, but the sugar dissolves. The stick does not!", "要等一下，不過糖會溶解，棍子不會！"]),
      b("🏖️", ["Pasir", "Sand", "沙子"]), b("🫒", ["Minyak", "Oil", "油"], ["Minyak mengapung di atas air dan tidak bercampur.", "Oil floats on water and does not mix in.", "油浮在水面上，不會混在一起。"]), b("🍃", ["Daun", "Leaf", "葉子"]), b("🪙", ["Koin", "Coin", "硬幣"]), b("🪨", ["Kerikil", "Pebble", "小石頭"])],
  }, {
    id: "asam", scene: "acid",
    question: teks(["Asam atau basa?", "Acid or base?", "酸還是鹼？"]),
    results: [
      side("🩷", ["Asam", "Acid", "酸"], ["Sari kubis ungu menjadi merah muda.", "Purple cabbage juice turns pink.", "紫甘藍汁變成粉紅色。"]),
      side("💚", ["Basa", "Base", "鹼"], ["Sari kubis ungu menjadi biru kehijauan.", "Purple cabbage juice turns blue-green.", "紫甘藍汁變成藍綠色。"])],
    items: [a("🍋", ["Lemon", "Lemon", "檸檬"]), a("🍊", ["Jeruk", "Orange", "橘子"]), a("🍅", ["Tomat", "Tomato", "番茄"], ["Tomat tidak terlalu masam, tetapi pH-nya sekitar 4.", "A tomato is not very sour, but its pH is about 4.", "番茄不太酸，但 pH 值大約是 4。"]), a("🥤", ["Minuman bersoda", "Fizzy drink", "汽水"], ["Karbon dioksida di dalamnya membuatnya asam.", "The carbon dioxide in it makes it acidic.", "裡面的二氧化碳讓它變酸。"]), a("🍇", ["Anggur", "Grapes", "葡萄"]),
      b("🧼", ["Sabun batang", "Bar of soap", "肥皂"]), b("🥄", ["Soda kue", "Baking soda", "小蘇打"]), b("🪥", ["Pasta gigi", "Toothpaste", "牙膏"], ["Kebanyakan pasta gigi sedikit basa untuk melawan asam di mulut.", "Most toothpaste is slightly basic to fight acid in the mouth.", "牙膏大多偏鹼，可以對抗嘴裡的酸。"]),
      b("🥚", ["Putih telur", "Egg white", "蛋白"], ["Jarang ada makanan basa, tetapi putih telur termasuk.", "Few foods are basic, but egg white is.", "鹼性的食物很少，蛋白就是一種。"]), b("💊", ["Obat maag (antasida)", "Antacid tablet", "胃藥（制酸劑）"], ["Antasida menetralkan asam lambung.", "An antacid neutralises stomach acid.", "制酸劑可以中和胃酸。"])],
    safety: teks(["Jangan pernah mencicipi bahan percobaan atau minum obat tanpa orang dewasa.", "Never taste things in an experiment or take medicine without an adult.", "不要嘗實驗材料，也不要自己吃藥，一定要有大人陪。"]),
  }],
  fis: [{
    id: "apung", scene: "tank",
    question: teks(["Mengapung atau tenggelam?", "Float or sink?", "會浮還是會沉？"]),
    results: [
      side("🛟", ["Mengapung", "Floats", "浮起來"], ["Ia lebih ringan daripada air sebanyak ukurannya.", "It is lighter than the same amount of water.", "它比同樣大小的水輕。"]),
      side("⚓", ["Tenggelam", "Sinks", "沉下去"], ["Ia lebih berat daripada air sebanyak ukurannya.", "It is heavier than the same amount of water.", "它比同樣大小的水重。"])],
    items: [a("🍎", ["Apel", "Apple", "蘋果"], ["Seperempat isi apel adalah udara!", "About a quarter of an apple is air!", "蘋果大約四分之一是空氣！"]), a("🪵", ["Kayu", "Wood", "木頭"]), a("🏀", ["Bola", "Ball", "球"]), a("🍃", ["Daun", "Leaf", "葉子"]), a("🧊", ["Es batu", "Ice cube", "冰塊"], ["Air mengembang saat membeku, jadi es lebih ringan.", "Water expands as it freezes, so ice is lighter.", "水結冰時會膨脹，所以冰比較輕。"]),
      b("🪨", ["Batu", "Stone", "石頭"]), b("🔑", ["Kunci", "Key", "鑰匙"]), b("🪙", ["Koin", "Coin", "硬幣"], ["Koin kecil, tetapi logamnya berat.", "A coin is small, but its metal is heavy.", "硬幣很小，但金屬很重。"]), b("🥄", ["Sendok logam", "Metal spoon", "金屬湯匙"]), b("🔩", ["Baut", "Bolt", "螺絲"])],
  }, {
    id: "magnet", scene: "magnet",
    question: teks(["Ditarik magnet?", "Will a magnet pull it?", "會被磁鐵吸住嗎？"]),
    results: [
      side("🧲", ["Ditarik", "Pulled", "會吸住"], ["Ia mengandung besi atau baja.", "It has iron or steel in it.", "裡面有鐵或鋼。"]),
      side("🙅", ["Tidak", "Not pulled", "不會"], ["Tidak ada besi di dalamnya.", "There is no iron in it.", "裡面沒有鐵。"])],
    items: [a("🔩", ["Baut baja", "Steel bolt", "鋼螺絲"]), a("📎", ["Klip kertas", "Paper clip", "迴紋針"]), a("✂️", ["Gunting baja", "Steel scissors", "鋼剪刀"]), a("⛓️", ["Rantai besi", "Iron chain", "鐵鏈"]), a("🥫", ["Kaleng makanan", "Food tin", "罐頭"], ["Kaleng makanan biasanya terbuat dari baja.", "Food tins are usually made of steel.", "罐頭通常是用鋼做的。"]),
      b("✏️", ["Pensil", "Pencil", "鉛筆"]), b("🦆", ["Bebek plastik", "Plastic duck", "塑膠鴨"]), b("👑", ["Mahkota emas", "Gold crown", "金皇冠"], ["Emas adalah logam, tetapi tidak ditarik magnet.", "Gold is a metal, but magnets do not pull it.", "金是金屬，但磁鐵吸不住。"]),
      b("🥤", ["Kaleng aluminium", "Aluminium can", "鋁罐"], ["Aluminium logam juga, tetapi tidak ditarik magnet biasa.", "Aluminium is a metal too, but an ordinary magnet does not pull it.", "鋁也是金屬，但一般磁鐵吸不住。"]), b("🪵", ["Kayu", "Wood", "木頭"])],
  }, {
    id: "hantar", scene: "bulb",
    question: teks(["Lampu akan menyala?", "Will the bulb light up?", "燈泡會亮嗎？"]),
    results: [
      side("💡", ["Menyala", "Lights up", "會亮"], ["Ia konduktor. Listrik bisa lewat.", "It is a conductor. Electricity can pass.", "它是導體，電可以通過。"]),
      side("🌑", ["Tidak", "Stays dark", "不會亮"], ["Ia isolator. Listrik tidak bisa lewat.", "It is an insulator. Electricity cannot pass.", "它是絕緣體，電不能通過。"])],
    items: [a("🔩", ["Baut besi", "Iron bolt", "鐵螺絲"]), a("🪙", ["Koin", "Coin", "硬幣"]), a("🔑", ["Kunci logam", "Metal key", "金屬鑰匙"]), a("🥄", ["Sendok logam", "Metal spoon", "金屬湯匙"]), a("✏️", ["Isi pensil (grafit)", "Pencil lead (graphite)", "鉛筆芯（石墨）"], ["Grafit bukan logam, tetapi menghantarkan listrik.", "Graphite is not a metal, but it conducts.", "石墨不是金屬，卻能導電。"]),
      b("🧤", ["Sarung tangan karet", "Rubber glove", "橡膠手套"]), b("🪵", ["Kayu kering", "Dry wood", "乾木頭"]), b("🦆", ["Bebek plastik", "Plastic duck", "塑膠鴨"]), b("🍶", ["Botol kaca", "Glass bottle", "玻璃瓶"]), b("🧶", ["Benang wol", "Wool", "毛線"])],
    safety: teks(["Hanya pakai baterai kecil. Jangan pernah menyentuh stopkontak.", "Only use a small battery. Never touch a wall socket.", "只能用小電池，絕對不要碰牆上的插座。"]),
  }],
};

/** The classic experiment of this grade. */
export const experimentFor = (subject: Sains, grade: Kelas) => experiments[subject][Math.floor((grade - 1) / 2)];

/** Topics whose own experiment is one of the classics: these really are done with water, a magnet or a battery. */
const klasik: Record<string, [Sains, Kelas]> = {
  "Mixtures and solutions": ["kim", 3],
  "Electric circuits": ["fis", 5],
};

/** The experiment that belongs to a topic. */
export function labFor(subject: Sains, grade: Kelas, topic: string): Experiment {
  if (klasik[topic]) return experimentFor(...klasik[topic]);
  const { question, items } = topicLabs[topic];
  const { concepts } = scienceTopics(subject, grade).find((t) => t.name.en === topic)!;
  return {
    id: topic, scene: "search", question,
    results: concepts.map((c) => ({ emoji: c.emoji, label: c.term, why: c.clue })),
    items,
  };
}

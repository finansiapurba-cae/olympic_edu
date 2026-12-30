import type { Bahasa, Soal } from "../types";
import { translate } from "./bibi";

// Standalone sentences for the first item, when there is no completed work to recall.
const readings: Record<string, string> = {
  "Greetings": "好久不見 · hǎo jiǔ bú jiàn｜好久不見，你好嗎？",
  "Numbers": "百 · bǎi｜一百個氣球。",
  "Family": "表哥 · biǎo gē｜表哥比我大。",
  "Colors": "金色 · jīn sè｜金色的星星。",
  "Animals": "刺蝟 · cì wèi｜刺蝟有很多刺。",
  "My body": "手腕 · shǒu wàn｜手錶戴在手腕上。",
  "Playground toys": "竹蜻蜓 · zhú qīng tíng｜竹蜻蜓飛起來了。",
  "Getting dressed": "圍巾 · wéi jīn｜冬天戴圍巾。",
  "Night sky": "銀河 · yín hé｜夜裡能看見銀河。",
  "Birthday party": "心願 · xīn yuàn｜我許了一個心願。",
  "In the garden": "花苞 · huā bāo｜花苞就要開了。",
  "At school": "走廊 · zǒu láng｜走廊上慢慢走。",
  "Fruit": "楊桃 · yáng táo｜切開的楊桃像星星。",
  "Meals": "甜點 · tián diǎn｜飯後吃甜點。",
  "Weather": "涼爽 · liáng shuǎng｜今天很涼爽。",
  "At home": "陽臺 · yáng tái｜我在陽臺種花。",
  "Actions": "彎腰 · wān yāo｜我彎腰撿球。",
  "Ocean life": "海膽 · hǎi dǎn｜海膽身上有刺。",
  "Kitchen tools": "鍋蓋 · guō gài｜把鍋蓋蓋好。",
  "On the farm": "牧場 · mù chǎng｜牧場裡有羊。",
  "At the playground": "排隊 · pái duì｜大家排隊等著玩。",
  "A day at the zoo": "園長 · yuán zhǎng｜園長介紹小象。",
  "Time": "清晨 · qīng chén｜清晨很安靜。",
  "Getting around": "月臺 · yuè tái｜我們在月臺等車。",
  "Around town": "巷口 · xiàng kǒu｜巷口有一家店。",
  "Measure words": "朵 · duǒ｜一朵白雲。",
  "Feelings": "好奇 · hào qí｜我對星星很好奇。",
  "Seasons": "初夏 · chū xià｜初夏的風很溫暖。",
  "Library visit": "還書 · huán shū｜我去圖書館還書。",
  "Camping out": "營火 · yíng huǒ｜大家圍著營火唱歌。",
  "Town services": "站牌 · zhàn pái｜我們在站牌旁等車。",
  "Baking day": "烤盤 · kǎo pán｜烤盤上有麵包。",
  "At the doctor": "候診 · hòu zhěn｜我在醫院候診。",
  "Daily routines": "鬧鐘 · nào zhōng｜鬧鐘一響，我就起床。",
  "Directions": "東北 · dōng běi｜車站在公園的東北方。",
  "Hobbies": "集郵 · jí yóu｜爺爺喜歡集郵。",
  "Jobs": "木匠 · mù jiàng｜木匠正在做椅子。",
  "Question words": "何時 · hé shí｜我們何時出發？",
  "Nature": "山谷 · shān gǔ｜山谷裡有回音。",
  "Music rehearsal": "合奏 · hé zòu｜我們一起合奏。",
  "Wild weather": "暴雨 · bào yǔ｜昨晚下了一場暴雨。",
  "Sending a parcel": "紙箱 · zhǐ xiāng｜我把書放進紙箱。",
  "Space trip": "星座 · xīng zuò｜夜空中有許多星座。",
  "Sports day": "終點 · zhōng diǎn｜選手跑向終點。",
  "Festivals": "元宵 · yuán xiāo｜元宵節看花燈。",
  "Linking ideas": "即使 · jí shǐ｜即使下雨，我也會去。",
  "Comparisons": "不如 · bù rú｜我的書包不如你的重。",
  "Environment": "節水 · jié shuǐ｜隨手關水龍頭可以節水。",
  "Study skills": "複述 · fù shù｜用自己的話複述故事。",
  "Character traits": "守時 · shǒu shí｜他很守時，從不遲到。",
  "News desk": "頭條 · tóu tiáo｜今天的頭條是比賽結果。",
  "Water journey": "溪流 · xī liú｜溪流從山上流下來。",
  "Planning events": "場地 · chǎng dì｜我們先找合適的場地。",
  "Energy around us": "充電 · chōng diàn｜手電筒需要充電。",
  "Inventor's workshop": "改良 · gǎi liáng｜我們改良了車輪。",
  "Idioms": "全力以赴 · quán lì yǐ fù｜比賽時我們全力以赴。",
  "Reading stories": "伏筆 · fú bǐ｜開頭的信是故事的伏筆。",
  "Science": "摩擦 · mó cá｜雙手摩擦會發熱。",
  "Reasoning": "推論 · tuī lùn｜根據資料作出推論。",
  "Communication": "回應 · huí yìng｜請回應對方的想法。",
  "Figures of speech": "反問 · fǎn wèn｜「誰不愛春天呢？」是反問句。",
  "Class debate": "舉例 · jǔ lì｜請舉例說明你的觀點。",
  "Preserving heritage": "古城 · gǔ chéng｜大家一起保護古城。",
  "Research skills": "查證 · chá zhèng｜分享消息以前要先查證。",
  "Money sense": "零用錢 · líng yòng qián｜我把零用錢存起來。",
  "Digital life": "備份 · bèi fèn｜記得備份你的資料。",
};

export function languageExample(q: Soal, lang: Bahasa) {
  const tr = translate(lang);
  const topic = q.topik.en;
  if (q.mapel === "zh") return tr("Baca per suku kata, lalu cari kata itu dalam kalimat.", "Read one syllable at a time, then find the word in the sentence.", "先一個音節一個音節地讀，再找出句子中的詞。") + "\n" + readings[topic];
  switch(topic) {
    case "am / is / are": return "My twin → she → She is here.\nMy twins → they → They are here.";
    case "have / has": return "Our coach → she → She has a whistle.\nOur coaches → they → They have whistles.";
    case "Pronouns: my, your, his, her": return "I own the raft. → It is my raft.\nYou own the raft. → It is your raft.";
    case "Present continuous": return "Now → She is + drawing.\nShe is drawing a comet right now.";
    case "Simple present": return "Every day → We fold napkins.\nShe folds napkins.  (fold + s)";
    case "Simple past: regular verbs": return "Today I fold a napkin.\nYesterday I folded a napkin.  (fold + ed)";
    case "Simple past: irregular verbs": return "Every day I hide the key.\nYesterday I hid the key.  (hide → hid)";
    case "Past: was / were, did": return "I was at the pond. → Were you at the pond?\nI skated. → Did you skate?";
    case "Future: will / going to": return "Tomorrow → We will paint a mural.\nWe are going to paint a mural.";
    case "Question words": return "I skate at dawn. → When? At dawn.\nI skate at the rink. → Where? At the rink.";
    case "Comparatives": return "Two trails → short + er → The blue trail is shorter than the red trail.";
    case "Superlatives": return "Three trails → short + est → Of all three, the blue trail is the shortest.";
    case "a / an": return "A uniform (y sound) → a uniform.\nAn hour (silent h) → an hour.";
    case "much / many": return "One drop, two drops → How many drops?\nSome ink → How much ink?";
    case "can / can't": return "I know how to skate. → I can skate.\nI don't know how to ski. → I can't ski.";
    case "Plurals": return "One dish → two dishes.\nOne leaf → two leaves.";
    case "Prepositions": case "Directions and places": return "The raft is under the bridge. ↔ The bridge is above the raft.";
    case "Reading: short texts": case "Reading: stories": return "“Pia put a shell in her pocket.”\nWhat did Pia put away? → Find “put” → a shell.";
    case "Ordinal numbers": return "One → first · two → second.\nPia finishes after one runner. She comes second.";
    case "Telling the time": return "3:15 → 15 minutes after 3 → a quarter past three.";
    case "Opposites": case "Synonyms and antonyms": return "Nearly = almost.\nAlways ↔ never.";
    case "Days of the week": case "Months of the year": return "Today → tomorrow → the day after tomorrow.\nTwo steps forward on the calendar.";
  }
}

// Small physical analogies. The learner still has to identify the concept in their own prompt.
export function scienceExample(q: Soal, lang: Bahasa) {
  const tr = translate(lang);
  switch(q.topik.en) {
    case "My senses": case "Healthy habits": case "What food gives us":
      return tr("Suara bel menandakan waktu istirahat. Pikirkan bagaimana tubuhmu menerima kabar itu.", "A bell rings for break. Think about how your body gets that message and what you do next.", "下課鐘響了。想想身體如何收到這個訊息，接下來會做什麼。");
    case "Parts of a plant": case "What living things need": case "How plants make food":
      return tr("Tanaman di jendela condong ke arah yang terang. Kebutuhan apa yang dibantu oleh arah tumbuhnya?", "A plant by a window leans towards the bright side. How might growing that way help it meet a need?", "窗邊的植物向明亮處彎。朝那個方向生長能幫它滿足什麼需要？");
    case "Animal homes": case "Habitats of the world": case "Survival tricks":
      return tr("Telinga rubah gurun yang lebar membantu melepas panas. Hubungkan bagian tubuh dengan tempat tinggalnya.", "A desert fox has large ears that help release heat. Connect its features to the place where it lives.", "沙漠狐狸用大耳朵散熱。把身體特徵與生活環境連起來。");
    case "Life of a butterfly": case "Food chains": case "Food's journey":
      return tr("Biji → tunas → pohon. Untuk memahami urutan, tanya apa yang muncul lebih dulu dan apa yang terjadi sesudahnya.", "Seed → shoot → tree. To follow a sequence, ask what comes first and what happens next.", "種子 → 幼苗 → 樹。看一個過程時，先找起點，再想接下來會發生什麼。");
    case "Body systems": case "Cells and microbes": case "Bones and muscles": case "Breath and blood":
      return tr("Di orkestra, tiap alat punya peran. Bagian tubuh juga bekerja sama. Cari tugas khusus satu bagian.", "In an orchestra, each instrument plays a part. Body parts also work together. Look for one part’s special job.", "樂團中每件樂器各有任務。身體各部分也會合作，找找其中一部分的特別任務。");
    case "How things move": case "Kinds of forces": case "Simple machines": case "Motion and speed": case "Measuring tools":
      return tr("Dua mobil mainan melaju selama lima detik. Yang lebih jauh punya kelajuan rata-rata lebih tinggi. Bandingkan satu hal tiap kali.", "Two toy cars travel for five seconds. The one that goes farther has a higher average speed. Compare one thing at a time.", "兩輛玩具車都走五秒。走得較遠的那輛平均速度較快。一次比較一項條件。");
    case "How sound works": case "Sounds around us":
      return tr("Petik senar. Saat getarannya berhenti, bunyinya ikut hilang. Hubungkan yang bergerak dengan yang terdengar.", "Pluck a string. When its vibration stops, the sound fades. Match the movement to what you hear.", "撥一下琴弦，振動停止，聲音也消失。把動作與聽到的聲音連起來。");
    case "Day and night": case "Earth, Moon and Sun": case "The solar system":
      return tr("Bayangkan lampu menyinari bola. Saat bola berputar, tanda di permukaannya bergantian terang dan gelap.", "Imagine a lamp shining on a ball. As the ball spins, a painted dot moves in and out of the light.", "想像燈照著球。球轉動時，球上的記號會在亮面和暗面之間移動。");
    case "Currents and electromagnets": case "Electric circuits": case "Magic magnets":
      return tr("Bel listrik memakai arus untuk menggerakkan pemukulnya. Telusuri apa yang berubah saat sakelar ditekan.", "An electric bell uses a current to move its striker. Trace what changes when the switch is pressed.", "電鈴用電流帶動敲擊器。想想按下開關後會發生哪些變化。");
    case "Kinds of energy": case "Energy sources": case "Heat on the move":
      return tr("Jalan yang terkena matahari terasa hangat. Cari sumber energi, lalu ikuti ke mana energi berpindah.", "A sunny pavement warms up. Find the energy source, then follow where its energy goes.", "陽光下的路面變暖了。先找能量的來源，再追蹤能量去向。");
    case "Tastes": case "A safe little lab": case "Acids and bases":
      return tr("Label menunjukkan bahan pembersih. Gunakan tulisan dan simbol pada label. Jangan cicipi atau sentuh isinya.", "A label identifies a cleaner. Use the words and symbols on the label. Never taste or touch the contents.", "標籤寫著清潔劑。用文字和符號判斷，不要品嘗或觸摸內容物。");
    case "Atoms and molecules": case "Inside an atom": case "Chemical reactions":
      return tr("Balok yang sama bisa disusun menjadi bentuk berbeda. Bandingkan bagian penyusunnya dengan cara bagian itu tersusun.", "The same building blocks can make different models. Compare the pieces with the way they are arranged.", "同一組積木能拼成不同模型。比較組成的零件與排列方式。");
    case "Water around us": case "Changing states": case "Changes in matter": case "Solids, liquids and gases": case "Gases in the air":
      return tr("Embun muncul di luar botol dingin yang tertutup. Airnya berasal dari udara sekitar. Perhatikan bagian yang berubah.", "Droplets form outside a cold, sealed bottle. The water came from the surrounding air. Look for what changed.", "密封冷水瓶外出現水珠，水來自周圍空氣。找找發生了什麼變化。");
    case "Mixtures and solutions": case "Separating mixtures":
      return tr("Ayakan memisahkan kerikil dari pasir karena ukurannya berbeda. Sifat apa yang membedakan bahan di soalmu?", "A sieve separates pebbles from sand because their sizes differ. Which property distinguishes your materials?", "篩子利用大小差異分開小石子和沙。題目中的材料有什麼性質不同？");
  }
}

/** Use the same thinking skill with words not drawn from this lesson. */
export function vocabularyExample(q: Soal, lang: Bahasa) {
  const tr = translate(lang);
  const question = q.teks.en.pertanyaan;
  const topic = q.topik.en;
  if (/letters backwards/.test(question)) return tr("Baca dari kanan.", "Read from the right.", "從右邊開始讀。") + "\nT O P A E T → T E A P O T → teapot";
  if (/\bNOT\b/.test(question)) return tr("Tiga kata menunjukkan alat. Satu menunjukkan tindakan.", "Three words name tools. One names an action.", "三個詞是工具，一個詞是動作。") + "\nHammer · Saw · Drill · Laugh → laugh";
  if (/spelling/i.test(question)) return tr("Dengarkan dua bagian kata.", "Listen for the two parts.", "聽聽這個字的兩個部分。") + "\ntea + pot → teapot";
  if (/^Numbers/.test(topic)) return "2 tens + 4 ones → 24 → twenty-four.";
  switch (topic) {
    case "Jobs": case "Town services": case "Places in town": return "Who fixes a pipe? → a plumber.\nWhere can a plumber buy tools? → a hardware store.";
    case "Family": return "My mother's sister has a child. → We are cousins.";
    case "Feelings": case "Health problems": case "At the doctor": return "I can't keep my eyes open. → I feel sleepy.";
    case "Rooms in a house": case "Getting dressed": case "Clothes": return "I hang a scarf on a hook.\nWhat do I wear? → the scarf. Where does it hang? → on the hook.";
    case "Transportation": return "It floats and has a sail. → a sailboat.";
    case "Shapes": case "Colours": return "A silver coin → silver is its colour.\nIts shape is round.";
    case "Body parts": return "I bend my arm in the middle. → My elbow bends.";
    case "Weather": case "Wild weather": return "I cannot see far through the mist. → It is misty.";
    case "Animals": case "Ocean life": case "On the farm": return "It has a hard shell and two claws. → a lobster.";
    case "Hobbies and sports": case "Daily activities": return "I put on skates every Saturday. → I go skating on Saturdays.";
    case "Food and drinks": case "Fruits": case "Kitchen tools": case "Baking day": return "I squeeze a lime. → The fruit is a lime. The drink is lime juice.";
    case "Library visit": case "Classroom things": return "I keep drawings in it. → a sketchbook.";
    case "Music rehearsal": case "Birthday party": return "We sing at the same time. → We sing together.";
    case "Energy around us": case "Inventor's workshop": return "A kite rises when the air moves. → The wind lifts it.";
  }
}

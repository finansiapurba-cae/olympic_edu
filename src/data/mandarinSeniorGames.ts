import type { Triple } from "./stories";

export interface SpokenLine { text: string; reading: string }
export interface MeaningLine extends SpokenLine { id: string; en: string }
export function spoken(marked: string): SpokenLine {
  const [text, reading] = marked.split("|");
  return { text, reading };
}
function line(marked: string, id: string, en: string): MeaningLine { return { ...spoken(marked), id, en }; }

export interface TileRound { tiles: SpokenLine[]; meaning: Triple; alternate?: number[] }
function build(parts: string[], id: string, en: string, alternate?: number[]): TileRound {
  const tiles = parts.map(spoken);
  return { tiles, meaning: [id, en, tiles.map(t => t.text).join("") + "。"], alternate };
}
export const mandarinSentences: Record<number, TileRound[]> = {
  7: [
    build(["這是|zhè shì", "一顆|yì kē", "種子|zhǒng zǐ"], "Ini sebutir benih.", "This is a seed."),
    build(["種子|zhǒng zǐ", "開始|kāi shǐ", "發芽|fā yá", "了|le"], "Benih itu mulai bertunas.", "The seed has started to sprout."),
    build(["這棵樹|zhè kē shù", "春天|chūn tiān", "會|huì", "開花|kāi huā"], "Pohon ini berbunga pada musim semi.", "This tree blooms in spring.", [1, 0, 2, 3]),
  ],
  6: [
    build(["我|wǒ", "喜歡|xǐ huān", "安靜的|ān jìng de", "早上|zǎo shàng"], "Aku suka pagi yang tenang.", "I like quiet mornings."),
    build(["現在|xiàn zài", "已經|yǐ jīng", "是|shì", "傍晚|bàng wǎn", "了|le"], "Sekarang sudah menjelang malam.", "It is already early evening."),
    build(["我|wǒ", "晚上|wǎn shàng", "會|huì", "看書|kàn shū"], "Aku membaca buku pada malam hari.", "I read books in the evening.", [1, 0, 2, 3]),
  ],
  9: [
    build(["遠處|yuǎn chù", "有|yǒu", "一座|yí zuò", "高山|gāo shān"], "Di kejauhan ada sebuah gunung tinggi.", "There is a tall mountain in the distance."),
    build(["我們|wǒ men", "走向|zǒu xiàng", "藍色的|lán sè de", "大海|dà hǎi"], "Kami berjalan menuju laut yang biru.", "We walk towards the blue sea."),
    build(["這條|zhè tiáo", "河流|hé liú", "經過|jīng guò", "村子|cūn zi"], "Sungai ini mengalir melewati desa.", "This river flows through the village."),
  ],
  13: [
    build(["蜜蜂|mì fēng", "飛進|fēi jìn", "黃色的|huáng sè de", "花裡|huā lǐ"], "Lebah terbang masuk ke bunga kuning.", "A bee flies into a yellow flower."),
    build(["我|wǒ", "看見|kàn jiàn", "一隻|yì zhī", "蝴蝶|hú dié"], "Aku melihat seekor kupu-kupu.", "I see a butterfly."),
    build(["小小的|xiǎo xiǎo de", "瓢蟲|piáo chóng", "爬上|pá shàng", "葉子|yè zi"], "Kumbang koksi kecil itu merayap naik ke daun.", "The little ladybird climbs onto a leaf."),
  ],
  17: [
    build(["我的|wǒ de", "碗裡|wǎn lǐ", "有|yǒu", "白飯|bái fàn"], "Ada nasi putih di mangkukku.", "There is steamed rice in my bowl."),
    build(["我|wǒ", "用|yòng", "筷子|kuài zi", "吃|chī", "麵條|miàn tiáo"], "Aku makan mi dengan sumpit.", "I eat noodles with chopsticks."),
    build(["她|tā", "喜歡|xǐ huān", "媽媽|mā ma", "包的|bāo de", "水餃|shuǐ jiǎo"], "Dia suka pangsit yang dibuat ibunya.", "She likes the dumplings her mum makes."),
  ],
};

// Each pair replaces one lexical tile while preserving the original construction,
// classifier and any accepted alternative order. Chinese prompts paraphrase the goal.
type WordChange = [word:string, id:string, en:string, goal:string];
type TransferPair = [slot:number, first:WordChange, second:WordChange];
const changes: Record<number, TransferPair[]> = {
  7: [
    [2, ["星星|xīng xīng","Ini sebuah bintang.","This is a star.","介紹眼前那顆在夜空發光的東西。"],["蘋果|píng guǒ","Ini sebuah apel.","This is an apple.","介紹眼前那顆蘋果。"]],
    [0, ["綠豆|lǜ dòu","Kacang hijau mulai bertunas.","The mung beans have started to sprout.","告訴朋友，綠豆剛冒出嫩芽。"],["馬鈴薯|mǎ líng shǔ","Kentang mulai bertunas.","The potatoes have started to sprout.","說說馬鈴薯剛冒芽的變化。"]],
    [1, ["夏天|xià tiān","Pohon ini berbunga pada musim panas.","This tree blooms in summer.","說說這棵樹在夏季會有什麼變化。"],["冬天|dōng tiān","Pohon ini berbunga pada musim dingin.","This tree blooms in winter.","說說這棵樹在冬季會有什麼變化。"]],
  ],
  6: [
    [3, ["晚上|wǎn shàng","Aku suka malam yang tenang.","I like quiet evenings.","說說你喜愛什麼樣的夜晚。"],["教室|jiào shì","Aku suka ruang kelas yang tenang.","I like quiet classrooms.","說說你喜愛什麼樣的教室。"]],
    [3, ["中午|zhōng wǔ","Sekarang sudah tengah hari.","It is already noon.","告訴朋友，時間已經到了正午。"],["半夜|bàn yè","Sekarang sudah tengah malam.","It is already midnight.","告訴朋友，現在已是午夜。"]],
    [3, ["畫畫|huà huà","Aku menggambar pada malam hari.","I draw in the evening.","說說你在夜間畫圖的習慣。"],["散步|sàn bù","Aku berjalan-jalan pada malam hari.","I go for walks in the evening.","說說你在夜間出去走走的習慣。"]],
  ],
  9: [
    [3, ["小橋|xiǎo qiáo","Di kejauhan ada sebuah jembatan kecil.","There is a small bridge in the distance.","介紹遠方那座小橋。"],["高塔|gāo tǎ","Di kejauhan ada sebuah menara tinggi.","There is a tall tower in the distance.","介紹遠方那座高塔。"]],
    [3, ["小屋|xiǎo wū","Kami berjalan menuju pondok biru.","We walk towards the blue cottage.","說說你們正往哪間藍色的小屋走。"],["大門|dà mén","Kami berjalan menuju gerbang biru.","We walk towards the blue gate.","說說你們正往哪扇藍色的大門走。"]],
    [3, ["森林|sēn lín","Sungai ini mengalir melewati hutan.","This river flows through the forest.","說說這條河水經過的那片樹林。"],["城市|chéng shì","Sungai ini mengalir melewati kota.","This river flows through the city.","說說這條河流穿過哪座城市。"]],
  ],
  13: [
    [0, ["蝴蝶|hú dié","Kupu-kupu terbang masuk ke bunga kuning.","A butterfly flies into a yellow flower.","說說蝴蝶飛進哪種顏色的花。"],["小蟲|xiǎo chóng","Serangga kecil terbang masuk ke bunga kuning.","A little insect flies into a yellow flower.","說說小蟲飛進哪種顏色的花。"]],
    [3, ["松鼠|sōng shǔ","Aku melihat seekor tupai.","I see a squirrel.","告訴朋友你見到了一隻松鼠。"],["青蛙|qīng wā","Aku melihat seekor katak.","I see a frog.","告訴朋友你見到了一隻青蛙。"]],
    [1, ["螞蟻|mǎ yǐ","Semut kecil itu merayap naik ke daun.","The little ant climbs onto a leaf.","說說小螞蟻爬到哪裡。"],["蜘蛛|zhī zhū","Laba-laba kecil itu merayap naik ke daun.","The little spider climbs onto a leaf.","說說小蜘蛛爬到哪裡。"]],
  ],
  17: [
    [3, ["麵條|miàn tiáo","Ada mi di mangkukku.","There are noodles in my bowl.","說說你的碗裡裝了哪種麵食。"],["蔬菜|shū cài","Ada sayur di mangkukku.","There are vegetables in my bowl.","說說你的碗裡裝了哪些菜。"]],
    [2, ["叉子|chā zi","Aku makan mi dengan garpu.","I eat noodles with a fork.","說說你用叉子吃的是哪種食物。"],["湯匙|tāng chí","Aku makan mi dengan sendok.","I eat noodles with a spoon.","說說你用湯匙吃的是哪種食物。"]],
    [2, ["爸爸|bà ba","Dia suka pangsit yang dibuat ayahnya.","She likes the dumplings her dad makes.","說說她喜歡吃哪位家人包的餃子。"],["奶奶|nǎi nai","Dia suka pangsit yang dibuat neneknya.","She likes the dumplings her grandma makes.","說說她喜歡吃哪位長輩包的餃子。"]],
  ],
};
export function transferSentence(mission: number, round: number, plays: number): {data:TileRound; goal:string} {
  const original = mandarinSentences[mission][round];
  const [slot, first, second] = changes[mission][round];
  const [word, id, en, goal] = plays % 2 === 0 ? first : second;
  const tiles = original.tiles.map((tile,i)=>i===slot ? spoken(word) : tile);
  return {data:{tiles,meaning:[id,en,tiles.map(tile=>tile.text).join("")+"。"],alternate:original.alternate},goal};
}

export interface ConversationRound { situation: Triple; partner: MeaningLine; reply: MeaningLine; response: MeaningLine }
function chat(situation: Triple, partner: MeaningLine, reply: MeaningLine, response: MeaningLine): ConversationRound {
  return { situation, partner, reply, response };
}
export const mandarinChats: Record<number, ConversationRound[]> = {
  25: [
    chat(["Kamu menunggu di halte untuk berangkat sekolah.", "You are at the bus stop on your way to school.", "你在公車站等車去學校。"],
      line("你怎麼去學校？|nǐ zěn me qù xué xiào", "Bagaimana kamu berangkat ke sekolah?", "How do you get to school?"),
      line("我要搭公車。|wǒ yào dā gōng chē", "Aku mau naik bus.", "I am taking the bus."),
      line("公車來了！|gōng chē lái le", "Busnya datang!", "Here comes the bus!")),
    chat(["Koper berat. Mintalah mobil dengan sopir yang bisa langsung ke hotel.", "Your suitcase is heavy. Ask for a car with a driver to go straight to the hotel.", "行李很重，你想請司機直接載你去飯店。"],
      line("需要幫忙嗎？|xū yào bāng máng ma", "Perlu bantuan?", "Do you need help?"),
      line("請幫我叫計程車。|qǐng bāng wǒ jiào jì chéng chē", "Tolong panggilkan taksi.", "Please call a taxi for me."),
      line("司機快到了。|sī jī kuài dào le", "Sopirnya sebentar lagi tiba.", "The driver is almost here.")),
    chat(["Di stasiun, belilah satu tiket untuk perjalanan di atas rel.", "At the station, buy one ticket for a journey on rails.", "你在車站，要買一張搭火車的票。"],
      line("請問你要買什麼？|qǐng wèn nǐ yào mǎi shén me", "Kamu ingin membeli apa?", "What would you like to buy?"),
      line("請給我一張火車票。|qǐng gěi wǒ yì zhāng huǒ chē piào", "Tolong beri aku satu tiket kereta.", "One train ticket, please."),
      line("這是你的票。|zhè shì nǐ de piào", "Ini tiketmu.", "Here is your ticket.")),
  ],
  12: [
    chat(["Pemandu menunjuk hewan laut yang bercangkang dan bersirip.", "The guide points to a sea animal with a shell and flippers.", "導覽員指著有殼和鰭的動物。"],
      line("你看到了什麼？|nǐ kàn dào le shén me", "Kamu melihat apa?", "What did you see?"),
      line("我看到海龜了。|wǒ kàn dào hǎi guī le", "Aku melihat penyu.", "I saw a sea turtle."),
      line("牠正游向海面。|tā zhèng yóu xiàng hǎi miàn", "Ia sedang berenang menuju permukaan.", "It is swimming up to the surface.")),
    chat(["Temanmu menghitung delapan lengan.", "Your friend counts eight arms.", "朋友數到了八條腕足。"],
      line("那是什麼動物？|nà shì shén me dòng wù", "Itu hewan apa?", "What animal is that?"),
      line("那是一隻章魚。|nà shì yì zhī zhāng yú", "Itu seekor gurita.", "That is an octopus."),
      line("牠躲進石縫了。|tā duǒ jìn shí fèng le", "Ia bersembunyi di celah batu.", "It hid between the rocks.")),
    chat(["Ada hewan bercapit yang berjalan menyamping.", "An animal with claws is walking sideways.", "有隻動物用鉗子夾東西，還橫著走。"],
      line("誰在沙上走？|shéi zài shā shàng zǒu", "Siapa yang berjalan di pasir?", "Who is walking on the sand?"),
      line("是那隻螃蟹。|shì nà zhī páng xiè", "Itu kepiting tadi.", "It is that crab."),
      line("牠走得真快！|tā zǒu de zhēn kuài", "Ia berjalan cepat sekali!", "It walks so fast!")),
  ],
  18: [
    chat(["Kamu ingin air minum yang sudah direbus.", "You want plain drinking water that has been boiled.", "你想喝煮過的水。"],
      line("要喝什麼呢？|yào hē shén me ne", "Mau minum apa?", "What would you like to drink?"),
      line("請給我一杯開水。|qǐng gěi wǒ yì bēi kāi shuǐ", "Tolong beri aku segelas air matang.", "A glass of boiled drinking water, please."),
      line("這杯已經涼了。|zhè bēi yǐ jīng liáng le", "Air ini sudah dingin.", "This glass has cooled down.")),
    chat(["Pilih minuman dari sapi untuk dituang ke sereal.", "Choose a drink from a cow to pour on your cereal.", "你要在麥片裡加從乳牛身上擠出來的飲品。"],
      line("麥片要加什麼？|mài piàn yào jiā shén me", "Apa yang mau kamu tambahkan ke sereal?", "What would you like with your cereal?"),
      line("我要加牛奶。|wǒ yào jiā niú nǎi", "Aku mau menambahkan susu.", "I would like to add milk."),
      line("我幫你倒。|wǒ bāng nǐ dào", "Aku bantu tuangkan.", "I will pour it for you.")),
    chat(["Penjual menawarkan minuman dari buah yang diperas.", "The seller offers a drink made from squeezed fruit.", "店員推薦用水果榨成的飲料。"],
      line("你想試試看嗎？|nǐ xiǎng shì shì kàn ma", "Mau coba?", "Would you like to try it?"),
      line("我想喝果汁。|wǒ xiǎng hē guǒ zhī", "Aku ingin minum jus.", "I would like some juice."),
      line("這是柳橙口味的。|zhè shì liǔ chéng kǒu wèi de", "Ini rasa jeruk.", "This one is orange flavoured.")),
  ],
  23: [
    chat(["Kamu senang karena teman baikmu datang.", "You are happy because your best friend came.", "好朋友來了，你很高興。"],
      line("看到朋友感覺如何？|kàn dào péng yǒu gǎn jué rú hé", "Bagaimana rasanya bertemu teman?", "How does it feel to see your friend?"),
      line("我好開心！|wǒ hǎo kāi xīn", "Aku senang sekali!", "I am so happy!"),
      line("一起去玩吧！|yì qǐ qù wán ba", "Ayo main bersama!", "Let's play together!")),
    chat(["Mainan kesayanganmu hilang. Kamu sedih.", "You lost your favourite toy and feel sad.", "心愛的玩具不見了，你很傷心。"],
      line("你還好嗎？|nǐ hái hǎo ma", "Kamu baik-baik saja?", "Are you all right?"),
      line("我有點難過。|wǒ yǒu diǎn nán guò", "Aku agak sedih.", "I feel a little sad."),
      line("我陪你找找。|wǒ péi nǐ zhǎo zhǎo", "Aku temani kamu mencarinya.", "I'll look for it with you.")),
    chat(["Temanmu mengadakan pesta diam-diam. Kamu sama sekali tidak menyangkanya.", "Your friends planned a secret party. You did not expect it.", "朋友偷偷準備了派對，你完全沒想到。"],
      line("你猜到了嗎？|nǐ cāi dào le ma", "Apakah kamu sudah menebaknya?", "Did you guess?"),
      line("我真驚訝！|wǒ zhēn jīng yà", "Aku terkejut sekali!", "I'm really surprised!"),
      line("我們保密成功了！|wǒ men bǎo mì chéng gōng le", "Kami berhasil merahasiakannya!", "We kept the secret!")),
  ],
  26: [
    chat(["Kamu di bandara dan akan naik kendaraan bersayap ke kota lain.", "You are at the airport to take a winged vehicle to another city.", "你在機場，要搭有翅膀的交通工具去另一個城市。"],
      line("你打算怎麼去？|nǐ dǎ suàn zěn me qù", "Kamu berencana pergi naik apa?", "How are you planning to travel?"),
      line("我要搭飛機。|wǒ yào dā fēi jī", "Aku akan naik pesawat.", "I will take a plane."),
      line("記得帶登機證。|jì de dài dēng jī zhèng", "Ingat bawa pas naik.", "Remember your boarding pass.")),
    chat(["Di festival, kamu ingin terbang sambil berdiri di keranjang.", "At the festival you want to fly while standing in a basket.", "在活動現場，你想站在吊籃裡飛上天空。"],
      line("你想體驗什麼？|nǐ xiǎng tǐ yàn shén me", "Kamu ingin mencoba apa?", "What would you like to try?"),
      line("我想搭熱氣球。|wǒ xiǎng dā rè qì qiú", "Aku ingin naik balon udara.", "I want to ride in a hot-air balloon."),
      line("從上面看風景吧！|cóng shàng miàn kàn fēng jǐng ba", "Ayo lihat pemandangan dari atas!", "Look at the view from up there!")),
    chat(["Di museum antariksa, pilih kendaraan yang meluncur ke luar angkasa.", "At the space museum, choose the vehicle that launches into space.", "你在太空博物館，要選出飛向太空的交通工具。"],
      line("太空人怎麼出發？|tài kōng rén zěn me chū fā", "Bagaimana astronaut berangkat?", "How do astronauts set off?"),
      line("他們搭火箭。|tā men dā huǒ jiàn", "Mereka naik roket.", "They ride in a rocket."),
      line("準備倒數了！|zhǔn bèi dào shǔ le", "Siap hitung mundur!", "Time for the countdown!")),
  ],
};

export interface CaseRound { question: Triple; clues: [MeaningLine, MeaningLine]; answer: string }
function puzzle(question: Triple, first: MeaningLine, second: MeaningLine, answer: string): CaseRound {
  return { question, clues: [first, second], answer };
}
// A second case supplies the unrelated note on each board. Both selected clues must support this case.
export const mandarinCases: Record<number, CaseRound[]> = {
  29: [
    puzzle(["Apa yang dipasang di pintu masuk?", "What goes at the entrance?", "門口要掛什麼？"],
      line("門口需要光。|mén kǒu xū yào guāng", "Pintu masuk membutuhkan cahaya.", "The entrance needs light."),
      line("燈籠可以照亮小路。|dēng lóng kě yǐ zhào liàng xiǎo lù", "Lentera bisa menerangi jalan kecil.", "A lantern can light the path."), "燈籠"),
    puzzle(["Apa yang akan diberikan kepada adik?", "What will the little sister receive?", "妹妹會收到什麼？"],
      line("妹妹收到的是壓歲錢。|mèi mei shōu dào de shì yā suì qián", "Adik mendapat uang Tahun Baru.", "The little sister receives New Year money."),
      line("壓歲錢放在紅包裡。|yā suì qián fàng zài hóng bāo lǐ", "Uang Tahun Baru dimasukkan ke angpau.", "New Year money goes in a red envelope."), "紅包"),
    puzzle(["Apa pertunjukan malam itu?", "What is the evening show?", "晚上的節目是什麼？"],
      line("節目在夜空中。|jié mù zài yè kōng zhōng", "Pertunjukannya ada di langit malam.", "The show is in the night sky."),
      line("煙火在天上開出彩色的花。|yān huǒ zài tiān shàng kāi chū cǎi sè de huā", "Kembang api mekar berwarna-warni di langit.", "Fireworks bloom in colours in the sky."), "煙火"),
  ],
  14: [
    puzzle(["Hewan apa yang menerima keranjang pertama?", "Which animal gets the first basket?", "哪種動物會收到第一個籃子？"],
      line("第一個籃子裡都是竹子。|dì yī ge lán zi lǐ dōu shì zhú zi", "Keranjang pertama penuh bambu.", "The first basket is full of bamboo."),
      line("貓熊每天吃竹子。|māo xióng měi tiān chī zhú zi", "Panda makan bambu setiap hari.", "Pandas eat bamboo every day."), "貓熊"),
    puzzle(["Hewan mana yang meninggalkan jejak di dekat kolam?", "Which animal left tracks by the pool?", "誰在水池旁留下腳印？"],
      line("我在水池旁看見長鼻子。|wǒ zài shuǐ chí páng kàn jiàn cháng bí zi", "Aku melihat belalai panjang di tepi kolam.", "I saw a long trunk beside the pool."),
      line("大象用長鼻子吸水。|dà xiàng yòng cháng bí zi xī shuǐ", "Gajah menyedot air dengan belalainya.", "Elephants draw up water with their trunks."), "大象"),
    puzzle(["Hewan mana yang ada dalam foto?", "Which animal is in the photograph?", "照片裡是哪種動物？"],
      line("照片裡的動物頭旁有長毛。|zhào piàn lǐ de dòng wù tóu páng yǒu cháng máo", "Dalam foto itu terlihat rambut panjang di sekeliling kepala hewan.", "The animal in the photo has long hair around its head."),
      line("這隻獅子有金色的鬃毛。|zhè zhī shī zi yǒu jīn sè de zōng máo", "Singa ini memiliki surai emas.", "This lion has a golden mane."), "獅子"),
  ],
  19: [
    puzzle(["Camilan mana yang harus diantar ke pesta?", "Which treat should go to the party?", "哪種點心要送去派對？"],
      line("客人要能插蠟燭的點心。|kè rén yào néng chā là zhú de diǎn xīn", "Pelanggan ingin camilan yang bisa dipasangi lilin.", "The customer wants a treat that can hold candles."),
      line("蛋糕上留了放蠟燭的位置。|dàn gāo shàng liú le fàng là zhú de wèi zhì", "Ada tempat untuk lilin di atas kue.", "There is space for candles on top of the cake."), "蛋糕"),
    puzzle(["Camilan mana yang harus diambil paling akhir?", "Which treat should you collect last?", "哪種點心要最後才拿？"],
      line("容易融化的要最後拿。|róng yì róng huà de yào zuì hòu ná", "Ambil yang mudah meleleh paling akhir.", "Pick up the treat that melts easily last."),
      line("冰淇淋離開冰箱就會變軟。|bīng qí lín lí kāi bīng xiāng jiù huì biàn ruǎn", "Es krim menjadi lunak setelah keluar dari lemari es.", "Ice cream starts to soften outside the freezer."), "冰淇淋"),
    puzzle(["Apa yang dipesan berdasarkan gambar ini?", "What did the customer order from the sketch?", "客人的圖畫代表哪種點心？"],
      line("訂單上畫了一個圓圈。|dìng dān shàng huà le yí ge yuán quān", "Gambar pada pesanan berbentuk cincin.", "The order shows a ring shape."),
      line("甜甜圈的中間有一個洞。|tián tián quān de zhōng jiān yǒu yí ge dòng", "Ada lubang di tengah donat.", "A doughnut has a hole in the middle."), "甜甜圈"),
  ],
  27: [
    puzzle(["Perahu mana yang menunggu angin?", "Which boat is waiting for wind?", "哪艘船正在等風？"],
      line("船長要等風吹起白布。|chuán zhǎng yào děng fēng chuī qǐ bái bù", "Nakhoda menunggu angin meniup kain putih.", "The captain is waiting for wind to fill the white cloth."),
      line("帆船靠風推動船帆。|fān chuán kào fēng tuī dòng chuán fán", "Perahu layar memanfaatkan angin yang mendorong layarnya.", "A sailboat uses wind pushing on its sail."), "帆船"),
    puzzle(["Apa yang harus dinaiki oleh rombongan pelancong?", "What should the tour group board?", "旅行團要搭什麼？"],
      line("旅行團要找三號碼頭的船。|lǚ xíng tuán yào zhǎo sān hào mǎ tóu de chuán", "Rombongan mencari kapal di dermaga nomor tiga.", "The group needs the boat at pier three."),
      line("輪船停在三號碼頭。|lún chuán tíng zài sān hào mǎ tóu", "Kapal penumpang itu berhenti di dermaga tiga.", "The passenger ship is at pier three."), "輪船"),
    puzzle(["Kendaraan mana yang akan mengamati dasar laut?", "Which vessel will explore the sea floor?", "要用什麼探索海底？"],
      line("研究員要到水面下觀察。|yán jiù yuán yào dào shuǐ miàn xià guān chá", "Peneliti ingin mengamati dari bawah permukaan air.", "The researcher wants to observe from below the surface."),
      line("潛水艇可以在水下航行。|qián shuǐ tǐng kě yǐ zài shuǐ xià háng xíng", "Kapal selam dapat melaju di bawah air.", "A submarine travels underwater."), "潛水艇"),
  ],
  28: [
    puzzle(["Lampu apa yang digambar di bagian paling atas?", "Which light is drawn at the top?", "圖上最上面是哪一盞燈？"],
      line("圖上最上面的燈像草莓。|tú shàng zuì shàng miàn de dēng xiàng cǎo méi", "Warna lampu paling atas pada gambar seperti stroberi.", "The light at the top of the picture is the colour of a strawberry."),
      line("草莓的顏色和紅燈一樣。|cǎo méi de yán sè hé hóng dēng yí yàng", "Stroberi sewarna dengan lampu merah.", "A strawberry is the same colour as a red light."), "紅燈"),
    puzzle(["Lampu apa yang berkedip dalam cerita Bibi?", "Which light flashes in Bibi's story?", "故事裡哪盞燈在閃？"],
      line("閃爍的燈像檸檬。|shǎn shuò de dēng xiàng níng méng", "Warna lampu yang berkedip seperti lemon.", "The flashing light is the colour of a lemon."),
      line("黃燈和檸檬的顏色相同。|huáng dēng hé níng méng de yán sè xiāng tóng", "Lampu kuning dan lemon memiliki warna yang sama.", "A yellow light and a lemon are the same colour."), "黃燈"),
    puzzle(["Lampu apa yang perlu diwarnai di gambar terakhir?", "Which light belongs in the last picture?", "最後一張圖要畫哪盞燈？"],
      line("最後一張圖要用葉子的顏色。|zuì hòu yì zhāng tú yào yòng yè zi de yán sè", "Gambar terakhir memakai warna daun.", "The last picture needs the colour of the leaves."),
      line("這片葉子和綠燈一樣綠。|zhè piàn yè zi hé lǜ dēng yí yàng lǜ", "Daun ini berwarna hijau seperti lampu hijau.", "This leaf is as green as a green light."), "綠燈"),
  ],
};

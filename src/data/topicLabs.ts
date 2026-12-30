import type { Teks3 } from "../types";

// One experiment for every science topic. The five ideas of a topic (src/data/bank/science) are the possible
// results, and each row is something to test: emoji | Indonesian | English | Chinese | number of the idea.
export interface TopicLab {
  question: Teks3;
  items: { emoji: string; name: Teks3; result: number }[];
}
export const topicLabs: Record<string, TopicLab> = {};

function lab(topic: string, question: string, rows: string) {
  const [id, en, zh] = question.split("|");
  topicLabs[topic] = {
    question: { id, en, zh },
    items: rows.trim().split("\n").map((row) => {
      const [emoji, a, b, c, result] = row.trim().split("|");
      return { emoji, name: { id: a, en: b, zh: c }, result: Number(result) };
    }),
  };
}

// ---------- Biology ----------
lab("My senses", "Bagian tubuh mana yang menangkapnya?|Which part of the body notices it?|身體的哪個部位會察覺到？", `
🌈|Warna pelangi|The colours of a rainbow|彩虹的顏色|0
💡|Lampu yang berkedip|A blinking light|一閃一閃的燈|0
🔔|Bunyi bel sekolah|The school bell ringing|學校的鐘聲|1
🎵|Lagu dari radio|A song on the radio|收音機裡的歌|1
🌹|Wangi bunga mawar|The scent of a rose|玫瑰花的香味|2
🧅|Bau bawang goreng|The smell of fried onions|炒洋蔥的味道|2
🍬|Manisnya permen|The sweetness of candy|糖果的甜味|3
🍋|Asamnya jeruk nipis|The sourness of a lime|檸檬的酸味|3
🧊|Dinginnya es|The cold of ice|冰塊的冰涼|4
🧸|Lembutnya boneka|The softness of a teddy|玩具熊的柔軟|4`);
lab("Parts of a plant", "Ini bagian tumbuhan yang mana?|Which part of the plant is it?|這是植物的哪個部位？", `
🥕|Wortel yang kita makan|The carrot we eat|我們吃的紅蘿蔔|0
🍠|Ubi jalar|A sweet potato|地瓜|0
🎋|Tebu|Sugar cane|甘蔗|1
🥬|Bayam|Spinach|菠菜|2
🍵|Teh hijau|Green tea|綠茶|2
🌹|Mawar merah|A red rose|紅玫瑰|3
🌷|Tulip|A tulip|鬱金香|3
🌽|Jagung pipil|Kernels of corn|玉米粒|4
🥜|Kacang tanah|A peanut|花生|4`);
lab("Animal homes", "Siapa tinggal di mana? Cari rumahnya!|Where does it live? Find its home!|牠住在哪裡？找找牠的家！", `
🐦|Burung pipit|A sparrow|麻雀|0
🐤|Anak burung|A baby bird|小小鳥|0
🐝|Lebah madu|A honeybee|蜜蜂|1
🕷️|Laba-laba kebun|A garden spider|花園裡的蜘蛛|2
🐰|Kelinci liar|A wild rabbit|野兔|3
🦔|Tikus tanah|A mole|鼴鼠|3
🐟|Ikan badut|A clownfish|小丑魚|4
🦐|Udang laut kecil|A small sea shrimp|海裡的小蝦|4`);
lab("How animals move", "Bagaimana ia bergerak?|How does it move?|牠怎麼移動？", `
🦅|Elang|An eagle|老鷹|0
🦋|Kupu-kupu|A butterfly|蝴蝶|0
🐬|Lumba-lumba|A dolphin|海豚|1
🐠|Ikan hias|A pet fish|觀賞魚|1
🦘|Kanguru|A kangaroo|袋鼠|2
🦗|Belalang|A grasshopper|蚱蜢|2
🐍|Ular sawah|A field snake|田裡的蛇|3
🐆|Cheetah|A cheetah|獵豹|4
🐕|Anjing yang mengejar bola|A dog chasing a ball|追球的狗|4`);
lab("What living things need", "Ini memenuhi kebutuhan yang mana?|Which need does it meet?|這能滿足哪一種需要？", `
🤿|Tabung selam|A diver’s tank|潛水員的氣瓶|0
🪟|Jendela yang dibuka|An open window|打開的窗戶|0
🥤|Minum saat haus|A drink when you are thirsty|口渴時喝的飲料|1
🚿|Menyiram tanaman|Watering a plant|盆栽乾了，幫它澆一澆|1
🥕|Wortel untuk kelinci|A carrot for a rabbit|給兔子的紅蘿蔔|2
🍌|Pisang untuk monyet|A banana for a monkey|給猴子的香蕉|2
🌻|Bunga yang menghadap matahari|A flower turning to the sun|朝著太陽的花|3
🪺|Sarang burung|A bird’s nest|鳥巢|4
🐌|Cangkang siput|A snail’s shell|蝸牛的殼|4`);
lab("Healthy habits", "Kebiasaan mana yang membantu?|Which habit helps here?|哪個好習慣能幫上忙？", `
🦠|Tangan penuh kuman|Germs on your hands|手上有細菌|0
🐾|Habis bermain dengan kucing|After playing with a cat|和貓玩過以後|0
🍭|Gigi lengket karena permen|Teeth sticky from candy|牙齒沾滿糖果|1
🥱|Mengantuk di kelas|Sleepy in class|上課打瞌睡|2
🛋️|Seharian duduk terus|Sitting still all day|整天坐著不動|3
💪|Ingin otot lebih kuat|Wanting stronger muscles|想要更強壯的肌肉|3
🥕|Tubuh butuh vitamin dan serat|The body needs vitamins and fibre|身體需要維生素和纖維|4`);
lab("Life of a butterfly", "Tahap yang mana ini?|Which stage is this?|這是哪一個階段？", `
🔎|Bintik kecil di bawah daun|A tiny dot under a leaf|葉子下的小圓點|0
🍃|Daun yang bolong dimakan|A leaf full of bite holes|被咬出洞的葉子|1
🐛|Badan yang panjang dan berbulu|A long, bristly body|長長有毛的身體|1
🌿|Kantong yang menggantung diam|A case hanging very still|靜靜掛著的外殼|2
🌸|Mengisap nektar bunga|Sipping nectar from a flower|吸花蜜|3
🪽|Sayap yang baru mengering|Wings drying for the first time|剛晾乾的翅膀|3
✨|Seluruh perubahan dari awal sampai akhir|The whole change from start to finish|從頭到尾的整個變化|4`);
lab("What food gives us", "Paling banyak mengandung apa?|What does it have the most of?|裡面最多的是什麼？", `
🍚|Nasi putih|White rice|白飯|0
🍝|Mi|Noodles|麵條|0
🥔|Kentang rebus|Boiled potato|水煮馬鈴薯|0
🍗|Dada ayam|Chicken breast|雞胸肉|1
🫘|Tempe|Tempeh|天貝|1
🍓|Stroberi|Strawberries|草莓|2
🥭|Mangga|Mango|芒果|2
🧀|Keju|Cheese|起司|3
🧈|Mentega|Butter|奶油|4
🍳|Minyak goreng|Cooking oil|食用油|4`);
lab("Animal groups", "Masuk kelompok mana?|Which group does it belong to?|牠屬於哪一類？", `
🐬|Lumba-lumba|A dolphin|海豚|0
🦇|Kelelawar|A bat|蝙蝠|0
🐈|Kucing|A cat|貓|0
🦆|Bebek|A duck|鴨子|1
🐧|Pinguin|A penguin|企鵝|1
🦈|Hiu|A shark|鯊魚|2
🐢|Kura-kura|A turtle|烏龜|3
🐍|Ular|A snake|蛇|3
🐸|Katak|A frog|青蛙|4`);
lab("Bones and muscles", "Bagian tubuh mana yang bekerja?|Which part is at work?|是身體的哪個部分在工作？", `
🧠|Melindungi otak|Protecting the brain|保護大腦|0
⛑️|Bagian yang ditutup helm|The part a helmet covers|安全帽保護的地方|0
🫁|Melindungi paru-paru|Protecting the lungs|保護肺|1
🧍|Membuat badan berdiri tegak|Holding the body upright|讓身體站直|2
🙇|Membungkuk mengambil pensil|Bending down for a pencil|彎腰撿鉛筆|2
🚪|Lutut yang menekuk|A bending knee|彎曲的膝蓋|3
🏋️|Mengangkat tas berat|Lifting a heavy bag|提起很重的書包|4
😁|Menarik bibir saat tersenyum|Pulling the lips into a smile|微笑時拉動嘴唇|4`);
lab("Food's journey", "Di mana ini terjadi?|Where does this happen?|這件事在哪裡發生？", `
🦷|Roti dikunyah halus|Bread is chewed|麵包被嚼碎|0
💧|Makanan bercampur air liur|Food mixes with saliva|食物和口水混合|0
🎢|Makanan didorong turun|Food is pushed down|食物被往下推|1
🌀|Makanan diaduk dengan asam|Food is churned with acid|食物和酸液攪拌|2
🩸|Sari makanan masuk ke darah|Nutrients pass into the blood|養分進入血液|3
💦|Air dari sisa makanan diserap|Water is taken from the leftovers|吸收剩餘食物的水分|4`);
lab("Habitats of the world", "Ia tinggal di habitat mana?|Which habitat is its home?|牠住在哪一種棲地？", `
🐪|Unta|A camel|駱駝|0
🌵|Kaktus|A cactus|仙人掌|0
🦧|Orang utan|An orangutan|紅毛猩猩|1
🦜|Burung beo liar|A wild parrot|野生鸚鵡|1
🐋|Paus|A whale|鯨魚|2
🐙|Gurita|An octopus|章魚|2
🐧|Pinguin kaisar|An emperor penguin|皇帝企鵝|3
🐻‍❄️|Beruang putih|A white bear|白熊|3
🦒|Jerapah|A giraffe|長頸鹿|4
🦁|Singa|A lion|獅子|4`);
lab("Breath and blood", "Bagian mana yang bertugas?|Which part does this job?|是哪個部位的工作？", `
🌬️|Mengambil oksigen dari udara|Taking oxygen from the air|從空氣中取得氧氣|0
💗|Memompa darah ke seluruh badan|Pumping blood around the body|把血送到全身|1
🥁|Denyut yang terasa di dada|The beat you feel in your chest|胸口感覺到的跳動|1
📦|Mengantar oksigen|Carrying oxygen|運送氧氣|2
🔴|Memberi darah warna merah|Giving blood its red colour|讓血液看起來是紅色|2
🗺️|Jalan yang dilewati darah|The routes blood travels along|血液走的路線|3
⬇️|Turun saat kita menarik napas|Moving down as we breathe in|吸氣時往下移動|4`);
lab("Food chains", "Apa perannya di alam?|What is its role in nature?|它在自然界扮演什麼角色？", `
🌿|Rumput|Grass|草|0
🌳|Pohon mangga|A mango tree|芒果樹|0
🐇|Kelinci|A rabbit|兔子|1
🐘|Gajah|An elephant|大象|1
🦅|Elang|An eagle|老鷹|2
🐊|Buaya|A crocodile|鱷魚|2
🐔|Ayam|A chicken|雞|3
🐖|Babi|A pig|豬|3
🍄|Jamur di kayu lapuk|Mushrooms on rotten wood|朽木上的蘑菇|4
🪱|Cacing tanah|An earthworm|蚯蚓|4`);
lab("How plants make food", "Apa yang dicari atau dibuat tumbuhan di sini?|What is at work here?|這裡是什麼在作用？", `
🍃|Warna hijau pada daun|The green in a leaf|葉子的綠色|0
😮‍💨|Udara yang kita embuskan, diserap daun|The gas we breathe out, taken in by leaves|我們吐出、被葉子吸收的氣體|1
🫧|Gelembung dari tanaman air di bawah cahaya|Bubbles from a water plant in the light|水草照光時冒出的氣泡|2
🤿|Gas dari tumbuhan yang kita hirup|The gas from plants that we breathe in|植物放出、我們吸入的氣體|2
🍇|Gula yang membuat buah manis|The sugar that makes fruit sweet|讓水果變甜的糖|3
🔬|Lubang kecil di bawah daun|Tiny holes under a leaf|葉子背面的小孔|4`);
lab("Cells and microbes", "Apa yang terlihat di mikroskop?|What is under the microscope?|顯微鏡下看到的是什麼？", `
🧅|Kotak-kotak kecil pada kulit bawang|Tiny boxes in onion skin|洋蔥皮上的小格子|0
🎯|Titik pengatur di tengahnya|The control dot in the middle|中間負責控制的小點|1
🥛|Yang mengubah susu jadi yoghurt|What turns milk into yoghurt|讓牛奶變成優格的東西|2
🤧|Penyebab flu|The cause of flu|流感的原因|3
🍞|Bercak berbulu di roti lama|Fuzzy spots on old bread|舊麵包上的毛毛斑點|4
🍄|Ragi untuk membuat roti|Yeast for making bread|做麵包用的酵母|4`);
lab("Survival tricks", "Cara bertahan mana yang dipakai?|Which trick is it using?|牠用了哪一招？", `
🦎|Bunglon berwarna seperti daun|A chameleon the colour of leaves|和葉子同色的變色龍|0
🐻|Beruang tidur sepanjang musim dingin|A bear asleep all winter|睡了整個冬天的熊|1
🦢|Burung terbang ke negeri yang hangat|Birds flying to a warmer country|飛往溫暖地方的鳥|2
🐋|Paus berenang jauh untuk melahirkan|Whales swimming far to give birth|游很遠去生寶寶的鯨魚|2
🪰|Lalat belang yang mirip lebah|A striped fly that looks like a bee|長得像蜜蜂的條紋蒼蠅|3
🦇|Kelelawar mencari makan saat gelap|A bat hunting in the dark|在黑暗中找食物的蝙蝠|4
🦉|Burung hantu tidur di siang hari|An owl asleep in the daytime|白天睡覺的貓頭鷹|4`);
lab("Body systems", "Sistem mana yang bekerja?|Which system is at work?|是哪個系統在工作？", `
🔥|Menarik tangan dari panci panas|Pulling your hand off a hot pan|手碰到熱鍋馬上縮回|0
💭|Mengingat nama teman|Remembering a friend’s name|記住朋友的名字|0
❤️|Jantung berdebar setelah berlari|A pounding heart after a run|跑步後心跳加快|1
🍚|Mengolah nasi menjadi tenaga|Turning rice into energy|把米飯變成能量|2
🎈|Meniup balon|Blowing up a balloon|吹氣球|3
😮‍💨|Terengah setelah naik tangga|Out of breath after the stairs|爬樓梯後喘氣|3
💧|Membuang air yang berlebih|Getting rid of extra water|排出多餘的水分|4`);

// ---------- Chemistry ----------
lab("What is it made of?", "Terbuat dari apa?|What is it made of?|這是用什麼做的？", `
🪑|Bangku taman|A park bench|公園長椅|0
🥢|Sumpit|Chopsticks|筷子|0
🍶|Botol sirup bening|A clear syrup bottle|透明的糖漿瓶|1
👓|Lensa kacamata lama|The lens of old glasses|老眼鏡的鏡片|1
🔑|Kunci|A key|鑰匙|2
🥄|Sendok makan|A soup spoon|湯匙|2
📖|Buku tulis|A notebook|筆記本|3
📚|Halaman buku|The pages of a book|書頁|3
🪥|Gagang sikat gigi|A toothbrush handle|牙刷柄|4
🧱|Balok mainan warna-warni|Colourful toy bricks|彩色積木|4`);
lab("Touch and feel", "Bagaimana rasanya saat disentuh?|How does it feel?|摸起來怎麼樣？", `
🪙|Koin|A coin|銅板|0
🥥|Batok kelapa|A coconut shell|椰子殼|0
☁️|Kapas|Cotton wool|棉花|1
🐇|Bulu kelinci|A rabbit’s fur|兔子的毛|1
🍍|Kulit nanas|Pineapple skin|鳳梨皮|2
🏖️|Kertas amplas|Sandpaper|砂紙|2
🍽️|Piring porselen|A china plate|瓷盤|3
🪀|Karet gelang|A rubber band|橡皮筋|4`);
lab("Tastes", "Rasanya apa, ya?|What does it taste like?|嘗起來是什麼味道？", `
🍬|Permen|Candy|糖果|0
🍌|Pisang matang|A ripe banana|成熟的香蕉|0
🍟|Keripik kentang|Potato crisps|洋芋片|1
🌊|Air laut|Sea water|海水|1
🍋|Jeruk nipis|A lime|萊姆|2
🥒|Acar|Pickles|醃黃瓜|2
☕|Kopi hitam tanpa gula|Black coffee without sugar|不加糖的黑咖啡|3
🍫|Cokelat hitam tanpa gula|Dark chocolate without sugar|不加糖的黑巧克力|3
🍜|Kaldu ayam|Chicken broth|雞湯|4`);
lab("Choosing materials", "Bahannya harus bersifat apa?|What must the material be like?|材料需要什麼特性？", `
☂️|Payung|An umbrella|雨傘|0
👢|Sepatu bot hujan|Rain boots|雨鞋|0
🪟|Kaca jendela|A window pane|窗戶|1
🤿|Kacamata selam|A diving mask|潛水面鏡|1
🧻|Tisu dapur|Kitchen paper|廚房紙巾|2
🧼|Handuk|A towel|毛巾|2
🌉|Tiang jembatan|A bridge pillar|橋墩|3
🍳|Gagang panci|A pan handle|鍋子的把手|4
🧥|Jaket musim dingin|A winter jacket|冬天的外套|4`);
lab("Water around us", "Air sedang berwujud apa?|What form is the water in?|水變成什麼樣子了？", `
🥤|Balok dingin di minuman|Cold cubes in a drink|飲料裡的透明小方塊|0
⛸️|Danau beku|A frozen lake|結凍的湖|0
♨️|Air panci yang hilang ke udara|Water from a pan vanishing into the air|鍋裡的水消失在空氣中|1
🌅|Butiran di rumput pagi hari|Drops on the grass at dawn|清晨草上的水珠|2
⛄|Bahan untuk membuat boneka putih|What a white winter figure is built from|冬天堆白色人偶的材料|3
🌧️|Gumpalan putih sebelum hujan|The white puffs before rain|下雨前的白色團塊|4`);
lab("A safe little lab", "Alat atau tanda mana yang dibutuhkan?|What do you need here?|這時需要什麼？", `
💦|Cairan bisa terciprat ke mata|Liquid might splash your eyes|液體可能噴到眼睛|0
🧴|Memegang cairan pembersih|Handling cleaning liquid|拿清潔劑的時候|1
🌈|Mencampur sedikit larutan warna|Mixing a little coloured liquid|混合一點點有顏色的液體|2
🥵|Ingin tahu air sepanas apa|Finding out how hot water is|想知道水有多熱|3
🤒|Mengukur suhu badan|Checking for a fever|量體溫|3
☠️|Mengetahui botol itu berbahaya|Knowing that a bottle is dangerous|知道瓶子有危險|4`);
lab("Changing states", "Perubahan apa yang terjadi?|What change happens?|會發生什麼變化？", `
🍫|Cokelat di bawah matahari|Chocolate in the sun|太陽下的巧克力|0
🕯️|Lilin yang dekat api|Wax near a flame|靠近火焰的蠟|0
🧃|Jus di dalam freezer|Juice in the freezer|冷凍庫裡的果汁|1
💦|Genangan air di hari panas|A puddle on a hot day|大熱天的水坑|2
👕|Baju basah di jemuran|Wet clothes on the line|晾著的濕衣服|2
🪞|Cermin kamar mandi yang berembun|A misty bathroom mirror|起霧的浴室鏡子|3
🍜|Panci penuh gelembung di atas kompor|A pot full of bubbles on the stove|爐子上冒泡的水|4`);
lab("Solids, liquids and gases", "Termasuk yang mana?|Which one is it?|這屬於哪一種？", `
🪨|Batu|A stone|石頭|0
🧊|Es batu|An ice cube|冰塊|0
🍯|Madu|Honey|蜂蜜|1
🌧️|Air hujan|Rain water|雨水|1
🫧|Isi gelembung sabun|What is inside a soap bubble|泡泡裡面的東西|2
💨|Udara dari kipas|Air from a fan|電風扇吹出的風|2
🏋️|Yang diukur dengan timbangan|What scales tell you|秤量出來的東西|3
🥛|Tempat yang dipakai segelas susu|The space a glass of milk takes up|一杯牛奶占的空間|4`);
lab("Caring for materials", "Cara menyayangi bumi yang mana?|Which way of caring is this?|這是哪一種愛地球的方法？", `
🙅|Tidak memakai sedotan|Saying no to a straw|不用吸管|0
💡|Membeli seperlunya saja|Buying only what you need|只買需要的東西|0
🪴|Kaleng bekas jadi pot bunga|An old tin becomes a flower pot|舊罐子變成花盆|1
✏️|Stoples selai jadi tempat pensil|A jam jar becomes a pencil pot|果醬罐變成筆筒|1
📰|Kertas lama jadi kertas baru|Old paper made into new paper|舊紙變成新紙|2
🍌|Kulit pisang jadi pupuk|Banana peel becomes plant food|香蕉皮變成肥料|3
🚮|Memisahkan plastik dan kertas|Plastic here, paper there|把塑膠和紙分開|4`);
lab("Separating mixtures", "Cara mana yang berhasil memisahkannya?|Which way will separate it?|哪個方法能把它們分開？", `
☕|Bubuk kopi dan air kopi|Coffee grounds and coffee|咖啡渣和咖啡|0
🍵|Daun teh dan air teh|Tea leaves and tea|茶葉和茶|0
🏖️|Pasir dan kerikil|Sand and pebbles|沙子和小石頭|1
🧂|Garam di dalam air laut|Salt in sea water|海水裡的鹽|2
📎|Klip besi di dalam pasir|Steel paper clips in sand|沙子裡的迴紋針|3
🔩|Baut baja di antara kancing plastik|Steel bolts among plastic buttons|塑膠鈕扣裡的鋼螺絲|3
🟤|Lumpur di dalam air|Mud in water|水裡的泥巴|4`);
lab("Gases in the air", "Gas mana yang bekerja di sini?|Which gas is at work here?|這裡是哪一種氣體？", `
🌍|Isi udara yang paling banyak|The biggest part of the air|空氣中最多的部分|0
🥔|Pengisi kantong keripik|The filling in a bag of crisps|洋芋片袋裡的氣體|0
🕯️|Yang dibutuhkan api lilin|What a candle flame needs|蠟燭燃燒需要的氣體|1
🫁|Yang dibutuhkan saat bernapas|What we need when we breathe|呼吸時需要的氣體|1
🥤|Gelembung di minuman soda|Bubbles in a fizzy drink|汽水裡的氣泡|2
🎈|Balon yang terbang ke atas|A balloon that floats up|往上飛的氣球|3
🪞|Yang membuat cermin berembun|What mists up a mirror|讓鏡子起霧的東西|4`);
lab("Changes in matter", "Perubahan apa ini?|What change is this?|這是什麼變化？", `
🔩|Paku tua jadi cokelat kasar|An old nail turning brown and rough|舊釘子變成粗糙的褐色|0
🪵|Kayu jadi abu|Wood turning to ash|木頭變成灰|1
🕯️|Sumbu lilin yang menyala|A lit candle wick|點著的燭芯|1
🍎|Apel lama jadi lembek dan bau|An old apple going soft and smelly|放久變軟發臭的蘋果|2
📄|Kertas dirobek|Paper being torn|被撕開的紙|3
🧊|Es menjadi air|Ice turning to water|冰變成水|3
🍰|Adonan jadi kue|Batter turning into cake|麵糊變成蛋糕|4`);
lab("Acids and bases", "Apa hasil ujinya?|What will the test show?|測試結果會是什麼？", `
🍊|Air jeruk|Orange juice|柳橙汁|0
🥒|Cuka|Vinegar|醋|0
🪥|Pasta gigi|Toothpaste|牙膏|1
🧽|Larutan soda kue|Baking soda in water|小蘇打水|1
💧|Air murni|Pure water|純水|2
🌈|Cairan kol ungu yang berubah warna|Purple cabbage juice changing colour|會變色的紫高麗菜汁|3
🔢|Angka dari 0 sampai 14|Numbers from 0 to 14|從 0 到 14 的數字|4`);
lab("The world of metals", "Logam mana yang dipakai?|Which metal is used?|用的是哪一種金屬？", `
🌉|Jembatan yang kokoh|A sturdy bridge|堅固的橋|0
🧭|Logam yang ditarik magnet|The metal a magnet pulls|會被磁石吸住的金屬|0
🔌|Isi kabel listrik|Inside an electric cable|電線裡面|1
🥤|Kaleng minuman ringan|A light drinks can|很輕的飲料罐|2
✈️|Badan pesawat|The body of a plane|飛機的機身|2
💍|Cincin kuning yang tidak berkarat|A yellow ring that never rusts|不會生鏽的黃色戒指|3
🌡️|Logam cair di termometer lama|Runny metal in an old thermometer|舊溫度計裡的液態金屬|4`);
lab("Atoms and molecules", "Apa namanya?|What is this one?|這是什麼？", `
🔬|Butiran terkecil dari emas|The smallest bit of gold|最小的一粒金|0
🤝|Dua oksigen yang bergandengan|Two oxygens holding hands|手牽手的兩個氧|1
🥇|Emas murni, satu jenis saja|Pure gold, one kind only|只有一種成分的純金|2
🪨|Karbon murni|Pure carbon|純碳|2
💧|Air: hidrogen dan oksigen bergabung|Water: hydrogen joined to oxygen|水：氫和氧結合在一起|3
🧂|Garam: natrium dan klorin bergabung|Salt: sodium joined to chlorine|鹽：鈉和氯結合在一起|3
📋|Daftar semua jenis di dinding lab|The big chart on the lab wall|實驗室牆上的大表格|4`);
lab("Inside an atom", "Bagian atom yang mana?|Which part of the atom?|是原子的哪個部分？", `
🔢|Jumlahnya menentukan jenis unsur|Its number decides the element|數量決定是哪種元素|0
🔋|Bermuatan positif|It carries a positive charge|帶正電|0
😶|Tidak punya muatan|It has no charge at all|完全不帶電|1
⚡|Bergerak di kabel jadi arus listrik|It moves along a wire as current|在電線裡移動形成電流|2
🔋|Bermuatan negatif|It carries a negative charge|帶負電|2
🏟️|Pusat yang kecil dan padat|The tiny, heavy centre|又小又重的中心|3
🛣️|Lintasan di sekeliling pusat|The layer around the centre|圍繞中心的軌道層|4`);
lab("Chemical reactions", "Apa peran benda ini dalam reaksi?|What part does it play?|它在反應中扮演什麼角色？", `
🥄|Soda kue sebelum dicampur|Baking soda before mixing|混合前的小蘇打|0
🪵|Kayu sebelum dibakar|Wood before it burns|燃燒前的木頭|0
💨|Asap dan abu setelah api|Smoke and ash after a fire|火燒過後的煙和灰|1
🧬|Enzim di air liur yang mempercepat|The helper in saliva that speeds things up|口水裡讓反應加快的幫手|2
🥛|Butiran padat yang turun di cairan|Solid grains settling in a liquid|液體中沉下來的固體顆粒|3
⚖️|Berat sebelum dan sesudah tetap sama|The weight before and after stays the same|反應前後重量一樣|4`);

// ---------- Physics ----------
lab("How things move", "Bagaimana benda ini bergerak?|How will it move?|它會怎麼移動？", `
🚪|Pintu dibuka menjauh dari kita|A door opened away from you|開門時，門離你越來越遠|0
🛏️|Lemari digeser dengan dua tangan ke depan|A cupboard moved forward with both hands|用雙手往前移的櫃子|0
🪁|Tali layang-layang didekatkan|Bringing a kite in by its string|收回風箏的線|1
🎳|Bola bowling|A bowling ball|保齡球|2
🛞|Ban sepeda di jalan|A bicycle tyre on the road|路上的腳踏車輪胎|2
⛸️|Sepatu es di atas es|Skates on the ice|冰上的溜冰鞋|3
🌀|Gasing|A top|陀螺|4
💃|Penari balet di satu kaki|A ballet dancer on one toe|單腳轉圈的芭蕾舞者|4`);
lab("Light and shadow", "Apa yang membuatnya begitu?|What is at work here?|這是因為什麼？", `
🌅|Pagi menjadi terang|The morning gets bright|早晨變亮了|0
🧍|Bentuk gelap di belakang tubuhmu|The dark shape behind you|身後的黑色形狀|1
🌳|Tempat teduh di bawah pohon|The cool patch under a tree|樹下涼涼的地方|1
😄|Melihat wajahmu sendiri|Seeing your own face|看到自己的臉|2
🏕️|Menerangi tenda di malam hari|Lighting a tent at night|晚上照亮帳篷|3
📦|Isi kotak yang tertutup rapat|Inside a tightly closed box|蓋得緊緊的盒子裡|4`);
lab("Sounds around us", "Bunyi seperti apa?|What kind of sound is it?|這是什麼樣的聲音？", `
🎆|Kembang api|Fireworks|煙火|0
🚒|Sirene pemadam|A fire engine siren|消防車的警笛|0
🍃|Daun jatuh|A falling leaf|落葉|1
🐜|Langkah semut|An ant’s footsteps|螞蟻的腳步|1
🐭|Cicit tikus|A mouse’s squeak|老鼠的吱吱叫|2
😗|Peluit kecil|A small whistle|小哨子|2
🥁|Drum besar|A big drum|大鼓|3
🕳️|Suaramu kembali dari gua|Your voice coming back from a cave|山洞裡傳回來的聲音|4`);
lab("Magic magnets", "Apa yang terjadi atau dipakai?|What happens or is used here?|會發生什麼，或用到什麼？", `
📌|Menempelkan gambar di kulkas|Holding a drawing on the fridge|把圖畫貼在冰箱上|0
🔴|Ujung U dan ujung S|The N end and the S end|N 端和 S 端|1
💞|Ujung U didekatkan ke ujung S|An N end near an S end|N 端靠近 S 端|2
🙅|Ujung U didekatkan ke ujung U|An N end near an N end|N 端靠近 N 端|3
😤|Ujung S didekatkan ke ujung S|An S end near an S end|S 端靠近 S 端|3
📎|Bahan klip kertas yang ikut melompat|What a jumping paper clip is made of|會跳起來的迴紋針的材料|4`);
lab("Measuring tools", "Alat mana yang tepat?|Which tool fits the job?|該用哪一種工具？", `
📖|Panjang buku tulis|How long a notebook is|筆記本有多長|0
🍉|Berat semangka|How heavy a watermelon is|西瓜有多重|1
🐶|Berat anak anjing|How heavy a puppy is|小狗有多重|1
🤒|Demam atau tidak|Whether you have a fever|有沒有發燒|2
🏃|Lama berlari satu putaran|How long one lap takes|跑一圈要多久|3
🥞|Susu untuk adonan kue|Milk for pancake batter|做鬆餅要用的牛奶|4`);
lab("Day and night", "Apa yang menjadi penyebabnya?|What is behind this?|這和什麼有關？", `
🏠|Planet tempat kita tinggal|The planet we live on|我們住的星球|0
🌞|Memberi kita cahaya siang|It gives us daylight|給我們白天的光|1
🌛|Bentuknya tampak berubah tiap malam|Its shape seems to change each night|每晚看起來形狀不同|2
✨|Titik-titik terang yang sangat jauh|Bright dots very far away|非常遙遠的亮點|3
🌗|Siang berganti menjadi malam|Day turning into night|白天變成黑夜|4
🌅|Matahari tampak terbit dan terbenam|The sun seems to rise and set|太陽看起來升起又落下|4`);
lab("Kinds of forces", "Gaya apa yang bekerja?|Which force is at work?|是哪一種力在作用？", `
🥥|Kelapa jatuh dari pohon|A coconut falling from a tree|椰子從樹上掉下來|0
🌊|Air terjun|A waterfall|瀑布|0
🚲|Rem menghentikan sepeda|Brakes stopping a bike|煞車讓腳踏車停下|1
🧤|Menggosok tangan agar hangat|Rubbing hands to warm them|搓手取暖|1
🧷|Klip kertas menempel di magnet|A paper clip stuck to a magnet|迴紋針黏在磁鐵上|2
🤸|Trampolin|A trampoline|彈翻床|3
🎣|Ketapel|A slingshot|彈弓|3
🏋️|Mengangkat barbel|Lifting a barbell|舉起槓鈴|4`);
lab("Kinds of energy", "Energi apa yang dihasilkan?|Which energy does it give?|會產生哪一種能量？", `
🔦|Senter|A torch|手電筒|0
🕯️|Api unggun yang menghangatkan|A warming campfire|讓人暖和的營火|1
👔|Setrika|An iron|熨斗|1
🥁|Drum yang dipukul|A drum being hit|被敲打的鼓|2
📣|Pengeras suara|A loudspeaker|喇叭|2
⚡|Stopkontak dan baterai|Sockets and batteries|插座和電池|3
🚴|Sepeda yang melaju|A moving bicycle|前進中的腳踏車|4`);
lab("How sound works", "Rahasia bunyi yang mana?|Which secret of sound is it?|是聲音的哪個祕密？", `
🥁|Beras melompat di atas drum|Rice jumping on a drum|鼓面上跳動的米粒|0
📏|Penggaris yang berdengung di tepi meja|A ruler buzzing on a table edge|桌邊嗡嗡響的尺|0
🎻|Senar pendek berbunyi lebih tinggi|A shorter string sounds higher|弦越短，聲音越高|1
📢|Memukul drum lebih keras|Hitting a drum harder|更用力打鼓|2
⛰️|Teriakan kembali dari tebing|A shout coming back from a cliff|懸崖傳回來的喊聲|3
🛋️|Kamar berkarpet lebih sunyi|A room with carpet is quieter|鋪地毯的房間比較安靜|4`);
lab("Simple machines", "Pesawat sederhana yang mana?|Which simple machine is it?|這是哪一種簡單機械？", `
🎠|Jungkat-jungkit|A seesaw|蹺蹺板|0
✂️|Gunting yang menjepit|Scissor handles|剪刀的把手|0
🚩|Menaikkan bendera|Raising a flag|升旗|1
🦽|Jalan miring untuk kursi roda|A slope for wheelchairs|輪椅用的斜坡|2
🛝|Papan miring untuk menaikkan barang|A sloping board for loading boxes|搬箱子用的斜板|2
🛒|Kereta belanja|A shopping cart|購物車|3
🔪|Pisau membelah semangka|A knife splitting a watermelon|切開西瓜的刀|4`);
lab("How light behaves", "Apa yang terjadi pada cahaya?|What happens to the light?|光會怎麼樣？", `
🏞️|Gunung tampak di danau yang tenang|A mountain seen in a calm lake|平靜湖面上的山影|0
🥄|Wajahmu di sendok mengilap|Your face in a shiny spoon|亮亮湯匙裡的臉|0
✏️|Pensil tampak patah di dalam air|A pencil that looks broken in water|水裡看起來斷掉的鉛筆|1
🥛|Gelas kaca|A drinking glass|玻璃杯|2
🧊|Plastik buram kamar mandi|A frosted bathroom window|浴室的霧面玻璃|3
🧱|Tembok|A brick wall|磚牆|4
📕|Sampul buku tebal|A thick book cover|厚厚的書封面|4`);
lab("Heat on the move", "Bagaimana panasnya berpindah?|How does the heat travel?|熱是怎麼傳過去的？", `
🍲|Gagang sendok logam di sup jadi panas|The handle of a metal spoon in soup gets hot|湯裡的金屬湯匙把手變熱|0
♨️|Air di panci berputar naik turun|Water in a pot circling up and down|鍋裡的水上下循環|1
🌞|Panas matahari sampai ke Bumi|The sun’s warmth reaching Earth|太陽的熱傳到地球|2
🏕️|Hangat di depan api unggun|Warm in front of a campfire|在營火前感到溫暖|2
🥘|Dasar wajan yang cepat panas|A pan base that heats fast|很快變熱的鍋底|3
🧶|Selimut wol yang menahan panas|A wool blanket that keeps heat in|能保暖的毛毯|4`);
lab("The solar system", "Planet yang mana?|Which planet is it?|是哪一顆行星？", `
🏃|Paling cepat mengelilingi Matahari|The fastest trip around the Sun|繞太陽最快|0
🤖|Tempat robot penjelajah mencari jejak air|Where rovers look for traces of water|探測車尋找水的地方|1
🟥|Tanahnya berwarna karat|Its ground is the colour of rust|地面是鐵鏽的顏色|1
👑|Planet yang paling besar|The biggest planet of all|最大的行星|2
💍|Cincinnya paling mudah terlihat|Its rings are the easiest to see|光環最容易看見|3
🥶|Paling jauh dari Matahari|The farthest from the Sun|離太陽最遠|4`);
lab("Motion and speed", "Ini tentang apa?|What is this about?|這和什麼有關？", `
📍|2 km dari rumah ke sekolah|2 km from home to school|從家裡到學校 2 公里|0
⏰|15 menit naik bus|15 minutes on the bus|坐公車 15 分鐘|1
🚓|60 km dalam satu jam|60 km in one hour|一小時走 60 公里|2
🏁|Motor makin lama makin kencang|A motorbike going faster and faster|越騎越快的機車|3
🤕|Badan terdorong ke depan saat rem|Your body lurches when the car brakes|煞車時身體往前傾|4
🥤|Gelas tertinggal saat kertas ditarik cepat|A cup stays put when its paper is whipped away|快速抽走紙，杯子還留在原地|4`);
lab("Currents and electromagnets", "Apa yang ada di balik ini?|What is behind this?|背後的原因是什麼？", `
🎄|Satu lampu putus, semua padam|One bulb breaks and all go out|一顆燈泡壞了，全部熄滅|0
🏠|Lampu rumah lain tetap menyala|The other lights at home stay on|家裡其他的燈還亮著|1
🏞️|Muatan yang mengalir di kabel|Charge flowing along a wire|在電線裡流動的電荷|2
🏷️|Tulisan 1,5 V di baterai|The 1.5 V label on a battery|電池上的 1.5 V|3
🏗️|Derek yang mengangkat besi tua lalu melepasnya|A crane that lifts scrap iron and lets go|吸起廢鐵又放下的起重機|4
🔔|Bel listrik yang menarik pemukulnya|An electric bell pulling its hammer|電鈴拉動敲鎚|4`);
lab("Earth, Moon and Sun", "Apa penyebabnya?|What causes this?|這是什麼造成的？", `
🌗|Siang dan malam bergantian|Day and night taking turns|白天和黑夜輪流|0
🎂|Satu tahun berlalu|One year going by|過了一年|1
🍂|Musim berganti di banyak negara|Seasons changing in many countries|許多國家的季節變化|1
🕶️|Siang mendadak gelap|Midday suddenly turning dark|白天突然變暗|2
🔴|Bulan purnama berubah kemerahan|A full moon turning reddish|滿月變成紅色|3
🏖️|Air laut naik lalu turun|The sea rising and falling|海水漲起又退去|4`);
lab("Energy sources", "Berasal dari sumber energi apa?|Which energy source is it?|用的是哪一種能源？", `
🏠|Panel di atap rumah|Panels on a roof|屋頂上的面板|0
🧮|Kalkulator tanpa baterai|A calculator with no battery|不用電池的計算機|0
🌀|Kincir raksasa di pantai|Giant turbines on the coast|海邊的巨大風車|1
🏞️|Bendungan|A dam|水壩|2
♨️|Uap panas dari dalam tanah|Hot steam from under the ground|地底冒出的熱蒸氣|3
⛽|Bensin mobil|Petrol for a car|汽車的汽油|4
🪨|Batu bara|Coal|煤炭|4`);

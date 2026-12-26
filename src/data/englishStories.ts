import type { Story } from "./stories";

export const englishStories: Story[] = [
  {
    id: "0", genre: "comedy", title: ["Bekal si Kucing","The Fish Lunchbox","小貓的便當"], level:"A1",
    art: { sheet: "fish-lunchbox", cover: 0, questions: [7, 8] },
    englishAudio: { file: "fish-lunchbox", pages: [0, 4.42, 7.52, 11.5, 15.54, 18.05, 21.22] },
    lines: [
      ["Kucing kecil berangkat sekolah membawa tas.","Little Cat put on his backpack and went to school.","小貓背著書包去上學。"],
      ["Hari ini dia membawa seekor ikan besar.","Today he brought a big fish.","今天，他帶了一條大魚。"],
      ["Temannya bertanya, “Kenapa ikannya biru?”","A classmate asked, “Why is your fish blue?”","同學問：「魚怎麼是藍色的？」"],
      ["Si kucing tersenyum dan membuka mulut ikan.","Little Cat smiled and opened the fish’s mouth.","小貓一笑，打開魚的嘴巴。"],
      ["Ternyata itu kotak bekal!","It was a lunchbox!","原來，那是一個便當盒！"],
      ["Isinya? Hanya selembar kertas.","Inside? Just a sheet of paper.","裡面呢？只有一張紙。"],
      ["Tulisannya, “Ikan izin libur untuk berenang!”","It said, “The fish took the day off to go swimming!”","上面寫著：「魚今天請假，去游泳了！」"],
    ],
    quiz: [
      ["What colour was the fish?",["Red","Blue","Green"],1],
      ["What was in the box?",["A sheet of paper","Two fish","An apple"],0],
    ],
  },
  {
    id: "1", genre: "spooky", title: ["Hantu Perpustakaan","The Library Ghost","圖書館的小鬼"], level:"A2",
    art: { sheet: "library-ghost", cover: 1, questions: [7, 8] },
    englishAudio: { file: "library-ghost", pages: [0, 3.63, 7.76, 11.36, 14.6, 18.2, 22.56] },
    lines: [
      ["Perpustakaan tutup pukul sembilan malam.","At nine that night, the library closed.","晚上九點，圖書館關門了。"],
      ["Ada suara aneh dari balik rak buku.","A strange sound came from behind a shelf.","書架後面傳來奇怪的聲音。"],
      ["Bayangan putih itu mendekat perlahan.","A white shadow crept closer.","一個白色的影子慢慢走來。"],
      ["Xiao An ketakutan sampai tak berani bergerak.","An was too scared to move.","小安嚇得不敢動。"],
      ["“Kamu hantu?” bisik Xiao An.","“Are you a ghost?” An whispered.","「你是鬼嗎？」小安小聲地問。"],
      ["“Guk!” Sebuah ekor muncul dari balik kain putih.","“Woof!” A tail poked out from under the sheet.","「汪！」白布下面伸出一條尾巴。"],
      ["Seekor anjing! Tapi siapa yang mengeong di belakangnya?","A puppy! But who said “meow” behind it?","是小狗！可是，誰在後面說「喵」？"],
    ],
    quiz: [
      ["Where did the sound come from?",["Outside","On a desk","Behind a shelf"],2],
      ["What was under the sheet?",["A puppy","A bird","A teacher"],0],
    ],
  },
  {
    id: "2", genre: "romance", title: ["Surat di Jembatan","Two Letters","橋上的兩封信"], level:"A1",
    art: { sheet: "two-letters", cover: 2, questions: [7, 8] },
    englishAudio: { file: "two-letters", pages: [0, 3.91, 6.96, 11.53, 15.1, 19.06, 23.11] },
    lines: [
      ["Musim semi tiba. Bunga di tepi jembatan bermekaran.","Spring arrived. Flowers bloomed by the bridge.","春天到了，橋邊的花開了。"],
      ["Bai menulis sepucuk surat untuk Xue.","Bai wrote Xue a letter.","小白寫了一封信給小雪。"],
      ["“Aku suka kamu. Mau melihat bunga bersama?”","“I like you. Want to see the flowers together?”","「我喜歡你。一起去看花，好嗎？」"],
      ["Dia menunggu sepuluh menit di jembatan.","He waited on the bridge for ten minutes.","他在橋上等了十分鐘。"],
      ["Xue datang membawa surat juga.","Xue arrived with a letter of her own.","小雪來了，手裡也有一封信。"],
      ["Isi kedua surat itu sama persis!","The two letters said exactly the same thing!","兩封信寫的話一模一樣！"],
      ["Dua kelinci itu tersenyum lalu pergi melihat bunga bersama.","The two rabbits smiled and went to see the flowers together.","兩隻兔子笑了，一起去看花。"],
    ],
    quiz: [
      ["How long did Bai wait?",["One day","An hour","Ten minutes"],2],
      ["What was the same about the letters?",["The stamps","The words","The address"],1],
    ],
  },
  {
    id: "3", genre: "adventure", title: ["Kunci Emas","The Golden Key","金色的鑰匙"], level:"A2",
    art: { sheet: "golden-key", cover: 3, questions: [8, 5] },
    englishAudio: { file: "golden-key", pages: [0, 3.65, 7.35, 10.7, 15.32, 19.38, 22.99, 28.28] },
    lines: [
      ["Lebah kecil menemukan peta di tepi sungai.","Little Bee found a map by the river.","小蜜蜂在河邊找到一張地圖。"],
      ["Pada peta tergambar kunci emas.","A golden key was drawn on the map.","地圖上畫了一把金色的鑰匙。"],
      ["Dia memakai daun besar sebagai perahu.","He used a big leaf as a boat.","他把一片大葉子當成小船。"],
      ["Perahu melewati tiga jembatan dan tiba di air terjun.","The boat passed three bridges and reached a waterfall.","小船經過三座橋，來到瀑布前。"],
      ["Kunci itu berkilau di dalam air.","There was the key, shining in the water.","鑰匙就在水裡，閃閃發光。"],
      ["Dia memakai kunci untuk membuka pintu batu.","He used it to unlock a stone door.","他用鑰匙打開石門。"],
      ["Di balik pintu bukan emas, melainkan lautan bunga.","Beyond the door lay a sea of flowers instead of gold.","門後沒有金子，只有一片花海。"],
      ["“Inilah harta karun lebah!”","“Now that’s a bee’s treasure!”","「這才是蜜蜂的寶藏！」"],
    ],
    quiz: [
      ["What did the bee use as a boat?",["A leaf","A stone","Paper"],0],
      ["What was behind the door?",["Gold","Flowers","A map"],1],
    ],
  },
  {
    id: "sneeze", genre: "comedy", level: "A1",
    title: ["Bersin Gelembung", "The Bubble Sneeze", "泡泡噴嚏"],
    art: { sheet: "en1", row: 0 },
    lines: [
      ["Robot Pip meluncur melintasi taman.", "Pip the robot rolled through the garden.", "機器人皮皮一路滑過花園。"],
      ["Seekor kupu-kupu hinggap di hidungnya. Geli!", "A butterfly landed on his nose. It tickled!", "一隻蝴蝶停在他的鼻子上。好癢！"],
      ["“Hatsyi!” Semburan gelembung pun keluar.", "“Achoo!” Out came a cloud of bubbles.", "「哈啾！」他打出了好多泡泡。"],
      ["“Tumpangan gratis!” seru si kupu-kupu.", "“Free ride!” said the butterfly.", "蝴蝶說：「可以免費搭車了！」"],
    ],
    quiz: [
      ["What tickled Pip’s nose?", ["A flower", "A feather", "A butterfly"], 2],
      ["What did the butterfly ride?", ["A bubble", "A wheel", "A leaf"], 0],
    ],
  },
  {
    id: "rocket", genre: "adventure", level: "A1",
    title: ["Roket Sebelum Tidur", "The Bedtime Rocket", "睡前火箭"],
    art: { sheet: "en1", row: 1 },
    lines: [
      ["Maya ingin mengunjungi bintang sebelum tidur.", "Maya wanted to visit the stars before bed.", "瑪雅想在睡前去拜訪星星。"],
      ["Ia melukis bintang kuning di roket kardus.", "She painted yellow stars on a cardboard rocket.", "她在紙板火箭上畫了黃色的星星。"],
      ["“Siap, Teddy? Tiga, dua…”", "“Ready, Teddy? Three, two…”", "「小熊，準備好了嗎？三、二……」"],
      ["Belum sempat bilang satu, mereka berdua tertidur.", "They both fell asleep before she got to one.", "還沒數到一，他們就睡著了。"],
    ],
    quiz: [
      ["What was the rocket made of?", ["Wood", "Cardboard", "Glass"], 1],
      ["Why did the count stop at two?", ["Maya fell asleep", "Teddy ran away", "The rocket broke"], 0],
    ],
  },
  {
    id: "sock", genre: "comedy", level: "A1",
    title: ["Kaus Kaki Kepiting", "The Striped Sock", "螃蟹的襪子"],
    art: { sheet: "en1", row: 2 },
    lines: [
      ["Kepiting menemukan kaus kaki bergaris di pantai.", "Crab found a striped sock on the beach.", "螃蟹在沙灘上找到一隻條紋襪。"],
      ["“Terlalu besar untuk jadi topi,” katanya.", "“Too big for a hat,” he said.", "「當帽子太大了。」他說。"],
      ["Ia menarik kaus kaki itu ke antara dua pohon palem.", "He pulled the sock between two palm trees.", "他把襪子拖到兩棵棕櫚樹之間。"],
      ["“Pas sekali untuk tidur siang!”", "“Just right for a nap!”", "「拿來睡午覺剛剛好！」"],
    ],
    quiz: [
      ["Where did Crab find the sock?", ["On the beach", "In a shop", "Under a bed"], 0],
      ["What did the sock become in the end?", ["A sail", "A hat", "A hammock"], 2],
    ],
  },
  {
    id: "crumbs", genre: "mystery", level: "A2",
    title: ["Jejak Remah", "The Crumb Trail", "蛋糕屑的線索"],
    art: { sheet: "en1", row: 3 },
    lines: [
      ["Leo menyimpan potongan terakhir kue wortel.", "Leo had saved the last slice of carrot cake.", "里歐留下了最後一塊胡蘿蔔蛋糕。"],
      ["Ia berbalik untuk mengambil garpu.", "He turned around to get a fork.", "他轉過身去拿叉子。"],
      ["Saat ia menoleh kembali, hanya jejak remah yang tersisa.", "When he looked back, only a trail of crumbs remained.", "等他回頭，盤子空了，只剩下一路的蛋糕屑。"],
      ["Di balik cangkir teh duduk seekor hamster berpipi gembung.", "Behind a teacup sat a hamster with very full cheeks.", "茶杯後面坐著一隻臉頰塞得鼓鼓的倉鼠。"],
    ],
    quiz: [
      ["Why did Leo turn around?", ["To fetch a cup", "To get a fork", "To call his pet"], 1],
      ["Which clue led him to the hamster?", ["Tiny paw prints", "A loud squeak", "A trail of crumbs"], 2],
    ],
  },
  {
    id: "boo", genre: "spooky", level: "A1",
    title: ["Hantu Pelawak", "Boo Gets a Laugh", "愛逗人笑的小鬼"],
    art: { sheet: "en2", row: 0 },
    lines: [
      ["Boo berlatih membuat wajah terseram di depan cermin.", "Boo practised his scariest face in the mirror.", "小鬼對著鏡子練習最可怕的表情。"],
      ["Ia melayang mendekati bayi. “HUU!”", "He floated up to the baby. “BOO!”", "他飄到寶寶面前。「哇！」"],
      ["Bayi itu tertawa dan bertepuk tangan minta lagi.", "The baby laughed and clapped for more.", "寶寶笑著拍手，還想再看一次。"],
      ["Boo memasang hidung merah. Melucu ternyata jauh lebih seru.", "Boo put on a red nose. Being funny was much more fun.", "小鬼戴上紅鼻子。逗人笑好玩多了。"],
    ],
    quiz: [
      ["Where did Boo practise?", ["In a mirror", "In a pool", "In a tree"], 0],
      ["How did the baby react?", ["She hid", "She laughed", "She cried"], 1],
    ],
  },
  {
    id: "kite", genre: "adventure", level: "A1",
    title: ["Layang-Layang Ungu", "A Little More Wind", "再來一點風"],
    art: { sheet: "en2", row: 1 },
    lines: [
      ["Layang-layang ungu Nell tersangkut di dahan.", "A branch caught Nell’s purple kite.", "小奈的紫色風箏卡在樹枝上了。"],
      ["Tongkat terpanjangnya pun nyaris tak sampai.", "Even her longest stick could barely reach it.", "連她最長的棍子也差點搆不到。"],
      ["Wus! Embusan angin membebaskannya.", "Whoosh! A gust of wind shook it free.", "呼！一陣風吹來，風箏鬆開了。"],
      ["Kali ini Nell berlari ke lapangan terbuka.", "This time Nell ran out into the open field.", "這一次，小奈跑到空曠的草地上。"],
    ],
    quiz: [
      ["Where was the kite stuck?", ["On a roof", "In a fence", "In a tree"], 2],
      ["What freed the kite?", ["The wind", "A bird", "The rain"], 0],
    ],
  },
  {
    id: "stage", genre: "family", level: "A2",
    title: ["Suara Dino", "Dino Finds His Voice", "小恐龍開口唱"],
    art: { sheet: "en2", row: 2 },
    lines: [
      ["Dalam perjalanan ke sekolah, Dino hafal seluruh lirik lagunya.", "Dino knew every word of his song on the way to school.", "上學路上，小恐龍記得每一句歌詞。"],
      ["Di panggung, kata pertama pun ia lupa.", "On stage, he could not remember the first word.", "一上台，他連第一個字都想不起來。"],
      ["Lalu ia melihat Ibu melambai dari kursi penonton.", "Then he saw Mum waving from the audience.", "這時他看到媽媽在台下揮手。"],
      ["Ia menyanyikan seluruh lagu itu khusus untuk Ibu.", "He sang the whole song just for her.", "他把整首歌都唱給媽媽聽。"],
    ],
    quiz: [
      ["What went wrong on stage?", ["The lights went out", "Dino forgot the words", "The music was too fast"], 1],
      ["Who helped Dino feel brave?", ["His teacher", "His brother", "His mum"], 2],
    ],
  },
  {
    id: "nap", genre: "nature", level: "A1",
    title: ["Tidur Sebentar", "Just Five Minutes", "再睡五分鐘"],
    art: { sheet: "en2", row: 3 },
    lines: [
      ["Salju pertama turun di luar jendela Beruang.", "The first snow fell outside Bear’s window.", "熊的窗外飄起了第一場雪。"],
      ["“Lima menit saja,” katanya sambil menarik selimut.", "“Just five minutes,” he said, pulling up his blanket.", "「只睡五分鐘。」他拉起了被子。"],
      ["Ia tertidur melewati semua malam bersalju.", "He slept through every snowy night.", "每個下雪的夜晚，他都睡得好香。"],
      ["Ketika ia bangun, bunga merah muda memenuhi jendela!", "When he woke up, pink flowers filled the window!", "等他醒來，窗外已經開滿粉紅色的花！"],
    ],
    quiz: [
      ["How long did Bear plan to sleep?", ["Five minutes", "Five days", "All winter"], 0],
      ["What showed that spring had come?", ["A warm blanket", "Pink flowers", "Falling snow"], 1],
    ],
  },
  {
    id: "music-box", genre: "family", level: "A1",
    title: ["Kotak Musik Kakek", "Grandpa’s Music Box", "爺爺的音樂盒"],
    art: { sheet: "en3", row: 0 },
    lines: [
      ["Ivy menemukan kotak kayu kecil.", "Ivy found a little wooden box.", "艾薇找到了一個小木盒。"],
      ["Saat dibuka, penari emas di dalamnya berputar.", "When she opened it, a golden dancer spun round.", "她一打開盒子，金色的小舞者就轉了起來。"],
      ["Ivy berjinjit menirukan penari itu.", "Ivy stood on her toes and copied the dancer.", "艾薇踮起腳尖，學舞者跳舞。"],
      ["Kakek juga tahu gerakannya!", "Grandpa knew the steps too!", "爺爺也會跳呢！"],
    ],
    quiz: [
      ["What was inside the box?", ["A ring", "A dancer", "A clock"], 1],
      ["Who joined Ivy at the end?", ["Grandpa", "Mum", "A friend"], 0],
    ],
  },
  {
    id: "scarf", genre: "friends", level: "A2",
    title: ["Simpul di Laut", "A Bow Below", "海底的蝴蝶結"],
    art: { sheet: "en3", row: 1 },
    lines: [
      ["Otto berenang memakai syal kuning kesayangannya.", "Otto wore his favourite yellow scarf for a swim.", "小章魚圍著最愛的黃色圍巾去游泳。"],
      ["Salah satu ujungnya tersangkut di karang.", "One end caught on a piece of coral.", "圍巾的一端被珊瑚勾住了。"],
      ["Semakin jauh ia berenang, semakin panjang benang yang terurai.", "The farther he swam, the longer the loose thread grew.", "他游得越遠，鬆開的毛線就越長。"],
      ["Dengan bantuan Kuda Laut, benang itu diikatnya menjadi pita.", "With a little help from Seahorse, he tied the yarn into a bow.", "在海馬的幫忙下，他把毛線綁成了蝴蝶結。"],
    ],
    quiz: [
      ["What caught the scarf?", ["A hook", "A shell", "Coral"], 2],
      ["What did the friends make?", ["A net", "A bow", "A blanket"], 1],
    ],
  },
  {
    id: "parcel", genre: "mystery", level: "A2",
    title: ["Paket Tengah Malam", "Midnight Delivery", "午夜的包裹"],
    art: { sheet: "en3", row: 2 },
    lines: [
      ["Ollie masih harus mengantar satu paket di bawah sinar bulan.", "Ollie had one last parcel to deliver by moonlight.", "小貓頭鷹趁著月光去送最後一個包裹。"],
      ["Dua pondok berdiri berdampingan. Pintu mana yang harus ia ketuk?", "Two cabins stood side by side. Which door should he try?", "兩間木屋並排在一起。該敲哪一扇門呢？"],
      ["Jejak kaki kecil di paket memberinya ide.", "A tiny paw print on the parcel gave him an idea.", "包裹上的小腳印讓他想到了一個辦法。"],
      ["“Cocok, kan?” tanya Anak Anjing sambil mengangkat kakinya.", "“Does this match?” asked Puppy, holding up a paw.", "「跟這個一樣嗎？」小狗舉起腳問。"],
    ],
    quiz: [
      ["Why was Ollie unsure where to go?", ["The cabins looked alike", "It was raining", "He lost the parcel"], 0],
      ["What was marked on the parcel?", ["A feather", "A star", "A paw print"], 2],
    ],
  },
  {
    id: "blocks", genre: "comedy", level: "A1",
    title: ["Menara Ben", "Ben’s New Plan", "小班的新計畫"],
    art: { sheet: "en3", row: 3 },
    lines: [
      ["Ben memasang atap merah di menara tertingginya.", "Ben put a red roof on his tallest tower.", "小班替最高的積木塔加上紅屋頂。"],
      ["Bruk! Mobil kuning menabrak menara.", "Bump! A yellow car hit the tower.", "砰！黃色小車撞上了塔。"],
      ["Semua balok pun berjatuhan.", "Down came every single block.", "積木一塊接一塊掉了下來。"],
      ["Ben lalu membangun jembatan. “Sekarang kamu bisa lewat bawahnya!”", "Ben built a bridge instead. “Now you can drive under it!”", "小班改蓋了一座橋。「現在可以從下面開過去啦！」"],
    ],
    quiz: [
      ["What hit the tower?", ["A ball", "A train", "A car"], 2],
      ["Why did Ben build a bridge?", ["To make room for the car", "To reach the roof", "To cross a river"], 0],
    ],
  },
  {
    id: "skates", genre: "friends", level: "A1",
    title: ["Meluncur Bersama Penny", "The Belly Slide", "肚皮溜冰"],
    art: { sheet: "en4", row: 0 },
    lines: [
      ["Penny mencoba sepatu luncur barunya yang berkilau.", "Penny tried out her shiny new skates.", "小企鵝試穿了亮晶晶的新冰鞋。"],
      ["Ups! Kedua kakinya terangkat ke udara.", "Whoops! Her feet flew up in the air.", "哎呀！她滑了一跤，雙腳朝天。"],
      ["Ia pun meluncur turun bukit dengan perutnya.", "She slid down the hill on her belly instead.", "她乾脆趴著，用肚子滑下山坡。"],
      ["“Ajari kami trik itu!” seru teman-temannya.", "“Teach us that trick!” called her friends.", "朋友們喊著：「教我們這一招！」"],
    ],
    quiz: [
      ["What colour were Penny’s skates?", ["Red", "Blue", "Green"], 1],
      ["How did her friends slide down?", ["On their backs", "On sledges", "On their bellies"], 2],
    ],
  },
  {
    id: "berries", genre: "nature", level: "A2",
    title: ["Pemetik Beri Kedua", "The Other Berry Picker", "另一個摘莓果的朋友"],
    art: { sheet: "en4", row: 1 },
    lines: [
      ["Rose mengisi ember merahnya dengan buah beri hitam.", "Rose filled her red bucket with blackberries.", "蘿絲把黑莓裝進紅色的小桶子。"],
      ["Lalu ia melihat jejak kaki baru di lumpur.", "Then she spotted fresh paw prints in the mud.", "接著她在泥地上發現了新鮮的腳印。"],
      ["Seekor anak beruang juga memetik beri di balik semak.", "A bear cub was picking berries on the other side of the bush.", "灌木叢的另一邊有隻小熊也在摘莓果。"],
      ["Rose melambai dan tersenyum lebar dengan bibir ungu.", "Rose waved and gave him a big purple smile.", "蘿絲揮揮手，露出沾滿紫色果汁的笑容。"],
    ],
    quiz: [
      ["Where did Rose see the prints?", ["In the mud", "On the bucket", "In the snow"], 0],
      ["Why was her smile purple?", ["She wore lipstick", "She ate berries", "She painted her face"], 1],
    ],
  },
  {
    id: "toast", genre: "comedy", level: "A2",
    title: ["Naga dan Roti Hangus", "A Dragon in the Kitchen", "廚房裡的小龍"],
    art: { sheet: "en4", row: 2 },
    lines: [
      ["Saat Dot bersin, semburan api kecil keluar.", "When Dot sneezed, a little flame shot out.", "小龍一打噴嚏，就噴出一小團火。"],
      ["Roti panggangnya hangus lagi.", "Her toast was black again.", "她的吐司又烤焦了。"],
      ["“Coba tiup pelan,” kata Koki Tikus sambil menyodorkan loyang.", "“Try a gentle breath,” said Chef Mouse, holding out a tray.", "老鼠廚師端出烤盤說：「試試看，輕輕吹一口氣。」"],
      ["Setelah satu tiupan lembut, kue keringnya kuning keemasan!", "One soft puff later, the cookies were golden!", "輕輕一吹，餅乾全變成金黃色了！"],
    ],
    quiz: [
      ["What did Dot burn?", ["Cookies", "Soup", "Toast"], 2],
      ["What was the chef’s advice?", ["Blow softly", "Use more fire", "Add sugar"], 0],
    ],
  },
  {
    id: "knock", genre: "mystery", level: "A1",
    title: ["Ketukan Kecil", "The Tiniest Knock", "小小的敲門聲"],
    art: { sheet: "en4", row: 3 },
    lines: [
      ["Tok, tok. Rusty mendengar ketukan pelan.", "Tap, tap. Rusty heard a tiny knock.", "小狗聽到輕輕的敲門聲，叩、叩。"],
      ["Ia membuka pintu. Tak ada siapa-siapa.", "He opened the door. Nobody was there.", "他打開門，外面沒有人。"],
      ["“Di bawah sini!” kata Siput di keset.", "“Down here!” said a snail on the mat.", "「我在下面！」腳踏墊上的蝸牛說。"],
      ["Rusty menahan pintu terbuka lama sekali.", "Rusty held the door open for a very, very long time.", "小狗幫牠把門開了好久好久。"],
    ],
    quiz: [
      ["Where was the visitor?", ["On the roof", "On the mat", "Behind a flower"], 1],
      ["Why did Rusty wait so long?", ["The door was stuck", "He lost his key", "The snail moved slowly"], 2],
    ],
  },
  {
    id: "whale", genre: "nature", level: "A1",
    title: ["Salam Paus", "A Whale Says Hello", "鯨魚打招呼"],
    art: { sheet: "en5", row: 0 },
    lines: [
      ["Seekor paus muncul di samping perahu Sam.", "A whale popped up beside Sam’s boat.", "一隻鯨魚在山姆的小船旁邊探出頭。"],
      ["Sam melambaikan kedua tangannya untuk menyapa.", "Sam waved both arms to say hello.", "山姆揮動雙手打招呼。"],
      ["Paus menyemburkan air tinggi ke udara.", "The whale sent a fountain of spray into the air.", "鯨魚向空中噴出高高的水花。"],
      ["“Sapaanmu bikin basah kuyup!” tawa Sam.", "“What a wet hello!” laughed Sam.", "「這個招呼好濕啊！」山姆笑著說。"],
    ],
    quiz: [
      ["Where was Sam?", ["In a boat", "On a beach", "In a pool"], 0],
      ["What made Sam wet?", ["Rain", "The whale’s spray", "A water bottle"], 1],
    ],
  },
  {
    id: "acorn", genre: "nature", level: "A2",
    title: ["Camilan yang Tumbuh", "The Snack That Grew", "會長大的點心"],
    art: { sheet: "en5", row: 1 },
    lines: [
      ["Nutmeg menemukan biji ek hampir sebesar kepalanya.", "Nutmeg found an acorn nearly as big as his head.", "小松鼠找到了一顆幾乎跟頭一樣大的橡實。"],
      ["Ia menguburnya untuk camilan musim dingin.", "He buried it for a winter snack.", "他把橡實埋起來，想留到冬天當點心。"],
      ["Ketika salju menutupi tanah, ia lupa tempatnya.", "When snow covered the ground, he forgot where to look.", "白雪蓋住地面，他忘了埋在哪裡。"],
      ["Saat musim semi tiba, camilannya telah tumbuh menjadi pohon ek kecil.", "By spring his snack had grown into a tiny oak tree.", "到了春天，他的點心長成了一棵小橡樹。"],
    ],
    quiz: [
      ["Why did Nutmeg bury the acorn?", ["To hide it from a bird", "To build a nest", "To eat it later"], 2],
      ["What did he find in spring?", ["A young tree", "A snowball", "A basket of nuts"], 0],
    ],
  },
  {
    id: "attic", genre: "spooky", level: "A2",
    title: ["Singa di Loteng", "The Attic Lion", "閣樓裡的獅子"],
    art: { sheet: "en5", row: 2 },
    lines: [
      ["Nina membawa senter ke loteng berdebu.", "Nina took a torch up to the dusty attic.", "妮娜帶著手電筒走上滿是灰塵的閣樓。"],
      ["Dua mata berkilau menatapnya dari peti tua.", "Two bright eyes stared at her from an old chest.", "一雙亮晶晶的眼睛從舊箱子裡盯著她。"],
      ["Ia mengangkat tutup peti dan menyorotkan senter ke dalam.", "She lifted the lid and shone her torch inside.", "她打開蓋子，用手電筒往裡面照。"],
      ["“Ternyata di sini!” Ia memeluk boneka singanya yang lama hilang.", "“There you are!” She hugged her long-lost toy lion.", "「原來你在這裡！」她抱緊了失蹤好久的獅子玩偶。"],
    ],
    quiz: [
      ["What helped Nina see in the dark?", ["A candle", "A torch", "The moon"], 1],
      ["Why did Nina hug the lion?", ["It was cold", "It was scared", "She had found her lost toy"], 2],
    ],
  },
  {
    id: "island", genre: "adventure", level: "A2",
    title: ["Pulau yang Berenang", "The Island That Swam", "會游泳的小島"],
    art: { sheet: "en5", row: 3 },
    lines: [
      ["Kapten Kit mengamati lautan melalui teropongnya.", "Captain Kit searched the sea through her telescope.", "小船長用望遠鏡搜尋海面。"],
      ["Ia melihat pulau berbentuk topi bajak laut.", "She spotted an island shaped like a pirate hat.", "她發現一座形狀像海盜帽的小島。"],
      ["Begitu ia mendarat, tanah di bawahnya terangkat dari air.", "The moment she landed, the ground rose out of the water.", "她一上岸，腳下的地面就從水裡升了起來。"],
      ["Pulaunya ternyata penyu raksasa yang sedang berenang!", "Her island was a giant sea turtle going for a swim!", "原來小島是一隻正在游泳的大海龜！"],
    ],
    quiz: [
      ["What did the island look like?", ["A pirate hat", "A shoe", "A ship"], 0],
      ["Why did the island move?", ["There was a storm", "It was a turtle", "A boat pulled it"], 1],
    ],
  },
  {
    id: "bedtime-book", genre: "friends", level: "A1",
    title: ["Satu Cerita Lagi", "One More Story", "再講一個故事"],
    art: { sheet: "en6", row: 1 },
    lines: [
      ["Lily membawa tiga buku ke perpustakaan.", "Lily carried three books into the library.", "小羊莉莉帶著三本書走進圖書館。"],
      ["“Pada zaman dahulu,” ia memulai.", "“Once upon a time,” she began.", "「很久很久以前……」她開始講故事。"],
      ["Teman-temannya berkumpul untuk mendengarkan.", "Her friends gathered round to listen.", "朋友們圍過來聽故事。"],
      ["Baru selesai satu buku, Lily pun sudah tertidur.", "By the end of the first book, even Lily was asleep.", "第一本書講完，連莉莉也睡著了。"],
    ],
    quiz: [
      ["How many books did Lily bring?", ["One", "Two", "Three"], 2],
      ["Why did nobody ask for another story?", ["They were asleep", "They went home", "They lost the books"], 0],
    ],
  },
];

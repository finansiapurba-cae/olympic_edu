import type { Story } from "./stories";

export const chineseStories: Story[] = [
  {
    id: "blue-umbrella", genre: "friends", level: "A1",
    title: ["Payung Biru", "Under One Umbrella", "一把藍傘"],
    art: { sheet: "zh1", row: 0 },
    lines: [
      ["Hujan turun. Xiaoyu pergi ke pasar dengan payung biru.", "It was raining. Xiaoyu took her blue umbrella to the market.", "下雨了，小雨撐著藍傘去市場。"],
      ["Di bawah meja ada anak kucing yang basah kuyup.", "A kitten was soaking wet under a table.", "桌子下面有一隻小貓，全身都濕了。"],
      ["“Sini, kita pakai payung ini bersama!”", "“Come here! We can share my umbrella.”", "「過來，我們一起撐傘吧！」"],
      ["Hujan reda. Mereka melihat pelangi bersama.", "The rain stopped. They watched the rainbow together.", "雨停了，他們一起看彩虹。"],
    ],
    quiz: [
      ["小貓躲在哪裡？", ["椅子上", "桌子下面", "門後面"], 1],
      ["雨停了，他們看到什麼？", ["彩虹", "星星", "月亮"], 0],
    ],
  },
  {
    id: "tall-flower", genre: "nature", level: "A1",
    title: ["Siapa Lebih Tinggi?", "Who Is Taller?", "誰比較高？"],
    art: { sheet: "zh1", row: 1 },
    lines: [
      ["Kelinci Kecil menanam sebutir benih di pot.", "Bunny planted a seed in a pot.", "小兔把一顆種子種在花盆裡。"],
      ["Setiap hari ia datang untuk menyiramnya.", "He came to water it every day.", "他每天都來澆水。"],
      ["Tunas kecil muncul! Kelinci mengukur tingginya.", "A sprout popped up! Bunny measured how tall it was.", "小芽冒出來了！小兔幫它量身高。"],
      ["Sebulan kemudian, bunga matahari itu lebih tinggi dari Kelinci!", "A month later the sunflower was even taller than Bunny!", "一個月後，向日葵比小兔還高！"],
    ],
    quiz: [
      ["小兔每天做什麼？", ["摘花", "唱歌", "澆水"], 2],
      ["最後誰比較高？", ["向日葵", "小兔", "一樣高"], 0],
    ],
  },
  {
    id: "pond-moon", genre: "mystery", level: "A2",
    title: ["Bulan yang Pecah", "The Broken Moon", "月亮碎了"],
    art: { sheet: "zh1", row: 2 },
    lines: [
      ["Beruang Kecil melihat bulan bulat di kolam.", "Bear saw a round moon in the pond.", "小熊在池塘裡看到一個圓圓的月亮。"],
      ["Ia mengulurkan tangan untuk menyentuh bulan.", "He reached out to touch it.", "他伸出手，想摸摸月亮。"],
      ["Seekor ikan melompat. Bulan di air pun pecah!", "A fish jumped and the moon in the water broke into pieces!", "小魚一跳，水裡的月亮就碎了！"],
      ["Saat air tenang, bulan kembali bulat.", "When the water grew still, the moon was round again.", "水面靜下來，月亮又圓了。"],
    ],
    quiz: [
      ["誰跳出了水面？", ["小熊", "青蛙", "小魚"], 2],
      ["月亮什麼時候又變圓了？", ["風大的時候", "水面平靜的時候", "下雨的時候"], 1],
    ],
  },
  {
    id: "bun", genre: "comedy", level: "A1",
    title: ["Sarapan di Hidung", "Breakfast on My Nose", "鼻子上的早餐"],
    art: { sheet: "zh1", row: 3 },
    lines: [
      ["A-Ming membeli bakpao hangat.", "Ming bought a hot steamed bun.", "阿明買了一個熱包子。"],
      ["Ia membelahnya jadi dua. Isinya pasta kacang merah.", "He broke it in half and found sweet red bean paste inside.", "他把包子分成兩半，裡面是紅豆泥。"],
      ["Baru satu gigitan, hidungnya sudah kena pasta kacang merah!", "One bite and his nose had some bean paste too!", "咬了一口，鼻子上也有紅豆泥了！"],
      ["Adiknya tertawa, “Ini tisu buat Kakak!”", "His little sister laughed. “Here’s a tissue!”", "妹妹笑著說：「給你一張衛生紙！」"],
    ],
    quiz: [
      ["包子裡面有什麼？", ["紅豆泥", "雞蛋", "青菜"], 0],
      ["妹妹給了阿明什麼？", ["水", "衛生紙", "筷子"], 1],
    ],
  },
  {
    id: "paper-boat", genre: "adventure", level: "A2",
    title: ["Kejar Perahu Itu!", "Catch That Boat!", "追著小船跑"],
    art: { sheet: "zh2", row: 0 },
    lines: [
      ["Bebek Kecil melihat perahu kertas merah.", "Duckling spotted a red paper boat.", "小鴨看見一艘紅色的紙船。"],
      ["Angin meniup perahu ke bawah jembatan. Bebek segera mengejarnya.", "The wind blew it under the bridge. Duckling raced after it.", "風把紙船吹到橋下，小鴨趕快追上去。"],
      ["Perahu itu tersangkut di rumput di tepi sungai.", "The boat got stuck in the grass by the river.", "紙船卡在河邊的草裡了。"],
      ["Bebek mengembalikan perahu itu kepada gadis kecil.", "Duckling brought the boat back to the little girl.", "小鴨把紙船送回小女孩手裡。"],
    ],
    quiz: [
      ["紙船是什麼顏色？", ["白色", "紅色", "黃色"], 1],
      ["紙船卡在哪裡？", ["樹上", "石頭下", "草裡"], 2],
    ],
  },
  {
    id: "wall-rabbit", genre: "spooky", level: "A1",
    title: ["Kelinci di Dinding", "A Rabbit on the Wall", "牆上的兔子"],
    art: { sheet: "zh2", row: 1 },
    lines: [
      ["Sebelum tidur, Xiaomei melihat kelinci besar di dinding.", "At bedtime, Mei saw a giant rabbit on the wall.", "睡覺前，小美在牆上看到一隻大兔子。"],
      ["Ia kaget dan bersembunyi di balik selimut.", "She got a fright and hid under her blanket.", "她嚇了一跳，躲進被子裡。"],
      ["Ternyata kakaknya sedang membuat bayangan tangan di depan lampu!", "It was her brother making hand shadows by the lamp!", "原來是哥哥在燈前玩手影！"],
      ["“Giliranku! Lihat, ada kupu-kupu!”", "“My turn! Look, a butterfly!”", "「換我了！你看，是蝴蝶！」"],
    ],
    quiz: [
      ["小美躲在哪裡？", ["被子裡", "床底下", "門後面"], 0],
      ["誰做了兔子的影子？", ["媽媽", "哥哥", "小美"], 1],
    ],
  },
  {
    id: "bananas", genre: "friends", level: "A1",
    title: ["Tiga Pisang", "Three Bananas", "三根香蕉"],
    art: { sheet: "zh2", row: 2 },
    lines: [
      ["Monyet Kecil punya tiga buah pisang.", "Monkey had three bananas.", "小猴子有三根香蕉。"],
      ["Ia memberikan satu kepada Burung Nuri.", "He gave one to Parrot.", "他送了一根給鸚鵡。"],
      ["Gajah juga lapar. Ia memberi satu lagi.", "Elephant was hungry too, so he gave away another one.", "大象也餓了，他又送出一根。"],
      ["Pisang terakhir pas untuk dirinya sendiri!", "The last one was just right for him!", "最後一根，正好留給自己！"],
    ],
    quiz: [
      ["小猴子先把香蕉給了誰？", ["大象", "小狗", "鸚鵡"], 2],
      ["小猴子留了幾根香蕉給自己？", ["一根", "兩根", "三根"], 0],
    ],
  },
  {
    id: "lantern", genre: "adventure", level: "A2",
    title: ["Lentera yang Terbang", "The Runaway Lantern", "飛走的燈籠"],
    art: { sheet: "zh2", row: 3 },
    lines: [
      ["Saat Festival Lentera, Xiaojie membawa lentera merah untuk melihat lampion.", "Jie carried his red lantern to the Lantern Festival.", "元宵節到了，小杰提著紅燈籠去看花燈。"],
      ["Angin bertiup dan lenteranya tersangkut di pohon!", "A gust of wind left his lantern hanging in a tree!", "一陣風吹來，燈籠掛在樹上了！"],
      ["Jerapah menunduk dan mengembalikan lentera kepada Xiaojie.", "Giraffe bent down and gave Jie his lantern back.", "長頸鹿低下頭，把燈籠交給小杰。"],
      ["Dari punggung Jerapah, Xiaojie bisa melihat lebih jauh.", "On Giraffe’s back, Jie could see even farther.", "小杰騎在長頸鹿背上，看得更遠了。"],
    ],
    quiz: [
      ["燈籠掛在哪裡？", ["屋頂上", "樹上", "橋下"], 1],
      ["誰幫小杰拿回燈籠？", ["小鳥", "大象", "長頸鹿"], 2],
    ],
  },
  {
    id: "cheese", genre: "mystery", level: "A1",
    title: ["Bau Apa Itu?", "What Smells So Good?", "什麼這麼香？"],
    art: { sheet: "zh3", row: 0 },
    lines: [
      ["Tikus Kecil mencium aroma sedap.", "Mouse smelled something delicious.", "小老鼠聞到一股香味。"],
      ["Ia mengintip mangkuk merah. Hanya ada remah-remah.", "He looked in the red bowl. Only crumbs were left.", "他往紅碗裡看，只剩下一點碎屑。"],
      ["Di bawah meja? Anak anjing sedang tidur.", "Under the table? Puppy was fast asleep.", "桌子底下呢？小狗在睡覺。"],
      ["Ia memanjat tangga dan akhirnya menemukan keju di atas kulkas!", "He climbed a ladder and finally found cheese on top of the fridge!", "他爬上梯子，終於在冰箱上面找到起司！"],
    ],
    quiz: [
      ["桌子底下有誰？", ["小狗", "小貓", "小鳥"], 0],
      ["起司在哪裡？", ["碗裡", "冰箱上面", "冰箱裡面"], 1],
    ],
  },
  {
    id: "snow-nose", genre: "comedy", level: "A1",
    title: ["Hidung Baru", "A Brand New Nose", "雪人的新鼻子"],
    art: { sheet: "zh3", row: 1 },
    lines: [
      ["Panda menggelindingkan bola salju besar.", "Panda rolled a big snowball.", "貓熊滾了一個大雪球。"],
      ["Ia memakai wortel untuk hidung manusia salju.", "He gave the snowman a carrot nose.", "他用紅蘿蔔做雪人的鼻子。"],
      ["“Manis sekali!” Kelinci memakannya sedikit demi sedikit.", "“So sweet!” Bunny ate it bite by bite.", "「好甜！」小兔子一口一口吃了起來。"],
      ["Panda membawa stroberi. “Yang ini jangan dimakan, ya!”", "Panda found a strawberry. “Please leave this one alone!”", "貓熊找來一顆草莓。「這次別吃喔！」"],
    ],
    quiz: [
      ["誰吃了紅蘿蔔？", ["雪人", "小兔子", "貓熊"], 1],
      ["新鼻子是用什麼做的？", ["蘋果", "番茄", "草莓"], 2],
    ],
  },
  {
    id: "shell", genre: "nature", level: "A2",
    title: ["Hadiah dari Ombak", "A Gift from the Waves", "海浪的禮物"],
    art: { sheet: "zh3", row: 2 },
    lines: [
      ["Xiaoxia membuat istana pasir di pantai.", "Xia built a sandcastle on the beach.", "小夏在海邊蓋了一座沙堡。"],
      ["Ombak besar menyapu istana pasir itu.", "A big wave washed her castle away.", "一個大浪把沙堡沖走了。"],
      ["Namun kini ada kerang merah muda di pasir.", "In its place lay a pink seashell.", "沙子裡卻多了一個粉紅色的貝殼。"],
      ["Ia mendekatkan kerang ke telinga. “Laut mengajakku bicara!”", "She held it to her ear. “The sea is talking to me!”", "她把貝殼放在耳邊。「大海在跟我說話！」"],
    ],
    quiz: [
      ["什麼把沙堡沖走了？", ["海浪", "大雨", "小魚"], 0],
      ["小夏把貝殼放在哪裡聽？", ["腳邊", "嘴邊", "耳邊"], 2],
    ],
  },
  {
    id: "frog", genre: "friends", level: "A2",
    title: ["Konser di Hutan", "The Forest Concert", "森林音樂會"],
    art: { sheet: "zh3", row: 3 },
    lines: [
      ["Katak Kecil menabuh drum di hutan.", "Frog played his drum in the forest.", "小青蛙在森林裡打鼓。"],
      ["Dua burung kecil ikut bernyanyi.", "Two little birds sang along.", "兩隻小鳥也跟著唱歌。"],
      ["Burung Hantu di lubang pohon terbangun karena suara gaduh.", "The noise woke Owl in his tree.", "樹洞裡的貓頭鷹被吵醒了。"],
      ["Katak meletakkan drumnya dan bernyanyi lembut agar temannya tertidur.", "Frog put down his drum and sang Owl softly to sleep.", "小青蛙放下鼓，輕輕唱歌哄他睡覺。"],
    ],
    quiz: [
      ["幾隻小鳥一起唱歌？", ["一隻", "兩隻", "三隻"], 1],
      ["青蛙為什麼輕輕唱歌？", ["想叫醒小鳥", "想學打鼓", "想讓貓頭鷹睡覺"], 2],
    ],
  },
  {
    id: "train", genre: "adventure", level: "A2",
    title: ["Jendela Kereta", "The Train Window", "火車的窗戶"],
    art: { sheet: "zh4", row: 0 },
    lines: [
      ["Rubah Kecil naik kereta dengan ransel hijau.", "Fox got on the train with a green backpack.", "小狐狸背著綠色背包上了火車。"],
      ["Di luar jendela terhampar sawah hijau.", "Bright green rice fields stretched past the window.", "窗外是一片綠油油的稻田。"],
      ["Saat kereta memasuki terowongan, jendela tiba-tiba berubah jadi cermin.", "In the tunnel, the window suddenly turned into a mirror.", "火車進了隧道，窗戶突然變成一面鏡子。"],
      ["Begitu keluar dari terowongan, ia melihat laut biru!", "As soon as they came out, he saw the blue sea!", "一出隧道，他就看見了藍色的大海！"],
    ],
    quiz: [
      ["火車進隧道前，小狐狸看到什麼？", ["大海", "沙漠", "稻田"], 2],
      ["窗戶什麼時候像鏡子？", ["在隧道裡", "在車站時", "在海邊時"], 0],
    ],
  },
  {
    id: "milk", genre: "comedy", level: "A1",
    title: ["Siapa Mau Membantu?", "Who Can Help?", "誰來幫忙？"],
    art: { sheet: "zh4", row: 1 },
    lines: [
      ["Adik membawa segelas susu ke meja makan.", "Little Brother carried a glass of milk to the table.", "弟弟端著一杯牛奶走向餐桌。"],
      ["Aduh! Susunya tumpah ke lantai.", "Oops! Milk spilled all over the floor.", "哎呀！牛奶灑在地板上了。"],
      ["Kucing hitam kecil datang dan menjilat sedikit susu.", "A little black cat ran over for a lick.", "小黑貓跑來舔了一口。"],
      ["“Terima kasih, sisanya biar aku yang lap!”", "“Thanks! I’ll wipe up the rest!”", "「謝謝你，剩下的我來擦！」"],
    ],
    quiz: [
      ["弟弟打翻了什麼？", ["果汁", "牛奶", "水"], 1],
      ["跑來的小貓是什麼顏色？", ["黑色", "白色", "灰色"], 0],
    ],
  },
  {
    id: "shoes", genre: "comedy", level: "A1",
    title: ["Sepatu Siapa?", "Whose Shoes?", "誰的紅鞋子？"],
    art: { sheet: "zh4", row: 2 },
    lines: [
      ["Domba Kecil mengenakan sepatu merah besar.", "Lamb put on a big pair of red shoes.", "小羊穿上了一雙大紅鞋。"],
      ["Baru dua langkah, ia sudah jatuh.", "She fell over after just two steps.", "才走兩步，她就跌倒了。"],
      ["Saat itu Beruang Besar datang tanpa alas kaki.", "Just then, Bear came along barefoot.", "這時候，大熊光著腳走過來。"],
      ["Beruang memakai sepatu merah, Domba memakai sepatu kuning. Pas sekali!", "Red shoes for Bear, yellow shoes for Lamb. A perfect fit!", "大熊穿紅鞋，小羊穿黃鞋，大小剛剛好！"],
    ],
    quiz: [
      ["小羊為什麼跌倒了？", ["鞋子太大", "路上有水", "她想睡覺"], 0],
      ["最後誰穿紅鞋？", ["小羊", "小兔", "大熊"], 2],
    ],
  },
  {
    id: "bird-post", genre: "romance", level: "A2",
    title: ["Tukang Pos Bersayap", "Post by Wing", "會飛的郵差"],
    art: { sheet: "zh4", row: 3 },
    lines: [
      ["Xiaofang membawa surat cinta dari Kakek untuk Nenek.", "Fang carried a love letter from Grandpa to Grandma.", "小芳拿著爺爺寫給奶奶的情書。"],
      ["Tiba-tiba surat itu diterbangkan angin!", "Suddenly the wind snatched it away!", "突然，風把信吹走了！"],
      ["Seekor burung biru menangkap surat itu dengan paruhnya.", "A blue bird caught the letter in its beak.", "一隻藍色的小鳥用嘴接住了信。"],
      ["Nenek menerima surat itu dan tersenyum. “Dia masih ingat hari jadi pernikahan kita!”", "Grandma smiled as she took the letter. “He remembered our anniversary!”", "奶奶收到信，笑了。「他還記得我們的結婚紀念日！」"],
    ],
    quiz: [
      ["這封信是寫給誰的？", ["妹妹", "奶奶", "小鳥"], 1],
      ["小鳥用什麼接住信？", ["嘴巴", "翅膀", "腳"], 0],
    ],
  },
  {
    id: "fireflies", genre: "nature", level: "A2",
    title: ["Jalan Bercahaya", "The Glowing Path", "發光的小路"],
    art: { sheet: "zh5", row: 0 },
    lines: [
      ["Rakun Kecil masuk ke hutan bambu dan lupa waktu pulang.", "Raccoon wandered into a bamboo grove and forgot the time.", "小浣熊走進竹林，忘了回家的時間。"],
      ["Hari mulai gelap. Seekor kunang-kunang terbang ke hadapannya.", "As night fell, a firefly flew up to him.", "天黑了，一隻螢火蟲飛到他面前。"],
      ["Banyak cahaya hijau kecil berderet membentuk jalan berliku.", "Tiny green lights lined up to make a winding path.", "好多小綠燈排成一條彎彎的路。"],
      ["Ia mengikuti cahaya itu hingga akhirnya kembali ke pelukan Ibu.", "He followed the lights all the way back to Mum.", "他跟著亮光走，終於回到媽媽身邊。"],
    ],
    quiz: [
      ["小浣熊走進了哪裡？", ["竹林", "教室", "公園"], 0],
      ["誰幫他照亮回家的路？", ["小鳥", "螢火蟲", "蝴蝶"], 1],
    ],
  },
  {
    id: "pancake", genre: "family", level: "A1",
    title: ["Kejutan untuk Ayah", "A Surprise for Dad", "給爸爸的驚喜"],
    art: { sheet: "zh5", row: 1 },
    lines: [
      ["Hari ini Hari Ayah. Mula-mula Xiao’an memecahkan telur ke dalam mangkuk.", "It was Father’s Day. First, An cracked an egg into a bowl.", "今天是父親節，小安先在碗裡打了一顆蛋。"],
      ["Ia mengaduk adonan.", "She stirred the batter.", "她把麵糊攪一攪。"],
      ["Panekuk bundar di wajan perlahan berubah keemasan.", "A round pancake slowly turned golden in the pan.", "圓圓的鬆餅在鍋子裡慢慢變成金黃色。"],
      ["Xiao’an memotong panekuk menjadi bentuk hati untuk Ayah.", "An cut it into a heart for Dad.", "小安把鬆餅切成愛心，送給爸爸。"],
    ],
    quiz: [
      ["小安先在碗裡打了什麼？", ["牛奶", "奶油", "雞蛋"], 2],
      ["爸爸收到什麼形狀的鬆餅？", ["愛心形", "三角形", "正方形"], 0],
    ],
  },
  {
    id: "race", genre: "friends", level: "A2",
    title: ["Lomba yang Berbeda", "A Different Race", "不一樣的比賽"],
    art: { sheet: "zh5", row: 2 },
    lines: [
      ["Kura-kura dan Kelinci berjajar di garis awal.", "Turtle and Rabbit lined up for a race.", "烏龜和兔子站在起跑線上。"],
      ["Kelinci berlari cepat dan langsung melesat ke depan.", "Rabbit was fast and raced ahead in no time.", "兔子跑得快，一下子就跑到前面。"],
      ["Namun tali sepatunya lepas. Kelinci terpaksa berhenti.", "But a shoelace came loose and Rabbit had to stop.", "可是鞋帶鬆了，兔子只好停下來。"],
      ["Kura-kura menyusul. “Tenang, biar aku bantu ikat!”", "Turtle caught up. “Take your time. I’ll tie it for you!”", "烏龜追上來了。「別急，我幫你綁！」"],
    ],
    quiz: [
      ["兔子為什麼停下來？", ["跑累了", "鞋帶鬆了", "下雨了"], 1],
      ["烏龜做了什麼？", ["自己跑走了", "脫掉鞋子", "幫忙綁鞋帶"], 2],
    ],
  },
  {
    id: "paint", genre: "comedy", level: "A2",
    title: ["Setetes Jingga", "A Drop of Orange", "一滴橘色"],
    art: { sheet: "zh5", row: 3 },
    lines: [
      ["Xiaowen sedang melukis laut biru.", "Wen was painting a blue sea.", "小文正在畫一片藍色的大海。"],
      ["Aduh! Cat jingga menetes ke lautnya.", "Oh no! Orange paint dripped into the sea.", "糟糕！橘色的顏料滴到海裡了。"],
      ["Ia berpikir sebentar lalu menambahkan ekor dan mata pada tetesan itu.", "She thought for a moment and gave the drop a tail and eyes.", "她想了一下，幫那滴顏料加上尾巴和眼睛。"],
      ["“Lihat, sekarang ada ikan mas di lautku!”", "“Look! Now a goldfish lives in my sea!”", "「你看，我的大海裡多了一條金魚！」"],
    ],
    quiz: [
      ["滴下來的顏料是什麼顏色？", ["橘色", "藍色", "白色"], 0],
      ["小文把那滴顏料畫成什麼？", ["太陽", "金魚", "小船"], 1],
    ],
  },
  {
    id: "eyes", genre: "spooky", level: "A1",
    title: ["Mata di Kegelapan", "Eyes in the Dark", "黑暗裡的眼睛"],
    art: { sheet: "zh6", row: 0 },
    lines: [
      ["Anjing Kecil bermain bola kuning di taman.", "Puppy was playing with a yellow ball in the park.", "小狗在公園裡玩黃球。"],
      ["Bolanya menggelinding ke lubang pohon yang gelap.", "The ball rolled into a dark hollow log.", "球滾進了黑黑的樹洞。"],
      ["Lho? Ada sepasang mata bersinar di dalamnya!", "Wait! Two bright eyes shone inside!", "咦？裡面有一雙亮亮的眼睛！"],
      ["Landak Kecil mendorong bola keluar. “Boleh main bersama?”", "Hedgehog rolled the ball out. “Can I play too?”", "小刺蝟把球推出來。「一起玩好嗎？」"],
    ],
    quiz: [
      ["球滾到哪裡去了？", ["樹洞裡", "水裡", "椅子下"], 0],
      ["那是誰的眼睛？", ["小貓的", "小狗的", "小刺蝟的"], 2],
    ],
  },
  {
    id: "melon", genre: "friends", level: "A1",
    title: ["Tok Tok, Semangka!", "Knock, Knock, Melon!", "西瓜咚咚咚"],
    art: { sheet: "zh6", row: 1 },
    lines: [
      ["Babi Kecil menjual semangka di pasar.", "Piglet sold watermelons at the market.", "小豬在市場賣西瓜。"],
      ["Ia mengetuk semangka dan mendengarkan dengan saksama.", "He tapped a melon and listened closely.", "他敲敲西瓜，仔細聽一聽。"],
      ["Setelah dibelah, ternyata dalamnya merah sekali!", "He cut it open. Bright red inside!", "切開一看，裡面紅通通的！"],
      ["“Ini yang paling manis. Ayo kita makan bersama!”", "“This one is the sweetest. Let’s share it!”", "「這個最甜，大家一起吃吧！」"],
    ],
    quiz: [
      ["小豬在哪裡賣西瓜？", ["學校", "市場", "車站"], 1],
      ["切開的西瓜裡面是什麼顏色？", ["綠色", "黃色", "紅色"], 2],
    ],
  },
  {
    id: "balloon", genre: "adventure", level: "A1",
    title: ["Terbang Bersama Naga", "Flying with a Dragon", "跟著小龍飛"],
    art: { sheet: "zh6", row: 2 },
    lines: [
      ["Gajah Kecil memegang balon merah dengan belalainya.", "Elephant held a red balloon with his trunk.", "小象用鼻子拉著一個紅氣球。"],
      ["Talinya putus. Balon terbang ke langit.", "The string broke and the balloon floated up.", "線斷了，氣球飛上了天。"],
      ["Seekor naga hijau kecil menangkap balon itu.", "A little green dragon caught it.", "一條綠色的小龍接住了氣球。"],
      ["“Mau terbang bersama?” Gajah duduk riang di punggung naga.", "“Want to fly too?” Elephant happily climbed onto Dragon’s back.", "「要不要一起飛？」小象開心地坐上龍背。"],
    ],
    quiz: [
      ["氣球為什麼飛走了？", ["下雨了", "小象睡著了", "線斷了"], 2],
      ["誰接住了氣球？", ["小龍", "小象", "小鳥"], 0],
    ],
  },
  {
    id: "mitten", genre: "mystery", level: "A2",
    title: ["Sarung Tangan Biru", "One Blue Mitten", "一隻藍手套"],
    art: { sheet: "zh6", row: 3 },
    lines: [
      ["Xiaodong menemukan sebuah sarung tangan biru di bangku panjang.", "Dong found a blue mitten on a bench.", "小東在長椅上撿到一隻藍手套。"],
      ["Ia mencoba memakainya, tetapi terlalu kecil.", "He tried it on. It was too small.", "他試著戴上，手套太小了。"],
      ["Di dekatnya ada gadis kecil menangis. Ia hanya memakai satu sarung tangan biru.", "Nearby a little girl was crying. She wore just one blue mitten.", "旁邊有個小女孩在哭，手上只戴著一隻藍手套。"],
      ["“Ini punyamu?” Gadis itu tersenyum dan menjabat tangannya.", "“Is this yours?” The girl smiled and shook his hand.", "「這是你的嗎？」小女孩笑著握住他的手。"],
    ],
    quiz: [
      ["小東在哪裡撿到手套？", ["樹下", "長椅上", "口袋裡"], 1],
      ["手套對小東來說怎麼樣？", ["太大", "剛剛好", "太小"], 2],
    ],
  },
  {
    id: "moustache", genre: "family", level: "A1",
    title: ["Kumis Manis", "A Sweet Moustache", "甜甜的鬍子"],
    art: { sheet: "en6", row: 0 },
    lines: [
      ["Xiaoling melihat penjual membuat gulali kapas.", "Ling watched a vendor make candyfloss.", "小玲看著老闆做棉花糖。"],
      ["Gulali merah muda itu lebih besar dari wajahnya!", "The pink candyfloss was bigger than her face!", "粉紅色的棉花糖比她的臉還大！"],
      ["Setelah satu gigitan, muncul kumis merah muda di atas bibirnya.", "One bite gave her a pink moustache.", "吃了一口，嘴巴上面就長出粉紅色的鬍子。"],
      ["“Kakek, lihat! Aku juga berkumis!”", "“Grandpa, look! I have a moustache too!”", "「爺爺，你看！我也有鬍子了！」"],
    ],
    quiz: [
      ["小玲吃了什麼？", ["棉花糖", "巧克力", "冰淇淋"], 0],
      ["小玲的鬍子是什麼顏色？", ["白色", "粉紅色", "黑色"], 1],
    ],
  },
];

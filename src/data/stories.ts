export type Triple = [string,string,string]; // Indonesian, English, Traditional Chinese
type Line = [string,string,string,string]; // Traditional Chinese, pinyin, Indonesian, English
// Each page begins in the quiet gap before its sentence, in seconds.
export type StoryTrack = { file: string; pages: number[] };
type Story = {
  genre: Triple; title: Triple; level: string;
  englishAudio: StoryTrack;
  lines: Line[];
  quiz: [string, string[], number][];
};

export const englishQuizzes: Story["quiz"][] = [
  [["What colour was the fish?",["Red","Blue","Green"],1],["What was in the box?",["A sheet of paper","Two fish","An apple"],0]],
  [["Where did the sound come from?",["Outside","On a desk","Behind a shelf"],2],["What was under the sheet?",["A puppy","A bird","A teacher"],0]],
  [["How long did Bai wait?",["One day","An hour","Ten minutes"],2],["What was the same about the letters?",["The stamps","The words","The address"],1]],
  [["What did the bee use as a boat?",["A leaf","A stone","Paper"],0],["What was behind the door?",["Gold","Flowers","A map"],1]],
];

export const stories: Story[] = [
  {
    genre: ["Komedi","Comedy","喜劇"], title: ["Bekal si Kucing","The Fish Lunchbox","小貓的便當"], level:"A1",
    englishAudio: { file: "fish-lunchbox", pages: [0, 4.42, 7.52, 11.5, 15.54, 18.05, 21.22] },
    lines: [
      ["小貓背著書包去上學。","Xiǎo māo bēi zhe shū bāo qù shàng xué.","Kucing kecil berangkat sekolah membawa tas.","Little Cat put on his backpack and went to school."],
      ["今天，他帶了一條大魚。","Jīn tiān, tā dài le yì tiáo dà yú.","Hari ini dia membawa seekor ikan besar.","Today he brought a big fish."],
      ["同學問：「魚怎麼是藍色的？」","Tóng xué wèn: Yú zěn me shì lán sè de?","Temannya bertanya, “Kenapa ikannya biru?”","A classmate asked, “Why is your fish blue?”"],
      ["小貓一笑，打開魚的嘴巴。","Xiǎo māo yí xiào, dǎ kāi yú de zuǐ ba.","Si kucing tersenyum dan membuka mulut ikan.","Little Cat smiled and opened the fish’s mouth."],
      ["原來，那是一個便當盒！","Yuán lái, nà shì yí ge biàn dāng hé!","Ternyata itu kotak bekal!","It was a lunchbox!"],
      ["裡面呢？只有一張紙。","Lǐ miàn ne? Zhǐ yǒu yì zhāng zhǐ.","Isinya? Hanya selembar kertas.","Inside? Just a sheet of paper."],
      ["上面寫著：「魚今天請假，去游泳了！」","Shàng miàn xiě zhe: Yú jīn tiān qǐng jià, qù yóu yǒng le!","Tulisannya, “Ikan izin libur untuk berenang!”","It said, “The fish took the day off to go swimming!”"],
    ],
    quiz: [["便當盒是什麼顏色？",["紅色","藍色","綠色"],1],["盒子裡有什麼？",["一張紙","兩條魚","一個蘋果"],0]],
  },
  {
    genre: ["Seram ringan","Spooky","微恐怖"], title: ["Hantu Perpustakaan","The Library Ghost","圖書館的小鬼"], level:"A2",
    englishAudio: { file: "library-ghost", pages: [0, 3.63, 7.76, 11.36, 14.6, 18.2, 22.56] },
    lines: [
      ["晚上九點，圖書館關門了。","Wǎn shàng jiǔ diǎn, tú shū guǎn guān mén le.","Perpustakaan tutup pukul sembilan malam.","At nine that night, the library closed."],
      ["書架後面傳來奇怪的聲音。","Shū jià hòu miàn chuán lái qí guài de shēng yīn.","Ada suara aneh dari balik rak buku.","A strange sound came from behind a shelf."],
      ["一個白色的影子慢慢走來。","Yí ge bái sè de yǐng zi màn màn zǒu lái.","Bayangan putih itu mendekat perlahan.","A white shadow crept closer."],
      ["小安嚇得不敢動。","Xiǎo Ān xià de bù gǎn dòng.","Xiao An ketakutan sampai tak berani bergerak.","An was too scared to move."],
      ["「你是鬼嗎？」小安小聲地問。","Nǐ shì guǐ ma? Xiǎo Ān xiǎo shēng de wèn.","“Kamu hantu?” bisik Xiao An.","“Are you a ghost?” An whispered."],
      ["「汪！」白布下面伸出一條尾巴。","Wāng! Bái bù xià miàn shēn chū yì tiáo wěi ba.","“Guk!” Sebuah ekor muncul dari balik kain putih.","“Woof!” A tail poked out from under the sheet."],
      ["是小狗！可是，誰在後面說「喵」？","Shì xiǎo gǒu! Kě shì, shéi zài hòu miàn shuō miāo?","Seekor anjing! Tapi siapa yang mengeong di belakangnya?","A puppy! But who said “meow” behind it?"],
    ],
    quiz: [["聲音從哪裡傳來？",["門外","桌子上","書架後面"],2],["白布下面是什麼？",["小狗","小鳥","老師"],0]],
  },
  {
    genre: ["Romansa","Romance","愛情"], title: ["Surat di Jembatan","Two Letters","橋上的兩封信"], level:"A1",
    englishAudio: { file: "two-letters", pages: [0, 3.91, 6.96, 11.53, 15.1, 19.06, 23.11] },
    lines: [
      ["春天到了，橋邊的花開了。","Chūn tiān dào le, qiáo biān de huā kāi le.","Musim semi tiba. Bunga di tepi jembatan bermekaran.","Spring arrived. Flowers bloomed by the bridge."],
      ["小白寫了一封信給小雪。","Xiǎo Bái xiě le yì fēng xìn gěi Xiǎo Xuě.","Bai menulis sepucuk surat untuk Xue.","Bai wrote Xue a letter."],
      ["「我喜歡你。一起去看花，好嗎？」","Wǒ xǐ huān nǐ. Yì qǐ qù kàn huā, hǎo ma?","“Aku suka kamu. Mau melihat bunga bersama?”","“I like you. Want to see the flowers together?”"],
      ["他在橋上等了十分鐘。","Tā zài qiáo shàng děng le shí fēn zhōng.","Dia menunggu sepuluh menit di jembatan.","He waited on the bridge for ten minutes."],
      ["小雪來了，手裡也有一封信。","Xiǎo Xuě lái le, shǒu lǐ yě yǒu yì fēng xìn.","Xue datang membawa surat juga.","Xue arrived with a letter of her own."],
      ["兩封信寫的話一模一樣！","Liǎng fēng xìn xiě de huà yì mú yí yàng!","Isi kedua surat itu sama persis!","The two letters said exactly the same thing!"],
      ["兩隻兔子笑了，一起去看花。","Liǎng zhī tù zi xiào le, yì qǐ qù kàn huā.","Dua kelinci itu tersenyum lalu pergi melihat bunga bersama.","The two rabbits smiled and went to see the flowers together."],
    ],
    quiz: [["小白等了多久？",["一天","一小時","十分鐘"],2],["兩封信有什麼一樣？",["郵票","寫的話","地址"],1]],
  },
  {
    genre: ["Petualangan","Adventure","冒險"], title: ["Kunci Emas","The Golden Key","金色的鑰匙"], level:"A2",
    englishAudio: { file: "golden-key", pages: [0, 3.65, 7.35, 10.7, 15.32, 19.38, 22.99, 28.28] },
    lines: [
      ["小蜜蜂在河邊找到一張地圖。","Xiǎo mì fēng zài hé biān zhǎo dào yì zhāng dì tú.","Lebah kecil menemukan peta di tepi sungai.","Little Bee found a map by the river."],
      ["地圖上畫了一把金色的鑰匙。","Dì tú shàng huà le yì bǎ jīn sè de yào shi.","Pada peta tergambar kunci emas.","A golden key was drawn on the map."],
      ["他把一片大葉子當成小船。","Tā bǎ yí piàn dà yè zi dàng chéng xiǎo chuán.","Dia memakai daun besar sebagai perahu.","He used a big leaf as a boat."],
      ["小船經過三座橋，來到瀑布前。","Xiǎo chuán jīng guò sān zuò qiáo, lái dào pù bù qián.","Perahu melewati tiga jembatan dan tiba di air terjun.","The boat passed three bridges and reached a waterfall."],
      ["鑰匙就在水裡，閃閃發光。","Yào shi jiù zài shuǐ lǐ, shǎn shǎn fā guāng.","Kunci itu berkilau di dalam air.","There was the key, shining in the water."],
      ["他用鑰匙打開石門。","Tā yòng yào shi dǎ kāi shí mén.","Dia memakai kunci untuk membuka pintu batu.","He used it to unlock a stone door."],
      ["門後沒有金子，只有一片花海。","Mén hòu méi yǒu jīn zi, zhǐ yǒu yí piàn huā hǎi.","Di balik pintu bukan emas, melainkan lautan bunga.","Beyond the door lay a sea of flowers instead of gold."],
      ["「這才是蜜蜂的寶藏！」","Zhè cái shì mì fēng de bǎo zàng!","“Inilah harta karun lebah!”","“Now that’s a bee’s treasure!”"],
    ],
    quiz: [["小船是用什麼做的？",["葉子","石頭","紙"],0],["石門後面有什麼？",["金子","花海","地圖"],1]],
  },
];

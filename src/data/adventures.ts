import type { Triple } from "./stories";
import { films, type Collection } from "./films";

export type Setting = "hills" | "snow" | "forest" | "sea" | "stars" | "town";
export interface Adventure {
  id: number;
  group: Collection;
  title: Triple;
  words: string[];
  clues: Triple[];
  meanings: Triple[];
  ending: Triple;
  // Vector episodes run on the interactive stage. Other Mandarin scenes use the original films.
  setting?: Setting;
  props?: string[];
}

type Script = [Triple, Triple, Triple, Triple, Triple];
const mandarinScripts: Record<number, Script> = {
  0: [
    ["Bintang yang tersesat","The lost star","迷路的小星星"],
    ["Kelinci menemukan bintang saat matahari terbit. Sapa dia!","Bunny finds a star at sunrise. How do you greet it?","小兔在日出時撿到一顆星星。怎麼跟它打招呼？"],
    ["Saat makan siang, bintang terbangun di atas jembatan. Sapa dia!","It’s noon. The star wakes above the bridge. How do you greet it?","中午了，星星在橋上方醒來。怎麼問候它？"],
    ["Bintang sudah sampai di rumah. Ucapkan sesuatu sebelum dia tidur.","The star is home. What do you say before it falls asleep?","星星到家了。睡覺前，你會對它說什麼？"],
    ["Lihat! Bintang kecil berkedip untukmu.","Look up! The little star is winking at you.","抬頭看！小星星在對你眨眼呢。"],
  ],
  1: [
    ["Rombongan ikan","The fish parade","小魚遊行"],
    ["Seekor ikan tersesat. Berapa ikan yang menunggu kita?","One fish lost the parade. How many are waiting for us?","有一條魚跟丟了隊伍。現在有幾條魚在等我們？"],
    ["Temannya menyusul. Ada berapa sekarang?","A friend swims over. How many are there now?","又游來一個朋友，現在有幾條魚？"],
    ["Si kecil akhirnya datang. Hitung ketiganya!","The baby catches up. Count the whole trio!","小魚寶寶也追上來了。三個好朋友共有幾條魚？"],
    ["Mereka membentuk barisan dan berenang pulang bersama.","They line up and swim home together.","小魚排好隊，一起游回家。"],
  ],
  2: [
    ["Jejak wortel","The carrot trail","胡蘿蔔在哪裡"],
    ["Kelinci mengikuti jejak di sisi kiri. Ke mana ia melompat?","Bunny spots tracks on the left. Which way should he hop?","小兔看到左邊有腳印。牠該往哪邊跳？"],
    ["Daun bergoyang di sebelah kanan. Ke mana sekarang?","Leaves rustle on the right. Where next?","右邊的葉子動了。接著往哪邊走？"],
    ["Wortel ada di antara kedua jejak. Pilih posisinya.","The carrot is between the two trails. Where is it?","胡蘿蔔在兩條小路之間，在哪裡呢？"],
    ["Kres! Ternyata ada wortel untuk semua.","Crunch! There are enough carrots for everyone.","喀嚓！胡蘿蔔夠大家一起吃了。"],
  ],
  3: [
    ["Pos langit","Sky mail","風箏郵局"],
    ["Antar surat pertama ke atap berwarna tomat.","Deliver a letter to the roof the color of a tomato.","第一封信要送到跟番茄同色的屋頂。"],
    ["Surat kedua untuk rumah berwarna pisang matang.","The next house is the color of a ripe banana.","下一封信要送到跟熟香蕉同色的房子。"],
    ["Surat terakhir untuk perahu sewarna laut.","The last letter goes to a boat the color of the sea.","最後一封信要送到跟大海同色的船上。"],
    ["Semua surat sudah terkirim!","Every letter has arrived!","所有的信都送到了！"],
  ],
  4: [
    ["Rumah untuk tikus","A home for Mouse","小老鼠蓋房子"],
    ["Tikus ingin jendela tanpa sudut. Pilih bentuknya.","Mouse wants a window with no corners. Pick a shape.","小老鼠想要一扇沒有角的窗。選哪個形狀？"],
    ["Atapnya punya tiga sisi. Mana yang pas?","The roof has three sides. Which piece fits?","屋頂有三條邊。哪一塊合適？"],
    ["Lantainya perlu ubin dengan empat sisi sama panjang dan empat sudut siku-siku.","Pick a floor tile with four equal sides and four square corners.","地磚有四條一樣長的邊和四個直角。選哪一塊？"],
    ["Rumah selesai! Tikus melambai dari jendela.","A tiny paw waves from the new window.","小老鼠從新窗戶向你揮手！"],
  ],
  5: [
    ["Piknik segala cuaca","A picnic in three seasons","變天的野餐"],
    ["Keluarkan topi! Cuaca apa yang membuat bayangan tampak jelas?","Hats on! What weather makes a clear shadow?","戴上帽子！什麼天氣會讓影子很清楚？"],
    ["Ada tetesan air di keranjang. Mengapa kita perlu payung?","Drops hit our basket. Why do we need an umbrella?","水滴落在籃子上。為什麼要撐傘？"],
    ["Kini ada serpihan putih dingin. Apa yang terjadi?","Cold white flakes land on our noses. What’s happening?","冰冰的白色小花落在鼻子上。天氣怎麼了？"],
    ["Kita berbagi sup hangat dengan manusia salju.","We share warm soup with a snowman.","我們跟雪人一起喝熱湯。"],
  ],
  6: [
    ["Jam yang hilang","The missing clock","時鐘不見了"],
    ["Jam burung hantu hilang. Kapan kita sarapan?","Owl lost her clock. When do we eat breakfast?","貓頭鷹的時鐘不見了。什麼時候吃早餐？"],
    ["Bayangan memanjang dan matahari mulai tenggelam. Kapan itu?","Shadows grow long as the sun sets. What time of day is it?","影子變長，太陽快下山了。這是什麼時候？"],
    ["Bintang sudah muncul. Kapan burung hantu bangun untuk berburu?","Stars are out. When does Owl wake up to hunt?","星星出來了。貓頭鷹什麼時候起床去找食物？"],
    ["Terdengar detak dari sarang. Ternyata jamnya di sana!","Tick-tock! The clock was in her nest all along.","滴答滴答！原來時鐘就在鳥巢裡。"],
  ],
  7: [
    ["Kebun rahasia","The secret garden","祕密花園"],
    ["Apa yang kita tanam agar kebun mulai tumbuh?","What tiny thing do we plant to start a garden?","先把哪個小東西種進土裡？"],
    ["Ada ujung hijau yang muncul. Apa yang baru saja terjadi?","A green tip pokes through the soil. What did the seed do?","泥土裡冒出綠色的小尖頭。種子怎麼了？"],
    ["Lebah menunggu kelopak terbuka. Apa yang harus dilakukan tanaman?","Bees are waiting for petals to open. What must the plant do?","蜜蜂等著花瓣打開。植物要怎麼樣了？"],
    ["Lebah kecil menemukan kebunmu!","A tiny bee discovers your garden!","小蜜蜂找到你的花園了！"],
  ],
  8: [
    ["Pemandu di langit","Sky scouts","天空偵探"],
    ["Cari benda yang menghangatkan wajahmu di siang hari.","Find the light that warms your face in the daytime.","找出白天讓臉暖暖的天體。"],
    ["Apa yang tampak seperti pisang atau lingkaran di malam hari?","What can look like a banana or a full circle at night?","夜裡什麼有時像香蕉，有時像圓盤？"],
    ["Ayo hubungkan titik-titik berkelip di langit. Apa itu?","Connect the tiny twinkling dots. What are they?","把天空中閃爍的小點連起來。它們是什麼？"],
    ["Titik-titiknya membentuk beruang!","Your dots make a bear in the sky!","天上的小點連成一隻熊！"],
  ],
  9: [
    ["Surat dalam botol","Message in a bottle","漂流瓶的旅行"],
    ["Peta dimulai di puncak bersalju. Kita naik ke mana?","The map begins on a snowy peak. Where do we climb?","地圖從白雪覆蓋的山頂開始。我們要爬上哪裡？"],
    ["Botol itu mengapung di air asin yang luas. Di mana?","The bottle floats in a huge stretch of salt water. Where is it?","瓶子漂在一大片鹹水裡。那是哪裡？"],
    ["Susuri aliran air tawar untuk menemukan pengirimnya.","Follow the flowing fresh water upstream to find the sender.","沿著流動的淡水往上游找寄信的人。"],
    ["Di tepi sungai, teman baru melambai.","A new friend waves from the riverbank.","河邊的新朋友在向你揮手。"],
  ],
  10: [
    ["Rumah hewan kecil","Pet detectives","尋找小動物"],
    ["Ada suara mengeong di bawah meja. Siapa di sana?","We hear a meow under the table. Who is hiding?","桌下傳來喵喵聲。誰躲在那裡？"],
    ["Ada yang menggonggong di pintu. Buka untuk siapa?","Someone barks at the door. Who wants to come in?","門口傳來汪汪聲。誰想進來？"],
    ["Teman bertelinga panjang melompat masuk. Siapa dia?","A long-eared friend hops in. Who is it?","長耳朵的朋友跳進來了。牠是誰？"],
    ["Ketiganya tidur di satu bantal.","All three curl up on one pillow.","三隻小動物擠在同一個枕頭上睡著了。"],
  ],
  11: [
    ["Pagi yang ramai","Farm wake-up call","農場起床號"],
    ["Siapa yang mendengkur di kubangan lumpur?","Who is snorting in the mud?","誰在泥巴裡發出呼嚕聲？"],
    ["Siapa yang memberi susu untuk sarapan?","Who gives us milk for breakfast?","早餐的牛奶是誰提供的？"],
    ["Telur menetas! Siapa yang mencicit di dalamnya?","An egg cracks. Who is peeping inside?","蛋殼裂開了！誰在裡面嘰嘰叫？"],
    ["Semua sudah bangun kecuali petani!","Everyone is awake except the farmer!","大家都醒了，只有農夫還在睡！"],
  ],
  12: [
    ["Penyelam kecil","The pearl patrol","珍珠搜查隊"],
    ["Cari penyelam bercangkang dan bersirip.","Find the swimmer with a shell and flippers.","找出有殼又有鰭狀肢的泳將。"],
    ["Siapa yang bisa mencari mutiara dengan delapan lengan?","Who can search for a pearl with eight arms?","誰能用八隻腕足找珍珠？"],
    ["Siapa yang berjalan menyamping membawa mutiara dengan capit?","Who walks sideways with a pearl in its claw?","誰用螯夾著珍珠，橫著走路？"],
    ["Mutiara kembali ke kerangnya.","The pearl is back in its shell.","珍珠回到貝殼裡了。"],
  ],
  13: [
    ["Pesta bunga","A flower party","花園派對"],
    ["Tamu pertama membuat madu. Siapa dia?","Our first guest makes honey. Who is it?","第一位客人會釀蜜。牠是誰？"],
    ["Cari tamu bersayap lebar warna-warni.","Invite the guest with wide colorful wings.","請找出翅膀又大又繽紛的客人。"],
    ["Siapa yang memakai mantel merah berbintik hitam?","Who wears a red coat with black dots?","誰穿著有黑點的紅外套？"],
    ["Semua tamu menari di antara bunga.","Every guest dances among the flowers.","客人都在花叢中跳舞。"],
  ],
  14: [
    ["Hadiah untuk siapa?","Zoo surprise","動物園送禮記"],
    ["Siapa yang mau sekeranjang bambu?","Who would like a basket of bamboo?","誰想要一籃竹子？"],
    ["Siapa yang bisa menyemprot air dengan hidungnya?","Who can spray water with a long nose?","誰能用長鼻子噴水？"],
    ["Sisir besar ini untuk hewan bersurai. Siapa dia?","Give this big comb to the animal with a mane.","把大梳子送給有鬃毛的動物。"],
    ["Singa merapikan surainya untuk foto bersama.","Lion brushes his mane for a group photo.","獅子梳好鬃毛，大家一起拍照。"],
  ],
  15: [
    ["Bekal piknik","The picnic puzzle","野餐籃的祕密"],
    ["Pilih buah renyah berbiji kecil yang tumbuh di pohon.","Pack a crunchy tree fruit with tiny seeds.","選一種長在樹上、咬起來脆脆的水果。"],
    ["Apa yang kuning dan melengkung seperti bulan sabit?","What’s yellow and curved like a crescent moon?","哪個水果黃黃的，彎得像月牙？"],
    ["Pilih buah besar berkulit hijau untuk dibagi.","Choose a big green fruit to slice and share.","選一個綠皮的大水果，切開來分享。"],
    ["Semua dapat sepotong buah!","Everyone gets a slice!","每個人都分到一片水果！"],
  ],
  16: [
    ["Sup pelangi","Rainbow soup","彩虹湯"],
    ["Cari akar jingga untuk sup kita.","Find an orange root for our soup.","幫我們找一種橘色的根菜。"],
    ["Tambahkan buah merah berair yang biasa dimasak dengan telur.","Add a juicy red fruit often served with eggs.","加一種常跟蛋一起炒的紅色蔬果。"],
    ["Biji kuningnya berbaris rapi. Apa itu?","Which one has golden kernels in neat rows?","哪一種有一排排金黃色的顆粒？"],
    ["Sup tiga warna siap disajikan.","Our three-color soup is ready.","三色湯完成了！"],
  ],
  17: [
    ["Kedai keliling","A tiny lunch cart","午餐小攤車"],
    ["Pelanggan ingin semangkuk butiran putih.","Our first guest wants a bowl of white grains.","第一位客人要一碗白白的米粒。"],
    ["Siapa yang memesan makanan panjang yang bisa diseruput? Pilih makanannya.","Next order! Which long food can you slurp?","下一份要長長的，可以吸著吃。是哪一樣？"],
    ["Terakhir, cari isian yang dibungkus kulit tipis.","Find the little parcels of filling in thin dough.","最後要用薄麵皮包著餡的食物。"],
    ["Pesanan terakhir untuk koki kecil kita.","The last order was for our little chef.","最後一份是小廚師自己的午餐。"],
  ],
  18: [
    ["Kafe beruang","Bear’s café","小熊飲料店"],
    ["Pilih air bening yang sudah direbus.","Pour a clear drink that has been boiled.","倒一杯煮過的透明飲料。"],
    ["Tamu kedua ingin minuman putih dari sapi.","The next guest wants a white drink from a cow.","下一位客人要來自乳牛的白色飲料。"],
    ["Jeruknya sudah diperas. Kita membuat apa?","The oranges are squeezed. What did we make?","柳橙榨好了。我們做了什麼？"],
    ["Bahkan beruang kecil mendapat minuman.","Even little Bear gets a drink.","連小熊也喝到飲料了。"],
  ],
  19: [
    ["Ulang tahun rahasia","A secret birthday","生日驚喜"],
    ["Di mana kita menaruh lilin ulang tahun?","Where should the birthday candles go?","生日蠟燭要插在哪裡？"],
    ["Yang mana harus dimakan sebelum mencair?","Which treat must we eat before it melts?","哪個甜點要趁還沒融化趕快吃？"],
    ["Camilan bundar mana yang berlubang di tengah?","Which round treat has a hole in the middle?","哪種圓形甜點的中間有個洞？"],
    ["Kejutan! Hari ini ulang tahun si pembuat kue.","Surprise! It’s the baker’s birthday.","驚喜！今天是麵包師傅的生日。"],
  ],
  20: [
    ["Sebelum bel berbunyi","Beat the bell","上課鐘響前"],
    ["Cari alat tulis yang bisa dihapus.","Find a writing tool whose marks you can erase.","找到寫錯了可以擦掉的文具。"],
    ["Guru meminta kita membuka halaman lima. Ambil apa?","Turn to page five. What do we open?","老師說翻到第五頁。要打開什麼？"],
    ["Masukkan semuanya ke benda yang dipanggul di punggung.","Pack everything into the bag you wear on your back.","把東西裝進背在身上的袋子。"],
    ["Pas sekali! Bel sekolah baru berbunyi.","Just in time! The school bell rings.","剛剛好！上課鐘響了。"],
  ],
  21: [
    ["Mainan hilang","The toy hunt","玩具尋寶"],
    ["Mana yang bisa ditendang ke gawang?","Which toy can you kick into a goal?","哪個玩具可以踢進球門？"],
    ["Cari teman lembut untuk dipeluk sebelum tidur.","Find a soft friend to hug at bedtime.","找一個睡前可以抱的軟綿綿朋友。"],
    ["Apa yang bisa kita susun jadi menara?","What can we stack into a tower?","什麼可以疊成一座高塔？"],
    ["Di puncak menara duduk beruang kecil.","Teddy sits on top of the tower.","小熊坐在高塔頂端。"],
  ],
  22: [
    ["Peragaan busana","Bunny’s fashion show","小兔時裝秀"],
    ["Apa yang dipakai di kepala untuk menghalangi matahari?","What goes on your head to block the sun?","什麼戴在頭上可以遮陽？"],
    ["Cari pakaian berlengan untuk bagian atas tubuh.","Pick a piece of clothing with sleeves for the upper body.","選一件穿在上半身、有袖子的衣服。"],
    ["Sebelum melangkah, apa yang dipakai di kaki?","Before walking out, what goes on your feet?","走出去以前，腳上要穿什麼？"],
    ["Kelinci berputar dan membungkuk.","Bunny twirls and takes a bow.","小兔轉了一圈，向大家鞠躬。"],
  ],
  23: [
    ["Surat untuk kelinci","A letter for Bunny","給小兔的信"],
    ["Kelinci tersenyum karena mendapat surat. Apa perasaannya?","Bunny smiles at a letter. How does she feel?","小兔收到信就笑了。牠心情如何？"],
    ["Suratnya tertiup angin. Ia menangis. Bagaimana rasanya?","The letter blows away. Tears fall. How does she feel?","信被風吹走了。小兔哭了，心情怎麼樣？"],
    ["Suratnya mendarat di kepalanya! Ia terbelalak. Apa perasaannya?","It lands on her head! Her eyes go wide. How does she feel?","信落在頭上！小兔瞪大了眼睛。牠怎麼了？"],
    ["Surat itu undangan dari sahabatnya.","It’s an invitation from her best friend.","原來是好朋友的邀請函。"],
  ],
  24: [
    ["Tarian panda","Panda’s dance crew","貓熊跳跳舞"],
    ["Sapa penonton dengan menggerakkan satu tangan.","Greet the crowd by moving one hand side to side.","用一隻手左右擺動，跟觀眾打招呼。"],
    ["Satukan kedua telapak tangan untuk membuat bunyi.","Bring your palms together to make a sound.","讓兩個手掌碰在一起發出聲音。"],
    ["Gerakan terakhir membuat kedua kaki terangkat bersama.","Which last move lifts both feet off the ground?","最後哪個動作讓雙腳同時離開地面？"],
    ["Penonton ikut menari!","Now the audience is dancing too!","觀眾也一起跳起舞來了！"],
  ],
  25: [
    ["Mengejar kereta","Race to the station","趕火車"],
    ["Kendaraan besar mana yang berhenti di halte?","Which big vehicle stops to pick people up at a bus stop?","哪種大型車會在公車站載客？"],
    ["Cari mobil kuning yang bisa kita sewa di Taiwan.","Find a yellow car for hire in Taiwan.","在臺灣，哪種黃色小車可以載你到指定地點？"],
    ["Akhirnya di stasiun! Mana yang berjalan di rel?","We made it! Which ride runs on rails?","到站了！哪種交通工具在鐵軌上行駛？"],
    ["Kita mendapat kursi dekat jendela.","We got a window seat.","我們坐到了靠窗的位置。"],
  ],
  26: [
    ["Menuju bulan","A trip to the moon","出發去月球"],
    ["Apa yang bersayap dan lepas landas dari landasan?","What takes off from a runway on wings?","什麼有機翼，從跑道起飛？"],
    ["Mana yang membawa keranjang dengan udara panas?","Which ride lifts a basket using warm air?","什麼靠熱空氣把籃子帶上天空？"],
    ["Yang mana bisa membawa kita ke luar angkasa?","Which one can carry us into space?","哪一種能帶我們上太空？"],
    ["Bumi terlihat seperti kelereng biru.","Earth looks like a blue marble.","地球看起來像一顆藍色彈珠。"],
  ],
  27: [
    ["Misteri pelabuhan","Harbor mystery","港口探祕"],
    ["Mana yang perlu angin untuk mengembangkan layarnya?","Which boat needs wind to fill its sail?","哪種船要靠風吹起船帆？"],
    ["Cari kapal besar dengan cerobong asap.","Find the big vessel with a funnel.","找出有煙囪的大船。"],
    ["Kapal mana yang bisa mencari harta di bawah laut?","Which vessel can search for treasure underwater?","哪一種可以潛到水下找寶藏？"],
    ["Harta itu adalah terumbu karang warna-warni.","The treasure is a colorful coral reef.","寶藏竟然是繽紛的珊瑚礁。"],
  ],
  28: [
    ["Kota mobil mainan","Toy town traffic","玩具城的路口"],
    ["Mobil mainan harus berhenti. Lampu mana yang menyala?","The toy car must stop. Which light is on?","玩具車必須停下來。亮的是什麼燈？"],
    ["Lampu tengah memperingatkan kita. Pilih warnanya.","The middle light warns us to be careful. Pick it.","中間的燈提醒我們注意。是哪一盞？"],
    ["Setelah jalan aman, lampu mana yang mengizinkan mobil maju?","The road is clear. Which light lets the car go?","確認路口安全後，哪盞燈讓車子通行？"],
    ["Mobil kecil sampai di garasi.","The little car reaches its garage.","小車回到車庫了。"],
  ],
  29: [
    ["Rahasia malam Imlek","New Year secrets","除夕夜的祕密"],
    ["Apa yang kita gantung agar jalan terang?","What can we hang up to light the street?","掛起什麼可以照亮街道？"],
    ["Nenek memberi amplop berisi uang keberuntungan. Apa namanya?","Grandma gives us lucky money. What holds it?","奶奶把壓歲錢放進什麼裡面？"],
    ["Apa yang mekar di langit malam dalam banyak warna?","What bursts into colors in the night sky?","什麼在夜空中綻放出許多顏色？"],
    ["Selamat Tahun Baru! Keluarga berkumpul di bawah cahaya.","Happy New Year! The family gathers under the lights.","新年快樂！全家在燈火下團聚。"],
  ],
};

export const mandarinAdventures: Adventure[] = films.map(film => {
  const [title, first, second, third, ending] = mandarinScripts[film.id];
  return {...film, title, clues:[first, second, third], ending, setting:film.id===0 ? "hills" : undefined};
});

// Keep a distinct range of IDs so completions from the retired shared clips
// are preserved in storage without counting as completions of new episodes.
type Beat = [word:string, id:string, zh:string, prop:string, clue:Triple];
function episode(id:number, group:Collection, setting:Setting, title:Triple, beats:[Beat, Beat, Beat], ending:Triple): Adventure {
  return { id, group, setting, title, ending,
    words: beats.map(b => b[0]), props: beats.map(b => b[3]), clues: beats.map(b => b[4]),
    meanings: beats.map(([word,id,zh]) => [id,word,zh]),
  };
}

export const englishAdventures: Adventure[] = [
  episode(101, "basics", "hills", ["Penyelamatan di langit","Balloon rescue","氣球救援隊"], [
    ["Red","Merah","紅色","Red",["Balon rubah lepas! Pilih warna stroberi.","Fox lost a balloon! Chase the color of a strawberry.","狐狸的氣球飛了！追上跟草莓同色的氣球。"]],
    ["Yellow","Kuning","黃色","Yellow",["Balon penyelamat membawa tali. Pilih warna matahari.","A rescue balloon brings a rope. Pick the color of sunshine.","救援氣球帶來了繩子。找出陽光的顏色。"]],
    ["Blue","Biru","藍色","Blue",["Ikuti balon sewarna langit cerah untuk pulang.","Follow the balloon the color of a clear sky to get home.","跟著晴空顏色的氣球回家。"]],
  ], ["Ketiga balon kembali ke pesta!","All three balloons are back at the party!","三顆氣球都回到派對了！"]),
  episode(102, "basics", "snow", ["Lomba di es","The ice race","冰上競賽"], [
    ["First","Pertama","第一","First",["Siapa yang mendapat emas?","Who wins gold at the ice race?","誰得到溜冰比賽的金牌？"]],
    ["Second","Kedua","第二","Second",["Siapa yang mendapat perak?","Who gets silver, just after the winner?","誰比冠軍晚一步，拿到銀牌？"]],
    ["Third","Ketiga","第三","Third",["Siapa yang mendapat perunggu?","Who takes bronze after two friends finish?","兩個朋友到達後，誰得到銅牌？"]],
  ], ["Tiga teman naik podium bersama.","Three friends share the podium.","三個朋友一起站上頒獎臺。"]),
  episode(103, "basics", "stars", ["Robot penari","Robot dance school","機器人舞校"], [
    ["Up","Ke atas","向上","Up",["Angkat tangan robot ke langit.","Send the robot’s arms toward the sky.","讓機器人的手臂指向天空。"]],
    ["Down","Ke bawah","向下","Down",["Arahkan tangannya ke lantai.","Point its hands toward the floor.","把手指向地板。"]],
    ["Around","Berputar","轉一圈","Around",["Buat robot berputar sekali.","Tell the robot to spin in a circle.","讓機器人轉一圈。"]],
  ], ["Robot menciptakan tarian baru.","The robot invents a new dance.","機器人發明了新舞步！"]),
  episode(104, "basics", "sea", ["Kode rahasia","The harbor code","港口密碼"], [
    ["One","Satu","一","🔔",["Berapa lonceng untuk memanggil kapten?","How many bells call the captain? Count them.","數數看，有幾個鐘在叫船長？"]],
    ["Two","Dua","二","🚩",["Hitung bendera di pelabuhan.","Count the flags at the dock.","碼頭上有幾面旗子？"]],
    ["Three","Tiga","三","⭐",["Hitung bintang untuk membuka gerbang.","Count the stars to unlock the gate.","數一數星星來開門。"]],
  ], ["Kode cocok dan gerbang terbuka.","The code works. The harbor gate opens!","密碼對了！港口大門打開了。"]),
  episode(105, "nature", "forest", ["Jejak di hutan","Tracks in the woods","森林腳印"], [
    ["Leaf","Daun","葉子","🍃",["Apa yang jatuh dari ranting?","What fell from the branch?","什麼從樹枝上掉下來？"]],
    ["Acorn","Biji ek","橡實","🌰",["Cari camilan tupai bertopi kecil.","Find the squirrel’s snack with a little cap.","找出戴著小帽子的松鼠點心。"]],
    ["Mushroom","Jamur","蘑菇","🍄",["Apa yang seperti payung kecil di tanah?","What looks like a tiny umbrella on the ground?","什麼像地上的小雨傘？"]],
  ], ["Tupai mengintip dari balik pohon.","A squirrel peeks out from behind a tree.","松鼠從樹後探頭了。"]),
  episode(106, "nature", "stars", ["Peta antariksa","Starlight express","星光特快車"], [
    ["Moon","Bulan","月亮","🌙",["Cari benda berbentuk sabit.","Find a crescent in the dark.","在黑暗中尋找彎彎的月牙。"]],
    ["Planet","Planet","行星","🪐",["Mana yang punya cincin besar?","Which world has a giant ring?","哪個星球有巨大的光環？"]],
    ["Comet","Komet","彗星","☄️",["Ikuti benda berekor cahaya.","Follow the light with a long tail.","跟著拖著長尾巴的亮光。"]],
  ], ["Kita menemukan jalan pulang ke Bumi.","We found the way back to Earth!","找到回地球的路了！"]),
  episode(107, "nature", "snow", ["Jejak musim dingin","Winter footprints","雪地足跡"], [
    ["Snowflake","Keping salju","雪花","❄️",["Kristal apa yang jatuh dari awan?","Which tiny crystal falls from a cloud?","什麼小冰晶從雲裡落下來？"]],
    ["Mitten","Sarung tangan","連指手套","🧤",["Cari penghangat tangan yang hilang.","Find the missing hand warmer.","找到不見的保暖手套。"]],
    ["Scarf","Syal","圍巾","🧣",["Apa yang bisa melingkari leher manusia salju?","What can wrap around Snowman’s neck?","什麼可以圍在雪人脖子上？"]],
  ], ["Manusia salju siap untuk pesta salju.","Snowman is ready for the snow party.","雪人準備好參加雪地派對了。"]),
  episode(108, "nature", "sea", ["Harta pantai","The beach collection","海灘收藏家"], [
    ["Shell","Kerang","貝殼","🐚",["Rumah siapa yang terdampar di pasir? Pilih cangkang kosong.","Find the empty home washed up on the sand.","找到被沖上沙灘的空殼。"]],
    ["Starfish","Bintang laut","海星","⭐",["Siapa yang punya lima lengan di laut?","Which sea creature has five arms?","哪個海洋生物有五隻腕足？"]],
    ["Pearl","Mutiara","珍珠","⚪",["Cari bola kecil berkilau di dalam kerang.","Spot the shiny little ball inside an oyster.","找出牡蠣裡亮晶晶的小圓球。"]],
  ], ["Kita mengambil foto dan membiarkan semuanya di pantai.","We take a photo and leave the beach treasures in place.","拍張照，把寶物留在海邊。"]),
  episode(109, "nature", "hills", ["Hujan ajaib","The sky painter","天空畫家"], [
    ["Cloud","Awan","雲","☁️",["Apa yang melayang seperti kapas?","What floats like cotton wool?","什麼像棉花一樣飄著？"]],
    ["Raindrop","Tetes hujan","雨滴","💧",["Apa yang membasahi hidungmu?","What lands on your nose and makes it wet?","什麼落在鼻子上，濕濕的？"]],
    ["Rainbow","Pelangi","彩虹","🌈",["Cari lengkungan warna setelah hujan.","Find the arch of colors after a shower.","找出雨後彩色的弧線。"]],
  ], ["Langit menjadi lukisan raksasa.","We painted the whole sky!","我們畫滿了整片天空！"]),
  episode(110, "animals", "forest", ["Konser malam","The midnight band","午夜樂團"], [
    ["Owl","Burung hantu","貓頭鷹","🦉",["Siapa yang berseru di malam hari?","Who hoots from the treetop at night?","誰在夜裡的樹梢咕咕叫？"]],
    ["Frog","Katak","青蛙","🐸",["Siapa yang bernyanyi di atas daun teratai?","Who croaks on a lily pad?","誰在荷葉上呱呱叫？"]],
    ["Cricket","Jangkrik","蟋蟀","🦗",["Serangga mana yang mengerik di rumput?","Which insect chirps in the grass?","哪隻昆蟲在草叢裡唧唧叫？"]],
  ], ["Konser diterangi kunang-kunang.","Fireflies light up the concert.","螢火蟲點亮了音樂會。"]),
  episode(111, "animals", "sea", ["Surat untuk paus","Whale mail","鯨魚郵差"], [
    ["Whale","Paus","鯨魚","🐋",["Siapa yang menyemburkan air dari atas kepala?","Who blows a misty spout from its head?","誰從頭頂噴出水霧？"]],
    ["Dolphin","Lumba-lumba","海豚","🐬",["Cari teman berparuh yang melompat melewati ombak.","Find the beaked swimmer leaping over waves.","找出跳過波浪的長嘴泳將。"]],
    ["Seal","Anjing laut","海豹","🦭",["Siapa yang menunggu di es dengan kumis panjang?","Who waits on the ice with long whiskers?","誰留著長鬍鬚在冰上等呢？"]],
  ], ["Surat pertama melintasi samudra!","Our first letter crossed the ocean!","第一封信越過海洋了！"]),
  episode(112, "animals", "hills", ["Lomba lompat","The great hop","跳躍大賽"], [
    ["Rabbit","Kelinci","兔子","🐰",["Cari pelompat bertelinga panjang.","Find the jumper with long ears.","找出長耳朵的跳躍選手。"]],
    ["Kangaroo","Kanguru","袋鼠","🦘",["Siapa yang membawa bayi dalam kantong?","Who carries a baby in a pouch?","誰把寶寶放在育兒袋裡？"]],
    ["Grasshopper","Belalang","蚱蜢","🦗",["Pelompat kecil mana yang punya enam kaki?","Which tiny jumper has six legs?","哪個小跳將有六隻腳？"]],
  ], ["Peserta terkecil melompat paling jauh dibanding ukuran tubuhnya.","The smallest jumper wins for its size!","比起自己的身長，最小的選手跳得最遠！"]),
  episode(113, "animals", "snow", ["Misi kutub","Iceberg island","冰山小島"], [
    ["Penguin","Pinguin","企鵝","🐧",["Burung apa yang berenang dengan sayapnya?","Which bird swims with its wings?","哪種鳥用翅膀游泳？"]],
    ["Fish","Ikan","魚","🐟",["Mana yang bersisik dan bersirip?","Which swimmer has scales and fins?","誰有鱗片和魚鰭？"]],
    ["Chick","Anak burung","雛鳥","🐥",["Siapa anak pinguin berbulu halus itu?","What do we call a fluffy baby penguin?","怎麼稱呼毛茸茸的企鵝寶寶？"]],
  ], ["Keluarga pinguin berkumpul lagi.","The penguin family is together again.","企鵝一家團聚了！"]),
  episode(114, "food", "town", ["Toko roti pagi","The sunrise bakery","日出麵包店"], [
    ["Bread","Roti","麵包","🍞",["Kita butuh roti untuk membuat roti panggang.","Slice the loaf so we can make toast.","切開這一條，準備做吐司。"]],
    ["Butter","Mentega","奶油","🧈",["Apa yang meleleh di roti panas?","Which yellow spread melts on warm toast?","什麼黃色抹醬會在熱吐司上融化？"]],
    ["Jam","Selai","果醬","🫙",["Pilih olesan manis dari buah beri.","Choose the sweet spread made from berries.","選出莓果做的甜抹醬。"]],
  ], ["Sarapan hangat siap untuk tamu pertama.","Breakfast is ready for our first guest.","第一位客人的早餐準備好了！"]),
  episode(115, "food", "hills", ["Limun untuk teman","The lemonade stand","檸檬水小攤"], [
    ["Lemon","Lemon","檸檬","🍋",["Peras buah kuning yang asam.","Squeeze a sour yellow fruit.","擠一顆酸酸的黃色水果。"]],
    ["Ice","Es","冰塊","🧊",["Masukkan kubus dingin yang bisa mencair.","Drop in frozen cubes that melt.","加入會融化的冰涼方塊。"]],
    ["Cup","Cangkir","杯子","🥤",["Tuang minuman ke wadah kecil.","Pour the drink into a small container.","把飲料倒進小容器裡。"]],
  ], ["Teman-teman berbagi limun segar.","Everyone shares a cool drink.","大家一起分享冰涼的檸檬水。"]),
  episode(116, "food", "forest", ["Makan siang raksasa","Giant’s lunch","巨人的午餐"], [
    ["Tomato","Tomat","番茄","🍅",["Iris buah merah berair untuk isi roti.","Slice a juicy red fruit for the sandwich.","切一顆多汁的紅色果實來夾麵包。"]],
    ["Cheese","Keju","起司","🧀",["Tambahkan potongan kuning berlubang.","Add the yellow wedge with holes.","加一片有洞的黃色食物。"]],
    ["Sandwich","Roti lapis","三明治","🥪",["Apa nama hasilnya kalau isian diapit dua lembar roti?","What did we make with two slices and a filling?","兩片麵包中間夾著餡，做成什麼？"]],
  ], ["Makan siang raksasa cukup untuk semua.","Giant’s lunch feeds the whole forest.","巨人的午餐夠全森林一起吃！"]),
  episode(117, "food", "snow", ["Perkemahan hangat","Snow camp kitchen","雪地廚房"], [
    ["Pot","Panci","鍋子","🍲",["Apa yang kita gunakan untuk memasak di perkemahan?","Which container can cook our camp dinner?","露營要用什麼容器煮晚餐？"]],
    ["Soup","Sup","湯","🥣",["Hidangan hangat apa yang bisa diseruput dari mangkuk?","Which warm dish can we sip from a bowl?","哪道熱食可以用碗喝？"]],
    ["Spoon","Sendok","湯匙","🥄",["Pilih alat untuk menyendok sup.","Choose a tool to scoop it up.","要用什麼舀起來？"]],
  ], ["Satu sendok hangat membuat semua tersenyum.","One warm spoonful makes everyone smile.","喝一口熱湯，大家都笑了。"]),
  episode(118, "life", "town", ["Detektif pagi","The sleepy detective","瞌睡偵探"], [
    ["Clock","Jam","時鐘","🕒",["Apa yang berdetak di dinding?","What ticks on the wall?","什麼在牆上滴答響？"]],
    ["Brush","Sikat","刷子","🪮",["Apa yang punya bulu untuk merapikan rambut?","What has bristles to tidy your hair?","什麼有刷毛，可以整理頭髮？"]],
    ["Mirror","Cermin","鏡子","🪞",["Siapa yang menirukanmu? Pilih benda yang memantulkan bayangan.","What shows a face that copies yours?","什麼會映出和你一樣的臉？"]],
  ], ["Misteri terpecahkan. Itu bayanganmu sendiri!","Mystery solved. It was your own reflection!","破案了，原來是自己的倒影！"]),
  episode(119, "life", "hills", ["Pelukis kecil","The missing portrait","消失的畫像"], [
    ["Paper","Kertas","紙","📄",["Mulai dengan selembar bahan putih.","Start with a blank white sheet.","先拿一張空白的白色材料。"]],
    ["Paint","Cat","顏料","🎨",["Pilih warna cair untuk menggambar.","Choose the liquid colors for the picture.","找出畫畫用的彩色液體。"]],
    ["Frame","Bingkai","畫框","🖼️",["Apa yang mengelilingi lukisan di dinding?","What goes around a painting on a wall?","什麼裝在畫的四周？"]],
  ], ["Potret keluarga siap dipajang.","Our family portrait is ready to hang.","全家福可以掛起來了！"]),
  episode(120, "life", "stars", ["Pesulap cilik","The magic show","小小魔術師"], [
    ["Hat","Topi","帽子","🎩",["Cari benda tinggi untuk menyembunyikan kelinci.","Find a tall place to hide a rabbit on your head.","找出戴在頭上、可以藏兔子的高筒物品。"]],
    ["Wand","Tongkat sihir","魔杖","🪄",["Lambaikan tongkat ajaib.","Wave the magician’s little stick.","揮動魔術師的小棒子。"]],
    ["Flower","Bunga","花","🌷",["Apa yang muncul dengan kelopak cantik?","What appears with lovely petals?","什麼帶著美麗的花瓣出現了？"]],
  ], ["Bukan kelinci, melainkan taman bunga!","A whole garden pops out of the hat!","帽子裡竟然冒出了一座花園！"]),
  episode(121, "life", "forest", ["Jejak perkemahan","The campout","森林露營"], [
    ["Tent","Tenda","帳篷","⛺",["Di mana kita tidur saat berkemah?","Which shelter do we sleep in at camp?","露營時我們睡在什麼裡面？"]],
    ["Torch","Senter","手電筒","🔦",["Cari cahaya yang bisa digenggam.","Find a light you can hold in one hand.","找出可以握在手裡的燈。"]],
    ["Map","Peta","地圖","🗺️",["Apa yang menunjukkan jalan pulang?","Which drawing shows the way back?","哪張圖畫著回去的路？"]],
  ], ["Jejak membawa kita kembali ke tenda.","The trail leads back to our tent.","小路帶我們回到帳篷。"]),
  episode(122, "life", "town", ["Panggung kejutan","The surprise show","驚喜舞臺"], [
    ["Drum","Drum","鼓","🥁",["Alat apa yang dipukul dengan dua stik?","Which instrument do we hit with two sticks?","哪種樂器用兩根棒子敲？"]],
    ["Bell","Lonceng","鐘","🔔",["Apa yang berdenting saat digoyangkan?","Which little instrument rings when shaken?","什麼小樂器搖一搖就會響？"]],
    ["Guitar","Gitar","吉他","🎸",["Pilih alat musik dengan enam senar.","Find the instrument with six strings.","找出有六條弦的樂器。"]],
  ], ["Penonton memberikan tepuk tangan meriah.","The audience gives a big round of applause.","觀眾熱烈鼓掌！"]),
  episode(123, "town", "sea", ["Pelabuhan bajak laut","Pirate cove","海盜灣"], [
    ["Map","Peta","地圖","🗺️",["Di mana tanda X digambar?","What shows the island and a big X?","什麼上面畫著小島和大叉號？"]],
    ["Key","Kunci","鑰匙","🗝️",["Apa yang membuka gembok peti?","What opens the lock on the chest?","用什麼打開寶箱的鎖？"]],
    ["Coin","Koin","金幣","🪙",["Cari keping bulat dari emas.","Find a round piece of gold.","找出圓形的黃金小片。"]],
  ], ["Koin terakhir melengkapi koleksi kapten.","The final coin completes the captain’s collection.","最後一枚金幣讓船長收集齊了！"]),
  episode(124, "town", "town", ["Paket kilat","The mystery parcel","神祕包裹"], [
    ["Letter","Surat","信","✉️",["Apa yang kita tulis untuk teman jauh?","What do we write to a faraway friend?","我們寫什麼給遠方的朋友？"]],
    ["Stamp","Perangko","郵票","🎟️",["Apa yang ditempel di sudut amplop?","What sticks to the corner of the envelope?","什麼貼在信封角落？"]],
    ["Mailbox","Kotak surat","郵筒","📮",["Ke mana kita memasukkan surat untuk dikirim?","Where does the letter go to start its journey?","把信投進哪裡寄出去？"]],
  ], ["Temanmu membalas dengan kartu pos!","Your friend sends a postcard back!","朋友寄明信片回來了！"]),
  episode(125, "town", "stars", ["Bengkel antariksa","The moon repair shop","月球修理站"], [
    ["Wheel","Roda","輪子","🛞",["Bagian bulat apa yang membuat mobil bulan bergerak?","Which round part lets our moon buggy roll?","哪個圓形零件讓月球車能滾動？"]],
    ["Bolt","Baut","螺栓","🔩",["Apa yang diputar agar roda terpasang?","Which threaded part fastens it in place?","哪個有螺紋的零件把它固定住？"]],
    ["Battery","Baterai","電池","🔋",["Apa yang memberi tenaga pada mobil kecil ini?","What gives our little buggy power?","什麼提供小車電力？"]],
  ], ["Mobil bulan menjelajah kawah lagi.","The moon buggy explores the craters again.","月球車又可以探索隕石坑了！"]),
  episode(126, "town", "snow", ["Istana es","The ice palace","冰雪宮殿"], [
    ["Key","Kunci","鑰匙","🗝️",["Buka gerbang istana yang terkunci.","Open the locked palace gate.","打開上鎖的宮門。"]],
    ["Crown","Mahkota","皇冠","👑",["Apa yang dikenakan ratu di kepala?","What does the queen wear on her head?","女王頭上戴著什麼？"]],
    ["Diamond","Berlian","鑽石","💎",["Cari permata berkilau yang hilang dari mahkota.","Find the sparkling jewel missing from the crown.","找出皇冠上不見的亮晶晶寶石。"]],
  ], ["Ratu es mengundangmu ke pesta.","The ice queen invites you to the ball.","冰雪女王邀請你參加舞會。"]),
  episode(127, "town", "forest", ["Stasiun di pohon","Treetop station","樹頂車站"], [
    ["Ticket","Tiket","車票","🎫",["Tunjukkan bukti perjalananmu kepada petugas.","Show the conductor your travel pass.","給列車長看你的乘車憑證。"]],
    ["Bag","Tas","袋子","👜",["Mana yang menyimpan barang bawaanmu?","What holds your things on the trip?","旅途中用什麼裝行李？"]],
    ["Whistle","Peluit","哨子","📣",["Apa yang ditiup untuk tanda berangkat?","What does the conductor blow to signal departure?","列車長吹什麼示意出發？"]],
  ], ["Kereta pertama berangkat dari puncak pohon!","The first train leaves the treetops!","第一班列車從樹頂出發了！"]),
];

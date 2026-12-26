import type { Triple } from "./stories";

export const collections = {
  basics: ["Dasar", "Basics", "基礎"],
  nature: ["Alam", "Nature", "大自然"],
  animals: ["Hewan", "Animals", "動物"],
  food: ["Kuliner", "Food", "飲食"],
  life: ["Keseharian", "Daily life", "日常生活"],
  town: ["Jalan-jalan", "Out and about", "出門走走"],
} satisfies Record<string, Triple>;
export type Collection = keyof typeof collections;

// IDs are shared by the video file, poster and saved progress. Keep them stable.
// Each six-second scene has a spoken phrase, then a clue in each interface language.
type Scene = [word: string, id: string, en: string, zh: string];
function film(id: number, group: Collection, title: Triple, ...scenes: [Scene, Scene, Scene]) {
  return { id, group, title, words: scenes.map(([word]) => word), meanings: scenes.map(([, ...clues]) => clues) };
}

export const films = [
  film(0, "basics", ["Salam sepanjang hari","A day of greetings","早晚問候"],
    ["早安","Selamat pagi","Good morning","早上見面時說"],
    ["午安","Selamat siang","Good afternoon","中午見面時說"],
    ["晚安","Selamat tidur","Good night","睡前說"]),
  film(1, "basics", ["Menghitung ikan","Count the fish","數一數小魚"],
    ["一條魚","Satu ikan","One fish","🐟"], ["兩條魚","Dua ikan","Two fish","🐟🐟"], ["三條魚","Tiga ikan","Three fish","🐟🐟🐟"]),
  film(2, "basics", ["Di mana kelincinya?","Where’s the rabbit?","兔子在哪裡？"],
    ["左邊","Kiri","Left","←"], ["右邊","Kanan","Right","→"], ["中間","Tengah","Middle","→ ● ←"]),
  film(3, "basics", ["Layang-layang warna-warni","Colorful kites","彩色風箏"],
    ["紅色","Merah","Red","草莓的顏色"], ["黃色","Kuning","Yellow","香蕉皮的顏色"], ["藍色","Biru","Blue","晴朗天空的顏色"]),
  film(4, "basics", ["Parade bentuk","Shape parade","形狀遊行"],
    ["圓形","Lingkaran","Circle","沒有角的圖形"], ["三角形","Segitiga","Triangle","有三個角"], ["正方形","Persegi","Square","四邊一樣長，有四個直角"]),

  film(5, "nature", ["Bagaimana cuacanya?","What’s the weather?","今天天氣如何？"],
    ["晴天","Cerah","Sunny day","太陽出來了"], ["下雨","Hujan turun","It’s raining","要帶雨傘"], ["下雪","Salju turun","It’s snowing","天空飄下白色的雪花"]),
  film(6, "nature", ["Dari pagi sampai malam","From dawn to dusk","從早到晚"],
    ["早上","Pagi","Morning","吃早餐的時候"], ["傍晚","Menjelang malam","Early evening","太陽快下山了"], ["晚上","Malam","Night","天黑了，月亮出來了"]),
  film(7, "nature", ["Rahasia sebutir benih","A tiny seed grows","小種子長大了"],
    ["種子","Benih","Seed","種進土裡的小顆粒"], ["發芽","Bertunas","Sprout","冒出小綠葉"], ["開花","Berbunga","Bloom","長出漂亮的花朵"]),
  film(8, "nature", ["Menatap langit","Look up at the sky","抬頭看天空"],
    ["太陽","Matahari","Sun","白天照亮大地"], ["月亮","Bulan","Moon","有時圓，有時彎"], ["星星","Bintang","Stars","夜空中閃爍的小亮點"]),
  film(9, "nature", ["Dari gunung ke laut","Mountains and water","山和水的旅行"],
    ["高山","Gunung tinggi","Tall mountain","可以爬上去看風景"], ["大海","Laut luas","Wide sea","有海浪和鹹水"], ["河流","Sungai","River","從山裡流向大海"]),

  film(10, "animals", ["Teman berbulu","Furry friends","毛茸茸的朋友"],
    ["小貓","Anak kucing","Kitten","喵喵叫"], ["小狗","Anak anjing","Puppy","汪汪叫"], ["兔子","Kelinci","Rabbit","長耳朵，蹦蹦跳"]),
  film(11, "animals", ["Pagi di peternakan","Morning on the farm","農場的早晨"],
    ["小豬","Anak babi","Piglet","粉紅色，鼻子扁扁的"], ["乳牛","Sapi perah","Dairy cow","可以擠牛奶"], ["小雞","Anak ayam","Chick","從蛋裡孵出來，吱吱叫"]),
  film(12, "animals", ["Menyelam bersama","Under the waves","海底探險"],
    ["海龜","Penyu","Sea turtle","背著殼在海裡游泳"], ["章魚","Gurita","Octopus","有八隻腕足"], ["螃蟹","Kepiting","Crab","橫著走，有兩隻大螯"]),
  film(13, "animals", ["Tamu di taman","Garden visitors","花園裡的客人"],
    ["蜜蜂","Lebah","Bee","會採花蜜、釀蜂蜜"], ["蝴蝶","Kupu-kupu","Butterfly","有一對對彩色的大翅膀"], ["瓢蟲","Kumbang koksi","Ladybug","紅色的背上有黑點"]),
  film(14, "animals", ["Sehari di kebun binatang","A day at the zoo","動物園一日遊"],
    ["貓熊","Panda","Panda","黑白相間，愛吃竹子"], ["大象","Gajah","Elephant","有長長的鼻子"], ["獅子","Singa","Lion","吼聲很大，雄的有鬃毛"]),

  film(15, "food", ["Keranjang buah","Fruit basket","水果籃"],
    ["蘋果","Apel","Apple","圓圓的，紅皮白肉"], ["香蕉","Pisang","Banana","黃黃彎彎的水果"], ["西瓜","Semangka","Watermelon","綠皮紅肉，有黑籽"]),
  film(16, "food", ["Belanja di pasar","Market morning","一起逛市場"],
    ["紅蘿蔔","Wortel","Carrot","橘色的根，尖尖的"], ["番茄","Tomat","Tomato","紅色多汁，可以做番茄醬"], ["玉米","Jagung","Corn","一排排黃色的顆粒"]),
  film(17, "food", ["Makan siang hangat","What’s for lunch?","午餐吃什麼？"],
    ["白飯","Nasi putih","Steamed rice","用米煮成的主食"], ["麵條","Mi","Noodles","長長的，可以用筷子夾"], ["水餃","Pangsit rebus","Boiled dumplings","用麵皮包餡，放進水裡煮"]),
  film(18, "food", ["Haus, ya?","Feeling thirsty?","口渴了嗎？"],
    ["開水","Air matang","Boiled water","煮過的水，透明無色"], ["牛奶","Susu sapi","Milk","白色的飲料，來自乳牛"], ["果汁","Jus buah","Fruit juice","水果榨成的飲料"]),
  film(19, "food", ["Toko camilan manis","The sweet shop","甜點小舖"],
    ["蛋糕","Kue","Cake","生日可以插蠟燭的甜點"], ["冰淇淋","Es krim","Ice cream","冰冰的，會融化"], ["甜甜圈","Donat","Doughnut","中間有洞的圓形點心"]),

  film(20, "life", ["Siap sekolah","Ready for school","準備上學"],
    ["鉛筆","Pensil","Pencil","用來寫字，寫錯了可以擦掉"], ["課本","Buku pelajaran","Textbook","上課時翻開來讀"], ["書包","Tas sekolah","Schoolbag","背在身上，裝著課本"]),
  film(21, "life", ["Kotak mainan","The toy box","玩具箱"],
    ["足球","Bola sepak","Soccer ball","用腳踢的球"], ["玩具熊","Boneka beruang","Teddy bear","可以抱著睡覺的小熊"], ["積木","Balok susun","Building blocks","一塊塊疊成高塔"]),
  film(22, "life", ["Ayo berpakaian","Let’s get dressed","穿好再出門"],
    ["帽子","Topi","Hat","戴在頭上"], ["上衣","Baju atasan","Top","穿在上半身"], ["鞋子","Sepatu","Shoes","穿在腳上"]),
  film(23, "life", ["Perasaan kelinci","How does Bunny feel?","小兔的心情"],
    ["開心","Senang","Happy","笑得很燦爛"], ["難過","Sedih","Sad","傷心得流眼淚"], ["驚訝","Terkejut","Surprised","看到意想不到的事，張大了嘴"]),
  film(24, "life", ["Ikuti gerakan panda","Move with Panda","跟貓熊動一動"],
    ["揮手","Melambaikan tangan","Wave","舉起一隻手左右搖"], ["拍手","Bertepuk tangan","Clap","兩手相拍，發出聲音"], ["跳起來","Melompat","Jump up","雙腳離開地面"]),

  film(25, "town", ["Naik apa hari ini?","Catch a ride","今天搭什麼？"],
    ["公車","Bus","Bus","在站牌旁等的大型車"], ["計程車","Taksi","Taxi","在臺灣常見的黃色小客車"], ["火車","Kereta api","Train","沿著鐵軌行駛"]),
  film(26, "town", ["Terbang tinggi","Up in the air","飛上天空"],
    ["飛機","Pesawat terbang","Airplane","有機翼，從機場起飛"], ["熱氣球","Balon udara","Hot-air balloon","下面掛著籃子，靠熱空氣上升"], ["火箭","Roket","Rocket","能飛上太空"]),
  film(27, "town", ["Di pelabuhan","At the harbor","港口的船"],
    ["帆船","Perahu layar","Sailboat","靠風吹動船帆前進"], ["輪船","Kapal besar","Ship","水面上有煙囪的大船"], ["潛水艇","Kapal selam","Submarine","可以潛到水面下"]),
  film(28, "town", ["Lampu lalu lintas","Traffic lights","路口的號誌"],
    ["紅燈","Lampu merah","Red light","最上面的燈，表示停下來"], ["黃燈","Lampu kuning","Yellow light","中間的燈，提醒注意"], ["綠燈","Lampu hijau","Green light","最下面的燈，表示可以通行"]),
  film(29, "town", ["Malam Tahun Baru Imlek","Lunar New Year night","熱鬧的除夕夜"],
    ["燈籠","Lampion","Lantern","掛起來照亮夜晚"], ["紅包","Angpau","Red envelope","過年收到的紅色信封，裡面裝著壓歲錢"], ["煙火","Kembang api","Fireworks","在夜空中綻放的彩色火花"]),
];

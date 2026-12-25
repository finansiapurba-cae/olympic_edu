import type { Kelas } from "../../types";

type VocabularyItem=[word:string,pinyin:string,id:string,en:string,chinese:string,english:string];
type Trail=[id:string,en:string,zh:string,words:VocabularyItem[]];

// The two language courses share themes. Each has its own sentence and listening prompts.
export const languageTrails:Record<Kelas,Trail[]>={
  1:[
    ["Mainan di taman","Playground toys","公園玩具",[
      ["球","qiú","bola","ball","我把＿踢給你。","Kick the ___ to me."],
      ["風箏","fēng zhēng","layang-layang","kite","天空有一個紅色的＿。","The ___ flies high on a string."],
      ["娃娃","wá wa","boneka","doll","妹妹抱著小＿。","My ___ has a little dress and hair."],
      ["積木","jī mù","balok mainan","blocks","我們用＿蓋房子。","Stack these ___ to make a tall tower."],
      ["氣球","qì qiú","balon","balloon","我吹了一個大＿。","Blow air into the ___ and tie it."],
    ]],
    ["Isi lemari","Getting dressed","穿衣服",[
      ["帽子","mào zi","topi","hat","頭上戴一頂＿。","Put a ___ on your head."],
      ["鞋子","xié zi","sepatu","shoes","腳上穿一雙＿。","Tie your ___ before you run."],
      ["外套","wài tào","jaket","coat","外面很冷，穿上＿。","Put a warm ___ over your shirt."],
      ["裙子","qún zi","rok","skirt","她穿著紅色的＿。","She wears a ___ from her waist to her knees."],
      ["手套","shǒu tào","sarung tangan","gloves","手冷就戴＿。","Keep your fingers warm with ___."],
    ]],
    ["Langit malam","Night sky","夜空",[
      ["月亮","yuè liang","bulan","moon","夜裡，＿又圓又亮。","The full ___ looks like a silver circle."],
      ["星星","xīng xing","bintang","stars","天空有很多小＿。","We count the tiny bright ___ at night."],
      ["雲","yún","awan","cloud","白色的＿遮住月亮。","A soft white ___ hides the sun."],
      ["天空","tiān kōng","langit","sky","鳥在＿飛。","Planes fly high in the ___."],
      ["晚上","wǎn shang","malam","evening","我每天＿八點睡覺。","We eat dinner in the ___."],
    ]],
  ],
  2:[
    ["Di laut","Ocean life","海洋生物",[
      ["鯨魚","jīng yú","paus","whale","＿是很大的海洋動物。","A blue ___ is the largest animal."],
      ["鯊魚","shā yú","hiu","shark","＿有很多尖尖的牙齒。","The ___ shows rows of sharp teeth."],
      ["海星","hǎi xīng","bintang laut","starfish","＿的形狀像星星。","A ___ looks like a star."],
      ["螃蟹","páng xiè","kepiting","crab","＿有兩隻大鉗子。","A ___ walks sideways and has claws."],
      ["章魚","zhāng yú","gurita","octopus","＿有八隻腳。","An ___ has eight arms."],
    ]],
    ["Dapur kecil","Kitchen tools","廚房用具",[
      ["湯匙","tāng chí","sendok","spoon","用＿喝湯。","Use a ___ to eat your soup."],
      ["筷子","kuài zi","sumpit","chopsticks","我用一雙＿吃麵。","Use two ___ to pick up the noodles."],
      ["盤子","pán zi","piring","plate","把蛋糕放在＿上。","Put a slice of cake on the flat ___."],
      ["杯子","bēi zi","cangkir","cup","請把水倒進＿。","I drink tea from a ___ with a handle."],
      ["鍋子","guō zi","panci","pot","媽媽在＿裡煮湯。","Cook the soup in a large ___."],
    ]],
    ["Di pertanian","On the farm","農場生活",[
      ["馬","mǎ","kuda","horse","哥哥在農場騎＿。","We ride a ___ with a saddle."],
      ["綿羊","mián yáng","domba","sheep","白色的＿有厚厚的毛。","The farmer gets wool from a ___."],
      ["母雞","mǔ jī","ayam betina","hen","＿每天生一個蛋。","The ___ lays an egg."],
      ["乳牛","rǔ niú","sapi perah","cow","我們喝的牛奶來自＿。","We get milk from a dairy ___."],
      ["豬","zhū","babi","pig","小＿喜歡在泥裡玩。","The pink ___ has a curly tail."],
    ]],
  ],
  3:[
    ["Perpustakaan kecil","Library visit","圖書館裡",[
      ["書架","shū jià","rak buku","shelf","我把書放回＿上。","Put the books back on the ___."],
      ["封面","fēng miàn","sampul","cover","書的＿上有一張照片。","The title is on the front ___ of the book."],
      ["作者","zuò zhě","penulis","author","這本書的＿是誰？","The ___ wrote this story."],
      ["讀者","dú zhě","pembaca","reader","這位＿很喜歡看書。","A ___ enjoys the book someone else wrote."],
      ["書籤","shū qiān","pembatas buku","bookmark","我用＿記住看到哪一頁。","A ___ marks my page when I stop reading."],
    ]],
    ["Berkemah","Camping out","露營",[
      ["帳篷","zhàng peng","tenda","tent","我們在草地上搭＿。","We put up a ___ to sleep under."],
      ["睡袋","shuì dài","kantong tidur","sleeping bag","晚上我睡在暖和的＿裡。","I zip myself into a warm ___ at night."],
      ["手電筒","shǒu diàn tǒng","senter","torch","天黑了，打開＿照路。","Switch on the ___ to see the path."],
      ["背包","bēi bāo","ransel","backpack","我把食物放進＿，背在背上。","Carry the food on your back in a ___."],
      ["地圖","dì tú","peta","map","看＿找出回家的路。","The ___ shows every road and river."],
    ]],
    ["Kota kecil","Town services","生活服務",[
      ["郵局","yóu jú","kantor pos","post office","我去＿寄信。","Send a letter at the ___."],
      ["銀行","yín háng","bank","bank","爸爸去＿存錢。","I keep my money in a savings account at the ___."],
      ["麵包店","miàn bāo diàn","toko roti","bakery","我去＿買剛出爐的麵包。","Fresh bread comes out of the oven at the ___."],
      ["藥局","yào jú","apotek","pharmacy","我在＿買藥。","We collect medicine at the ___."],
      ["車站","chē zhàn","stasiun","station","我在＿等火車。","Wait for the train at the ___."],
    ]],
  ],
  4:[
    ["Panggung musik","Music rehearsal","音樂排練",[
      ["舞臺","wǔ tái","panggung","stage","演員在＿上表演。","The actors step onto the ___ to perform."],
      ["觀眾","guān zhòng","penonton","audience","表演結束，＿一起拍手。","The ___ watches the play and claps."],
      ["歌詞","gē cí","lirik","lyrics","我記得曲子，卻忘了＿。","The words of a song are its ___."],
      ["節奏","jié zòu","irama","rhythm","我們跟著音樂的＿拍手。","Clap along with the steady ___ of the drums."],
      ["指揮","zhǐ huī","dirigen","conductor","樂團看著＿的手。","The ___ leads the orchestra."],
    ]],
    ["Cuaca ekstrem","Wild weather","天氣變化",[
      ["閃電","shǎn diàn","kilat","lightning","天空出現一道＿。","A flash of ___ lit up the sky."],
      ["雷聲","léi shēng","suara guntur","thunder","我聽見很大的＿。","We heard a roll of ___ after the flash."],
      ["彩虹","cǎi hóng","pelangi","rainbow","雨後天空有七色的＿。","A colourful ___ appeared after the rain."],
      ["颱風","tái fēng","topan","typhoon","＿帶來強風和大雨。","A powerful tropical storm near Taiwan is a ___."],
      ["霧","wù","kabut","fog","早上有濃＿，看不清路。","Thick ___ made the road hard to see."],
    ]],
    ["Kantor pos","Sending a parcel","寄包裹",[
      ["地址","dì zhǐ","alamat","address","把他的＿寫在信封上。","Write the street and house number in the ___."],
      ["郵票","yóu piào","perangko","stamp","信封上要貼一張＿。","Stick a ___ on the envelope to pay for postage."],
      ["包裹","bāo guǒ","paket","parcel","我收到一個很重的＿。","The box wrapped for delivery is a ___."],
      ["重量","zhòng liàng","berat","weight","把箱子放上去量＿。","The scales show the ___ in kilograms."],
      ["收件人","shōu jiàn rén","penerima","recipient","收到信的人叫＿。","The person who receives a letter is its ___."],
    ]],
  ],
  5:[
    ["Ruang berita","News desk","新聞室",[
      ["記者","jì zhě","wartawan","reporter","＿到現場訪問學生。","A ___ asks questions and writes news stories."],
      ["標題","biāo tí","judul berita","headline","新聞最上面有大字的＿。","The ___ sums up the news in large letters."],
      ["事實","shì shí","fakta","fact","這是真正發生的＿。","A statement we can prove true is a ___."],
      ["意見","yì jiàn","pendapat","opinion","這只是我個人的＿。","What I personally think is my ___."],
      ["照片","zhào piàn","foto","photograph","他用相機拍了一張＿。","The camera captured a clear ___ of the event."],
    ]],
    ["Perjalanan air","Water journey","水的旅程",[
      ["水蒸氣","shuǐ zhēng qì","uap air","water vapour","水變成氣體就是＿。","Water in its gas form is ___."],
      ["水滴","shuǐ dī","tetesan","droplets","葉子上有小小的＿。","Tiny ___ of water formed on the window."],
      ["河流","hé liú","sungai","river","這條＿流向大海。","The ___ flows under a bridge to the sea."],
      ["湖泊","hú pō","danau","lake","四面都是陸地的大片水面叫＿。","A large body of water surrounded by land is a ___."],
      ["海洋","hǎi yáng","samudra","ocean","太平洋是很大的＿。","The Pacific is an ___."],
    ]],
    ["Merancang acara","Planning events","規劃活動",[
      ["預算","yù suàn","anggaran","budget","我們先算可以花多少錢，寫好＿。","The ___ tells us how much we can spend."],
      ["地點","dì diǎn","lokasi","location","我們選公園當活動的＿。","The park is the ___ of our event."],
      ["日期","rì qī","tanggal","date","請寫下活動的年、月、日，也就是＿。","The invitation gives the day, month and year as the ___."],
      ["海報","hǎi bào","poster","poster","牆上貼了一張活動＿。","A large ___ on the wall advertises the event."],
      ["志工","zhì gōng","sukarelawan","volunteer","他來幫忙，不收錢，是一位＿。","A ___ helps without being paid."],
    ]],
  ],
  6:[
    ["Debat kelas","Class debate","課堂辯論",[
      ["立場","lì chǎng","sikap","position","你支持哪一方？請說明你的＿。","State which side you support to make your ___ clear."],
      ["理由","lǐ yóu","alasan","reason","你為什麼這樣想？請說明＿。","Give a ___ to explain why you agree."],
      ["反對","fǎn duì","menentang","oppose","我不同意，所以我＿這個計畫。","People who disagree may ___ the plan."],
      ["支持","zhī chí","mendukung","support","我同意這個想法，我會＿你。","If you agree with the proposal, you can ___ it."],
      ["結論","jié lùn","kesimpulan","conclusion","討論結束，大家得到一個＿。","Sum up your argument in the final ___."],
    ]],
    ["Menjaga warisan","Preserving heritage","保存文化",[
      ["古蹟","gǔ jī","situs bersejarah","historic site","這座老城門是重要的＿。","The old castle is protected as a ___."],
      ["修復","xiū fù","memugar","restore","工人把破掉的老屋＿好了。","Skilled workers will ___ the damaged painting."],
      ["展覽","zhǎn lǎn","pameran","exhibition","美術館正在舉辦照片＿。","The museum has an ___ of rare paintings."],
      ["傳統","chuán tǒng","tradisi","tradition","過年吃年夜飯是我們家的＿。","A custom passed down over generations is a ___."],
      ["文物","wén wù","artefak","artefact","博物館保存了許多古代的＿。","An object made by people long ago is an ___."],
    ]],
    ["Penelitian kecil","Research skills","研究方法",[
      ["調查","diào chá","survei","survey","我們用問卷做了一次＿。","A ___ collects answers from many people."],
      ["資料","zī liào","data","data","研究前要先收集＿。","The numbers we collect are our ___."],
      ["假設","jiǎ shè","hipotesis","hypothesis","實驗前先提出一個可以驗證的＿。","A testable proposed explanation is a ___."],
      ["結果","jié guǒ","hasil","result","比賽結束才知道最後的＿。","The outcome of the experiment is its ___."],
      ["誤差","wù chā","galat","error","測量值和真正的數字之間有一點＿。","The difference between a measured value and the true value is the measurement ___."],
    ]],
  ],
};

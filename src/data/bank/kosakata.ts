import type { Kelas } from "../../types";
import { languageTrails } from "./languageTrails";

// Hanzi, pinyin, Indonesian, English, and a sentence with one missing word.
type Word = [string, string, string, string, string];
type Topic = [string, string, string, Word[]];

export const vocabulary: Record<Kelas, Topic[]> = {
  1: [
    ["Salam", "Greetings", "打招呼", [
      ["你好", "nǐ hǎo", "halo", "hello", "第一次見面，我說：「＿，我是小安！」"],
      ["早安", "zǎo ān", "selamat pagi", "good morning", "早上起床，我對爸爸說：「＿！」"],
      ["晚安", "wǎn ān", "selamat tidur", "good night", "睡覺前，我對媽媽說：「＿！」"],
      ["謝謝", "xiè xie", "terima kasih", "thank you", "收到禮物，我說：「＿你！」"],
      ["再見", "zài jiàn", "sampai jumpa", "goodbye", "放學要走了，我說：「老師＿！」"],
    ]],
    ["Angka", "Numbers", "數字", [
      ["一", "yī", "satu", "one", "我有＿個鼻子。"],
      ["二", "èr", "dua", "two", "一加一等於＿。"],
      ["三", "sān", "tiga", "three", "三角形有＿條邊。"],
      ["四", "sì", "empat", "four", "小狗有＿條腿。"],
      ["五", "wǔ", "lima", "five", "一隻手有＿根手指。"],
    ]],
    ["Keluarga", "Family", "家人", [
      ["爸爸", "bà ba", "ayah", "dad", "媽媽的丈夫是我的＿。"],
      ["媽媽", "mā ma", "ibu", "mom", "爸爸的妻子是我的＿。"],
      ["哥哥", "gē ge", "kakak laki-laki", "older brother", "他是我爸媽的兒子，比我大，是我的＿。"],
      ["妹妹", "mèi mei", "adik perempuan", "younger sister", "她是我爸媽的女兒，比我小，是我的＿。"],
      ["奶奶", "nǎi nai", "nenek dari ayah", "paternal grandmother", "爸爸的媽媽是我的＿。"],
    ]],
    ["Warna", "Colors", "顏色", [
      ["紅色", "hóng sè", "merah", "red", "熟透的草莓是＿的。"],
      ["黃色", "huáng sè", "kuning", "yellow", "熟香蕉的皮是＿的。"],
      ["藍色", "lán sè", "biru", "blue", "晴天的天空是＿的。"],
      ["綠色", "lǜ sè", "hijau", "green", "春天的新葉是＿的。"],
      ["白色", "bái sè", "putih", "white", "剛下的雪是＿的。"],
    ]],
    ["Hewan", "Animals", "動物", [
      ["貓", "māo", "kucing", "cat", "小＿喵喵叫。"],
      ["狗", "gǒu", "anjing", "dog", "小＿汪汪叫。"],
      ["魚", "yú", "ikan", "fish", "小＿用鰓呼吸。"],
      ["鳥", "niǎo", "burung", "bird", "小＿有羽毛和翅膀。"],
      ["兔子", "tù zi", "kelinci", "rabbit", "小＿耳朵長，愛吃紅蘿蔔。"],
    ]],
    ["Tubuh", "My body", "身體", [
      ["眼睛", "yǎn jīng", "mata", "eyes", "我用＿看書。"],
      ["耳朵", "ěr duo", "telinga", "ears", "我用＿聽音樂。"],
      ["鼻子", "bí zi", "hidung", "nose", "我用＿聞花香。"],
      ["嘴巴", "zuǐ ba", "mulut", "mouth", "我張開＿吃飯。"],
      ["手", "shǒu", "tangan", "hand", "我用右＿拿筆寫字。"],
    ]],
  ],
  2: [
    ["Sekolah", "At school", "在學校", [
      ["老師", "lǎo shī", "guru", "teacher", "上課時，＿教我們寫字。"],
      ["同學", "tóng xué", "teman sekelas", "classmate", "小安跟我同班，是我的＿。"],
      ["教室", "jiào shì", "ruang kelas", "classroom", "我們在＿裡上課。"],
      ["書包", "shū bāo", "tas sekolah", "schoolbag", "我把課本放進＿，背在背上。"],
      ["鉛筆", "qiān bǐ", "pensil", "pencil", "我用＿寫字，寫錯了可以擦掉。"],
    ]],
    ["Buah", "Fruit", "水果", [
      ["蘋果", "píng guǒ", "apel", "apple", "白雪公主吃了毒＿。"],
      ["香蕉", "xiāng jiāo", "pisang", "banana", "＿彎彎的，像黃色的月亮。"],
      ["西瓜", "xī guā", "semangka", "watermelon", "＿外皮綠，果肉紅，還有黑色的籽。"],
      ["葡萄", "pú táo", "anggur", "grapes", "一串紫色的＿有好多顆。"],
      ["鳳梨", "fèng lí", "nanas", "pineapple", "＿頭上有一頂尖尖的綠葉帽子。"],
    ]],
    ["Makanan", "Meals", "飲食", [
      ["米飯", "mǐ fàn", "nasi", "cooked rice", "白米煮熟就變成了＿。"],
      ["麵條", "miàn tiáo", "mi", "noodles", "我用筷子夾起長長的＿。"],
      ["牛奶", "niú nǎi", "susu sapi", "milk", "乳牛能提供新鮮的＿。"],
      ["雞蛋", "jī dàn", "telur ayam", "egg", "母雞下了一顆＿。"],
      ["茶", "chá", "teh", "tea", "用熱水泡茶葉，就能喝到香香的＿。"],
    ]],
    ["Cuaca", "Weather", "天氣", [
      ["太陽", "tài yáng", "matahari", "sun", "早上，＿從東方升起。"],
      ["雨", "yǔ", "hujan", "rain", "下＿了，快撐開雨傘。"],
      ["風", "fēng", "angin", "wind", "一陣＿把帽子吹走了。"],
      ["雪", "xuě", "salju", "snow", "冬天，我們用白白的＿堆雪人。"],
      ["彩虹", "cǎi hóng", "pelangi", "rainbow", "雨後，天上出現一道七彩的＿。"],
    ]],
    ["Rumah", "At home", "家裡", [
      ["門", "mén", "pintu", "door", "客人在外面按＿鈴。"],
      ["窗戶", "chuāng hù", "jendela", "window", "陽光透過玻璃＿照進房間。"],
      ["床", "chuáng", "tempat tidur", "bed", "晚上我躺在＿上睡覺。"],
      ["椅子", "yǐ zi", "kursi", "chair", "餐桌旁有四把＿。"],
      ["冰箱", "bīng xiāng", "kulkas", "refrigerator", "我把鮮奶放進＿冷藏。"],
    ]],
    ["Kegiatan", "Actions", "動作", [
      ["跑", "pǎo", "berlari", "run", "運動會上，我參加百公尺賽＿。"],
      ["跳", "tiào", "melompat", "jump", "青蛙用力一＿，就上了荷葉。"],
      ["唱", "chàng", "bernyanyi", "sing", "我會＿生日快樂歌。"],
      ["讀", "dú", "membaca", "read", "請大聲朗＿這篇課文。"],
      ["畫", "huà", "menggambar", "draw", "我用蠟筆＿了一朵花。"],
    ]],
  ],
  3: [
    ["Waktu", "Time", "時間", [
      ["昨天", "zuó tiān", "kemarin", "yesterday", "今天是星期二，＿是星期一。"],
      ["明天", "míng tiān", "besok", "tomorrow", "今天是星期二，＿是星期三。"],
      ["中午", "zhōng wǔ", "tengah hari", "noon", "每天＿十二點，我們吃午餐。"],
      ["半夜", "bàn yè", "tengah malam", "midnight", "＿十二點，大家都睡著了。"],
      ["分鐘", "fēn zhōng", "menit", "minute", "一小時有六十＿。"],
    ]],
    ["Transportasi", "Getting around", "交通工具", [
      ["火車", "huǒ chē", "kereta api", "train", "長長的＿在鐵軌上行駛。"],
      ["飛機", "fēi jī", "pesawat", "airplane", "＿從機場起飛。"],
      ["公車", "gōng chē", "bus kota", "city bus", "我在站牌旁等＿，上車要刷卡。"],
      ["腳踏車", "jiǎo tà chē", "sepeda", "bicycle", "騎＿時，雙腳要踩踏板。"],
      ["船", "chuán", "kapal", "boat", "我們搭＿渡過這條河。"],
    ]],
    ["Tempat", "Around town", "城市裡", [
      ["醫院", "yī yuàn", "rumah sakit", "hospital", "救護車把傷者送到＿。"],
      ["郵局", "yóu jú", "kantor pos", "post office", "我到＿買郵票寄信。"],
      ["圖書館", "tú shū guǎn", "perpustakaan", "library", "我去＿借了三本故事書。"],
      ["市場", "shì chǎng", "pasar", "market", "媽媽到傳統＿買新鮮蔬菜。"],
      ["公園", "gōng yuán", "taman", "park", "社區的＿裡有溜滑梯和鞦韆。"],
    ]],
    ["Kata satuan", "Measure words", "量詞", [
      ["本", "běn", "satuan untuk buku", "for books", "我借了一＿書。"],
      ["張", "zhāng", "lembar", "for flat sheets", "請給我一＿白紙。"],
      ["雙", "shuāng", "pasang", "pair", "這＿鞋左右腳各一隻。"],
      ["杯", "bēi", "gelas", "cupful", "我喝了一＿溫開水。"],
      ["輛", "liàng", "satuan untuk kendaraan", "for vehicles", "路口停著一＿汽車。"],
    ]],
    ["Perasaan", "Feelings", "心情", [
      ["高興", "gāo xìng", "gembira", "happy", "收到最愛的禮物，我＿得笑了。"],
      ["傷心", "shāng xīn", "sedih", "sad", "心愛的小狗走丟了，我很＿，哭了好久。"],
      ["害怕", "hài pà", "takut", "afraid", "聽到可怕的雷聲，弟弟＿得躲了起來。"],
      ["生氣", "shēng qì", "marah", "angry", "他氣得直跺腳，看來真的很＿。"],
      ["驚訝", "jīng yà", "terkejut", "surprised", "沒想到魔術師變出一隻兔子，大家都很＿。"],
    ]],
    ["Musim", "Seasons", "四季", [
      ["春天", "chūn tiān", "musim semi", "spring", "冬天過後，＿來了，花兒開了。"],
      ["夏天", "xià tiān", "musim panas", "summer", "春天過後，炎熱的＿到了。"],
      ["秋天", "qiū tiān", "musim gugur", "autumn", "夏天過後，＿的楓葉變紅了。"],
      ["冬天", "dōng tiān", "musim dingin", "winter", "秋天過後，寒冷的＿到了。"],
      ["季節", "jì jié", "musim", "season", "一年有四個＿。"],
    ]],
  ],
  4: [
    ["Rutinitas", "Daily routines", "生活習慣", [
      ["起床", "qǐ chuáng", "bangun dari tempat tidur", "get out of bed", "鬧鐘響了，我立刻＿，離開溫暖的被窩。"],
      ["刷牙", "shuā yá", "menggosok gigi", "brush your teeth", "我擠好牙膏，開始＿。"],
      ["洗手", "xǐ shǒu", "mencuci tangan", "wash your hands", "吃飯前要用肥皂＿，連指縫也要洗。"],
      ["散步", "sàn bù", "berjalan santai", "take a walk", "晚飯後，我們沿著河邊慢慢＿。"],
      ["睡覺", "shuì jiào", "tidur", "sleep", "晚上十點，我關燈上床＿。"],
    ]],
    ["Arah", "Directions", "方向", [
      ["東方", "dōng fāng", "timur", "east", "早晨，陽光從＿照過來。"],
      ["西方", "xī fāng", "barat", "west", "傍晚，太陽往＿落下。"],
      ["北方", "běi fāng", "utara", "north", "面向東方時，左手邊是＿。"],
      ["南方", "nán fāng", "selatan", "south", "面向東方時，右手邊是＿。"],
      ["中間", "zhōng jiān", "tengah", "middle", "我坐在爸爸和媽媽的＿。"],
    ]],
    ["Hobi", "Hobbies", "興趣", [
      ["游泳", "yóu yǒng", "berenang", "swimming", "我戴上泳鏡，到泳池學＿。"],
      ["攝影", "shè yǐng", "fotografi", "photography", "他喜歡用相機拍照，還參加了＿比賽。"],
      ["旅行", "lǚ xíng", "bepergian", "travel", "我帶著行李和護照，準備出國＿。"],
      ["下棋", "xià qí", "bermain catur", "play a board game", "爺爺拿出棋盤，找我一起＿。"],
      ["彈琴", "tán qín", "memainkan piano", "play the piano", "妹妹坐在鋼琴前，雙手放在琴鍵上練習＿。"],
    ]],
    ["Profesi", "Jobs", "職業", [
      ["醫生", "yī shēng", "dokter", "doctor", "＿幫病人看診，開了藥。"],
      ["廚師", "chú shī", "koki", "chef", "餐廳的＿正在準備晚餐。"],
      ["警察", "jǐng chá", "polisi", "police officer", "＿在路口指揮交通。"],
      ["農夫", "nóng fū", "petani", "farmer", "＿在稻田裡插秧。"],
      ["消防員", "xiāo fáng yuán", "pemadam kebakaran", "firefighter", "＿穿上防火衣，拿水管滅火。"],
    ]],
    ["Pertanyaan", "Question words", "疑問詞", [
      ["誰", "shéi", "siapa", "who", "「＿是班長？」「小明。」"],
      ["哪裡", "nǎ lǐ", "di mana", "where", "「你住在＿？」「臺北。」"],
      ["為什麼", "wèi shén me", "mengapa", "why", "「你＿遲到？」「因為塞車。」"],
      ["多少", "duō shǎo", "berapa", "how much", "「這本書＿錢？」「八十元。」"],
      ["什麼時候", "shén me shí hòu", "kapan", "when", "「你＿出發？」「明天早上。」"],
    ]],
    ["Alam", "Nature", "大自然", [
      ["森林", "sēn lín", "hutan", "forest", "許多樹木長在一起，形成一片＿。"],
      ["海洋", "hǎi yáng", "samudra", "ocean", "鯨魚生活在廣大的鹹水＿裡。"],
      ["沙漠", "shā mò", "gurun", "desert", "駱駝走過乾燥的＿，四周都是沙丘。"],
      ["瀑布", "pù bù", "air terjun", "waterfall", "河水從懸崖直落而下，形成壯觀的＿。"],
      ["島嶼", "dǎo yǔ", "pulau", "island", "四面環海的小塊陸地叫做＿。"],
    ]],
  ],
  5: [
    ["Festival", "Festivals", "傳統節日", [
      ["春節", "chūn jié", "Tahun Baru Imlek", "Lunar New Year", "農曆正月初一是＿，大家互相拜年。"],
      ["元宵節", "yuán xiāo jié", "Festival Lampion", "Lantern Festival", "正月十五是＿，大家賞花燈、猜燈謎。"],
      ["端午節", "duān wǔ jié", "Festival Perahu Naga", "Dragon Boat Festival", "我們在＿吃粽子、划龍舟。"],
      ["中秋節", "zhōng qiū jié", "Festival Pertengahan Musim Gugur", "Mid-Autumn Festival", "農曆八月十五是＿，家人一起賞月、吃月餅。"],
      ["清明節", "qīng míng jié", "Festival Qingming", "Tomb-Sweeping Day", "每年四月初的＿，許多人回鄉掃墓。"],
    ]],
    ["Kata penghubung", "Linking ideas", "連接詞", [
      ["雖然", "suī rán", "meskipun", "although", "＿下著大雨，但是他還是準時到了。"],
      ["所以", "suǒ yǐ", "oleh karena itu", "therefore", "因為今天放假，＿不用上學。"],
      ["如果", "rú guǒ", "jika", "if", "＿明天天氣好，我們就去野餐。"],
      ["而且", "ér qiě", "dan juga", "and also", "這件外套不但漂亮，＿很保暖。"],
      ["還是", "hái shì", "atau dalam pertanyaan", "or in a question", "你要喝茶＿喝牛奶？"],
    ]],
    ["Perbandingan", "Comparisons", "比較", [
      ["比", "bǐ", "dibandingkan dengan", "compared with", "哥哥一百六十公分，我一百五十公分，哥哥＿我高。"],
      ["一樣", "yí yàng", "sama", "the same", "兩盒彩筆都是十元，價錢＿。"],
      ["最", "zuì", "paling", "most", "在全班所有人當中，他跑得＿快，得了第一名。"],
      ["相反", "xiāng fǎn", "berlawanan", "opposite", "「上」和「下」的意思正好＿。"],
      ["超過", "chāo guò", "melebihi", "exceed", "全校有五百多人，人數已經＿五百。"],
    ]],
    ["Lingkungan", "Environment", "環境保護", [
      ["回收", "huí shōu", "mendaur ulang", "recycle", "把舊報紙放進資源＿桶。"],
      ["節省", "jié shěng", "menghemat", "save", "隨手關燈可以＿電力。"],
      ["污染", "wū rǎn", "mencemari", "pollute", "工廠排出的廢水會＿河川。"],
      ["保護", "bǎo hù", "melindungi", "protect", "設立自然保留區可以＿野生動物。"],
      ["種植", "zhòng zhí", "menanam", "plant", "我們在空地上＿樹苗，讓校園更綠。"],
    ]],
    ["Belajar", "Study skills", "學習方法", [
      ["預習", "yù xí", "belajar sebelum kelas", "prepare a lesson", "上課前先讀明天要學的新課文，叫做＿。"],
      ["複習", "fù xí", "mengulang pelajaran", "review", "考試前，我把學過的內容再＿一次。"],
      ["討論", "tǎo lùn", "berdiskusi", "discuss", "小組成員互相交換意見，一起＿解決方法。"],
      ["查詢", "chá xún", "mencari informasi", "look up", "遇到不認識的字，我會用字典＿讀音。"],
      ["朗讀", "lǎng dú", "membaca nyaring", "read aloud", "請用清楚響亮的聲音＿這首詩。"],
    ]],
    ["Sifat", "Character traits", "個性", [
      ["誠實", "chéng shí", "jujur", "honest", "他從不說謊，是個＿的孩子。"],
      ["勇敢", "yǒng gǎn", "berani", "brave", "即使害怕，他還是＿地面對困難。"],
      ["耐心", "nài xīn", "kesabaran", "patience", "老師很有＿，一遍又一遍地教我。"],
      ["謙虛", "qiān xū", "rendah hati", "humble", "她得了冠軍卻不驕傲，依然十分＿。"],
      ["大方", "dà fāng", "murah hati", "generous", "他總是＿地把點心分給大家。"],
    ]],
  ],
  6: [
    ["Ungkapan", "Idioms", "成語", [
      ["一舉兩得", "yī jǔ liǎng dé", "sekali bertindak, dua manfaat", "two benefits from one action", "騎車上學既健康又環保，真是＿。"],
      ["半途而廢", "bàn tú ér fèi", "menyerah di tengah jalan", "give up halfway", "這件事只做了一半就放棄，真是＿。"],
      ["畫蛇添足", "huà shé tiān zú", "merusak dengan tambahan yang tak perlu", "spoil by adding too much", "文章已經很完整，再加這段反而是＿。"],
      ["井底之蛙", "jǐng dǐ zhī wā", "orang berwawasan sempit", "a person with a narrow outlook", "只看自己的小天地，不知外面的世界，就像＿。"],
      ["口是心非", "kǒu shì xīn fēi", "ucapan bertentangan dengan isi hati", "say one thing and mean another", "嘴上說同意，心裡卻反對，這叫＿。"],
    ]],
    ["Membaca", "Reading stories", "閱讀故事", [
      ["主角", "zhǔ jué", "tokoh utama", "main character", "故事裡最重要的人物叫做＿。"],
      ["背景", "bèi jǐng", "latar", "setting", "故事發生的時間和地點構成了故事的＿。"],
      ["情節", "qíng jié", "alur", "plot", "小說中一連串互相關聯的事件構成了故事的＿。"],
      ["結局", "jié jú", "akhir cerita", "ending", "讀到最後一頁，我才知道故事的＿。"],
      ["寓意", "yù yì", "pesan moral", "moral", "這則寓言想告訴我們的道理，就是它的＿。"],
    ]],
    ["Sains", "Science", "自然科學", [
      ["蒸發", "zhēng fā", "menguap", "evaporate", "陽光下，衣服上的水慢慢＿，衣服就乾了。"],
      ["凝結", "níng jié", "mengembun", "condense", "水蒸氣遇冷會＿成小水滴。"],
      ["融化", "róng huà", "mencair", "melt", "冰塊受熱後會＿成水。"],
      ["結冰", "jié bīng", "membeku", "freeze", "氣溫降到零度以下，湖面開始＿。"],
      ["溶解", "róng jiě", "larut", "dissolve", "糖放進水裡攪拌後會慢慢＿。"],
    ]],
    ["Penalaran", "Reasoning", "思考與推理", [
      ["原因", "yuán yīn", "penyebab", "cause", "「為什麼會停電？」這是在問停電的＿。"],
      ["結果", "jié guǒ", "hasil", "outcome", "「最後發生了什麼事？」這是在問事情的＿。"],
      ["證據", "zhèng jù", "bukti", "evidence", "要證明自己的說法，請拿出可靠的＿。"],
      ["假設", "jiǎ shè", "hipotesis", "hypothesis", "科學家先提出一個待驗證的＿，再做實驗。"],
      ["觀察", "guān chá", "mengamati", "observe", "我用放大鏡仔細＿葉子的紋路。"],
    ]],
    ["Komunikasi", "Communication", "溝通", [
      ["邀請", "yāo qǐng", "mengundang", "invite", "我寄了請帖，＿朋友參加生日會。"],
      ["拒絕", "jù jué", "menolak", "decline", "我沒辦法參加，只好婉言＿他的邀約。"],
      ["道歉", "dào qiàn", "meminta maaf", "apologize", "我不小心撞到人，立刻向他＿，說對不起。"],
      ["鼓勵", "gǔ lì", "menyemangati", "encourage", "隊友為我加油，＿我再試一次。"],
      ["傾聽", "qīng tīng", "menyimak", "listen attentively", "朋友說話時，我安靜地＿，不插嘴。"],
    ]],
    ["Gaya bahasa", "Figures of speech", "修辭", [
      ["譬喻", "pì yù", "perumpamaan", "simile or metaphor", "「月亮像一艘小船」用小船比喻月亮，這是＿。"],
      ["擬人", "nǐ rén", "personifikasi", "personification", "「花兒對我微笑」讓花有了人的動作，這是＿。"],
      ["誇飾", "kuā shì", "hiperbola", "hyperbole", "「我餓得能吃下一座山」故意把程度放大，這是＿。"],
      ["排比", "pái bǐ", "paralelisme", "parallelism", "「我愛山，我愛海，我愛森林」用了三個相似句式，這是＿。"],
      ["設問", "shè wèn", "pertanyaan retoris", "a deliberate question", "「誰是我的好朋友呢？就是書！」先問再答，這是＿。"],
    ]],
  ],
};

for (const grade of Object.keys(vocabulary).map(Number) as Kelas[]) {
  for (const [id,en,zh,words] of languageTrails[grade]) {
    vocabulary[grade].push([id,en,zh,words.map(([word,py,id,en,gap])=>[word,py,id,en,gap])]);
  }
}

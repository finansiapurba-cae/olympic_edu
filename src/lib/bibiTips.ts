import { scienceIdeas } from "../data/bank/science/ideas";
import { isSains } from "./mapel";
import type { Bahasa, Soal } from "../types";
import { translate } from "./bibi";

// Topic names come from the English column of the course bank, in all UI languages.
const tips: [string, string, string, string][] = [
  ["Logic", "Tulis satu petunjuk per baris. Coret kemungkinan yang tidak cocok.", "Write one clue per line. Cross out any possibility that breaks a clue.", "把每個線索分行寫下，刪掉不符合的可能。"],
  ["Volume", "Balok yang terendam mendesak air. Kalikan luas alas bak dengan kenaikan air untuk mencari volume balok.", "Find the volume of water the block pushed aside. Multiply the tank’s base area by the rise in water level.", "水面升高所增加的體積，就是浸入水中的物體體積。把水槽底面積乘以水面上升的高度。"],
  ["Rates", "Ubah setengah jam menjadi menit. Ada berapa putaran makan untuk tiap anak?", "Turn half an hour into minutes. How many eating rounds can each child finish in that time?", "把半小時換成分鐘。這段時間裡，每個孩子各能吃幾輪？"],
  ["Profit and loss", "Harga beli itu 100%. Saat untung, tambahkan persennya. Saat rugi, kurangi. Harga jual jadi berapa persen?", "Start with the cost at 100%. Add the gain or subtract the loss. What percentage of the cost is the selling price?", "把成本當作 100%。賺錢就加上利潤率，賠錢就減去虧損率。售價是成本的百分之幾？"],
  ["Sum and difference", "Gambar dua batang. Tambahkan selisihnya ke batang pendek agar panjangnya sama. Sekarang jumlahnya berapa?", "Draw two bars. Add the difference to the shorter one to make them equal. What is the new total?", "畫出兩條線段。把差補到短的那條，讓兩條一樣長。現在總長是多少？"],
  ["Continued fractions", "Kerjakan pecahan paling dalam dulu. Setiap selesai satu lapis, tulis ulang penyebut berikutnya.", "Start with the innermost fraction. Rewrite the next denominator after each step.", "從最裡面的分數開始，每算完一層就重寫外面那一層的分母。"],
  ["Working backwards", "Mulai dari hasil akhir. Balik langkah terakhir dulu. Pasangan tambah itu kurang, pasangan kali itu bagi.", "Start at the end. Undo the last step first. Addition pairs with subtraction, multiplication with division.", "從結果往回推，先把最後一步倒過來算。加減互逆，乘除也互逆。"],
  ["Units of time", "Lihat satuan yang diminta. Ubah tiap lama waktu ke satuan itu sebelum menjumlahkannya.", "Check the unit the question asks for. Convert each duration into that unit before adding.", "先看題目要用哪個時間單位，把各段時間換成相同單位後再相加。"],
  ["Units of area", "Satu hektare berisi 100 are. Satu are seluas persegi dengan sisi 10 m. Ubah semua ke meter persegi.", "A hectare contains 100 ares. An are is a square 10 metres on each side. Convert both plots to square metres.", "一公頃有 100 公畝。一公畝相當於邊長 10 公尺的正方形面積。把兩塊地都換算成平方公尺。"],
  ["Units of volume", "Satu dm³ sama dengan satu liter. Satu m³ berisi 1.000 dm³. Ubah kedua bagian ke liter sebelum menguranginya.", "One cubic decimetre holds one litre. A cubic metre holds 1,000 cubic decimetres. Convert both amounts to litres before subtracting.", "一立方公寸等於一公升，一立方公尺等於 1,000 立方公寸。先把兩份都換成公升再減。"],
  ["Surface area", "Buka balok jadi jaring-jaring. Sisi atas dan bawah sama luas. Dua pasang sisi lain yang mana?", "Unfold the box. The top and bottom have equal areas. Which other faces form matching pairs?", "把長方體攤開。頂面和底面面積相同，另外哪幾個面也能配成對？"],
  ["Picture patterns", "Lingkari kelompok gambar terkecil yang berulang. Tunjuk satu gambar tiap kali menghitung posisi.", "Circle the shortest group of pictures that repeats. Point to one picture each time you count a place.", "圈出最短的重複圖案。每數一個位置，就用手指一個圖形。"],
  ["Price comparison", "Hitung harga semua pensil dulu. Nilainya sama dengan harga beberapa buku. Berapa harga satu buku?", "Find the cost of all the pencils first. It pays for a group of books. What would one book cost?", "先算出所有鉛筆的總價，這也正好是那幾本書的總價。一本書多少錢？"],
  ["Circles", "Cari panjang satu sisi persegi dari kelilingnya. Diameter lingkaran terbesar sama dengan panjang sisi itu.", "Use the perimeter to find one side of the square. The widest circle that fits has that side as its diameter.", "先從周長求出正方形的邊長。能放進去的最大圓，直徑就等於這個邊長。"],
  ["Number line", "Tandai titik awal. Gambar satu lompatan penuh, lalu ulangi dengan jarak yang sama.", "Mark the starting point. Draw a full jump, then repeat it with the same distance each time.", "標出起點，先畫一個完整的跳躍，再每次跳一樣遠。"],
  ["Symbol puzzles", "Mulai dari baris yang semua gambarnya sama. Cari nilai satu gambar, lalu pakai di baris berikutnya.", "Start with the row of identical symbols. Find the value of one symbol, then use it in the next row.", "從符號都相同的那一行開始，求出一個符號的值，再代入下一行。"],
  ["Digit puzzles", "AB adalah satu bilangan dua angka. Cari nilainya dahulu, baru jumlahkan angka puluhan dan satuannya.", "AB stands for one two-digit number. Find it first, then add its tens digit and its ones digit.", "AB 代表一個二位數。先找出這個數，再把十位和個位的數字相加。"],
  ["Alternating sums", "Pasangkan dua angka yang bersebelahan mulai dari kiri. Apakah selisih tiap pasangan sama?", "Pair neighbouring numbers from the left. Does every pair give the same difference?", "從左邊開始，把相鄰的兩個數配成一組。每一組的差都一樣嗎？"],
  ["Column addition", "Susun satuan di bawah satuan. Jumlahkan dari kanan. Tiap sepuluh satuan menjadi satu puluhan.", "Line up the ones digits. Add from the right, trading every ten ones for one ten.", "把個位對齊，從右邊開始加。個位每滿十就向十位進一。"],
  ["Prime factorisation", "Bagi dengan bilangan prima terkecil yang bisa membagi habis. Ulangi pada hasil baginya.", "Divide by the smallest prime that goes in evenly. Repeat with the quotient.", "找最小且能整除的質數來除，再對商重複這一步。"],
  ["GCF and LCM", "Buat dua daftar untuk tiap bilangan. Cari faktor bersama yang terbesar, lalu kelipatan positif bersama yang terkecil.", "List factors and multiples separately. Look for the largest shared factor, then the smallest shared positive multiple.", "把因數和倍數分開列出。先找最大的公因數，再找最小的正公倍數。"],
  ["Addition|Missing addends|Frog jumps", "Gabungkan dua kelompoknya. Bisa dibuat jadi sepuluh dulu, tidak?", "Join the groups. Can you make a ten first?", "把兩組合起來。能先湊成十嗎？"],
  ["Subtraction|How many more?", "Gambar dulu jumlah awalnya. Coret yang diambil, lalu hitung sisanya.", "Draw the starting amount. Cross out what leaves and count what stays.", "畫出原來的數量，劃掉拿走的，再數剩下的。"],
  ["Number patterns|Number neighbours|Sequences", "Lihat jarak tiap angka ke angka berikutnya. Polanya berulang tidak?", "Find each jump between neighbors. Does the jump repeat or change?", "找出相鄰兩數的差。每次的變化有規律嗎？"],
  ["Numbers|Place value|Comparing numbers|Digit cards|Making numbers", "Luruskan satuan dan puluhannya. Bandingkan mulai dari kiri, ya.", "Line up the ones and tens. Compare the digits from the left.", "把個位和十位對齊，從左邊開始比較。"],
  ["Number sentences|Number machine|Balance the scales|Arithmetic|Order of operations", "Urutannya: dalam kurung, pangkat, kali atau bagi, terakhir tambah atau kurang. Kalau setara, mulai dari kiri.", "Start inside brackets, then powers. Multiply or divide before adding or subtracting. Break ties left to right.", "先算括號和次方，再乘除，後加減。同一級從左到右算。"],
  ["Days of the week|Calendar", "Seminggu ada 7 hari. Lewati minggu yang penuh, lalu hitung sisanya.", "Skip whole weeks of seven days. Count the leftover days one by one.", "一週有七天。先跳過整週，再數剩下的天數。"],
  ["Word problems|Counting legs|Counting wheels|On and off the bus|Mystery fruit|Chickens and goats|Ages", "Gambar satu batang untuk tiap jumlah. Tandai mana yang ditanyakan.", "Draw a bar for each amount. Label what you know and mark the missing part.", "畫長條表示每個數量，標出已知和未知的部分。"],
  ["Order and position|Posts and gaps", "Gambar titik dan selanya. Kedua ujungnya ikut dihitung tidak, ya?", "Draw dots and gaps. Check whether both ends count.", "畫出點和間隔，確認兩端是否都要算。"],
  ["Time|Film length|Telling time|Break times", "Satu jam itu 60 menit. Hitung dulu sampai jam pas berikutnya.", "An hour has 60 minutes. Count up to the next full hour first.", "一小時有六十分鐘。先算到下一個整點。"],
  ["Money|Shop change", "Jumlahkan semua harganya dulu. Kembaliannya itu uang yang dibayar dikurangi totalnya.", "Add up the prices. For change, subtract the total from the amount paid.", "先把價錢加起來。用付的錢減去總價就是找零。"],
  ["Odd and even numbers", "Lihat angka satuannya saja. Kalau 0, 2, 4, 6, atau 8, berarti genap.", "Focus on the ones place. Even numbers end in 0, 2, 4, 6 or 8.", "看個位數。偶數的個位是 0、2、4、6 或 8。"],
  ["Last digit", "Lihat angka satuannya di tiap langkah. Ada pola yang berulang tidak?", "Keep just the ones digit after each step. Do you spot a repeating pattern?", "每步只保留個位數。找得到重複的規律嗎？"],
  ["Grouping|Multiplication|Sock pairs|Train carriages|Double it|Garden tiles", "Hitung ada berapa kelompok, lalu kalikan dengan isi tiap kelompok.", "Count the equal groups. Multiply the number of groups by the size of each group.", "先數有幾組，再乘以每組的數量。"],
  ["Division|Division with remainders|How many boats?|Party portions|Unit prices", "Bagi sama rata. Sisanya harus lebih kecil dari angka pembaginya, ya.", "Share equally. Any remainder must be smaller than the divisor.", "平均分配，餘數要比除數小。"],
  ["Adding consecutive numbers|Consecutive numbers", "Pasangkan angka pertama dan terakhir. Ada yang tersisa di tengah tidak?", "Pair the first number with the last. Is there a middle number left over?", "把頭尾兩數配成一對，看看中間是否剩下一個數。"],
  ["Units of length|Units of weight|Ribbon lengths", "Samakan dulu satuannya, baru dihitung.", "Convert both measurements to the same unit before calculating.", "先把兩個量換成相同的單位再計算。"],
  ["Rounding", "Lihat angka di sebelah kanannya. Kalau 5 atau lebih, naik!", "Check the digit just to the right of the rounding place. Round up for 5 or more.", "看要取的位數右邊一位，滿五進一。"],
  ["Perimeter|Perimeter and area|Fencing a garden", "Keliling itu jalan di tepi luarnya. Luas itu kotak-kotak di dalamnya.", "Trace the outside edges for perimeter. Count the squares inside for area.", "周長要沿著外邊走一圈，面積是裡面的方格數。"],
  ["Area|Composite area|Path around a pool|Geometry", "Pecah gambarnya jadi bentuk yang gampang. Jangan sampai ada yang dihitung dua kali.", "Split the figure into familiar shapes. Count each part only once.", "把圖形分成簡單的形狀，每部分只算一次。"],
  ["Halves|Fractions of an amount|Simple fractions|Fractions|Equivalent fractions|Comparing fractions|Adding fractions", "Buat potongannya sama besar. Samakan dulu angka bawahnya, baru dibandingkan atau ditambah.", "Draw equal parts. Use a common denominator before comparing or adding fractions.", "畫出等大的部分。比較或相加前先通分。"],
  ["Multiplying fractions|Dividing fractions", "Atas kali atas, bawah kali bawah. Kalau membagi, balik pecahan kedua, lalu kalikan.", "Multiply across the tops and bottoms. To divide, flip the second fraction and multiply.", "分子相乘，分母相乘。做除法時，把第二個分數倒過來再乘。"],
  ["Handshakes|Counting|Polygon diagonals|Counting shapes|Counting digits", "Tulis daftarnya berurutan. Centang yang sudah dihitung supaya tidak dobel.", "Make an ordered list. Tick off what you have counted to avoid repeats.", "按順序列出來，數過的打勾，避免重複。"],
  ["Factors|GCF|Prime numbers", "Cari pasangan angka yang kalau dikalikan hasilnya angka tujuanmu.", "List pairs of whole numbers whose product is your target. Which factors appear?", "列出乘積等於目標數的正整數配對，找出因數。"],
  ["Multiples|LCM", "Tulis kelipatan tiap angka. Mana yang pertama kali sama?", "List positive multiples in order. Find the first number the lists share.", "依序列出正倍數，找出第一個共同的數。"],
  ["Roman numerals", "I = 1, V = 5, X = 10. Urutannya penting! IV itu 4, tapi VI itu 6.", "I is 1, V is 5 and X is 10. Order matters. IV is 4 and VI is 6.", "I 是 1，V 是 5，X 是 10。注意順序，IV 是 4，VI 是 6。"],
  ["Angles", "Satu putaran itu 360°, garis lurus 180°, sudut siku-siku 90°.", "A turn is 360°, a straight angle is 180° and a square corner is 90°.", "一圈是 360°，平角是 180°，直角是 90°。"],
  ["The missing angle", "Tiga sudut segitiga kalau dijumlah pasti 180°. Kurangi dengan dua sudut yang sudah kamu tahu.", "The three angles of a triangle add up to 180°. Take away the two you know.", "三角形三個角加起來是 180°。減去已知的兩個角。"],
  ["Decimals", "Luruskan dulu komanya, baru dijumlah atau dibandingkan.", "Line up decimal points to add or compare. Trailing decimal zeros keep the value.", "相加或比較時先對齊小數點。小數末尾補零不改變大小。"],
  ["Volume of a cube|Volume of a cuboid|Volume of a cylinder|3D shapes|Tank volume", "Bayangkan lapisan yang ditumpuk. Untuk balok dan tabung, kalikan luas alas dengan tingginya.", "Picture stacked layers. For a box or cylinder, multiply base area by height.", "想像一層一層堆起來。長方體和圓柱的體積是底面積乘高。"],
  ["Speed|Meeting in the middle|Flow rate|Working together|Cycling distances", "Cari dulu hasilnya dalam satu menit atau satu jam. Kalau kerja bareng, jumlahkan.", "Find the amount per unit of time. When working together, add the rates.", "先找每單位時間完成的量。一起工作時把效率加起來。"],
  ["Percentages|Discounts|Savings interest|Class surveys|Discount hunt", "Persen itu artinya per seratus. Kalikan nilai awalnya dengan persennya, lalu bagi 100.", "Percent means out of 100. Multiply the starting amount by the percentage divided by 100.", "百分率就是每一百份中所佔的份數。把原數乘以百分數再除以一百。"],
  ["Ratios|Map scale|Juice ratios|Map scales", "Cari dulu nilai satu bagian, baru dikalikan. Satuannya jangan lupa dicek, ya.", "Find the value of one part, then scale up. Keep the units consistent.", "先求一份的量，再按比例放大。注意單位要一致。"],
  ["Averages|Combined average|Statistics|Average scores", "Rata-rata itu jumlah semuanya dibagi banyaknya. Jadi, jumlahkan semuanya dulu.", "Mean is total divided by count. For two groups, combine their totals and their counts.", "平均數是總和除以個數。合併兩組時，先分別相加總和及個數。"],
  ["Integers", "Cari angka nol di garis bilangan. Kalau ditambah bilangan positif, maju ke kanan.", "Mark zero on a number line. Adding a positive number moves right.", "在數線上標出零，加上正數時往右走。"],
  ["Cube roots|Square roots|Powers", "Pangkat itu perkalian yang diulang. Akar itu kebalikannya.", "Write powers as repeated multiplication. A root reverses that step.", "把次方寫成重複相乘。開根號是相反的運算。"],
  ["Area of a circle|Circumference", "Jari-jari itu setengah diameter. Keliling = 2πr. Luas = πr².", "The radius is half the diameter. Circumference = 2πr. Area = πr².", "半徑是直徑的一半。圓周長 = 2πr，面積 = πr²。"],
  ["Probability", "Kalau semua kemungkinannya sama, bagi yang kamu mau dengan semua kemungkinan.", "For equally likely outcomes, divide favorable outcomes by all possible outcomes.", "每個結果機會相同時，用符合條件的結果數除以所有可能的結果數。"],
  ["Coordinates", "Mulai dari titik nol. Jalan ke samping dulu, baru naik atau turun.", "Start at the origin. Move horizontally first, then vertically.", "從原點出發，先橫向移動，再縱向移動。"],
  ["Inverse proportion", "Kalau yang satu jadi dua kali lipat, yang lain jadi setengahnya. Hasil kalinya tetap.", "Double one quantity and the other halves. Their product stays constant.", "一個量加倍，另一個就減半。兩者的乘積不變。"],
];

// Fixed competition items often need a different first step from the general
// lesson on their topic. Index by stable question ID, independent of UI language.
const packageClues: Partial<Record<string, [string, string, string]>> = {
  "osd-2025-1-01": ["Kurangi bilangan itu dengan sisa pembagian. Bilangan baru harus habis dibagi oleh keempat pembagi.", "Subtract the common remainder. The result must be a multiple of all four divisors.", "先減去相同的餘數，剩下的數必須是四個除數的公倍數。"],
  "osd-2025-1-02": ["Bandingkan berat tiap buah yang masuk ke blender. Apakah semua buah yang dibeli ikut diblender?", "Compare the weights that went into the blender. Did all the fruit she bought go in?", "比較放入果汁機的兩種水果各有多重。買來的水果全都放進去了嗎？"],
  "osd-2025-1-03": ["Hitung angka nol di posisi satuan, lalu di posisi puluhan. Periksa nomor 100 dengan teliti.", "Count zeros in the ones place, then the tens place. Check the shirt numbered 100 carefully.", "先數個位上的零，再數十位上的零。仔細看編號 100 的衣服。"],
  "osd-2025-1-05": ["Hitung semua peserta dan semua gelas secara terpisah. Lalu bagi gelas sama rata.", "Find the total number of children and the total number of cups separately. Then share the cups equally.", "分別算出參賽者總人數和總杯數，再把水平均分給每個人。"],
  "osd-2025-1-06": ["Kurangi uang yang dibayarkan dengan kembalian, lalu sisihkan biaya tepung dan gula. Berapa yang dipakai untuk telur?", "Take away the change, then the costs of flour and sugar. How much was spent on eggs?", "先扣掉找回的錢，再扣掉麵粉和糖的費用。買雞蛋花了多少錢？"],
  "osd-2025-1-07": ["Coba dari pilihan terkecil. Botol teh gratis yang sudah diminum bisa ditukar lagi bersama sisa botol kosong.", "Try the smallest choice first. Once a free bottle is empty, it can join the other empties for another trade.", "從最小的選項試起。喝完免費的茶後，空瓶還能和剩下的空瓶一起再換。"],
  "osd-2025-1-08": ["Pasangkan dua kuadrat yang bersebelahan. Gunakan a² − b² = (a + b) × (a − b).", "Pair consecutive squares. Try a² − b² = (a + b) × (a − b).", "把相鄰的平方數配成對，試著用 a² − b² = (a + b) × (a − b)。"],
  "osd-2025-1-09": ["Telusuri FE dari pusat ke tepi lingkaran. FE juga sisi persegi. Berapa nilai FE²?", "Trace FE from the centre to the circle. It is also a side of the square. What is FE²?", "從圓心沿著 FE 畫到圓周。FE 也是正方形的邊，FE² 是多少？"],
  "osd-2025-1-10": ["Sisa uang setelah hari kedua adalah setengah dari uang di awal hari itu. Coba hitung mundur.", "The money left after day two is half of what he had that morning. Work backwards from there.", "第二天結束時剩下的錢，是當天早上的一半。從這裡往回推。"],
  "osd-2025-1-12": ["Luas satu layang-layang adalah setengah hasil kali kedua diagonalnya. Berapa luas yang dipakai semua layang-layang?", "The area of one kite is half the product of its diagonals. How much paper do all the kites use?", "一個風箏的面積是兩條對角線長度乘積的一半。全部風箏共用掉多少紙？"],
  "osd-2025-1-14": ["Bagi jarak dengan kecepatan. Ubah hasilnya ke menit, lalu hitung mundur dari waktu tiba.", "Divide distance by speed. Convert the travel time to minutes and count back from arrival.", "用距離除以速率，把車程換成分鐘，再從到達時間往回推。"],
  "osd-2025-1-15": ["Berat kedua jenis beras sama. Harga campuran tepat di tengah kedua harga per kilogram.", "The rice varieties have equal weights. The mixture’s price sits halfway between their prices per kilogram.", "兩種米的重量相同，混合後的每公斤價格正好在兩個單價的中間。"],
  "osd-2025-1-18": ["Susun kartu nama dari nilai tertinggi ke terendah. Mulai dengan posisi Wulan dan Intan.", "Arrange name cards from highest to lowest score. Start by placing Wulan and Intan.", "把姓名卡依分數從高到低排列，先排出 Wulan 和 Intan 的位置。"],
  "osd-2025-1-19": ["Tabungan awal bernilai 100%. Tambahkan bunga sederhana untuk semua tahun. Berapa persen yang diambil Novi?", "The original deposit is 100%. Add the simple interest for all the years. What percentage did Novi withdraw?", "把原來的存款當作 100%，加上這幾年的單利。Novi 領回的金額是本金的百分之幾？"],
  "osd-2025-1-21": ["Tulis kelipatan selang hari tiap pengantar. Tambahkan kelipatan bersama terkecil ke tanggal awal.", "List the multiples of each delivery interval. Add the first shared positive multiple to the starting date.", "列出兩種送貨間隔的倍數，把最小公倍數加到起始日期上。"],
  "osd-2025-1-22": ["Tulis 4²⁰¹¹ sebagai 4²⁰⁰⁷ × 4⁴. Cari faktor yang sama di dua suku pertama pembilang.", "Rewrite 4²⁰¹¹ as 4²⁰⁰⁷ × 4⁴. Find the common factor in the first two terms of the numerator.", "把 4²⁰¹¹ 寫成 4²⁰⁰⁷ × 4⁴。找出分子前兩項的共同因數。"],
  "osd-2025-1-24": ["Buat dua kelompok. Setiap anak yang mendapat jenis berbeda dari temannya masuk kelompok seberang. Kelompok mana yang berisi dua anak?", "Make two groups. Put children who get different items on opposite sides. Which group ends up with two children?", "分成兩組。拿到不同文具的孩子要站在不同組。最後哪一組有兩個人？"],
  "osd-2025-1-25": ["Tulis dua perbandingan umur. Samakan banyak bagian Evita di kedua perbandingan sebelum menjumlahkan semua bagian.", "Write both age ratios. Make Evita’s share the same in both before adding everyone’s parts.", "寫出兩個年齡比。先把兩個比中 Evita 的份數調成相同，再把三人的份數相加。"],
  "osd-2025-1-27": ["Bayangkan harga tiap buku turun sebesar selisihnya dengan pensil. Sekarang semua barang sama harga. Berapa total barunya?", "Lower each book’s price by the price difference. Now all the items cost the same. What is the new total?", "把每本書的價格減去它和鉛筆的價差。現在每件物品的價格相同，新的總價是多少？"],
  "osd-2025-1-32": ["Ubah abad dan windu menjadi tahun. Mundur dari tahun yang tertulis di soal sejauh umur bangunan.", "Convert centuries and windu to years. Count back the building’s age from the year given in the question.", "把世紀和 windu 都換成年。從題目給的年份往前推建築物的年齡。"],
  "osd-2025-1-33": ["Kerucut dengan alas dan tinggi yang sama mengisi sepertiga tabung. Bagian mana yang tersisa?", "A cone with the same base and height fills one third of the cylinder. Which part remains?", "同底等高的圓錐占圓柱體積的三分之一。還剩下哪一部分？"],
  "osd-2025-1-35": ["Sisi GD didapat dari luas persegi. Karena GC sama panjang dengan AB, cari berapa bagian yang mewakili GD = AB − CD.", "Find GD from the area of the square. GC equals AB, so how many ratio parts represent GD = AB − CD?", "先用正方形的面積求出 GD。因為 GC 和 AB 等長，GD = AB − CD 占幾份？"],
  "osd-2025-1-36": ["Luas setengah lingkaran dengan diameter d adalah πd² ÷ 8. Bagaimana hubungan a², b² dan c² pada segitiga siku-siku?", "A semicircle of diameter d has area πd² ÷ 8. How are a², b² and c² related in a right triangle?", "直徑為 d 的半圓面積是 πd² ÷ 8。直角三角形的 a²、b² 和 c² 有什麼關係？"],
  "osd-2025-1-37": ["Cari selisih berat total kedua kelompok. Saat bertukar, satu kelompok bertambah sebanyak yang berkurang dari kelompok lain.", "Find the gap between the groups’ total weights. The swap adds as much to one group as it takes from the other.", "先算出兩組總重量相差多少。交換後，一組增加的重量正好是另一組減少的重量。"],
  "osd-2025-1-38": ["Jumlahkan tiga angka pertama. Bandingkan dengan angka keempat. Geser satu tempat dan coba lagi.", "Add the first three numbers. Compare the sum to the fourth number. Slide one place along and try again.", "把前三個數相加，和第四個數比一比。往後移一格再試一次。"],
  "osd-2025-1-41": ["Catat jumlah kotak besar, sedang, dan kecil secara terpisah. Kotak yang berisi kotak lain juga ikut dihitung.", "List the large, medium and small boxes separately. Count the boxes that hold other boxes too.", "分別記下大、中、小盒子的數量。裝著其他盒子的盒子也要算進去。"],
  "osd-2025-1-42": ["Untuk tiap jenis uang, kalikan nilai selembar dengan jumlah lembar per ikat dan banyak ikatan.", "For each banknote value, multiply by the notes per bundle and then by the number of bundles.", "每種面額先乘以每捆的張數，再乘以捆數。"],
  "osd-2025-1-43": ["Coba ganti a dengan salah satu pilihan. Kalikan tiap nilai dengan banyak siswanya. Apakah jumlah nilai dibagi jumlah siswa cocok?", "Try a choice for a. Multiply each score by its student count. Does the total divided by the class size give the stated mean?", "把一個選項代入 a。各分數乘以對應的人數，再把總分除以總人數。平均數符合題意嗎？"],
  "osd-2025-1-44": ["Jumlah pedagang mewakili 20%. Cari banyak orang untuk 1%, lalu gabungkan persentase petani dan pegawai.", "Traders account for 20%. Find how many people make up 1%, then combine the farmers’ and office workers’ percentages.", "商人占 20%。先算出 1% 有幾人，再合併農民和上班族的百分比。"],
  "osd-2025-1-45": ["Kurangi usia dengan sisa pembagian. Pilihan mana yang sekarang habis dibagi keempat angka?", "Subtract the remainder from each possible age. Which result is divisible by all four numbers?", "從每個可能的年齡減去餘數。哪個結果能被這四個數整除？"],
  "osd-2025-1-46": ["Jumlah dua bilangan ganjil selalu genap. Bilangan prima mana yang genap?", "Two odd numbers always have an even sum. Which prime number is even?", "兩個奇數相加一定是偶數。哪個質數是偶數？"],
  "osd-2025-1-48": ["Cari harga beli tiap mobil secara terpisah. Satu harga jual mewakili 120% dari harga belinya, satu lagi 90%.", "Work out each car’s cost separately. One sold for 120% of its cost and the other for 90% of its cost.", "分別求出兩輛車的成本。一輛的售價是其成本的 120%，另一輛是其成本的 90%。"],
  "osd-2025-2-12": ["Buat daftar faktor untuk kedua bilangan. Lingkari yang muncul di kedua daftar, lalu pilih yang terbesar.", "List the factors of both numbers. Circle those that appear on both lists, then choose the largest.", "列出兩個數的因數。圈出兩邊都有的因數，再找其中最大的。"],
  "osd-2025-2-16": ["Setengah keliling sama dengan panjang ditambah lebar. Cari lebar dahulu, lalu hitung luas.", "Half the perimeter is length plus width. Find the width before working out the area.", "周長的一半是長加寬。先求出寬，再算面積。"],
  "osn-latihan-1-05": ["Bayangkan setiap kali mengambil kaus kaki, warnanya selalu berbeda selama masih mungkin. Apa yang terjadi setelah semua warna muncul?", "Imagine picking a new colour each time for as long as possible. What happens once every colour has appeared?", "先想像每次都拿到不同顏色的襪子。每種顏色都出現過之後，接著會怎樣？"],
  "osn-latihan-1-06": ["Hitung nilai uang kertas dan nilai uang logam secara terpisah. Lalu gabungkan keduanya.", "Count the value of the notes and the value of the coins separately. Then add them together.", "先分別算出紙鈔和硬幣的金額，再把兩者加起來。"],
  "osn-latihan-1-07": ["Mulai dengan angka puluhan 1. Satuan berapa agar jumlahnya 5? Naikkan angka puluhannya satu per satu.", "Start with 1 in the tens place. Which ones digit makes the sum 5? Increase the tens digit one step at a time.", "十位先放 1。個位要放幾才能加起來是 5？接著讓十位數字每次增加一。"],
  "osn-latihan-1-08": ["Telusuri bagian sudut yang terpotong. Bandingkan panjang dua tepi yang hilang dengan dua tepi baru.", "Trace the cut corner. Compare the two lengths removed with the two new edges.", "沿著被剪掉的角描一遍。比較少掉的兩段邊和新增的兩段邊有多長。"],
  "osn-latihan-1-09": ["Tulis banyak halaman untuk tiap hari. Tambahkan semua hari, termasuk hari pertama.", "Write the pages for each day on a separate line. Add all the days, including the first.", "分行寫出每天讀的頁數，再把每一天的頁數加起來，記得算進第一天。"],
  "osn-latihan-1-10": ["Bayangkan semua kendaraan itu sepeda. Berapa roda yang masih kurang? Setiap sepeda yang diganti mobil menambah dua roda.", "Imagine every vehicle is a bicycle. How many wheels are missing? Replacing one bicycle with a car adds two wheels.", "假設每輛車都是腳踏車，還差幾個輪子？每換成一輛汽車就多兩個輪子。"],
  "osn-latihan-2-01": ["Cari KPK kedua selang waktu. Pukul 07.00 sudah dihitung sekali. Berapa selang lagi sampai kedipan bersama ketiga?", "Find the LCM of the intervals. The flash at 07:00 already counts. How many intervals lead to the third shared flash?", "求出兩個間隔的最小公倍數。七點已經算第一次，到第三次一起閃還要經過幾個間隔？"],
  "osn-latihan-2-03": ["Kerjakan bagian dalam kurung pada B dahulu. Apakah angka 5 ikut dikalikan pada A dan B?", "Work out the brackets in B first. Does the 5 get multiplied in both A and B?", "先算 B 的括號。A 和 B 裡的 5 都有被乘到嗎？"],
  "osn-latihan-2-06": ["Dalam satu jam, kedua kendaraan sama-sama memperpendek jarak. Berapa kilometer jika jarak tempuh keduanya dijumlahkan?", "Both vehicles close the gap each hour. How far do they travel between them in one hour?", "兩輛車相向而行，每小時都在縮短距離。兩車一小時走的路程合起來是多少？"],
  "osn-latihan-2-08": ["Cari jumlah sebelum dan sesudah satu bilangan diambil. Kalikan tiap rata-rata dengan banyak bilangannya.", "Find the totals before and after the removal. Multiply each mean by its own count.", "分別求出取走那個數之前和之後的總和。把各自的平均數乘以對應的個數。"],
  "osn-latihan-2-09": ["Saat Budi memberi satu kelereng, miliknya berkurang satu dan milik Ali bertambah satu. Selisihnya berkurang berapa?", "When Budi gives away one marble, he loses one and Ali gains one. How much does the gap shrink?", "Budi 給出一顆彈珠，自己少一顆，Ali 多一顆。兩人的差距縮小了多少？"],
  "osn-latihan-2-10": ["Hitung kelipatan 3 dan kelipatan 5. Beberapa bilangan terhitung dua kali. Bilangan mana saja?", "Count multiples of 3 and multiples of 5. Which numbers have you counted twice?", "分別數出 3 和 5 的倍數。哪些數被算了兩次？"],
  "osn-latihan-2-11": ["Isi ratusan dulu. Angka nol hanya boleh dipakai untuk puluhan atau satuan. Tiap angka hanya boleh dipakai sekali.", "Choose the hundreds digit first. Zero can only go in the tens or ones place. Use each digit at most once.", "先選百位數字。零只能放在十位或個位，而且每個數字最多用一次。"],
  "intl-latihan-1-01": ["Cari dulu jumlah balon Leo dengan menambahkan selisihnya ke jumlah balon Mia. Lalu hitung milik mereka berdua.", "Add the extra balloons to Mia’s count to find Leo’s count. Then combine both children’s balloons.", "先把多出的氣球數加到 Mia 的數量上，求出 Leo 有幾顆，再把兩人的氣球合起來。"],
  "intl-latihan-1-04": ["Gambar Tom di tengah. Hitung dari kiri dan dari kanan. Berapa kali Tom ikut terhitung?", "Mark Tom’s place. Count from the left and from the right. How many times did you count Tom?", "標出 Tom 的位置。分別從左、右兩邊數，Tom 被算了幾次？"],
  "intl-latihan-1-05": ["Hitung kaki semua laba-laba. Kaki yang tersisa milik semut. Kelompokkan tiap enam kaki.", "Count all the spiders’ legs. The remaining legs belong to ants. Group them in sixes.", "先算出所有蜘蛛的腳數。剩下的是螞蟻的腳，每六隻腳分成一組。"],
  "intl-latihan-1-07": ["Hitung persegi kecil dulu. Lalu geser bingkai berukuran dua kali dua kotak ke semua posisi yang muat.", "Count the little squares first. Then slide a two-by-two frame to every position where it fits.", "先數小正方形，再把兩格乘兩格的框移到每個放得下的位置。"],
  "intl-latihan-2-02": ["Gambar lebar sebagai satu bagian dan panjang sebagai dua bagian. Ada berapa bagian jika kamu mengelilinginya?", "Draw the width as one part and the length as two parts. How many parts make the whole perimeter?", "把寬畫成一份，長畫成兩份。沿著周圍走一圈共有幾份？"],
  "intl-latihan-2-04": ["Gambar lima bagian sama besar. Dua bagian menampung 24 liter. Berapa liter dalam satu bagian?", "Draw five equal parts. Two parts hold 24 litres. How much does one part hold?", "畫出五個一樣大的部分。兩份裝了 24 公升，一份能裝多少？"],
  "intl-latihan-2-05": ["Kurangi persentase diskon dari 100%. Harga setelah diskon mewakili persentase yang tersisa.", "Subtract the discount percentage from 100%. The price paid represents the percentage left.", "從 100% 減去折扣的百分比。付款金額就對應剩下的百分比。"],
  "intl-latihan-2-07": ["Tandai kelipatan 2 dan 3 di daftar 1 sampai 50. Hitung bilangan yang belum ditandai.", "Mark multiples of 2 and 3 on a list from 1 to 50. Count the unmarked numbers.", "在 1 到 50 的表上標出 2 和 3 的倍數，再數沒有標記的數。"],
  "intl-latihan-2-10": ["Bandingkan kubus kecil di sudut, di tengah rusuk, dan di tengah sisi. Mana yang punya dua sisi bercat?", "Compare a corner cube, a cube halfway along an edge and a cube at the centre of a face. Which has two painted faces?", "比較角落、邊的中點和面中央的小立方體。哪一種正好有兩面塗了顏色？"],
  "intl-latihan-2-11": ["Coba tulis 1 ÷ (2 × 3) sebagai 1/2 − 1/3. Lakukan juga pada suku lain. Apa yang saling menghapus?", "Try writing 1 ÷ (2 × 3) as 1/2 − 1/3. Repeat for the other terms. What cancels?", "試著把 1 ÷ (2 × 3) 寫成 1/2 − 1/3。其他項也照做，哪些部分剛好抵消？"],
  "standar-1-08": ["Mulai dari menit ke-15. Maju lima menit tiap kali sampai setengah jam berlalu.", "Start at 15 minutes past the hour. Jump forward five minutes at a time until half an hour has passed.", "從 15 分開始，每次往前跳五分鐘，直到過了半小時。"],
  "standar-2-02": ["Dari 4 ke 20 dikali berapa? Kalikan pembilang dengan angka yang sama.", "What multiplies 4 into 20? Multiply the numerator by that same number.", "4 乘以幾會變成 20？分子也要乘以同一個數。"],
  "standar-2-05": ["Tulis desimal itu sebagai pecahan dengan penyebut 100. Angka mana yang menjadi persennya?", "Write the decimal as a fraction with denominator 100. Which number gives you the percent?", "把小數寫成分母是 100 的分數。哪個數字就是百分率的數值？"],
};

export function mathTip(topic: string, lang: Bahasa) {
  const row = tips.find(([names]) => names.split("|").includes(topic));
  if (row) return translate(lang)(row[1], row[2], row[3]);
}

function topicOrDiagram(q: Soal, lang: Bahasa) {
  const tr = translate(lang);
  const v = q.visual;
  if (v?.j === "hitung" && v.grup?.length === 1 && v.grup[0].coret) {
    const { n, coret } = v.grup[0];
    return tr(`Gambar ${n} titik, lalu coret ${coret}. Berapa yang belum dicoret?`,
      `Draw ${n} dots. Cross out ${coret} of them. How many dots are still there?`,
      `畫 ${n} 個點，劃掉 ${coret} 個，還剩幾個點？`);
  }
  if (v?.j === "hitung" && v.op === "+" && v.grup?.length === 2) {
    const a = v.grup[0].n, b = v.grup[1].n;
    return tr(`Mulai dari ${Math.max(a,b)}, lalu maju ${Math.min(a,b)} langkah.`,
      `Start at ${Math.max(a,b)}. Count forward ${Math.min(a,b)} steps.`,
      `從 ${Math.max(a,b)} 開始，往前數 ${Math.min(a,b)} 個數。`);
  }
  if (v?.j === "banding" && v.selisih === "?" && v.baris?.length === 2) {
    const a = v.baris[0].nilai, b = v.baris[1].nilai;
    return tr(`Berapa langkah dari ${Math.min(a,b)} ke ${Math.max(a,b)}? Itulah selisihnya.`,
      `Count the jumps from ${Math.min(a,b)} up to ${Math.max(a,b)}. That distance is the difference.`,
      `從 ${Math.min(a,b)} 數到 ${Math.max(a,b)}，需要跳幾步？這就是兩數的差。`);
  }
  return mathTip(q.topik.en, lang);
}

/** Match the task, even when different operations share a map topic. Numbers here
 * come from the prompt, never the solution. All three locales use the same exercise. */
export function problemTip(q: Soal, lang: Bahasa) {
  if (isSains(q.mapel)) return scienceIdeas[q.topik.en][lang];
  const tr = translate(lang);
  if (q.teks[lang].petunjuk) return q.teks[lang].petunjuk;
  const clue = q.paket && packageClues[q.id];
  if (clue) return tr(...clue);
  const prompt = q.teks.en.pertanyaan;
  const [a,b,c] = prompt.match(/\d+/g) ?? [];
  const topic = q.topik.en;
  const v = q.visual;
  if (v?.j === "hitung" && v.grup?.length === 1 && !v.grup[0].coret) {
    const icon = v.grup[0].e;
    return icon === "🌸" ? tr("Sentuh tiap bunga satu kali. Baris kedua sudah dihitung?", "Touch each flower once. Have you checked the second row?", "每朵花點一次。第二排也數了嗎？")
      : tr(`Sentuh tiap ${icon} sekali. Lanjutkan hitungan saat pindah baris.`, `Touch each ${icon} once. Keep counting as you move to the next row.`, `每個 ${icon} 點一次。換到下一排時接著數。`);
  }
  if (topic === "Numbers") {
    if (/before/.test(prompt)) return tr(`Cari ${a}. Mundur satu langkah ke kiri.`, `Find ${a}. Take one step to the left.`, `找到 ${a}，往左走一格。`);
    if (/after/.test(prompt)) return tr(`Cari ${a}. Maju satu langkah ke kanan.`, `Find ${a}. Take one step to the right.`, `找到 ${a}，往右走一格。`);
    if (/10 more/.test(prompt)) return tr(`Tambah satu puluhan pada ${b}. Angka satuannya tetap.`, `Add one ten to ${b}. Keep the ones digit the same.`, `把 ${b} 加上一個十，個位數不變。`);
    if (/halfway/.test(prompt)) return tr(`Dari ${a} dan ${b}, maju bersama ke tengah. Bertemu di mana?`, `Start at ${a} and ${b}. Move both fingers towards each other one step at a time.`, `從 ${a} 和 ${b} 同時向中間各移一格，在哪裡相遇？`);
  }
  if (/Number sentences|Missing addends/.test(topic)) return tr("Tutup kotaknya. Bagaimana membalik operasi untuk menemukan isinya?", "Cover the box. What operation would undo the one you see?", "把方框遮住，想想要用什麼運算倒推。");
  if (topic === "Halves") return /^Half of/i.test(prompt)
    ? tr("Kamu tahu setengahnya. Satukan dua bagian sebesar itu.", "You know one half. Put two equal halves together.", "已知一半，把兩個相同的半份合起來。")
    : tr("Buat dua kelompok sama banyak. Hitung satu kelompok.", "Share into two equal groups. Count just one group.", "平均分成兩組，數其中一組。");
  if (topic === "Grouping" && /how many (boxes|bags|groups|plates|baskets)/i.test(prompt)) return tr("Lingkari satu kelompok tiap kali. Hitung lingkarannya.", "Circle one group at a time. Count the circles.", "每組圈起來，再數一共有幾個圈。");
  if (topic === "Telling time" && v?.j === "jam") return tr("Jarum pendek untuk jam. Hitung lima menit tiap angka yang dilewati jarum panjang.", "Read the short hand for hours. Count by fives from 12 for the long hand.", "短針看小時，長針從 12 開始每大格數五分鐘。");
  if (topic === "Statistics") {
    if (/mode/.test(prompt)) return tr("Buat satu tanda setiap kali nilai muncul. Cari yang tandanya paling banyak.", "Make a tally for each score. Which score appears most often?", "每個分數出現一次就畫一筆，找出現最多次的分數。");
    if (/median/.test(prompt)) return tr("Urutkan dari kecil ke besar. Coret satu nilai di tiap ujung sampai tersisa bagian tengah.", "Sort the scores. Cross out one at each end until you reach the middle.", "由小到大排列，從兩端各劃掉一個，找出中間的數。");
  }
  if ((topic === "Geometry" && /triangle/.test(prompt)) || topic === "The missing angle") return tr("Jumlahkan dua sudut yang diketahui. Berapa lagi agar menjadi 180°?", "Add the two known angles. How much more makes 180°?", "把兩個已知角相加，離 180° 還差多少？");
  if (topic === "Area" && /square|rectang/i.test(prompt)) return tr("Hitung kotak dalam satu baris, lalu kalikan dengan jumlah baris.", "Count the unit squares in one row, then multiply by the number of rows.", "先數一排有幾格，再乘以排數。");
  if (topic === "3D shapes") return /wire/.test(prompt)
    ? tr("Kelompokkan rusuk yang sama panjang. Ada berapa rusuk tiap ukuran?", "Group edges by length. How many edges have each length?", "按長度把邊分組，每種長度有幾條邊？")
    : tr("Tandai satu per satu pada gambar. Cek juga bagian belakang yang tersembunyi.", "Mark each part once. Remember the parts hidden at the back.", "每個部分標記一次，別漏掉背面看不到的部分。");
  if (topic === "Speed") return /how far/i.test(prompt)
    ? tr("Kalikan jarak per jam dengan lama perjalanan.", "Multiply the distance covered each hour by the hours travelled.", "用每小時走的距離乘以小時數。")
    : /how long|how many hours/i.test(prompt) ? tr("Bagi jarak dengan laju tiap jam.", "Divide the distance by the distance covered in one hour.", "用總距離除以每小時走的距離。")
    : tr("Bagi jarak total dengan waktu tempuh.", "Divide total distance by travel time.", "總距離除以總時間。");
  switch (topic) {
    case "Frog jumps": return tr(`Mulai di ${a}. Lompat ${b} langkah, lalu ulangi lompatan yang sama.`, `Start at ${a}. Hop ${b} spaces, then repeat that hop.`, `從 ${a} 開始，跳 ${b} 格，再跳一次相同的距離。`);
    case "Sock pairs": return /how many pairs/i.test(prompt)
      ? tr(`Susun ${a} benda berdua-dua. Hitung pasangannya.`, `Put the ${a} items in twos. Count the pairs.`, `把 ${a} 件物品兩兩配對，再數有幾雙。`)
      : tr("Gambar dua titik untuk setiap pasang. Hitung semua titik.", "Draw two dots for each pair. Count all the dots.", "每一雙畫兩個點，再數全部的點。");
    case "How many more?": return tr(`Hitung maju dari ${b} ke ${a}. Hitung langkahnya saja.`, `Count up from ${b} to ${a}. Count just the steps.`, `從 ${b} 數到 ${a}，只算走了幾步。`);
    case "Counting legs": return tr("Gambar empat kaki untuk setiap hewan pertama dan dua untuk setiap unggas.", "Draw four legs for each animal in the first group and two for each bird.", "第一組每隻畫四條腿，每隻鳥畫兩條腿。");
    case "Number neighbours": return tr(`Maju satu dari ${a}. Cek dengan mundur satu dari ${b}.`, `Count one up from ${a}. Check by counting one back from ${b}.`, `從 ${a} 往後數一個，再從 ${b} 往前數一個來核對。`);
    case "Train carriages": case "Garden tiles": return tr(`Buat ${a} baris, masing-masing ${b} titik. Berapa seluruhnya?`, `Make ${a} rows with ${b} dots in each. How many dots altogether?`, `畫 ${a} 排，每排 ${b} 個點，算算總共有多少點。`);
    case "On and off the bus": return tr(`Mulai dari ${a}. Tambah yang naik, lalu kurangi yang turun.`, `Start with ${a}. Add those getting on, then subtract those getting off.`, `從 ${a} 開始，加上上車的人，再減去下車的人。`);
    case "Mystery fruit": return tr("Dua apel sama nilainya. Bagi jumlah pertama menjadi dua, lalu cari nilai pisang.", "Both apples have the same value. Halve the first total, then use one apple to find the banana.", "兩個蘋果價值一樣，將第一個總數平分，再用一個蘋果的值求香蕉。");
    case "Double it": return tr(`Gabungkan dua kelompok berisi ${a} tetes.`, `Imagine two groups of ${a} drops each. Put them together.`, `把兩組各有 ${a} 滴的蜂蜜合起來。`);
    case "Party portions": return tr(`Bagikan ${a} kue ke ${b} anak sama rata. Cek dengan perkalian.`, `Share ${a} cakes equally among ${b} children. Check by multiplying back.`, `把 ${a} 塊蛋糕平均分給 ${b} 人，再用乘法驗算。`);
    case "Ribbon lengths": return tr("Ubah meter menjadi sentimeter, lalu kurangi bagian yang dipotong.", "Convert the ribbon to centimetres, then subtract the piece cut off.", "先把緞帶的長度換成公分，再減去剪掉的部分。");
    case "Counting wheels": return tr("Kelompokkan roda sepeda berdua-dua dan roda sepeda roda tiga bertiga-tiga.", "Count in twos for bicycles and threes for tricycles. Add the two totals.", "自行車每輛數兩輪，三輪車每輛數三輪，再加起來。");
    case "Number machine": return tr(`Mulai dari ${c}. Kalikan dengan ${a} sebelum menambah ${b}.`, `Start with ${c}. Multiply by ${a} before adding ${b}.`, `從 ${c} 開始，先乘 ${a}，再加 ${b}。`);
    case "Unit prices": return tr("Bagi harga total dengan jumlah barang yang sama.", "Divide the total cost by the number of identical items.", "總價除以相同物品的數量。");
    case "Fencing a garden": return tr("Telusuri keempat sisi. Ada dua sisi panjang dan dua sisi lebar.", "Trace all four sides. Include two lengths and two widths.", "沿著四邊走一圈，長和寬都要算兩次。");
    case "Average scores": return /missing/.test(prompt)
      ? tr("Kalikan rata-rata dengan banyak nilai termasuk kotak. Kurangi jumlah nilai yang tampak.", "Multiply the mean by the number of scores, including the box. Subtract the known scores.", "平均數乘以包含空格的總個數，再減去已知分數的總和。")
      : tr("Jumlahkan semua nilai sekali saja. Bagi dengan banyaknya nilai.", "Add every score once. Divide by the number of scores.", "每個分數加一次，再除以分數的個數。");
    case "Digit cards": return tr("Susun dari besar ke kecil, lalu sebaliknya. Cari selisih kedua bilangan.", "Arrange the cards in descending order, then reverse them. Find the difference.", "從大到小排列，再反過來，求兩數的差。");
    case "How many boats?": return tr("Bagi anak ke perahu penuh. Kalau tersisa satu anak saja, apa yang dibutuhkan?", "Fill the boats in groups. If even one child is left over, what else do you need?", "先把船坐滿，如果還剩一位小朋友，需要再做什麼？");
    case "Tank volume": return tr("Hitung volume dalam dm³. Setiap dm³ sama dengan satu liter.", "Multiply the three inside dimensions. Each cubic decimetre holds one litre.", "把三個內部尺寸相乘，每立方公寸等於一公升。");
    case "Cycling distances": return tr("Kalikan jarak tiap jam dengan jumlah jam.", "Multiply the distance in one hour by the number of hours.", "把每小時的距離乘以小時數。");
    case "Chickens and goats": return tr("Bayangkan semua hewan berkaki dua. Tiap kambing menambah dua kaki lagi.", "Pretend every animal has two legs. Each goat adds two more legs.", "先假設每隻動物有兩條腿，每隻羊會再多兩條腿。");
    case "Fractions of an amount": return tr("Bagi seluruhnya dengan penyebut, lalu ambil sebanyak pembilang.", "Divide by the denominator for one part, then take as many parts as the numerator.", "總量除以分母求出一份，再取分子所表示的份數。");
    case "Path around a pool": return tr("Tambahkan lebar jalan pada kedua ujung tiap ukuran. Kurangi luas kolam dari luas luar.", "Add the path width at both ends of each dimension. Subtract the pool area from the outer area.", "長和寬的兩端都加上步道寬，再用外框面積減去泳池面積。");
    case "Discount hunt": return tr("Cari persen yang masih harus dibayar. Kalikan dengan harga awal.", "Subtract the discount from 100%. Apply the remaining percentage to the original price.", "先用百分之百減去折扣率，再用原價乘以剩下的比率。");
    case "Juice ratios": return tr("Jumlahkan bagian jus dan air. Cari volume satu bagian, lalu hitung bagian jus.", "Count all the parts of juice and water. Find one part, then scale up to the juice portion.", "把果汁和水的份數相加，求出一份的量，再算果汁的份量。");
    case "Map scales": return tr("Kalikan jarak peta dengan faktor skala. Ubah cm ke km dengan membagi 100.000.", "Multiply the map length by the scale factor. Divide centimetres by 100,000 to get kilometres.", "圖上距離乘以比例尺的後項，再除以 100,000，把公分換成公里。");
    case "Balance the scales": return tr("Kurangi kedua sisi dengan beban tambahan. Bagi sisa berat dengan jumlah kotak.", "Remove the extra weight from both sides. Divide the remaining weight by the number of boxes.", "兩邊減去額外的重量，再把剩下的重量除以箱數。");
    case "Meeting in the middle": return tr("Kedua kereta menutup jarak bersama. Bagi jarak awal dengan jumlah lajunya.", "Both trains close the gap. Divide the initial distance by the sum of their speeds.", "兩車相向而行，用原來的距離除以兩車速度的和。");
    case "Polygon diagonals":
      if (/angles|triangles/.test(prompt)) return tr("Gambar garis dari satu sudut ke semua sudut yang tidak bersebelahan. Setiap segitiga memuat 180°.", "Draw diagonals from one corner to divide the shape into triangles. Each triangle contributes 180°.", "從同一頂點畫對角線把圖形分成三角形，每個三角形有 180°。");
      return /start at/.test(prompt)
        ? tr("Abaikan titik awal dan dua titik di sampingnya.", "Leave out the starting corner and its two neighbours.", "排除起點和相鄰的兩個頂點。")
        : tr("Hitung pilihan dari tiap sudut. Tiap diagonal terhitung dari kedua ujungnya.", "Exclude the starting corner and its two neighbours. Each diagonal is counted from both ends.", "排除起點和相鄰的兩點，每條對角線會被兩端各算一次。");
  }
  return topicOrDiagram(q,lang) ?? tr("Tandai yang diketahui. Apa yang dicari?", "Mark what you know. What do you need to find?", "標出已知資訊，想想要找什麼。");
}

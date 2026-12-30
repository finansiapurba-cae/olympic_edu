import { scienceIdeas } from "../data/bank/science/ideas";
import { isSains } from "./mapel";
import type { Bahasa, Soal } from "../types";
import { translate } from "./bibi";

// Topic names come from the English column of the course bank, in all UI languages.
const tips: [string, string, string, string][] = [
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

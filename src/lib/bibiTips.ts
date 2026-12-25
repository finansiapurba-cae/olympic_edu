import { scienceIdeas } from "../data/bank/science/ideas";
import { isSains } from "./mapel";
import type { Bahasa, Soal } from "../types";
import { translate } from "./bibi";

// Topic names come from the English column of the course bank, in all UI languages.
const tips: [string, string, string, string][] = [
  ["Addition|Missing addends|Frog jumps", "Gabungkan dua kelompok. Coba buat sepuluh dulu.", "Join the groups. Can you make a ten first?", "把兩組合起來。能先湊成十嗎？"],
  ["Subtraction|How many more?", "Gambar jumlah awal. Coret yang diambil, lalu hitung sisanya.", "Draw the starting amount. Cross out what leaves and count what stays.", "畫出原來的數量，劃掉拿走的，再數剩下的。"],
  ["Number patterns|Number neighbours|Sequences", "Cari selisih setiap pasangan angka. Apakah polanya berulang?", "Find each jump between neighbors. Does the jump repeat or change?", "找出相鄰兩數的差。每次的變化有規律嗎？"],
  ["Numbers|Place value|Comparing numbers|Digit cards|Making numbers", "Sejajarkan satuan dan puluhan. Periksa dari kiri.", "Line up the ones and tens. Compare the digits from the left.", "把個位和十位對齊，從左邊開始比較。"],
  ["Number sentences|Number machine|Balance the scales|Arithmetic|Order of operations", "Kurung dulu, lalu pangkat, kali atau bagi, akhirnya tambah atau kurang. Kerjakan yang setara dari kiri.", "Start inside brackets, then powers. Multiply or divide before adding or subtracting. Break ties left to right.", "先算括號和次方，再乘除，後加減。同一級從左到右算。"],
  ["Days of the week|Calendar", "Satu minggu ada 7 hari. Lewati minggu penuh lalu hitung sisanya.", "Skip whole weeks of seven days. Count the leftover days one by one.", "一週有七天。先跳過整週，再數剩下的天數。"],
  ["Word problems|Counting legs|Counting wheels|On and off the bus|Mystery fruit|Chickens and goats|Ages", "Gambar satu batang untuk tiap jumlah. Tandai bagian yang dicari.", "Draw a bar for each amount. Label what you know and mark the missing part.", "畫長條表示每個數量，標出已知和未知的部分。"],
  ["Order and position|Posts and gaps", "Gambar titik dan sela. Periksa apakah kedua ujung ikut dihitung.", "Draw dots and gaps. Check whether both ends count.", "畫出點和間隔，確認兩端是否都要算。"],
  ["Time|Film length|Telling time|Break times", "Satu jam 60 menit. Hitung sampai jam bulat berikutnya dulu.", "An hour has 60 minutes. Count up to the next full hour first.", "一小時有六十分鐘。先算到下一個整點。"],
  ["Money|Shop change", "Jumlahkan harga barang. Kembalian adalah uang dibayar dikurangi harga total.", "Add up the prices. For change, subtract the total from the amount paid.", "先把價錢加起來。用付的錢減去總價就是找零。"],
  ["Odd and even numbers", "Lihat angka satuan. Genap berakhir dengan 0, 2, 4, 6, atau 8.", "Focus on the ones place. Even numbers end in 0, 2, 4, 6 or 8.", "看個位數。偶數的個位是 0、2、4、6 或 8。"],
  ["Last digit", "Perhatikan angka satuan di tiap langkah. Apakah polanya berulang?", "Keep just the ones digit after each step. Do you spot a repeating pattern?", "每步只保留個位數。找得到重複的規律嗎？"],
  ["Grouping|Multiplication|Sock pairs|Train carriages|Double it|Garden tiles", "Hitung kelompok yang sama besar. Kalikan banyak kelompok dengan isi setiap kelompok.", "Count the equal groups. Multiply the number of groups by the size of each group.", "先數有幾組，再乘以每組的數量。"],
  ["Division|Division with remainders|How many boats?|Party portions|Unit prices", "Bagi rata. Sisanya harus lebih kecil dari pembagi.", "Share equally. Any remainder must be smaller than the divisor.", "平均分配，餘數要比除數小。"],
  ["Adding consecutive numbers|Consecutive numbers", "Pasangkan angka pertama dan terakhir. Periksa angka tengah.", "Pair the first number with the last. Is there a middle number left over?", "把頭尾兩數配成一對，看看中間是否剩下一個數。"],
  ["Units of length|Units of weight|Ribbon lengths", "Ubah ke satuan yang sama sebelum menghitung.", "Convert both measurements to the same unit before calculating.", "先把兩個量換成相同的單位再計算。"],
  ["Rounding", "Lihat angka di sebelah kanan tempat pembulatan. Jika 5 atau lebih, bulatkan naik.", "Check the digit just to the right of the rounding place. Round up for 5 or more.", "看要取的位數右邊一位，滿五進一。"],
  ["Perimeter|Perimeter and area|Fencing a garden", "Keliling mengikuti tepi luar. Luas menghitung persegi di dalam.", "Trace the outside edges for perimeter. Count the squares inside for area.", "周長要沿著外邊走一圈，面積是裡面的方格數。"],
  ["Area|Composite area|Path around a pool|Geometry", "Bagi gambar menjadi bentuk sederhana. Jangan hitung bagian yang sama dua kali.", "Split the figure into familiar shapes. Count each part only once.", "把圖形分成簡單的形狀，每部分只算一次。"],
  ["Halves|Fractions of an amount|Simple fractions|Fractions|Equivalent fractions|Comparing fractions|Adding fractions", "Buat bagian yang sama besar. Samakan penyebut sebelum membandingkan atau menjumlahkan.", "Draw equal parts. Use a common denominator before comparing or adding fractions.", "畫出等大的部分。比較或相加前先通分。"],
  ["Multiplying fractions|Dividing fractions", "Kali pembilang dengan pembilang dan penyebut dengan penyebut. Untuk membagi, balik pecahan kedua lalu kalikan.", "Multiply across the tops and bottoms. To divide, flip the second fraction and multiply.", "分子相乘，分母相乘。做除法時，把第二個分數倒過來再乘。"],
  ["Handshakes|Counting|Polygon diagonals|Counting shapes|Counting digits", "Buat daftar berurutan. Tandai yang sudah dihitung agar tidak terulang.", "Make an ordered list. Tick off what you have counted to avoid repeats.", "按順序列出來，數過的打勾，避免重複。"],
  ["Factors|GCF|Prime numbers", "Tulis pasangan bilangan yang hasil kalinya sama dengan bilangan tujuan.", "List pairs of whole numbers whose product is your target. Which factors appear?", "列出乘積等於目標數的正整數配對，找出因數。"],
  ["Multiples|LCM", "Tulis kelipatan positif setiap bilangan. Cari yang sama pertama kali.", "List positive multiples in order. Find the first number the lists share.", "依序列出正倍數，找出第一個共同的數。"],
  ["Roman numerals", "I = 1, V = 5, X = 10. Perhatikan urutannya. IV = 4 dan VI = 6.", "I is 1, V is 5 and X is 10. Order matters. IV is 4 and VI is 6.", "I 是 1，V 是 5，X 是 10。注意順序，IV 是 4，VI 是 6。"],
  ["Angles", "Satu putaran 360°, garis lurus 180°, sudut siku-siku 90°.", "A turn is 360°, a straight angle is 180° and a square corner is 90°.", "一圈是 360°，平角是 180°，直角是 90°。"],
  ["The missing angle", "Ketiga sudut segitiga berjumlah 180°. Kurangi kedua sudut yang sudah diketahui.", "The three angles of a triangle add up to 180°. Take away the two you know.", "三角形三個角加起來是 180°。減去已知的兩個角。"],
  ["Decimals", "Sejajarkan tanda desimal untuk menjumlah atau membandingkan.", "Line up decimal points to add or compare. Trailing decimal zeros keep the value.", "相加或比較時先對齊小數點。小數末尾補零不改變大小。"],
  ["Volume of a cube|Volume of a cuboid|Volume of a cylinder|3D shapes|Tank volume", "Bayangkan lapisan. Untuk balok dan tabung, kalikan luas alas dengan tinggi.", "Picture stacked layers. For a box or cylinder, multiply base area by height.", "想像一層一層堆起來。長方體和圓柱的體積是底面積乘高。"],
  ["Speed|Meeting in the middle|Flow rate|Working together|Cycling distances", "Cari hasil dalam satu satuan waktu. Jumlahkan laju jika bekerja bersama.", "Find the amount per unit of time. When working together, add the rates.", "先找每單位時間完成的量。一起工作時把效率加起來。"],
  ["Percentages|Discounts|Savings interest|Class surveys|Discount hunt", "Persen berarti per seratus. Kalikan nilai awal dengan persentase dibagi 100.", "Percent means out of 100. Multiply the starting amount by the percentage divided by 100.", "百分率就是每一百份中所佔的份數。把原數乘以百分數再除以一百。"],
  ["Ratios|Map scale|Juice ratios|Map scales", "Cari nilai satu bagian lalu kalikan. Perhatikan satuan.", "Find the value of one part, then scale up. Keep the units consistent.", "先求一份的量，再按比例放大。注意單位要一致。"],
  ["Averages|Combined average|Statistics|Average scores", "Rata-rata adalah jumlah nilai dibagi banyak data. Gabungkan jumlahnya dulu.", "Mean is total divided by count. For two groups, combine their totals and their counts.", "平均數是總和除以個數。合併兩組時，先分別相加總和及個數。"],
  ["Integers", "Tandai nol pada garis bilangan. Menambah bilangan positif berarti maju ke kanan.", "Mark zero on a number line. Adding a positive number moves right.", "在數線上標出零，加上正數時往右走。"],
  ["Cube roots|Square roots|Powers", "Tulis pangkat sebagai perkalian berulang. Akar membalik langkah itu.", "Write powers as repeated multiplication. A root reverses that step.", "把次方寫成重複相乘。開根號是相反的運算。"],
  ["Area of a circle|Circumference", "Jari-jari setengah diameter. Keliling = 2πr. Luas = πr².", "The radius is half the diameter. Circumference = 2πr. Area = πr².", "半徑是直徑的一半。圓周長 = 2πr，面積 = πr²。"],
  ["Probability", "Jika semua hasil sama mungkin, bagi banyak hasil yang diinginkan dengan semua kemungkinan.", "For equally likely outcomes, divide favorable outcomes by all possible outcomes.", "每個結果機會相同時，用符合條件的結果數除以所有可能的結果數。"],
  ["Coordinates", "Mulai dari titik asal. Gerak mendatar dulu lalu tegak.", "Start at the origin. Move horizontally first, then vertically.", "從原點出發，先橫向移動，再縱向移動。"],
  ["Inverse proportion", "Jika satu nilai menjadi dua kali lipat, yang lain menjadi setengah. Hasil kali tetap.", "Double one quantity and the other halves. Their product stays constant.", "一個量加倍，另一個就減半。兩者的乘積不變。"],
];

export function mathTip(topic: string, lang: Bahasa) {
  const row = tips.find(([names]) => names.split("|").includes(topic));
  if (row) return translate(lang)(row[1], row[2], row[3]);
}

export function problemTip(q: Soal, lang: Bahasa) {
  if (isSains(q.mapel)) return scienceIdeas[q.topik.en][lang];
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
    return tr(`Mulai dari ${Math.max(a,b)}. Hitung maju ${Math.min(a,b)} langkah.`,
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

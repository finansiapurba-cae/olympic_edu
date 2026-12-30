import type { Bahasa, Soal } from "../types";
import { translate } from "./bibi";
import { languageExample, scienceExample, vocabularyExample } from "./bibiExamples";
import { coachTip } from "./bibiCoach";
import { isSains } from "./mapel";

export interface Extra {
  prompt: string;
  correct: string;
  other: string;
  reason: string;
}

// A separate teaching example, never a question selected from the learner's remaining queue.
function maths(q: Soal, lang: Bahasa, n: number): Extra | undefined {
  const tr = translate(lang);
  const topic = q.topik.en;
  const a = 2 + n % 5, b = 3 + Math.floor(n / 3) % 6;
  const task = (prompt: string, value: number, reason: string, other = value + 1) =>
    ({ prompt, correct: String(value), other: String(other === value ? value - 1 : other), reason });
  const box = tr("Berapa isi kotak?", "What goes in the box?", "方框裡填什麼？");
  if (q.visual?.j === "hitung" && q.visual.grup.length === 1 && !q.visual.grup[0].coret) {
    const dots = ["🟢", "🔵", "🟡", "🟣"];
    const group = Array(a).fill(dots[n%4]).join(" ");
    return task(tr(`Satu titik hilang. Berapa yang tersisa?`, "One dot rolls away. How many stay?", "有一個點滾走了，還剩幾個？") + "\n" + group,
      a-1, tr(`Ada ${a} titik. Tutupi satu. `, `Count ${a} dots. Cover one. `, `先數出 ${a} 個點，遮住一個。`) + `${a} − 1 = ${a-1}`, a);
  }
  switch (topic) {
    case "Numbers": case "Number neighbours": {
      const x = 3 + n%15;
      return task(`${x-1}  ·  □  ·  ${x+1}\n${box}`, x,
        tr("Maju satu langkah. ", "Take one step forward. ", "往後數一格。") + `${x-1} + 1 = ${x}`, x+2);
    }
    case "Frog jumps": {
      const x = a + 2*b;
      return task(tr(`Dua lompatan sejauh ${b} berakhir di ${x}. Dari mana katak mulai?`,
        `Two jumps of ${b} land on ${x}. Where did the frog start?`, `往前跳兩次，每次 ${b} 格，最後到 ${x}。從哪裡出發？`), a,
        tr("Mundur dua lompatan. ", "Jump back twice. ", "往回跳兩次。") + `${x} − ${b} − ${b} = ${a}`, x-b);
    }
    case "Counting legs": case "Counting wheels": {
      const legs = topic === "Counting legs";
      const count = legs ? 4 : 3;
      return task(legs ? tr(`Ada ${a} kucing. Seekor burung datang. Ada berapa kaki?`, `${a} cats meet one bird. How many legs in all?`, `${a} 隻貓遇到一隻鳥，共有幾條腿？`)
        : tr(`Ada ${a} sepeda roda tiga dan satu sepeda roda dua. Ada berapa roda?`, `${a} tricycles and one bicycle. How many wheels?`, `${a} 輛三輪車和一輛自行車，共有幾個輪子？`),
        a*count+2, `${a} × ${count} + 2 = ${a*count+2}`, a*count);
    }
    case "Addition": case "Missing addends": case "Number sentences": case "How many more?":
      return task(`□ + ${a} = ${a+b}\n${box}`, b, `${a+b} − ${a} = ${b}`, a+b);
    case "Subtraction": case "Shop change": case "Money":
      return task(tr(`Aku membayar ${a+b} koin dan mendapat kembalian ${a}. Berapa harganya?`, `I pay ${a+b} coins and get ${a} back. What was the price?`, `付了 ${a+b} 元，找回 ${a} 元，原價是多少？`),
        b, `${a+b} − ${a} = ${b}`, 2*a+b);
    case "Halves": case "Double it": case "Sock pairs": case "Mystery fruit":
      return task(`□ + □ = ${2*b}\n` + tr("Kedua kotak sama. Berapa isi satu kotak?", "The boxes match. How much is one?", "兩個方框的數相同，一個方框裡是多少？"), b, `${b} + ${b} = ${2*b}`, 2*b);
    case "Place value": case "Making numbers": case "Digit cards":
      return task(tr(`Bilangan mana yang punya ${a} puluhan dan ${b} satuan?`, `Which number has ${a} tens and ${b} ones?`, `${a} 個十和 ${b} 個一合起來是多少？`),10*a+b,`${a} × 10 + ${b} = ${10*a+b}`,10*b+a);
    case "On and off the bus": case "Word problems":
      return task(tr(`Ada ${a+b} orang. Dua turun dan ${a} naik. Ada berapa sekarang?`, `${a+b} riders. Two leave and ${a} join. How many now?`, `有 ${a+b} 人，兩人下車，${a} 人上車。現在有幾人？`),
        a+b-2+a, `${a+b} − 2 + ${a} = ${a+b-2+a}`, a+b-2);
    case "Addition and subtraction": case "Arithmetic": case "Number machine": case "Order of operations":
      return task(`□ × ${b} + 2 = ${a*b+2}\n${box}`, a, `(${a*b+2} − 2) ÷ ${b} = ${a}`, a+2);
    case "Multiplication": case "Grouping": case "Train carriages": case "Garden tiles": case "Party portions": case "Division": case "Unit prices":
      return task(tr(`Bibi menyusun ${a*b} kartu dalam ${a} baris sama banyak. Berapa kartu per baris?`,
        `Bibi puts ${a*b} cards in ${a} equal rows. How many cards per row?`, `Bibi 將 ${a*b} 張卡片平均分成 ${a} 排。每排幾張？`),
        b, `${a} × ${b} = ${a*b}\n${a*b} ÷ ${a} = ${b}`, a*b-a);
    case "Break times": case "Film length": case "Time": case "Telling time": {
      const m = 5*a;
      return task(tr(`Pukul 8:00 masih ${m} menit lagi. Sekarang pukul 7 lewat berapa menit?`,
        `${m} minutes until 8:00. How many minutes past 7 is it now?`, `離八點還有 ${m} 分鐘。現在是七點幾分？`),
        60-m, `60 − ${m} = ${60-m}`, m);
    }
    case "Division with remainders": case "How many boats?":
      return task(tr(`Ada ${a*b+1} pemain. Setiap mobil memuat ${b} pemain. Minimal berapa mobil?`, `${a*b+1} players, ${b} per car. What is the fewest cars needed?`, `${a*b+1} 名球員，每輛車可坐 ${b} 人。至少需要幾輛車？`),
        a+1, tr(`${a} mobil memuat ${a*b} orang. Satu orang lagi butuh satu mobil.`,`${a} cars take ${a*b} players. One more player needs another car.`,`${a} 輛車坐 ${a*b} 人，還有一人需要另一輛車。`),a);
    case "Ribbon lengths": case "Units of length": case "Units of weight": {
      const kg = topic === "Units of weight", k = kg ? 1000 : 100;
      return task(`${a} ${kg ? "kg" : "m"} − ${b} ${kg ? "g" : "cm"} = □ ${kg ? "g" : "cm"}`,
        k*a-b, `${a} × ${k} − ${b} = ${k*a-b}`, k*a+b);
    }
    case "Perimeter": case "Fencing a garden":
      return task(tr(`Keliling persegi panjang ${2*(a+b)} cm. Satu sisi ${a} cm. Berapa cm sisi di sebelahnya?`,
        `A rectangle has perimeter ${2*(a+b)} cm. One side is ${a} cm. How many cm is the next side?`,
        `長方形周長為 ${2*(a+b)} 公分。一邊長 ${a} 公分，相鄰的邊長幾公分？`),
        b, `${2*(a+b)} ÷ 2 − ${a} = ${b}`, 2*b);
    case "Area": case "Perimeter and area": case "Composite area": case "Path around a pool":
      return task(tr(`Luas persegi panjang ${a*b} cm², lebar ${a} cm. Berapa panjangnya dalam cm?`, `A rectangle has area ${a*b} cm² and width ${a} cm. Find its length in cm.`, `長方形面積 ${a*b} 平方公分，寬 ${a} 公分。長幾公分？`),
        b, `${a*b} ÷ ${a} = ${b}`, a*b-a);
    case "Averages": case "Average scores": case "Combined average": {
      const x = 10*a;
      return task(tr(`Rata-rata dua skor adalah ${x}. Satu skor ${x-b}. Berapa skor lainnya?`,
        `Two scores average ${x}. One is ${x-b}. What is the other?`, `兩個分數平均為 ${x}，一個是 ${x-b}，另一個是多少？`),
        x+b, `2 × ${x} − ${x-b} = ${x+b}`,x);
    }
    case "Statistics": return task(tr("Cari median.", "Find the median.", "求中位數。") + `  ${b+2}, ${b+4}, ${b}, ${b-1}, ${b+1}`, b+1,
      `${b-1} < ${b} < ${b+1} < ${b+2} < ${b+4}`, b);
    case "The missing angle": case "Angles": case "Geometry":
      return task(tr(`Sudut segitiga adalah 90°, ${5*b}° dan □°. Berapa isi kotak?`,
        `Triangle angles are 90°, ${5*b}° and □°. Find the missing angle.`, `三角形內角為 90°、${5*b}° 和 □°。求未知角。`), 90-5*b,
        `180 − 90 − ${5*b} = ${90-5*b}°`,180-5*b);
    case "Volume of a cube": case "Volume of a cuboid": case "Tank volume": {
      const height = 2 + n%7;
      return task(tr(`Volume balok ${a*b*height} cm³. Alasnya ${a} × ${b} cm. Berapa cm tingginya?`,
        `A box has volume ${a*b*height} cm³. Its base is ${a} cm by ${b} cm. How tall is it in cm?`, `長方體體積 ${a*b*height} 立方公分，底面長 ${a} 公分、寬 ${b} 公分。高幾公分？`),
        height, `${a*b*height} ÷ (${a} × ${b}) = ${height}`, a*b);
    }
    case "Chickens and goats":
      return task(tr(`Semua hewan berkaki dua atau empat. Ada ${2*b} kaki lebih banyak dari dua per hewan. Berapa hewan berkaki empat?`,
        `All animals have two or four legs. There are ${2*b} legs left after counting two per animal. How many have four legs?`, `動物有兩隻或四隻腳。每隻先算兩隻腳，還多出 ${2*b} 隻腳。幾隻有四隻腳？`), b, `${2*b} ÷ (4 − 2) = ${b}`, 2*b);
    case "Cycling distances": case "Speed": case "Meeting in the middle":
      return task(tr(`Jarak ${a*b} km dengan laju ${b} km/jam. Berapa jam dibutuhkan?`,`Travel ${a*b} km at ${b} km/h. How many hours will it take?`,`以時速 ${b} 公里前進 ${a*b} 公里，要幾小時？`), a, `${a*b} ÷ ${b} = ${a}`,b);
    case "Class surveys": case "Percentages": case "Discounts": case "Discount hunt": case "Savings interest":
      return task(`10% × □ = ${a*b}\n${box}`,10*a*b,`${a*b} × 100 ÷ 10 = ${10*a*b}`,100*a*b);
    case "Fractions of an amount": case "Fractions": case "Simple fractions": case "Equivalent fractions": case "Comparing fractions": case "Adding fractions": case "Multiplying fractions": case "Dividing fractions":
      return task(tr(`Seperempat dari suatu bilangan adalah ${a*b}. Berapa bilangan itu?`,
        `One quarter of a number is ${a*b}. What is the number?`,`某數的四分之一是 ${a*b}。這個數是多少？`),
        4*a*b, `${a*b} × 4 = ${4*a*b}`, 2*a*b);
    case "Juice ratios": case "Ratios": case "Map scales": case "Map scale":
      return task(`1 ∶ ${b} = ${a} ∶ □\n${box}`,a*b,`${a} × ${b} = ${a*b}`, a+b);
    case "Balance the scales":
      return task(`${a} × □ − ${a} = ${a*b}\n${box}`, b+1, `(${a*b} + ${a}) ÷ ${a} = ${b+1}`, b);
    case "3D shapes": {
      const x = a + 2;
      return task(tr(`Kubus punya 12 rusuk, masing-masing ${x} cm. Berapa cm panjang semua rusuk?`, `A cube has 12 edges, each ${x} cm long. How many cm of wire make its frame?`, `正方體有 12 條邊，每條長 ${x} 公分。做骨架需要幾公分鐵絲？`), 12*x, `12 × ${x} = ${12*x}`, 6*x);
    }
    case "Adding consecutive numbers": case "Consecutive numbers":
      return task(`${a} + □ + ${a+2} = ${3*(a+1)}\n${box}`, a+1, `${3*(a+1)} − ${a} − ${a+2} = ${a+1}`, a+2);
    case "Ages":
      return task(tr(`Ani berusia ${a+b} tahun. Berapa usianya ${b} tahun lalu?`, `Ani is ${a+b}. How old was she ${b} years ago?`, `小安今年 ${a+b} 歲，${b} 年前幾歲？`), a, `${a+b} − ${b} = ${a}`,a+2*b);
    case "Volume of a cylinder":
      return task(tr(`Luas alas tabung ${b} cm² dan volumenya ${a*b} cm³. Berapa cm tingginya?`, `A cylinder has base area ${b} cm² and volume ${a*b} cm³. Find its height in cm.`, `圓柱底面積為 ${b} 平方公分，體積為 ${a*b} 立方公分。高幾公分？`), a, `${a*b} ÷ ${b} = ${a}`, a*b-b);
    case "Area of a circle": case "Circumference":
      return task(tr(`Lingkaran berdiameter ${2*b} cm. Berapa cm jari-jarinya?`, `A circle is ${2*b} cm across its centre. What is its radius in cm?`, `圓的直徑是 ${2*b} 公分，半徑是幾公分？`),b,`${2*b} ÷ 2 = ${b}`, 4*b);
    case "Calendar": case "Days of the week":
      return task(tr("Hari ini Selasa. Dalam berapa hari hari Selasa lagi?", "Today is Tuesday. How many days until next Tuesday?", "今天是星期二，再過幾天又是星期二？"), 7, tr("Satu minggu penuh ada tujuh hari.", "A full week takes seven days.", "一週有七天。"),6);
    case "Comparing numbers":
      return task(tr("Mana yang lebih besar?", "Which is greater?", "哪個數比較大？"),10*a+b, `${10*a+b} > ${10*a+b-2}`,10*a+b-2);
    case "Coordinates":
      return task(tr(`Dari (${a}, ${b}), maju dua satuan ke atas. Berapa koordinat y yang baru?`,`From (${a}, ${b}), move up two units. What is the new y-coordinate?`,`從 (${a}, ${b}) 向上移兩格，新的 y 座標是多少？`),b+2,`${b} + 2 = ${b+2}`,b);
    case "Counting": case "Counting shapes":
      return task(tr(`Ada ${a} warna dan ${b} bentuk. Setiap bentuk dibuat dalam semua warna. Berapa gambar berbeda?`,`${b} shapes come in ${a} colours each. How many different pictures?`,`${b} 種形狀各有 ${a} 種顏色，共幾種圖案？`),a*b,`${a} × ${b} = ${a*b}`,a+b);
    case "Counting digits":
      return task(tr(`Tuliskan bilangan dari 10 sampai ${10+b}. Berapa digit yang ditulis?`, `Write every number from 10 through ${10+b}. How many digits will you write?`, `從 10 寫到 ${10+b}，一共要寫幾個數字？`), (b+1)*2,`(${10+b} − 10 + 1) × 2 = ${(b+1)*2}`,2*b);
    case "Cube roots": return task(`□ × □ × □ = ${a**3}\n`+tr("Semua kotak sama.", "All boxes match.", "所有方框填同一個數。"),a,`${a} × ${a} × ${a} = ${a**3}`,a*a);
    case "Square roots": case "Powers": return task(`□² = ${b*b}\n${box}`,b,`${b} × ${b} = ${b*b}`,b*2);
    case "Decimals": return task(`${a}.${b} × 10 = □`,10*a+b,`${a} × 10 + ${b} = ${10*a+b}`,10*a);
    case "GCF": case "Factors": return task(tr(`Mana yang membagi habis ${a*b}?`,`Which number divides ${a*b} exactly?`,`哪個數可以整除 ${a*b}？`),b,`${a*b} ÷ ${b} = ${a}`,a*b-1);
    case "LCM": case "Multiples": return task(tr(`Mana kelipatan ${a}?`, `Which is a multiple of ${a}?`, `哪個是 ${a} 的倍數？`),a*b,`${a} × ${b} = ${a*b}`,a*b+1);
    case "Prime numbers": return task(tr("Mana bilangan prima?", "Which number is prime?", "哪個是質數？"),13, tr("Hanya 1 dan 13 yang membagi habis 13.", "The only positive factors of 13 are 1 and 13.", "13 的正因數只有 1 和 13。"), 15);
    case "Flow rate": case "Working together":
      return task(tr(`Dua keran mengisi ${a} dan ${b} liter per menit. Berapa liter dalam dua menit?`,
        `Two taps deliver ${a} and ${b} litres per minute. How many litres in two minutes together?`,
        `兩個水龍頭每分鐘分別流出 ${a} 和 ${b} 公升。一起流兩分鐘共有幾公升？`),2*(a+b),`2 × (${a} + ${b}) = ${2*(a+b)}`,a+b);
    case "Handshakes": return task(tr(`Dalam kelompok ${a+b} anak, berapa orang yang bisa disalami satu anak?`,`In a group of ${a+b} children, how many other children can one child shake hands with?`,`共有 ${a+b} 位小朋友，一人可以和幾位其他小朋友握手？`), a+b-1,`${a+b} − 1 = ${a+b-1}`, a+b);
    case "Integers": return task(`−${a+b} + ${b} = □`,-a,`−${a+b} + ${b} = −${a}`, a);
    case "Inverse proportion": return task(tr(`Pekerjaan selesai dalam ${2*a} hari. Dengan pekerja dua kali lipat dan laju yang sama, berapa hari diperlukan?`,`A job takes ${2*a} days. Twice as many workers each work at the same rate. How many days now?`,`工作需要 ${2*a} 天。工人增加為兩倍，每人效率相同，需要幾天？`), a,`${2*a} ÷ 2 = ${a}`, 4*a);
    case "Last digit": return task(tr(`Angka terakhir ${a} × ${b}?`,`What is the last digit of ${a} × ${b}?`,`${a} × ${b} 的個位數是多少？`), a*b%10,`${a} × ${b} = ${a*b}`,(a*b+1)%10);
    case "Sequences": case "Number patterns": return task(`${a}, ${a+2}, □, ${a+6}\n`+tr("Maju dua-dua.", "Count in twos.", "兩個一數。"),a+4,`${a+2} + 2 = ${a+4}`,a+3);
    case "Odd and even numbers": return task(tr("Mana yang bisa dipasangkan tanpa sisa?", "Which number can be paired with none left over?", "哪個數能剛好兩兩配對？"),2*b,`${b} + ${b} = ${2*b}`, 2*b+1);
    case "Order and position": case "Posts and gaps": return task(tr(`Ada ${b} tiang berbaris. Ada berapa sela di antaranya?`,`A row has ${b} posts. How many gaps are between neighbouring posts?`,`排成一列的 ${b} 根柱子中間有幾個間隔？`), b-1,`${b} − 1 = ${b-1}`,b);
    case "Probability": return task(tr(`Ada ${a} bola merah dan ${b} biru. Berapa hasil yang mungkin jika setiap bola diberi nomor berbeda?`,`A bag has ${a} red and ${b} blue balls, each numbered differently. How many possible outcomes for one draw?`,`有 ${a} 顆紅球和 ${b} 顆藍球，每顆編號不同。抽一顆有幾種可能？`),a+b,`${a} + ${b} = ${a+b}`,a*b);
    case "Roman numerals": return task("X" + "I".repeat(a%3+1) + " = □", 11+a%3, `10 + ${a%3+1} = ${11+a%3}`, 9-a%3);
    case "Rounding": return task(tr(`Bulatkan ${10*a+b} ke puluhan terdekat.`,`Round ${10*a+b} to the nearest ten.`,`將 ${10*a+b} 四捨五入到十位。`), 10*a+(b>=5?10:0), `${10*a+b} ≈ ${10*a+(b>=5?10:0)}`, 10*a+(b<5?10:0));
    case "Polygon diagonals": {
      const sides = b+3;
      return task(tr(`Dari satu sudut segi-${sides}, berapa sudut lain yang tidak bersebelahan?`,`At one corner of a ${sides}-sided polygon, how many other corners are not neighbours?`,`從 ${sides} 邊形的一個頂點看，有幾個其他頂點不相鄰？`),
        b, `${sides} − 1 − 2 = ${b}`, sides-2);
    }
  }
}

// Build the bonus from two already checked items. No new learner data or score.
export function recall(q: Soal, previous: Soal[], lang: Bahasa): Extra | undefined {
  const tr = translate(lang);
  const text = q.teks[lang];
  const answer = q.kata ?? text.pilihan[q.kunci];
  const past = [...previous].reverse().filter(x => x.id !== q.id && x.mapel === q.mapel);
  if (isSains(q.mapel)) {
    const property = (item: Soal) => item.teks[lang].pembahasan[0].replace(/^[^:：]+[:：]\s*/, "");
    const another = past.find(x => property(x) !== property(q));
    if (!another) return;
    return { prompt: tr(`Ciri mana yang cocok untuk ${answer}?`, `Which clue supports “${answer}”?`, `哪個特徵符合「${answer}」？`),
      correct: property(q), other: property(another), reason: text.pembahasan[0] + "\n" + another.teks[lang].pembahasan[0] };
  }
  if (q.mapel === "zh") {
    const reading = (item: Soal) => item.teks.en.pembahasan[0].split(" · ")[1];
    const another = past.find(x => reading(x) !== reading(q));
    if (!another) return;
    return { prompt: tr(`Bagaimana cara membaca ${answer}?`, `How do you read ${answer}?`, `「${answer}」怎麼念？`),
      correct: reading(q), other: reading(another), reason: text.pembahasan[0] + "\n" + another.teks[lang].pembahasan[0] };
  }
  if (q.mapel === "eng") {
    const spelling = answer.replace(/[^a-zA-Z]/g,"").toLowerCase();
    if (spelling.length < 2) return;
    const index = q.kelas < 3 ? 0 : Math.floor(spelling.length / 2);
    const correct = spelling[index];
    const other = [...spelling].find(x => x !== correct) ?? (correct === "o" ? "a" : "o");
    let letter = 0;
    const gap = answer.replace(/[a-z]/gi, char => letter++ === index ? "□" : char);
    return {prompt: tr(`Huruf mana yang hilang?  ${gap}`, `Which letter is missing?  ${gap}`, `少了哪一個字母？ ${gap}`),
      correct, other, reason: answer + "\n" + text.pembahasan[0]};
  }
  return maths(q,lang,seed(q)+19);
}

const seed = (q: Soal) => [...q.id].reduce((n,c) => n*3 + c.charCodeAt(0), 0);

export function example(q: Soal, pool: Soal[], lang: Bahasa, completed: string[] = []) {
  const tr = translate(lang);
  // Retrieve only fully completed items, excluding retries and repeated concepts in unseen items.
  if (q.mapel) {
    const language = languageExample(q,lang);
    if (q.mapel === "eng" && language) return language;
    // A translation, a recording and a sentence puzzle may all teach the same word.
    const concept = (item: Soal) => item.kata ?? item.teks.en.pilihan[item.kunci];
    const unavailable = new Set([q, ...pool.filter(item => !completed.includes(item.id))].map(concept));
    const earlier = [...pool].reverse().find(item => item.topik.en === q.topik.en && completed.includes(item.id)
      && !unavailable.has(concept(item)));
    if (earlier) {
      const reason = earlier.teks[lang].pembahasan;
      return tr("Ingat contoh sebelumnya.", "Think back to this completed example.", "回想剛剛做過的例子。") + "\n"
        + (q.mapel === "eng" ? earlier.teks[lang].pilihan[earlier.kunci] : reason[0]) + "\n"
        + (q.mapel === "zh" ? reason[1] : q.mapel === "eng" ? reason[0] : coachTip(q,lang));
    }
    if (language) return language;
    if (isSains(q.mapel)) {
      const analogy = scienceExample(q,lang);
      if (analogy) return analogy;
    }
  }
  if (q.mapel === "eng") {
    const related = vocabularyExample(q,lang);
    if (related) return related;
    if (q.topik.en === "Greetings") return tr("Jika ingin meminjam buku, sampaikan permintaan dengan sopan. “May I borrow it?”", "To borrow a book, make a polite request. “May I borrow it?”", "想借一本書時，可以有禮貌地說「May I borrow it?」。");
    if (q.teks.en.pertanyaan.includes("___")) return tr("“We ___ a napkin.” Cari kata kerja yang cocok dengan benda itu. “We fold a napkin.”",
      "“We ___ a napkin.” Look at the noun and choose an action that fits. “We fold a napkin.”",
      "「We ___ a napkin.」看後面的名詞，找適合的動作。「We fold a napkin.」");
    return tr("“Teapot” dimulai dengan bunyi t dan berakhir dengan t. Dengarkan kedua ujung kata yang kamu cari.", "“Teapot” starts with a t sound and ends with one too. Listen for both ends of your word.", "例如 teapot 的開頭和結尾都是 t 的音。試著聽聽看這個字的頭尾。");
  }
  if (q.mapel === "bio") return tr("Contoh lain. Kaki bebek berselaput seperti dayung. Bentuknya membantu mendorong air. Cocokkan ciri dengan kegunaannya.",
    "A duck has webbed feet like paddles. This shape helps it push water. Try connecting a feature to its job.",
    "例如，鴨子的腳有蹼，形狀像槳，可以把水往後推。試著把特徵和功能連起來。");
  if (q.mapel === "fis") return tr("Contoh lain. Bayang-bayang ikut bergerak saat tanganmu bergerak di depan lampu. Tanganmu menghalangi cahaya. Apa penyebab peristiwa di soalmu?",
    "Move a hand between a lamp and a wall. Its shadow moves too because your hand blocks the light. What causes the change in your question?",
    "把手放在燈與牆之間移動，影子也會跟著移動，因為手擋住光。題目中的變化是什麼造成的？");
  if (isSains(q.mapel)) return tr("Contoh lain. Payung menahan tetes hujan. Dari pengamatan itu kita tahu kain payung tahan air. Cari bukti serupa di soalmu.",
    "Imagine raindrops rolling off an umbrella. That observation suggests the material keeps water out. Look for evidence in your own question.",
    "例如，雨滴從傘上滑落。這個觀察提示傘布能防水。回到題目，找出支持判斷的線索。");
  const blocked = new Set(pool.map(item => item.teks[lang].pilihan[item.kunci]));
  for (let i=0; i<30; i++) {
    const ex = maths(q,lang,seed(q)+i);
    if (!ex) break;
    if (!blocked.has(ex.correct)) {
      // Comparison problems need both alternatives even in the worked example.
      const choices = ["Comparing numbers", "GCF", "Factors", "LCM", "Multiples", "Prime numbers", "Odd and even numbers"].includes(q.topik.en)
        ? "\n" + ex.other + "  ·  " + ex.correct : "";
      return ex.prompt + choices + "\n" + ex.reason;
    }
  }
  return coachTip(q,lang);
}

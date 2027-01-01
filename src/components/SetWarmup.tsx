import { useState } from "react";
import { useBahasa } from "../i18n";
import { translate } from "../lib/bibi";
import type { Kelas } from "../types";
import TimoSource from "./TimoSource";
import "./SetWarmup.css";

type Tile = number | string;
type Puzzle = { prompt: string; row: Tile[]; answer: Tile; others: Tile[]; hint: string; why: string };

// Standalone, ungraded examples. No package questions or student records are needed.
function puzzle(id: string, grade: Kelas, turn: number, tr: ReturnType<typeof translate>): Puzzle {
  const n = turn % 5;
  const missing = tr("Angka berapa yang hilang?", "Which number is missing?", "缺少哪個數字？");
  switch (id) {
    case "timo-2018-p1": {
      const step = n + 2;
      return {
        prompt: tr("Lengkapi pola bilangan ini.", "What comes next in this pattern?", "找出規律，下一個數是多少？"),
        row: [2, 2+step, 2+2*step, "?"], answer: 2+3*step, others: [1+3*step, 3+3*step],
        hint: tr("Berapa lompatan dari angka pertama ke angka kedua?", "How big is the first jump?", "第一次跳了幾格？"),
        why: `${2+2*step} + ${step} = ${2+3*step}`,
      };
    }
    case "timo-final-2020-21-p1": {
      const total = 8 + 2*n, behind = 3 + n;
      return {
        prompt: tr(`Ada ${total} anak berbaris. ${behind} anak di belakang Mia. Berapa anak di depan Mia?`,
          `${total} children line up. ${behind} are behind Mia. How many are in front of her?`,
          `有 ${total} 個小朋友排隊，Mia 後面有 ${behind} 人，她前面有幾人？`),
        row: ["?", "+", 1, "+", behind, "=", total], answer: total-behind-1, others: [total-behind, total-behind+1],
        hint: tr("Jangan lupa, Mia ikut berbaris.", "Remember that Mia is in the line too.", "別忘了 Mia 也在隊伍中。"),
        why: `${total} − ${behind} − 1 = ${total-behind-1}`,
      };
    }
    case "timo-heat-2021-22-g2": {
      const a = 3+n;
      return {
        prompt: tr("Berapa hasil perkalian kedua?", "Find the second product.", "第二組的乘積是多少？"),
        row: [a+" × 2", "→", a*2, "·", (a+1)+" × 3", "→", "?"], answer: (a+1)*3, others: [a+4, (a+1)*2],
        hint: tr("Jumlahkan angka sebelum tanda kali sebanyak tiga kali.", "Add the number before × three times.", "把乘號前的數連加三次。"),
        why: `${a} × 2 = ${2*a}, ${a+1} × 3 = ${3*(a+1)}`,
      };
    }
    case "osd-2025-1": {
      if (grade === 4) {
        const a = 9+n, result = a*3-4;
        return {
          prompt: missing, row: ["?", "×", 3, "−", 4, "=", result], answer: a, others: [a-1, a+2],
          hint: tr("Hitung mundur. Tambah 4, lalu bagi 3.", "Work backwards. Add 4, then divide by 3.", "倒過來算，先加 4，再除以 3。"),
          why: `(${result} + 4) ÷ 3 = ${a}`,
        };
      }
      if (grade === 6) {
        const a = 7+n;
        return {
          prompt: tr("Berapa selisih dua kuadrat ini?", "What is the difference of these squares?", "這兩個平方數相差多少？"),
          row: [`${a}²`, "−", `${a-1}²`, "=", "?"], answer: 2*a-1, others: [1, 2*a+1],
          hint: tr("Kuadratkan dulu kedua bilangan, lalu kurangkan.", "Square each number before subtracting.", "先分別算出平方，再相減。"),
          why: `${a*a} − ${(a-1)**2} = ${2*a-1}`,
        };
      }
      const start = 3 + n;
      const jump = 2 + n;
      const answer = start + jump * 10;
      return {
        prompt: tr("Setiap lompatan bertambah sama banyak. Angka berikutnya?", "Each jump grows by the same amount. What comes next?", "每次的跳躍距離都增加相同的量，下一個數是多少？"),
        row: [start, start+jump, start+3*jump, start+6*jump, "?"], answer, others: [answer-jump, answer+jump],
        hint: tr("Cari selisih tiap dua angka yang berdekatan.", "Find the gap between each pair of neighbours.", "算算相鄰兩數的差。"),
        why: `+${jump}, +${2*jump}, +${3*jump}, +${4*jump} → ${answer}`,
      };
    }
    case "osd-2025-2": {
      const k = 4+n;
      return {
        prompt: tr("Samakan kedua perbandingan.", "Make the ratios equal.", "讓兩個比相等。"),
        row: [2, "∶", 3, "=", 2*k, "∶", "?"], answer: 3*k, others: [2*k+1, 4*k],
        hint: tr("Dari 2 ke bilangan di kanan tanda sama dengan, dikali berapa?", "What did you multiply 2 by? Use the same factor for 3.", "2 乘以多少？把 3 也乘以同一個數。"),
        why: `2 × ${k} = ${2*k}, 3 × ${k} = ${3*k}`,
      };
    }
    case "osn-latihan-1": {
      if (grade === 2) {
        const a = 17+n;
        return {
          prompt: missing, row: ["?", "+", 9, "−", 4, "=", a+5], answer: a, others: [a+4, a+10],
          hint: tr("Mulai dari hasilnya. Tambah 4, lalu kurangi 9.", "Start at the end. Add 4, then take away 9.", "從答案倒推，先加 4，再減 9。"),
          why: `${a+5} + 4 − 9 = ${a}`,
        };
      }
      if (grade === 3) {
        const step = 3+n, a = 4+4*step;
        return {
          prompt: tr("Lompatannya sama jauh. Angka berikutnya?", "The jumps are equal. What comes next?", "每次都跳一樣遠，下一個數是多少？"),
          row: [4, 4+step, 4+2*step, 4+3*step, "?"], answer: a, others: [a-1, a+1],
          hint: tr("Berapa langkah dari angka pertama ke angka kedua?", "How far is the jump from the first number to the second?", "從第一個數到第二個數要跳幾步？"),
          why: `${a-step} + ${step} = ${a}`,
        };
      }
      const shapes = ["●", "▲", "★"];
      const [a,b,c] = [...shapes.slice(turn%3), ...shapes.slice(0,turn%3)];
      return {
        prompt: tr("Pola ini berulang. Bentuk apa selanjutnya?", "The pattern repeats. Which shape is next?", "圖案重複出現，下一個是什麼？"),
        row: [a,b,c,a,b,"?"], answer: c, others: [a,b],
        hint: tr("Lihat tiga bentuk pertama. Ulangi dari awal.", "Look at the first three shapes. Start again.", "看看前三個圖案，再從頭排一次。"),
        why: `${a} ${b} ${c}  →  ${a} ${b} ${c}`,
      };
    }
    case "osn-latihan-2": {
      if (grade === 5) {
        const speed = 30+5*n, km = speed*3;
        return {
          prompt: tr("Mobil melaju dengan kecepatan tetap. Berapa km per jam?", "The car travels at a steady speed. How many kilometres per hour?", "汽車等速行駛，每小時行駛幾公里？"),
          row: [km, tr("km dalam", "km in", "公里，歷時"), 3, tr("jam", "hours", "小時")], answer: speed, others: [speed+5, km-3],
          hint: tr("Bagi jarak tempuh dengan jumlah jam.", "Divide the distance by the number of hours.", "用總距離除以行駛時數。"),
          why: `${km} ÷ 3 = ${speed} ` + tr("km/jam", "km/h", "公里／小時"),
        };
      }
      if (grade === 6) {
        const mean = 10+n;
        return {
          prompt: tr(`Rata-rata tiga angka ini ${mean}. Berapa angka terakhir?`, `These numbers have a mean of ${mean}. What is the last number?`, `這三個數的平均是 ${mean}，最後一個數是多少？`),
          row: [mean-2, mean, "?"], answer: mean+2, others: [mean+1, mean+4],
          hint: tr("Kalikan rata-rata dengan 3 untuk mencari jumlahnya.", "Multiply the mean by 3 to find the sum.", "把平均數乘以 3，就能得到總和。"),
          why: `3 × ${mean} − ${mean-2} − ${mean} = ${mean+2}`,
        };
      }
      const a = 3+n;
      return {
        prompt: tr("Hitung sesuai urutan operasi.", "Which operation comes first? Find the result.", "注意運算順序，算出答案。"),
        row: [a, "+", 4, "×", 5, "=", "?"], answer: a+20, others: [(a+4)*5, a+9],
        hint: tr("Kerjakan perkalian sebelum penjumlahan.", "Multiply before adding.", "先乘後加。"),
        why: `4 × 5 = 20, ${a} + 20 = ${a+20}`,
      };
    }
    case "intl-latihan-1": {
      if (grade === 2) {
        const a = 5+n;
        return {
          prompt: tr(`Ada 2 baris. Tiap baris berisi ${a} kotak. Berapa kotak semuanya?`, `Two rows each have ${a} squares. How many squares in all?`, `有兩排方格，每排有 ${a} 格。共有幾格？`),
          row: [2, "×", a, "=", "?"], answer: 2*a, others: [a+2, 2*a-1],
          hint: tr("Jumlahkan kotak di kedua baris.", "Add the two rows together.", "把兩排的格數加起來。"),
          why: `${a} + ${a} = ${2*a}`,
        };
      }
      if (grade === 3) {
        const rem = (turn+1)%3+1, groups = 6+n, total = groups*4+rem;
        return {
          prompt: tr("Berapa sisa pembagiannya?", "What is the remainder?", "餘數是多少？"),
          row: [total, "÷", 4], answer: rem, others: [groups, 0],
          hint: tr("Cari kelipatan 4 terbesar yang tidak melebihi angka pertama.", "Find the largest multiple of 4 that fits into the first number.", "找出不大於第一個數的最大 4 的倍數。"),
          why: `${total} = ${groups} × 4 + ${rem}`,
        };
      }
      const a = 4-turn%3;
      return {
        prompt: tr("Dua bintang nilainya sama. Berapa nilai satu bintang?", "Both stars are worth the same. What is one worth?", "兩顆星星代表相同的數，一顆是多少？"),
        row: ["★", "+", "★", "=", 2*a], answer: a, others: [a-1, a+1],
        hint: tr("Bagi jumlahnya menjadi dua bagian yang sama.", "Split the total into two equal parts.", "把總數分成相等的兩份。"),
        why: `${a} + ${a} = ${2*a}`,
      };
    }
    case "intl-latihan-2": {
      if (grade === 4) {
        const a = 6+n;
        return {
          prompt: tr(`Jumlah kedua bilangan ini ${2*a+1}. Mana yang lebih besar?`, `These two numbers add up to ${2*a+1}. Which is larger?`, `這兩個數的和是 ${2*a+1}，較大的數是多少？`),
          row: ["?", "×", "?", "=", a*(a+1)], answer: a+1, others: [a, a+2],
          hint: tr("Cari pasangan faktor, lalu cek jumlahnya.", "Find pairs of factors, then check their sum.", "先找出因數配對，再檢查兩數的和。"),
          why: `${a} × ${a+1} = ${a*(a+1)}, ${a} + ${a+1} = ${2*a+1}`,
        };
      }
      if (grade === 6) {
        const side = 3+n;
        return {
          prompt: tr("Bibi mengecat seluruh bagian luar kubus besar. Berapa kubus kecil yang tidak terkena cat?", "Bibi paints the outside of this cube. How many small cubes get no paint?", "Bibi 把大正方體的外表全部塗上顏色。有幾個小正方體完全沒塗到？"),
          row: [side, "×", side, "×", side], answer: (side-2)**3, others: [(side-1)**3, side**3],
          hint: tr("Buang satu lapis dari setiap sisi. Berapa panjang rusuk kubus di dalam?", "Remove a layer from every face. How long is each edge of the inner cube?", "每個面都去掉一層，內部正方體的邊長是多少？"),
          why: `${side} − 2 = ${side-2}, ${side-2}³ = ${(side-2)**3}`,
        };
      }
      const a = 12+3*n;
      return {
        prompt: tr("Tiga bilangan berurutan. Mana yang terkecil?", "Three consecutive numbers. Which is the smallest?", "三個連續整數，最小的是多少？"),
        row: ["?", "+", "?", "+", "?", "=", 3*(a+1)], answer: a, others: [a+1, a+2],
        hint: tr("Bagi jumlahnya dengan 3 untuk mencari angka tengah.", "Divide the sum by 3 to find the middle number.", "把總和除以 3，找出中間的數。"),
        why: `${a} + ${a+1} + ${a+2} = ${3*(a+1)}`,
      };
    }
    case "standar-2": {
      if (grade === 4) {
        const k = 4+n;
        return {
          prompt: tr("Lengkapi pecahan senilai ini.", "Complete the equivalent fraction.", "填入數字，讓兩個分數相等。"),
          row: [2, "/", 3, "=", "?", "/", 3*k], answer: 2*k, others: [2*k+1, 3*k-1],
          hint: tr("Kalikan pembilang dan penyebut dengan angka yang sama.", "Multiply the top and bottom by the same number.", "分子和分母都乘以相同的數。"),
          why: `3 × ${k} = ${3*k}, 2 × ${k} = ${2*k}`,
        };
      }
      if (grade === 6) {
        const b = 16+n;
        return {
          prompt: tr("Mulai dari −7. Di angka berapa kamu berhenti?", "Start at −7. Where do you land?", "從 −7 出發，最後會到哪個數？"),
          row: [-7, "+", b, "=", "?"], answer: b-7, others: [7-b, b+7],
          hint: tr("Maju 7 langkah untuk sampai di 0. Masih ada berapa langkah?", "Move 7 steps to reach zero. How many steps are left?", "往右走 7 步到 0，還剩幾步？"),
          why: `−7 + ${b} = ${b} − 7 = ${b-7}`,
        };
      }
      const a = 5+n;
      return {
        prompt: tr("Berapa nilai seperempatnya?", "How much is one quarter?", "四分之一是多少？"),
        row: ["25%", "×", a*4, "=", "?"], answer: a, others: [a*2, a+1],
        hint: tr("25% berarti satu dari empat bagian yang sama.", "25% means one of four equal parts.", "25% 是平均分成四份後的其中一份。"),
        why: `${a*4} ÷ 4 = ${a}`,
      };
    }
    default: {
      if (grade === 2) {
        const a = 7+n;
        return {
          prompt: tr("Bagi rata ke tiga kelompok. Tiap kelompok dapat berapa?", "Share equally among three groups. How many in each group?", "平均分成三組，每組有多少個？"),
          row: [3*a, "÷", 3, "=", "?"], answer: a, others: [a-1, a+1],
          hint: tr("Tiga kali berapa yang menghasilkan jumlah itu?", "Three times what number gives that total?", "3 乘以多少會等於總數？"),
          why: `3 × ${a} = ${3*a}`,
        };
      }
      if (grade === 3) {
        const a = 6+n;
        return {
          prompt: tr(`Panjang persegi panjang ${a} cm, lebarnya 4 cm. Berapa kelilingnya dalam cm?`, `A rectangle is ${a} cm by 4 cm. What is its perimeter in cm?`, `長方形的長是 ${a} 公分，寬是 4 公分，周長是幾公分？`),
          row: [a, "+", 4, "+", a, "+", 4], answer: 2*a+8, others: [a+4, a*4],
          hint: tr("Jumlahkan keempat sisi.", "Add all four side lengths.", "把四條邊的長度加起來。"),
          why: `2 × (${a} + 4) = ${2*a+8} cm`,
        };
      }
      const a = 4+n;
      return {
        prompt: missing, row: [a, "+", "?", "=", 10], answer: 10-a, others: [9-a, 11-a],
        hint: tr(`Hitung langkah dari ${a} sampai 10.`, `Count the steps from ${a} to 10.`, `從 ${a} 數到 10，要走幾步？`),
        why: `${a} + ${10-a} = 10`,
      };
    }
  }
}

export default function SetWarmup({ id, grade }: { id: string; grade: Kelas }) {
  return <WarmupRound key={id + grade} id={id} grade={grade} />;
}

function WarmupRound({ id, grade }: { id: string; grade: Kelas }) {
  const tr = translate(useBahasa().bahasa);
  const [turn, setTurn] = useState(0);
  const [pick, setPick] = useState<Tile>();
  const q = puzzle(id, grade, turn, tr);
  const solved = pick === q.answer;
  const choices = [...q.others];
  choices.splice((id.length + turn) % 3, 0, q.answer);
  const names: Record<string, string> = {
    "●": tr("Lingkaran", "Circle", "圓形"), "▲": tr("Segitiga", "Triangle", "三角形"), "★": tr("Bintang", "Star", "星星"),
  };
  return (
    <div className="set-warmup">
      <TimoSource pack={id}/>
      <p>{q.prompt}</p>
      <div className="set-warmup-strip">
        {q.row.map((tile,i) => typeof tile === "number" || names[tile] || tile === "?"
          ? <span key={i} data-tile={tile}>{names[tile] ? <><span aria-hidden="true">{tile}</span><span className="sr-only">{names[tile]}</span></> : tile}</span>
          : <span key={i} className="operator">{tile}</span>)}
      </div>
      <div className="set-warmup-choices" role="group" aria-label={q.prompt}>
        {choices.map(value => <button key={value} type="button" aria-pressed={pick === value} disabled={solved}
          aria-label={names[value]} onClick={() => setPick(value)}>{value}</button>)}
      </div>
      <p role="status">{solved ? `✓ ${tr("Tepat!", "That's right!", "答對了！")} ${q.why}`
        : pick !== undefined ? tr("Coba lagi. ", "Try again. ", "再試試看。") + q.hint : ""}</p>
      {solved && <button className="set-warmup-next" type="button" onClick={() => { setTurn(t => t+1); setPick(undefined); }}>
        {tr("Coba yang lain", "Try another", "再來一題")} →
      </button>}
    </div>
  );
}

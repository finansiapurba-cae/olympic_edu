import { useState } from "react";
import { useBahasa } from "../i18n";
import { translate } from "../lib/bibi";
import "./SetWarmup.css";

type Tile = number | string;
type Puzzle = { prompt: string; row: Tile[]; answer: Tile; others: Tile[]; hint: string; why: string };

// Standalone, ungraded examples. No package questions or student records are needed.
function puzzle(id: string, turn: number, tr: ReturnType<typeof translate>): Puzzle {
  const n = turn % 5;
  const missing = tr("Angka berapa yang hilang?", "Which number is missing?", "缺少哪個數字？");
  switch (id) {
    case "osd-2025-1": {
      const start = 3 + n;
      const jump = 2 + n;
      const answer = start + jump * 10;
      return {
        prompt: tr("Lompatannya makin jauh. Angka berikutnya?", "The jumps grow. What comes next?", "每次跳得更遠，下一個數是多少？"),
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
      const a = 3+n;
      return {
        prompt: tr("Hitung sesuai urutan operasi.", "Which operation comes first? Find the result.", "注意運算順序，算出答案。"),
        row: [a, "+", 4, "×", 5, "=", "?"], answer: a+20, others: [(a+4)*5, a+9],
        hint: tr("Kerjakan perkalian sebelum penjumlahan.", "Multiply before adding.", "先乘後加。"),
        why: `4 × 5 = 20, ${a} + 20 = ${a+20}`,
      };
    }
    case "intl-latihan-1": {
      const a = 4+n;
      return {
        prompt: tr("Dua bintang nilainya sama. Berapa nilai satu bintang?", "Both stars are worth the same. What is one worth?", "兩顆星星代表相同的數，一顆是多少？"),
        row: ["★", "+", "★", "=", 2*a], answer: a, others: [a-1, a+1],
        hint: tr("Bagi jumlahnya menjadi dua bagian yang sama.", "Split the total into two equal parts.", "把總數分成相等的兩份。"),
        why: `${a} + ${a} = ${2*a}`,
      };
    }
    case "intl-latihan-2": {
      const a = 12+3*n;
      return {
        prompt: tr("Tiga bilangan berurutan. Mana yang terkecil?", "Three consecutive numbers. Which is the smallest?", "三個連續整數，最小的是多少？"),
        row: ["?", "+", "?", "+", "?", "=", 3*(a+1)], answer: a, others: [a+1, a+2],
        hint: tr("Bagi jumlahnya dengan 3 untuk mencari angka tengah.", "Divide the sum by 3 to find the middle number.", "把總和除以 3，找出中間的數。"),
        why: `${a} + ${a+1} + ${a+2} = ${3*(a+1)}`,
      };
    }
    case "standar-2": {
      const a = 5+n;
      return {
        prompt: tr("Berapa nilai seperempatnya?", "How much is one quarter?", "四分之一是多少？"),
        row: ["25%", "×", a*4, "=", "?"], answer: a, others: [a*2, a+1],
        hint: tr("25% berarti satu dari empat bagian yang sama.", "25% means one of four equal parts.", "25% 是平均分成四份後的其中一份。"),
        why: `${a*4} ÷ 4 = ${a}`,
      };
    }
    default: {
      const a = 4+n;
      return {
        prompt: missing, row: [a, "+", "?", "=", 10], answer: 10-a, others: [9-a, 11-a],
        hint: tr(`Hitung langkah dari ${a} sampai 10.`, `Count the steps from ${a} to 10.`, `從 ${a} 數到 10，要走幾步？`),
        why: `${a} + ${10-a} = 10`,
      };
    }
  }
}

export default function SetWarmup({ id }: { id: string }) {
  const tr = translate(useBahasa().bahasa);
  const [turn, setTurn] = useState(0);
  const [pick, setPick] = useState<Tile>();
  const q = puzzle(id, turn, tr);
  const solved = pick === q.answer;
  const choices = [...q.others];
  choices.splice((id.length + turn) % 3, 0, q.answer);
  const names: Record<string, string> = {
    "●": tr("Lingkaran", "Circle", "圓形"), "▲": tr("Segitiga", "Triangle", "三角形"), "★": tr("Bintang", "Star", "星星"),
  };
  return (
    <div className="set-warmup">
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

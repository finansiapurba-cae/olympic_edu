import type { Bahasa, Kelas } from "../types";
import { translate } from "../lib/bibi";

export type Puzzle = {
  question: string;
  lines: string[];
  index: number;
  fixes: string[];
  repaired: string;
  why: string;
};

export function mistakes(grade: Kelas, language: Bahasa): Puzzle[] {
  const tr = translate(language);
  // Derive the wrong line, repair choices and feedback from the same numbers.
  function puzzle(question: string, lines: string[], index: number, wrong: string, decoy: string, why: string, slot: number): Puzzle {
    const repaired = lines[index];
    const fixes = [wrong, decoy];
    fixes.splice(slot, 0, repaired);
    return {question, lines:lines.map((line,i)=>i===index ? wrong : line), index, fixes, repaired, why};
  }

  const start = [0,6,18,36,74,125,254][grade];
  const add = [0,3,7,19,38,87,178][grade];
  const give = [0,4,9,27,45,96,236][grade];
  const sum = start + add;
  const left = sum - give;
  const honey = puzzle(
    tr(`Ada ${start} madu. Bibi mendapat ${add} lagi dan memberikan ${give}. Berapa sisanya?`,
       `Bibi has ${start} honey drops, finds ${add} more and gives away ${give}. How many are left?`,
       `Bibi 有 ${start} 滴蜂蜜，又得到 ${add} 滴，送出 ${give} 滴。還剩幾滴？`),
    [`${start} + ${add} = ${sum}`,`${sum} − ${give} = ${left}`],1,
    `${sum} + ${give} = ${sum + give}`, `${sum} − ${give} = ${left+1}`,
    tr(`Memberi berarti mengurangi. Cek dengan menjumlahkan kembali ${left} + ${give} = ${sum}.`,
       `Giving drops away means subtracting. Check by adding them back. ${left} + ${give} = ${sum}.`,
       `送出要用減法。加回去驗算，${left} + ${give} = ${sum}。`),grade%3);

  const groups = grade + 1;
  const share = [0,4,6,8,12,24,36][grade];
  const apples = groups * share;
  const division = puzzle(
    tr(`${groups} anak berbagi ${apples} apel sama rata. Masing-masing makan 2. Berapa sisa tiap anak?`,
       `${groups} children share ${apples} apples equally. Each eats 2. How many does each child have left?`,
       `${groups} 個小朋友平分 ${apples} 個蘋果，每人吃掉 2 個。每人還剩幾個？`),
    [grade === 1 ? "4 + 4 = 8" : `${apples} ÷ ${groups} = ${share}`, `${share} − 2 = ${share-2}`],0,
    grade===1 ? "3 + 5 = 8" : `${apples} ÷ ${groups} = ${share+1}`,
    grade===1 ? "2 + 6 = 8" : `${apples} − ${groups} = ${apples-groups}`,
    tr(`Setiap anak mendapat ${share} apel. Setelah makan dua, tersisa ${share-2} per anak.`,
       `Each child must start with the same number, ${share}. After eating two, each has ${share-2} left.`,
       `每人先分到一樣多的蘋果，共 ${share} 個。吃掉兩個後還有 ${share-2} 個。`),(grade+1)%3);

  const n = [0,4,6,10,20,50,100][grade];
  const pairs = n/2;
  const product = pairs*(n+1);
  const series = puzzle(
    tr(`Jumlahkan semua bilangan dari 1 sampai ${n}. Pasangkan yang terkecil dan terbesar.`,
       `Add all the numbers from 1 to ${n}. Pair the smallest with the largest.`,
       `從 1 加到 ${n}。把最小和最大的數配成一對。`),
    [`1 + ${n} = ${n+1}`, `2 + ${n-1} = ${n+1}`, grade<3 ? Array(pairs).fill(n+1).join(" + ")+" = "+product : `${pairs} × ${n+1} = ${product}`],
    2, grade<3 ? `${n+1} + ${n} = ${2*n+1}` : `${n} × ${n+1} = ${2*product}`,
    grade<3 ? `${n} + ${n} = ${2*n}` : `${pairs} × ${n} = ${pairs*n}`,
    tr(`Ada ${pairs} pasang, masing-masing berjumlah ${n+1}. Hitung setiap pasangan satu kali.`,
       `There are ${pairs} pairs, each worth ${n+1}. Count each pair just once.`,
       `一共有 ${pairs} 對，每對的和是 ${n+1}。每對只算一次。`),(grade+2)%3);
  return [honey, division, series];
}

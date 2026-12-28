import { useState } from "react";
import { useBahasa } from "../i18n";
import { translate } from "../lib/bibi";
import { readings } from "../lib/readings";
import { acak } from "../lib/util";
import { Pinyin } from "./Pinyin";

/** Words of a sentence to tap into order. The first word is already in place. */
export default function SusunKata({ tiles, sentence, order, change, show, checked, right }: {
  tiles: string[];
  /** The finished sentence, for the readings above each tile. */
  sentence: string;
  order: number[];
  change: (order: number[]) => void;
  show: boolean;
  checked: boolean;
  right: boolean;
}) {
  const tr = translate(useBahasa().bahasa);
  const [shuffled] = useState(() => {
    const rest = tiles.map((_, i) => i).slice(1);
    let mixed = acak(rest);
    while (mixed.every((n, i) => n === rest[i])) mixed = acak(rest);
    return mixed;
  });
  const syllables = readings[sentence]?.match(/\p{Script=Latin}+/gu) ?? [];
  const reading = (n: number) => {
    const start = tiles.slice(0, n).join("").length;
    return syllables.slice(start, start + tiles[n].length).join(" ") || undefined;
  };
  const tile = "min-h-[56px] rounded-2xl border-2 px-4 py-2 text-xl font-bold";
  const placed = !checked ? "border-[#60A5FA] bg-white text-[#1D4ED8] shadow-[0_4px_0_#60A5FA]"
    : right ? "border-benar bg-benar text-white" : "border-[#F43F5E] bg-[#FFE4E6] text-[#BE123C]";
  return (
    <div className="mt-5" lang="zh-Hant">
      <div role="group" aria-label={tr("Kalimatmu", "Your sentence", "你的句子")}
        className="flex min-h-[84px] flex-wrap items-center gap-2.5 rounded-2xl border-2 border-dashed border-[#CBD5E1] bg-[#F8FAFC] p-3">
        {order.map((n, i) => i === 0
          ? <span key={n} className={`${tile} grid place-items-center ${checked ? placed : "border-[#E5E7EB] bg-[#EEF2F7] text-tinta"}`}><Pinyin text={tiles[n]} reading={reading(n)} show={show} /></span>
          : <button key={n} type="button" data-tile="placed" disabled={checked} onClick={() => change(order.filter((x) => x !== n))}
            className={`${tile} transition-transform active:translate-y-[3px] ${placed}`}><Pinyin text={tiles[n]} reading={reading(n)} show={show} /></button>)}
      </div>
      {!checked && <div role="group" aria-label={tr("Pilihan kata", "Words to use", "可用的詞語")} className="mt-4 flex flex-wrap justify-center gap-2.5">
        {shuffled.map((n) => {
          const used = order.includes(n);
          return <button key={n} type="button" data-tile="free" disabled={used} aria-hidden={used} onClick={() => change([...order, n])}
            className={`${tile} border-[#E5E7EB] transition-transform active:translate-y-[3px] ${used ? "bg-[#EEF2F7]" : "bg-white text-tinta shadow-[0_4px_0_#E5E7EB]"}`}>
            <span className={used ? "invisible" : undefined}><Pinyin text={tiles[n]} reading={reading(n)} show={show} /></span>
          </button>;
        })}
      </div>}
    </div>
  );
}

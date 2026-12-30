import { useState } from "react";
import { useBahasa } from "../i18n";
import { translate } from "../lib/bibi";
import { acakPilihan } from "../lib/permainan";
import { catatJawaban } from "../lib/progres";
import type { Huruf, Soal } from "../types";
import BibiQuestion, { Explanation } from "./BibiQuestion";
import Ikon from "./Ikon";
import { Percikan, useGame } from "./Permainan";
import { PinyinSwitch } from "./Pinyin";
import { useReadingPreference } from "./ReadingPreference";

/** The missed questions once more, calmly: no opponent, no clock. `onSelesai` receives what is still missed. */
export default function CobaLagi({ soal, onSelesai }: { soal: Soal[]; onSelesai: (masihSalah: Soal[]) => void }) {
  const { bahasa } = useBahasa();
  const tr = translate(bahasa);
  const { update, onJawab } = useGame();
  const { shown: pinyin, toggle } = useReadingPreference();
  const [kartu] = useState(() => soal.map((asli) => ({ asli, ...acakPilihan(asli) })));
  const [jawab, setJawab] = useState<Huruf[]>([]);
  const [i, setI] = useState(0);
  const { asli, soal: q, asal } = kartu[i];
  const pilih = jawab[i];
  const chinese = q.mapel === "zh";
  function choose(h: Huruf) {
    if (pilih) return;
    const benar = h === q.kunci;
    setJawab([...jawab, h]);
    update((p) => catatJawaban(p, asli, benar, "ulang", ""));
    onJawab?.(asli, asal[h], benar);
  }
  return <>
    <div className="bee-scroll" key={i}>
      <div className="bee-row"><strong>{tr("Coba yang salah", "Try the missed ones", "再試答錯的題目")} · {i + 1} / {kartu.length}</strong>
        {chinese && pilih && <PinyinSwitch active={pinyin} toggle={toggle} />}</div>
      <div className="coba-soal"><BibiQuestion q={q} pick={pilih} pinyin={!!pilih && pinyin} lookup={!!pilih} choose={choose} />{pilih === q.kunci && <Percikan />}</div>
      {pilih && <div className={"bee-reveal" + (pilih === q.kunci ? " right" : "")} role="status">
        <strong>{pilih === q.kunci ? tr("Sekarang benar!", "You got it this time!", "這次答對了！") : tr("Pelan-pelan, lihat caranya", "Let’s work it out together", "慢慢來，一起看解法")}</strong>
        <Explanation q={q} pinyin={pinyin} />
      </div>}
    </div>
    {pilih && <div className="bee-foot"><button className="bee-main" type="button" onClick={() =>
      i < kartu.length - 1 ? setI(i + 1) : onSelesai(kartu.filter((k, n) => jawab[n] !== k.soal.kunci).map((k) => k.asli))}>
      {i === kartu.length - 1 ? tr("Selesai", "Finish", "完成") : tr("Berikutnya", "Next", "下一題")}<Ikon nama="maju" tebal={3} /></button></div>}
  </>;
}

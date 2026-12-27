import { useState } from "react";
import type { Diagram } from "../data/theoryMath";
import { useBahasa } from "../i18n";
import { translate } from "../lib/bibi";
import { katakan } from "./Suara";

/** Honey drops to count: every tap says the next number. Taken-away drops stay crossed out. */
export default function TetesMadu({ data: [, jumlah, tanda = 0] }: { data: Diagram }) {
  const { bahasa } = useBahasa();
  const tr = translate(bahasa);
  const [urut, setUrut] = useState<number[]>([]);
  const ketuk = (i: number) => {
    const ada = urut.indexOf(i);
    katakan(String(ada < 0 ? urut.length + 1 : ada + 1), bahasa);
    if (ada < 0) setUrut([...urut, i]);
  };
  return <div className="tetes-madu" role="group" data-banyak={jumlah > 5 || undefined} aria-label={tr("Ketuk tetes madu untuk menghitung", "Tap the honey drops to count", "點蜂蜜來數數")}>
    {Array.from({ length: jumlah }, (_, i) => {
      const hilang = tanda > 0 && i >= jumlah - tanda;
      const biru = tanda < 0 && i < -tanda;
      const nomor = urut.indexOf(i) + 1;
      return <button key={i} type="button" disabled={hilang} onClick={() => ketuk(i)} data-dihitung={nomor > 0 || undefined}
        aria-label={hilang ? tr("Sudah diambil", "Taken away", "已經拿走") : nomor ? String(nomor) : tr("Tetes madu", "Honey drop", "一滴蜂蜜")}>
        <svg viewBox="-20 -24 40 48" aria-hidden="true">
          <path d="M0 -21C-5 -14 -17 -4 -17 5a17 16 0 0 0 34 0C17 -4 5 -14 0 -21Z" strokeWidth="2.5"
            fill={hilang ? "#eef4fc" : biru ? "#62b3ff" : "#ffc334"} stroke={hilang ? "#9fb6d2" : biru ? "#2561d1" : "#df8608"} strokeDasharray={hilang ? "4 3" : undefined} />
          {hilang ? <path d="M-8 -5 8 11M8 -5 -8 11" strokeLinecap="round" stroke="#849bb7" strokeWidth="3" /> : !nomor && <>
            <path d="M-11 4Q-11 0 -6 -5" stroke="white" strokeWidth="3.5" opacity=".85" strokeLinecap="round" fill="none" />
            <path d="M-5 5v1M5 5v1M-2 10Q0 12 2 10" stroke="#243562" fill="none" strokeWidth="2.2" strokeLinecap="round" /></>}
        </svg>
        {nomor > 0 && <b>{nomor}</b>}
      </button>;
    })}
  </div>;
}

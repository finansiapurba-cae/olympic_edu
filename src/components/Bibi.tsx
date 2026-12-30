import { loadScreen } from "./Recovery";
import { useRef, useState } from "react";
import { useBahasa } from "../i18n";
import type { Soal } from "../types";
import { translate } from "../lib/bibi";
import { NAMA_GAME } from "../lib/permainan";
import Lebah from "./Lebah";
import Ikon from "./Ikon";
import "./Bibi.css";

const Chat = loadScreen(() => import("./BibiChat"));

export type BibiContext = {
  pool: Soal[];
  words?: Soal[];
  lesson?: { question: Soal; checked: boolean; completed?: string[] };
};

export default function Bibi({ pool, words, lesson, onRace }: BibiContext & { onRace?: () => void }) {
  const { bahasa, t } = useBahasa();
  const tr = translate(bahasa);
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const ask = tr("Tanya Bibi", "Ask Bibi", "問問 Bibi");
  const race = NAMA_GAME.race[bahasa];
  const topic = (lesson?.question ?? pool[0]).topik[bahasa];

  function chat() {
    setOpen(true);
    dialog.current?.showModal();
  }

  return (
    <>
      {!lesson && <button type="button" className="guide" aria-label={ask} onClick={chat}>
        <Lebah ukuran={135} className="melayang" />
        <span aria-hidden="true">•••</span>
      </button>}
      <div className={lesson ? "bibi-help" : "bibi-actions"}>
        <button type="button" className="ask-bibi" onClick={chat}>
          {lesson ? <Lebah ukuran={45} /> : <Ikon nama="pesan" tebal={2.5} />}{ask}
        </button>
        {onRace && <button type="button" className="race-bibi" onClick={onRace}>
          <Ikon nama="bendera" tebal={2.5} />{race}
        </button>}
      </div>
      <dialog className="bibi" ref={dialog} aria-label={ask}
        onKeyDown={event => event.stopPropagation()}
        onClose={() => { window.speechSynthesis?.cancel(); setOpen(false); }}>
        <header>
          <Lebah ukuran={55} />
          <div><strong>{ask}</strong><small>{topic}</small></div>
          <button type="button" className="bibi-close" aria-label={t.tutupAkun} onClick={() => dialog.current?.close()}>
            <Ikon nama="silang" tebal={2.6} />
          </button>
        </header>
        {open && <Chat pool={pool} words={words} lesson={lesson} />}
      </dialog>
    </>
  );
}

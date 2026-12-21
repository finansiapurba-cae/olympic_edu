import { lazy, Suspense, useRef, useState } from "react";
import { useBahasa } from "../i18n";
import type { Soal } from "../types";
import { translate } from "../lib/bibi";
import Lebah from "./Lebah";
import Ikon from "./Ikon";
import "./Bibi.css";

const Chat = lazy(() => import("./BibiChat"));
const Race = lazy(() => import("./BibiRace"));

export type BibiContext = {
  pool: Soal[];
  words?: Soal[];
  lesson?: { question: Soal; checked: boolean };
};

export default function Bibi({ pool, words, lesson }: BibiContext) {
  const { bahasa, t } = useBahasa();
  const tr = translate(bahasa);
  const dialog = useRef<HTMLDialogElement>(null);
  const [mode, setMode] = useState<"chat" | "race" | null>(null);
  const ask = tr("Tanya Bibi", "Ask Bibi", "問問 Bibi");
  const race = tr("Lomba vs Bibi", "Race Bibi", "挑戰 Bibi");
  const topic = (lesson?.question ?? pool[0]).topik[bahasa];

  function open(next: "chat" | "race") {
    setMode(next);
    dialog.current?.showModal();
  }

  return (
    <>
      {!lesson && <button type="button" className="guide" aria-label={ask} onClick={() => open("chat")}>
        <Lebah ukuran={135} className="melayang" />
        <span aria-hidden="true">•••</span>
      </button>}
      <div className={lesson ? "bibi-help" : "bibi-actions"}>
        <button type="button" className="ask-bibi" onClick={() => open("chat")}>
          {lesson ? <Lebah ukuran={45} /> : <Ikon nama="pesan" tebal={2.5} />}{ask}
        </button>
        {!lesson && <button type="button" className="race-bibi" onClick={() => open("race")}>
          <Ikon nama="bendera" tebal={2.5} />{race}
        </button>}
      </div>
      <dialog className="bibi" ref={dialog} aria-label={mode === "race" ? race : ask}
        onKeyDown={event => event.stopPropagation()}
        onClose={() => { window.speechSynthesis?.cancel(); setMode(null); }}>
        <header>
          <Lebah ukuran={55} />
          <div><strong>{mode === "race" ? race : ask}</strong><small>{topic}</small></div>
          <button type="button" className="bibi-close" aria-label={t.tutupAkun} onClick={() => dialog.current?.close()}>
            <Ikon nama="silang" tebal={2.6} />
          </button>
        </header>
        <Suspense fallback={<p className="p-5">{t.jalurMemuat}</p>}>
          {mode === "chat" && <Chat pool={pool} words={words} lesson={lesson} />}
          {mode === "race" && <Race pool={pool} />}
        </Suspense>
      </dialog>
    </>
  );
}

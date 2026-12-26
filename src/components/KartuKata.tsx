import { useReadingPreference } from "./ReadingPreference";
import { Pinyin, PinyinSwitch } from "./Pinyin";
import WordSentence from "./WordSentence";
import { useRef, useState } from "react";
import type { Soal } from "../types";
import { useBahasa } from "../i18n";
import Ikon from "./Ikon";
import TombolSuara, { ucapkan } from "./Suara";

export default function KartuKata({ words }: { words: Soal[] }) {
  const { bahasa, t } = useBahasa();
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const {shown: hints, toggle: togglePinyin} = useReadingPreference();
  const [flipped, setFlipped] = useState(false);
  const word = words[index];
  const text = word.teks[bahasa];

  function select(i: number) {
    setIndex((i + words.length) % words.length);
    setFlipped(false);
  }
  return (
    <>
      <button type="button" className="cards-link" onClick={() => {
        select(0);
        setOpen(true);
        dialog.current?.showModal();
      }}>
        <Ikon nama="buku" /> {t.kartuKata}
      </button>
      <dialog ref={dialog} className="word-cards" aria-label={t.kartuKata} onClose={() => setOpen(false)}>
        {open && (
          <>
            <div className="flex items-center justify-between font-extrabold">
              <span>{word.topik[bahasa]} · {t.kartu} {index + 1}/{words.length}</span>
              <button type="button" className="rounded-full bg-slate-100 p-3" aria-label={t.tutupAkun} onClick={() => dialog.current?.close()}><Ikon nama="silang" /></button>
            </div>
            <PinyinSwitch active={hints} toggle={togglePinyin} />
            <div className="word relative text-center">
              <button type="button" className="absolute inset-0 rounded-2xl" aria-label={t.balik} data-no-tap
                onClick={() => {
                  if (!flipped && word.suara) ucapkan(word.suara, false, true);
                  setFlipped((v) => !v);
                }} aria-pressed={flipped} />
              {flipped ? (
                <span>
                  <strong className="text-lg">
                    <WordSentence show={hints} text={text.pilihan[word.kunci]} />
                    {bahasa !== "zh" && " · " + text.pembahasan[0].split(" · ")[2]}
                  </strong>
                  <span className="mt-4 block text-xl"><WordSentence show={hints} text={text.pembahasan[1]} /></span>
                </span>
              ) : <strong className="text-5xl"><Pinyin show={hints} text={text.pilihan[word.kunci]} /></strong>}
              <span className="mt-5 text-sm font-bold">↻ {t.balik}</span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <button type="button" className="rounded-xl bg-rose-50 p-3" aria-label={t.kartu + " " + ((index + words.length - 1) % words.length + 1)} onClick={() => select(index - 1)}><Ikon nama="kembali" /></button>
              <TombolSuara chinese key={word.id} teks={word.suara!} />
              <button type="button" className="rounded-xl bg-rose-50 p-3" aria-label={t.kartu + " " + ((index + 1) % words.length + 1)} onClick={() => select(index + 1)}><Ikon nama="maju" /></button>
            </div>
          </>
        )}
      </dialog>
    </>
  );
}

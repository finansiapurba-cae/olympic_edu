import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import type { Adventure } from "../data/adventures";
import { kataMisi, TAHAP, URUTAN, type Kata, type KelasAwal } from "../data/englishJuniorGames";
import { useBahasa } from "../i18n";
import { translate } from "../lib/bibi";
import { acak } from "../lib/util";
import { voiceGain } from "../lib/volume";
import { answerSound } from "./AnswerSound";
import Lebah from "./Lebah";
import { Percikan } from "./Permainan";
import { bisa, SpeakerIcon, ucapkan } from "./Suara";
import "./EnglishJuniorGame.css";

interface Props {
  grade: KelasAwal;
  mission: Adventure;
  /** 1 to 3 */
  level: number;
  /** one finished round; `pertama` is true without a wrong tap */
  onRonde: (pertama: boolean) => void;
  onSelesai: (benar: number, dari: number) => void;
}
const JEDA = 1150;
const tenang = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

function Gambar({ kata }: { kata: Kata }) {
  return kata.warna ? <span aria-hidden="true" className="ej-balloon" style={{ "--balloon": kata.warna } as CSSProperties} />
    : <span aria-hidden="true" className={"ej-picture" + ([...kata.gambar].length > 2 ? " ej-count" : "")}>{kata.gambar}</span>;
}

/** Rounds, first tries, the spoken prompt and moving on by itself. Every game below shares this. */
function useRonde({ grade, level, onRonde, onSelesai }: Props, prompt: (i: number) => string, langsung: boolean) {
  const tahap = TAHAP[grade][level - 1];
  const [ronde, setRonde] = useState(0);
  const [beres, setBeres] = useState(false);
  const [salah, setSalah] = useState<string>();
  const [suara, setSuara] = useState(() => bisa && voiceGain() > 0);
  const [intip, setIntip] = useState(false);
  const benar = useRef(0);
  const meleset = useRef(false);
  const timer = useRef<number>();
  const katakan = (jeda = 0) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      if (!bisa || !voiceGain()) return setSuara(false);
      ucapkan(prompt(ronde), level === 1, false, () => setSuara(false));
    }, jeda);
  };
  useEffect(() => {
    if (langsung || tahap.dengar) katakan(ronde ? 250 : 500);
    return () => window.clearTimeout(timer.current);
  }, [ronde]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { if (bisa) window.speechSynthesis.cancel(); }, []);
  const maju = useRef<number>();
  useEffect(() => () => window.clearTimeout(maju.current), []);
  return {
    ronde, beres, salah, tahap, suara,
    /** listening first: the word stays hidden until asked for, or when the device cannot speak */
    sembunyi: !!tahap.dengar && suara && !intip && !beres,
    intip: () => setIntip(true),
    dengar: () => katakan(),
    keliru: (pesan: string) => {
      meleset.current = true;
      setSalah(pesan);
      answerSound(false);
      katakan(650);
    },
    hapusPesan: () => setSalah(undefined),
    tepat: (jeda = JEDA) => {
      if (beres) return;
      window.clearTimeout(timer.current);
      setSalah(undefined);
      setBeres(true);
      answerSound(true);
      const pertama = !meleset.current;
      benar.current += Number(pertama);
      onRonde(pertama);
      maju.current = window.setTimeout(() => {
        if (ronde + 1 === tahap.ronde) return onSelesai(benar.current, tahap.ronde);
        meleset.current = false;
        setBeres(false);
        setIntip(false);
        setRonde(ronde + 1);
      }, jeda);
    },
  };
}
type Ronde = ReturnType<typeof useRonde>;

/** What to do now, in English, with a button to hear it again. */
function Perintah({ r, awal, kata, akhir, petunjuk, gambar }: { r: Ronde; awal: string; kata: string; akhir?: string; petunjuk: string; gambar?: boolean }) {
  const tr = translate(useBahasa().bahasa);
  return <div className="ej-perintah">
    <div className="ej-dots" role="img" aria-label={tr(`Ronde ${r.ronde + 1} dari ${r.tahap.ronde}`, `Round ${r.ronde + 1} of ${r.tahap.ronde}`, `第 ${r.ronde + 1} 回合，共 ${r.tahap.ronde} 回合`)}>
      {Array.from({ length: r.tahap.ronde }, (_, i) => <i key={i} className={i < r.ronde + Number(r.beres) ? "done" : i === r.ronde ? "current" : ""} />)}
    </div>
    <div className="ej-taskline">
      <button className="ej-listen" data-no-tap type="button" onClick={r.dengar} aria-label={tr("Dengarkan dalam bahasa Inggris", "Listen in English", "聽英文發音")}><SpeakerIcon /></button>
      <h3 lang="en" aria-live="polite">{awal} {r.sembunyi && !gambar ? <span className="ej-rahasia" role="img" aria-label={tr("kata yang kamu dengar", "the word you hear", "你聽到的字")}>?</span> : <b>{kata}</b>}{akhir}</h3>
      {r.sembunyi && <button type="button" className="ej-intip" onClick={r.intip}>{gambar ? tr("Lihat gambar", "Show pictures", "看圖片") : tr("Lihat kata", "Show the word", "看單字")}</button>}
    </div>
    <p>{petunjuk}</p>
    {!r.suara && <small role="status">{tr("Suaranya sedang mati atau belum ada di perangkat ini.", "The voice is off or not available on this device.", "語音已關閉，或此裝置沒有英文語音。")}</small>}
  </div>;
}

function Balon({ r }: { r: Ronde }) {
  return <p className="ej-bubble" role="status" data-ada={!!r.salah || undefined}>{r.salah}</p>;
}
const sebut = (k: Kata, bahasa: "id" | "en" | "zh") => bahasa === "en" ? k.en : `${k.en} (${k.arti[bahasa]})`;

/** Grade 1: things float in the sky. One tap, or a drag to the basket, catches one. */
function Tangkap(props: Props) {
  const { mission, level } = props;
  const { bahasa } = useBahasa();
  const tr = translate(bahasa);
  const [{ langit, sasaran }] = useState(() => {
    const semua = kataMisi(mission.id);
    const { kata, ronde } = TAHAP[1][level - 1];
    const aktif = semua.slice(0, kata);
    // Shuffle prompts independently of the field, including the first three
    // words on a replay. A wrong tap must never move the remaining objects.
    // Every word is asked at least once, never twice in a row.
    let sasaran: Kata[];
    do sasaran = [...acak(aktif), ...acak(aktif), ...acak(aktif)].slice(0, ronde);
    while (sasaran.some((k, i) => k === sasaran[i - 1]));
    if (level > 1) {
      let urut: Kata[];
      do urut = acak(sasaran); while (urut.some((k, i) => k === urut[i - 1]));
      sasaran = urut;
    }
    const pengecoh = kata < semua.length ? semua.slice(kata, kata + 2) : acak(aktif).slice(0, 2);
    return { sasaran, langit: acak([...sasaran, ...pengecoh]).map((kata, i) => ({ kata, i, x: Math.random(), y: Math.random() })) };
  });
  const [hilang, setHilang] = useState<number[]>([]);
  const r = useRonde(props, (i) => sasaran[i].en, true);
  const target = sasaran[r.ronde];
  const keranjang = useRef<HTMLDivElement>(null);
  const panggung = useRef<HTMLDivElement>(null);
  const seret = useRef<{ i: number; x: number; y: number; gerak: boolean }>();
  const abaikan = useRef(false);

  const tangkap = (i: number, el: HTMLElement) => {
    if (r.beres) return;
    const kata = langit[i].kata;
    if (kata.en !== target.en) {
      el.style.transform = "";
      if (!tenang()) el.animate([{ transform: "translateX(-7px)" }, { transform: "translateX(7px)" }, { transform: "none" }], { duration: 130, iterations: 2 });
      return r.keliru(tr(`Itu ${sebut(kata, "id")}. Dengarkan lagi, ya!`, `That is ${kata.en}. Listen again!`, `那是 ${sebut(kata, "zh")}。再聽一次！`));
    }
    r.tepat();
    const selesai = () => setHilang((h) => [...h, i]);
    const a = el.getBoundingClientRect(), b = keranjang.current!.getBoundingClientRect();
    if (tenang()) selesai();
    else {
      const awal = el.style.transform || "none";
      const [, x = 0, y = 0] = (awal.match(/(-?[\d.]+)px, ?(-?[\d.]+)px/) ?? []).map(Number);
      el.animate([{ transform: awal }, { transform: `translate(${x + b.x + b.width / 2 - a.x - a.width / 2}px,${y + b.y + 12 - a.y - a.height / 2}px) scale(.35)`, opacity: .9 }],
        { duration: 430, easing: "ease-in", fill: "forwards" }).onfinish = selesai;
    }
    panggung.current?.focus({ preventScroll: true });
  };
  const turun = (e: PointerEvent<HTMLButtonElement>, i: number) => {
    abaikan.current = false;
    if (r.beres || e.button) return;
    seret.current = { i, x: e.clientX, y: e.clientY, gerak: false };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const geser = (e: PointerEvent<HTMLButtonElement>) => {
    const s = seret.current;
    if (!s) return;
    const x = e.clientX - s.x, y = e.clientY - s.y;
    if (!s.gerak && Math.hypot(x, y) < 12) return;
    s.gerak = true;
    e.currentTarget.style.transform = `translate(${x}px, ${y}px)`;
  };
  const lepas = (e: PointerEvent<HTMLButtonElement>) => {
    const s = seret.current;
    seret.current = undefined;
    if (!s?.gerak) return;
    // The click that follows a drag is not a tap. It may never come, so only skip it right now.
    abaikan.current = true;
    window.setTimeout(() => { abaikan.current = false; });
    const b = keranjang.current!.getBoundingClientRect();
    const kena = e.type === "pointerup" && e.clientX > b.left - 20 && e.clientX < b.right + 20 && e.clientY > b.top - 30;
    if (kena) tangkap(s.i, e.currentTarget);
    else e.currentTarget.style.transform = "";
  };
  return <>
    <Perintah r={r} awal="Catch" kata={target.en} akhir="!" petunjuk={r.tahap.dengar ? tr("Dengarkan katanya, lalu ketuk gambarnya.", "Listen to the word, then tap its picture.", "聽單字，再點圖片。")
      : tr("Ketuk gambarnya, atau seret ke keranjang.", "Tap the picture, or drag it to the basket.", "點圖片，或把它拖進籃子。")} />
    <div className={"ej-field ej-meadow scene-" + mission.setting} data-level={level} ref={panggung} tabIndex={-1}>
      <div className="ej-finds">{langit.map(({ kata, i, x, y }) => <span key={i} className="ej-sel">
        {!hilang.includes(i) && <button type="button" className="ej-object" aria-label={kata.arti[bahasa]} disabled={r.beres}
          style={{ "--geser": (x - .5) * 14 + "px", "--turun": (y - .5) * 22 + "px", "--mulai": -(x + y) * 3 + "s", "--lama": 3.4 + x * 1.6 + "s" } as CSSProperties}
          onPointerDown={(e) => turun(e, i)} onPointerMove={geser} onPointerUp={lepas} onPointerCancel={lepas}
          onClick={(e) => { if (!abaikan.current) tangkap(i, e.currentTarget); }}>
          <span className="ej-apung"><Gambar kata={kata} /></span>
        </button>}
      </span>)}</div>
      <Balon r={r} />
      <div className="ej-basket" ref={keranjang}>
        <Lebah ukuran={62} />
        <span className="ej-keranjang" aria-hidden="true">🧺</span>
        <span className="ej-isi"><b>{r.ronde + Number(r.beres)}/{r.tahap.ronde}</b><small>{r.beres ? <><b lang="en">{target.en}</b>!</> : tr("Keranjang Bibi", "Bibi’s basket", "Bibi 的籃子")}</small></span>
        {r.beres && <Percikan />}
      </div>
    </div>
  </>;
}

interface Balapan { urutan: Kata[]; jalur: Kata[]; siapa: boolean; posisi: number }
/** Grade 2: read who is ahead, then answer in English with one tap. */
function Balap(props: Props) {
  const { mission, level } = props;
  const { bahasa } = useBahasa();
  const tr = translate(bahasa);
  const [semua] = useState<Balapan[]>(() => {
    const { kata, ronde } = TAHAP[2][level - 1];
    const peserta = kataMisi(mission.id).slice(0, kata);
    const posisi = [...acak(peserta.map((_, i) => i)), ...acak(peserta.map((_, i) => i)), ...acak(peserta.map((_, i) => i))];
    return Array.from({ length: ronde }, (_, i) => ({ urutan: acak(peserta), jalur: acak(peserta), siapa: i % 2 === 0, posisi: posisi[i] }));
  });
  const kalimat = (b: Balapan): [string, string, string] => b.siapa ? ["Who finished", URUTAN[b.posisi].toLowerCase(), "?"] : ["Where did the", b.urutan[b.posisi].en.toLowerCase(), " finish?"];
  const r = useRonde(props, (i) => { const [a, k, z] = kalimat(semua[i]); return a + " " + k + z; }, true);
  const b = semua[r.ronde];
  const [mulai, setMulai] = useState(false);
  useEffect(() => {
    setMulai(false);
    const n = requestAnimationFrame(() => requestAnimationFrame(() => setMulai(true)));
    return () => cancelAnimationFrame(n);
  }, [r.ronde]);
  const [awal, kata, akhir] = kalimat(b);
  const pilihPeserta = (k: Kata) => k === b.urutan[b.posisi] ? r.tepat()
    : r.keliru(tr(`Itu ${sebut(k, "id")}, finis nomor ${b.urutan.indexOf(k) + 1}. Coba lagi!`, `That is ${k.en}, number ${b.urutan.indexOf(k) + 1}. Try again!`, `那是 ${sebut(k, "zh")}，第 ${b.urutan.indexOf(k) + 1} 名。再試一次！`));
  const pilihPosisi = (n: number) => n === b.posisi ? r.tepat()
    : r.keliru(tr(`${URUTAN[n]} itu nomor ${n + 1}, tempatnya ${sebut(b.urutan[n], "id")}. Coba lagi!`, `${URUTAN[n]} is number ${n + 1}. That was ${b.urutan[n].en}. Try again!`, `${URUTAN[n]} 是第 ${n + 1} 名，那是 ${sebut(b.urutan[n], "zh")}。再試一次！`));
  const n = b.urutan.length;
  return <>
    <Perintah r={r} awal={awal} kata={kata} akhir={akhir} petunjuk={b.siapa ? tr("Ketuk pesertanya.", "Tap the racer.", "點選那位選手。") : tr("Lihat urutannya, lalu ketuk tempatnya di bawah.", "Look at the order, then tap the place below.", "看看順序，再點下面的名次。")} />
    <div className="ej-field ej-rink" data-banyak={n > 5 || undefined}>
      <div className="ej-lintasan" key={r.ronde}>
        <span className="ej-finis" aria-hidden="true" />
        {b.jalur.map((k) => {
          const tempat = b.urutan.indexOf(k);
          return <div key={k.en} className="ej-jalur">
            <button type="button" className={"ej-object" + (r.beres && tempat === b.posisi ? " benar" : "")} disabled={r.beres || !b.siapa}
              aria-label={`${k.arti[bahasa]}, ${tr("nomor", "number", "第")} ${tempat + 1}`} style={{ left: (mulai ? 84 - tempat * (76 / n) : 2) + "%" }} onClick={() => pilihPeserta(k)}>
              <Gambar kata={k} />{level === 1 && <i className={"ej-medali m" + tempat} aria-hidden="true">{tempat + 1}</i>}
              {r.beres && tempat === b.posisi && <Percikan />}
            </button>
          </div>;
        })}
      </div>
      <Balon r={r} />
    </div>
    <div className="ej-tempat" role="group" aria-label={tr("Urutan finis", "Finishing places", "名次")} data-tidur={b.siapa || undefined}>
      {!b.siapa && URUTAN.slice(0, n).map((u, i) => <button type="button" key={u} lang="en" disabled={r.beres} className={r.beres && i === b.posisi ? "benar" : ""} onClick={() => pilihPosisi(i)}>
        {level === 1 && <small aria-hidden="true">{i + 1}</small>}{u}</button>)}
    </div>
  </>;
}

/** Grade 3: put English words in the order of the pictures. Each word is checked as it is placed. */
function Rute(props: Props) {
  const { mission, level } = props;
  const { bahasa } = useBahasa();
  const tr = translate(bahasa);
  const [{ kata, rute }] = useState(() => {
    const { kata: n, panjang } = TAHAP[3][level - 1];
    const kata = kataMisi(mission.id).slice(0, n);
    return { kata: acak(kata), rute: panjang!.map((p) => {
      const jalan = [...acak(kata), ...acak(kata)];
      return jalan.filter((k, i) => k !== jalan[i - 1]).slice(0, p);
    }) };
  });
  const r = useRonde(props, (i) => rute[i].map((k) => k.en).join(", "), false);
  const [langkah, setLangkah] = useState(0);
  useEffect(() => setLangkah(0), [r.ronde]);
  const jalan = rute[r.ronde];
  const robot = mission.id === 103;
  const pasang = (k: Kata) => {
    if (k !== jalan[langkah]) return r.keliru(r.sembunyi
      ? tr(`Itu ${sebut(k, "id")}. Dengarkan kata nomor ${langkah + 1} lagi.`, `That is ${k.en}. Listen for word ${langkah + 1} again.`, `那是 ${sebut(k, "zh")}。再聽第 ${langkah + 1} 個字。`)
      : tr(`Itu ${sebut(k, "id")}. Lihat gambar nomor ${langkah + 1} lagi.`, `That is ${k.en}. Look at picture ${langkah + 1} again.`, `那是 ${sebut(k, "zh")}。再看第 ${langkah + 1} 張圖。`));
    r.hapusPesan();
    setLangkah(langkah + 1);
    if (langkah + 1 === jalan.length) r.tepat(700 + jalan.length * 420);
  };
  return <>
    <Perintah r={r} gambar awal={r.tahap.dengar ? "Listen and" : "Look and"} kata="build the route" akhir="!" petunjuk={r.tahap.dengar ? tr("Dengarkan urutannya, lalu ketuk katanya satu per satu.", "Listen to the order, then tap the words one by one.", "聽順序，再依序點單字。")
      : tr("Lihat gambar dari kiri ke kanan, lalu ketuk katanya satu per satu.", "Follow the pictures from left to right and tap the words.", "從左到右看圖，依序點單字。")} />
    <div className={"ej-field ej-route" + (robot ? " robot" : "") + (r.beres ? " complete" : "")}>
      <ol className="ej-signs" key={r.ronde}>{jalan.map((k, i) => <li key={i} data-kini={i === langkah || undefined} data-isi={i < langkah || undefined} aria-label={`${i + 1}. ${r.sembunyi && i >= langkah ? "?" : k.arti[bahasa]}`}>
        {r.sembunyi && i >= langkah ? <span className="ej-picture" aria-hidden="true">?</span> : <Gambar kata={k} />}
        <b lang="en">{i < langkah ? k.en : i + 1}</b>
      </li>)}</ol>
      <div className="ej-route-track" aria-hidden="true"><span className="ej-guide" style={{ left: `${(langkah / jalan.length) * 84}%` }}
        data-gerak={robot && langkah ? jalan[langkah - 1].en : undefined} key={robot ? langkah : 0}>{robot ? "🤖" : "🚂"}</span></div>
      <Balon r={r} />
      {r.beres && <Percikan />}
    </div>
    <div className="ej-words">{kata.map((k) => <button type="button" key={k.en} lang="en" disabled={r.beres} onClick={() => pasang(k)}>{k.en}</button>)}</div>
  </>;
}

export default function EnglishJuniorGame(props: Props) {
  return <section className={"english-junior bee-scroll ej-grade-" + props.grade}>
    {props.grade === 1 ? <Tangkap {...props} /> : props.grade === 2 ? <Balap {...props} /> : <Rute {...props} />}
  </section>;
}

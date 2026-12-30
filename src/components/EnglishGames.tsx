import { useEffect, useRef, useState } from "react";
import { englishAdventures, type Adventure } from "../data/adventures";
import { ceritaMisi, jumlahLevel, kataMisi, TAHAP } from "../data/englishJuniorGames";
import { useBahasa } from "../i18n";
import { translate } from "../lib/bibi";
import { bintangDari, catatLain, catatanGame, NAMA_GAME, type HasilPermainan } from "../lib/permainan";
import type { Bahasa, Kelas, Progres } from "../types";
import Cartoon from "./Cartoon";
import EnglishJuniorGame from "./EnglishJuniorGame";
import EnglishSeniorGame from "./EnglishSeniorGame";
import Ikon from "./Ikon";
import Lebah from "./Lebah";
import { Bintang, HasilGame, useGame, useSesiGame } from "./Permainan";
import "./EnglishGames.css";

// Preserve episode IDs to recognise vocabulary a learner has explored before.
export const missions: Record<Kelas, number[]> = {
  1: [101, 104, 110, 114, 115],
  2: [102, 107, 112, 113, 116],
  3: [103, 105, 109, 118, 122],
  4: [106, 108, 111, 117],
  5: [124, 119, 120, 127],
  6: [123, 121, 125, 126],
};
const byId = new Map(englishAdventures.map(mission => [mission.id, mission]));
const instructions: Record<Kelas, [string, string, string]> = {
  1: ["Dengarkan kata Inggrisnya, lalu tangkap gambarnya untuk keranjang Bibi.", "Listen to the English word, then catch its picture for Bibi’s basket.", "聽英文單字，再把圖片接進 Bibi 的籃子。"],
  2: ["Lihat siapa yang finis duluan, lalu jawab pertanyaan Inggrisnya.", "See who finished first, then answer the English question.", "看看誰先到終點，再回答英文問題。"],
  3: ["Susun kata-kata bahasa Inggris sesuai urutan gambar.", "Put the English words in the order of the pictures.", "依照圖片的順序排好英文單字。"],
  4: ["Susun potongan kalimat untuk menulis buku panduan lapanganmu.", "Build each sentence from phrase tiles to write your field guide.", "排好英文詞組，完成自己的觀察手冊。"],
  5: ["Temukan kata yang keliru di catatan misi, lalu ganti dengan bentuk yang tepat.", "Find the word that needs fixing in each mission note, then correct it.", "找出任務筆記中用錯的單字，再換成正確的寫法。"],
  6: ["Hubungkan dua petunjuk, lalu pilih kesimpulan yang didukung keduanya.", "Connect two clues, then choose the conclusion they support.", "連結兩條線索，再選出它們共同支持的結論。"],
};
const namaLevel = (bahasa: Bahasa, n: number) => (bahasa === "zh" ? `第 ${n} 關` : `Level ${n}`);
const kunci = (id: number, level: number) => id + "-" + level;
/** Stars collected in one mission, over all its levels. */
const bintangMisi = (p: Progres, kelas: Kelas, id: number) =>
  Array.from({ length: jumlahLevel(kelas) }, (_, i) => catatanGame(p, "english", kunci(id, i + 1)).bintang).reduce((a, b) => a + b, 0);
/** The next level to play: the first one without a result, or the last one. */
const levelBerikut = (p: Progres, kelas: Kelas, id: number) => {
  const n = jumlahLevel(kelas);
  for (let i = 1; i < n; i++) if (!catatanGame(p, "english", kunci(id, i)).main) return i;
  return n;
};

interface Props { trial: boolean; onSubscribe?: () => void }
/** The word games of one grade. Every mission has levels; guests play the first level of each. */
export default function EnglishGames({ trial, onSubscribe }: Props) {
  const { bahasa, t } = useBahasa();
  const tr = translate(bahasa);
  const { progress, grade, buka } = useGame();
  const games = missions[grade].map(id => byId.get(id)!);
  const [activeId, setActiveId] = useState<number>();
  const modal = useRef<HTMLDialogElement>(null);
  const mission = games.find(game => game.id === activeId);
  const maks = jumlahLevel(grade);
  const total = games.reduce((n, game) => n + bintangMisi(progress, grade, game.id), 0);
  useEffect(() => { if (mission && !modal.current?.open) modal.current?.showModal(); }, [mission]);
  /** Guests play the first game completely and level 1 of every other game. */
  const terkunci = (game: Adventure, level: number) => trial && level > 1 && game !== games[0];
  const langganan = () => { modal.current?.close(); onSubscribe?.(); };

  return <section className="eg-hub" aria-labelledby="eg-library">
    <div className="eg-heading"><h2 id="eg-library">{NAMA_GAME.english[bahasa]}</h2>
      <span className="eg-count">★ {total}/{games.length * maks * 3}<span className="sr-only"> {tr("bintang", "stars", "顆星")}</span></span></div>
    <p className="eg-guide">{tr(...instructions[grade])}</p>
    <div className="eg-grid">{games.map((game, index) => {
      const played = !!progress.englishMedia?.["game" + game.id];
      const level = levelBerikut(progress, grade, game.id);
      const words = grade <= 3 ? kataMisi(game.id).slice(0, 3).map(k => k.en) : game.words;
      return <button type="button" id={"english-game-" + game.id} key={game.id}
        className={"eg-card " + (index === 0 ? "eg-feature" : "eg-small")} onClick={() => setActiveId(game.id)}>
        <span className="eg-art" aria-hidden="true"><Cartoon film={game} scene={0} poster /></span>
        <span className="eg-card-copy">
          <strong className="eg-card-title">{tr(...game.title)}</strong>
          <span className="eg-words" lang="en">{words.join(" · ")}</span>
          <span className="eg-stars"><Bintang jumlah={bintangMisi(progress, grade, game.id)} dari={maks * 3} /></span>
          {!played && progress.englishMedia?.["video" + game.id] ? <span className="eg-history">{tr("Pernah ditonton", "Watched before", "以前看過")}</span> : null}
          <span className="eg-play"><span aria-hidden="true">▶</span>{played ? namaLevel(bahasa, terkunci(game, level) ? 1 : level) : tr("Main", "Play", "開始玩")}</span>
          {trial && index > 0 && <span className="eg-locked">{tr("Level 1 gratis", "Level 1 is free", "第 1 關免費")}</span>}
        </span>
      </button>;
    })}</div>
    <dialog ref={modal} className="bibi activity main-game english-dialog" aria-label={mission ? tr(...mission.title) : undefined}
      onKeyDown={event => event.stopPropagation()} onClose={() => { window.speechSynthesis?.cancel(); setActiveId(undefined); }}>
      <header>
        <Lebah ukuran={52} />
        <div><strong>{mission && tr(...mission.title)}</strong><small>{t.jalurKelas(grade)} · {NAMA_GAME.english[bahasa]}</small></div>
        <button type="button" className="bibi-close" aria-label={t.tutupAkun} onClick={() => modal.current?.close()}><Ikon nama="silang" tebal={2.6} /></button>
      </header>
      {mission && <Misi key={mission.id} mission={mission} terkunci={(l) => terkunci(mission, l)} onSubscribe={langganan}
        onLain={() => { modal.current?.close(); buka("hub"); }}
        berikut={games[(games.indexOf(mission) + 1) % games.length]} onBerikut={setActiveId} />}
    </dialog>
  </section>;
}

function Misi({ mission, terkunci, onSubscribe, onLain, berikut, onBerikut }: {
  mission: Adventure;
  terkunci: (level: number) => boolean;
  onSubscribe: () => void;
  onLain: () => void;
  berikut: Adventure;
  onBerikut: (id: number) => void;
}) {
  const { bahasa } = useBahasa();
  const tr = translate(bahasa);
  const { progress, update, grade } = useGame();
  const { mulai, selesai, badge } = useSesiGame("english");
  const maks = jumlahLevel(grade);
  const [level, setLevel] = useState<number>();
  const [hasil, setHasil] = useState<HasilPermainan>();
  const [benar, setBenar] = useState([0, 0]);
  const [putaran, setPutaran] = useState(0);
  const main = (l: number) => {
    if (terkunci(l)) return onSubscribe();
    mulai();
    setHasil(undefined);
    setPutaran(putaran + 1);
    setLevel(l);
  };
  const onRonde = (pertama: boolean) => update((p) => catatLain(p, grade, "eng", "mudah", pertama));
  const onSelesai = (ya: number, dari: number) => {
    setBenar([ya, dari]);
    update((p) => ({ ...p, englishMedia: { ...p.englishMedia, ["game" + mission.id]: 1 } }));
    setHasil(selesai({ kunci: kunci(mission.id, level!), benar: ya, dijawab: dari, bintang: bintangDari(ya, dari) }));
  };
  const kata = (l: number) => grade <= 3 ? kataMisi(mission.id).slice(0, TAHAP[grade as 1 | 2 | 3][l - 1].kata) : mission.words.map((en, i) => ({ en, arti: { id: mission.meanings[i][0], en, zh: mission.meanings[i][2] } }));

  if (!level) {
    const lanjut = levelBerikut(progress, grade, mission.id);
    const pilihan = terkunci(lanjut) ? 1 : lanjut;
    return <>
      <div className="bee-scroll eg-mulai">
        <div className="eg-mulai-art" aria-hidden="true"><Cartoon film={mission} scene={0} poster /></div>
        <h3>{ceritaMisi[mission.id]?.[bahasa] ?? tr(...instructions[grade])}</h3>
        <div className="eg-level" role="group" aria-label={tr("Pilih level", "Choose a level", "選擇關卡")}>{Array.from({ length: maks }, (_, i) => {
          const l = i + 1;
          const c = catatanGame(progress, "english", kunci(mission.id, l));
          const tutup = terkunci(l), belum = !tutup && l > lanjut;
          return <button type="button" key={l} onClick={() => main(l)} disabled={belum} className={l === pilihan ? "kini" : ""}>
            <strong>{tutup ? "🔒 " : ""}{namaLevel(bahasa, l)}</strong>
            <Bintang jumlah={c.bintang} />
            <small>{tutup ? tr("Berlangganan", "Subscribe", "訂閱") : belum ? tr("Selesaikan level sebelumnya", "Finish the level before", "先完成前一關") : grade > 3 ? tr("3 ronde", "3 rounds", "3 回合")
              : TAHAP[grade as 1 | 2 | 3][i].dengar ? tr(`${kata(l).length} kata, dengarkan`, `${kata(l).length} words, listening`, `${kata(l).length} 個字，聽力`) : tr(`${kata(l).length} kata`, `${kata(l).length} words`, `${kata(l).length} 個字`)}</small>
          </button>;
        })}</div>
      </div>
      <div className="bee-foot"><button type="button" className="bee-main eg-go" onClick={() => main(pilihan)}>{tr("Main", "Play", "開始玩")} · {namaLevel(bahasa, pilihan)}<Ikon nama="maju" tebal={3} /></button></div>
    </>;
  }
  if (hasil) {
    const adaLagi = level < maks;
    const lagi = { label: tr("Main lagi", "Play again", "再玩一次"), onClick: () => main(level) };
    return <HasilGame key={putaran} hasil={hasil} badge={badge}
      gambar={<div className="eg-win-art" aria-hidden="true"><Cartoon film={mission} scene={2} win poster /></div>}
      judul={tr(`Level ${level} selesai!`, `Level ${level} complete!`, `第 ${level} 關完成！`)}
      isi={tr(...mission.ending) + " " + tr(`${benar[0]} dari ${benar[1]} langsung benar.`, `${benar[0]} of ${benar[1]} right first time.`, `${benar[1]} 題中有 ${benar[0]} 題一次答對。`)}
      terbaik={tr(`${hasil.terbaik} dari ${benar[1]} langsung benar`, `${hasil.terbaik} of ${benar[1]} right first time`, `${benar[1]} 題中 ${hasil.terbaik} 題一次答對`)}
      utama={adaLagi && terkunci(level + 1) ? { label: tr("Permainan berikutnya", "Next game", "下一個遊戲"), onClick: () => onBerikut(berikut.id) }
        : adaLagi ? { label: namaLevel(bahasa, level + 1), onClick: () => main(level + 1) } : { label: tr("Permainan lain", "Other games", "其他遊戲"), onClick: onLain }}
      kedua={adaLagi && terkunci(level + 1) ? { label: "🔒 " + namaLevel(bahasa, level + 1), onClick: onSubscribe } : lagi}>
      <ul className="eg-kata">{kata(level).map((k) => <li key={k.en}><b lang="en">{k.en}</b>{bahasa !== "en" && <span>{k.arti[bahasa]}</span>}</li>)}</ul>
    </HasilGame>;
  }
  return grade <= 3
    ? <EnglishJuniorGame key={putaran} grade={grade as 1 | 2 | 3} mission={mission} level={level} onRonde={onRonde} onSelesai={onSelesai} />
    : <EnglishSeniorGame key={putaran} grade={grade as 4 | 5 | 6} mission={mission} level={level} onRonde={onRonde} onSelesai={onSelesai} />;
}

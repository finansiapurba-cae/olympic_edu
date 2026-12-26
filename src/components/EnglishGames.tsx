import { useEffect, useRef, useState } from "react";
import { englishAdventures, type Adventure } from "../data/adventures";
import { useBahasa } from "../i18n";
import { translate } from "../lib/bibi";
import type { Kelas } from "../types";
import Cartoon from "./Cartoon";
import EnglishJuniorGame from "./EnglishJuniorGame";
import EnglishSeniorGame from "./EnglishSeniorGame";
import "./EnglishGames.css";

// Preserve episode IDs to recognise vocabulary a learner has explored before.
const missions: Record<Kelas, number[]> = {
  1: [101, 104, 110, 114, 115],
  2: [102, 107, 112, 113, 116],
  3: [103, 105, 109, 118, 122],
  4: [106, 108, 111, 117],
  5: [124, 119, 120, 127],
  6: [123, 121, 125, 126],
};
const byId = new Map(englishAdventures.map(mission => [mission.id, mission]));
const instructions: Record<Kelas, [string, string, string]> = {
  1: ["Tangkap gambar yang cocok dengan kata Inggrisnya, lalu masukkan ke keranjang Bibi.", "Catch the picture that matches the English word and put it in Bibi’s basket.", "找出符合英文單字的圖案，放進嗶嗶的籃子。"],
  2: ["Baca urutan finis dan tempatkan setiap pembalap di podium yang tepat.", "Read the finishing order and put each racer on the right podium.", "讀懂完賽順序，讓每位選手站上正確的頒獎臺。"],
  3: ["Susun kata-kata bahasa Inggris sesuai urutan gambar, lalu jalankan perintahmu.", "Arrange the English words in picture order, then run your commands.", "依照圖示排列英文單字，再執行你的指令。"],
  4: ["Susun potongan kalimat untuk menulis buku panduan lapanganmu.", "Build each sentence from phrase tiles to write your field guide.", "排好英文詞組，完成自己的觀察手冊。"],
  5: ["Temukan kata yang keliru di catatan misi, lalu ganti dengan bentuk yang tepat.", "Find the word that needs fixing in each mission note, then correct it.", "找出任務筆記中用錯的單字，再換成正確的寫法。"],
  6: ["Hubungkan dua petunjuk, lalu pilih kesimpulan yang didukung keduanya.", "Connect two clues, then choose the conclusion they support.", "連結兩條線索，再選出它們共同支持的結論。"],
};
interface Props {
  grade: Kelas;
  completed: Record<string, number>;
  trial: boolean;
  onSubscribe?: () => void;
  onComplete: (id: string) => void;
}
export default function EnglishGames({grade, completed, trial, onSubscribe, onComplete}: Props) {
  const { bahasa } = useBahasa();
  const tr = translate(bahasa);
  const games = missions[grade].map(id => byId.get(id)!);
  const [activeId, setActiveId] = useState<number>();
  const [won, setWon] = useState(false);
  const focusCard = useRef<number>();
  const titleRef = useRef<HTMLHeadingElement>(null);
  const mission = games.find(game => game.id === activeId);
  const finished = games.filter(game => completed["game" + game.id]).length;
  useEffect(() => {
    if (activeId !== undefined) {
      titleRef.current?.focus({preventScroll:true});
      titleRef.current?.scrollIntoView({block:"nearest"});
    } else if (focusCard.current !== undefined) {
      document.getElementById("english-game-" + focusCard.current)?.focus();
      focusCard.current = undefined;
    }
  }, [activeId, won]);

  function back() {
    focusCard.current = activeId;
    setWon(false);
    setActiveId(undefined);
  }
  function finish() {
    if (!mission || won) return;
    onComplete("game" + mission.id);
    setWon(true);
  }
  function gameCard(game: Adventure, index: number) {
    const locked = trial && index > 0;
    const played = !!completed["game" + game.id];
    const previous = !!completed["video" + game.id];
    const featured = index === 0;
    return <button type="button" id={"english-game-" + game.id} key={game.id}
      className={"eg-card " + (featured ? "eg-feature" : "eg-small")}
      onClick={() => locked ? onSubscribe?.() : setActiveId(game.id)}>
      <span className="eg-art" aria-hidden="true"><Cartoon film={game} scene={0} poster /></span>
      <span className="eg-card-copy">
        <strong className="eg-card-title">{tr(...game.title)}</strong>
        <span className="eg-words" lang="en">{game.words.join(" · ")}</span>
        {played || previous ? <span className="eg-history">{played ? "✓ " + tr("Selesai", "Completed", "已完成") : tr("Pernah ditonton", "Watched before", "以前看過")}</span> : null}
        <span className={"eg-play" + (locked ? " eg-locked" : "")}>
          <span aria-hidden="true">{locked ? "🔒" : "▶"}</span>
          {locked ? tr("Berlangganan", "Subscribe", "訂閱") : played ? tr("Main lagi", "Play again", "再玩一次") : tr("Main", "Play", "開始玩")}
        </span>
      </span>
    </button>;
  }
  if (mission) return <section className="eg-hub">
    <div className="eg-heading">
      <h1 ref={titleRef} tabIndex={-1}>{won ? tr("Misi selesai!", "Mission complete!", "任務完成！") : tr(...mission.title)}</h1>
      <button type="button" className="eg-back" onClick={back}>← {tr("Semua permainan", "All games", "所有遊戲")}</button>
    </div>
    {won ? <div className="eg-win">
      <div className="eg-win-art" aria-hidden="true"><Cartoon film={mission} scene={2} win poster /></div>
      <div className="eg-win-copy">
        <h2>{tr(...mission.ending)}</h2>
        <ul>{mission.words.map((word, i) => <li key={word}><b lang="en">{word}</b>{bahasa !== "en" && <span>{tr(...mission.meanings[i])}</span>}</li>)}</ul>
        <button className="eg-replay" type="button" onClick={() => setWon(false)}>↻ {tr("Main lagi", "Play again", "再玩一次")}</button>
      </div>
    </div> : grade === 1 || grade === 2 || grade === 3
      ? <EnglishJuniorGame grade={grade} mission={mission} onComplete={finish} />
      : <EnglishSeniorGame grade={grade} mission={mission} onComplete={finish} />}
  </section>;

  return <section className="eg-hub" aria-labelledby="eg-library">
    <div className="eg-heading"><h1 id="eg-library">{tr("Permainan bahasa Inggris", "English games", "英語遊戲")}</h1>
      <span className="eg-count">{finished}/{games.length} {tr("selesai", "completed", "已完成")}</span></div>
    <p className="eg-guide">{tr(...instructions[grade])}</p>
    <div className="eg-grid">{games.map(gameCard)}</div>
  </section>;
}

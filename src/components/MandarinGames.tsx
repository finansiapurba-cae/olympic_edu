import { useEffect, useRef, useState } from "react";
import { mandarinAdventures, type Adventure } from "../data/adventures";
import type { Triple } from "../data/stories";
import { useBahasa } from "../i18n";
import { translate } from "../lib/bibi";
import type { Kelas, SentenceOutcome, SentenceSession } from "../types";
import Cartoon from "./Cartoon";
import { Pinyin, PinyinSwitch } from "./Pinyin";
import { useReadingPreference } from "./ReadingPreference";
import MandarinVoice from "./MandarinVoice";
import MandarinJuniorGame from "./MandarinJuniorGame";
import MandarinSeniorGame from "./MandarinSeniorGame";
import "./EnglishGames.css";
import "./MandarinGames.css";

const missionIds: Record<Kelas, number[]> = {
  1: [0,3,10,15,21], 2: [1,4,11,16,20], 3: [2,5,8,22,24],
  4: [7,6,9,13,17], 5: [25,12,18,23,26], 6: [29,14,19,27,28],
};
const descriptions: Record<Kelas, Triple> = {
  1: ["Pilih perangko kata Mandarin dan kirim kartunya ke kotak pos bergambar.", "Choose a Mandarin word stamp and deliver the card to its picture mailbox.", "挑選華語詞語郵票，把卡片送到相符的圖案郵筒。"],
  2: ["Balik kartu untuk memasangkan gambar dengan kata Mandarin.", "Flip the cards to pair pictures with Mandarin words.", "翻開卡片，把圖片和華語詞語配成一對。"],
  3: ["Ikuti petunjuk Mandarin untuk memandu kelinci dan mengumpulkan stempel.", "Follow the Mandarin directions to guide Bunny and collect stamps.", "依照華語指示引導小兔，在沿途各站蓋章。"],
  4: ["Rangkai kepingan kata Mandarin menjadi kalimat.", "Build Mandarin sentences from word tiles.", "排列華語詞塊，拼出完整的句子。"],
  5: ["Baca percakapannya dan pilih respons Mandarin yang cocok.", "Read the conversation and choose a fitting Mandarin reply.", "讀懂對話，選出合適的華語回應。"],
  6: ["Hubungkan dua petunjuk dan temukan kata Mandarin yang cocok.", "Connect two clues and find the Mandarin word that fits.", "連結兩條線索，找出相符的華語詞語。"],
};
const byId = new Map(mandarinAdventures.map(m => [m.id, m]));
const cardId = (id:number) => "mandarin-game-" + id;

function Picture({ mission, won = false }: { mission: Adventure; won?: boolean }) {
  return mission.id === 0 ? <Cartoon film={mission} scene={won ? 2 : 0} win={won} poster/> :
    <img alt="" width={960} height={540} loading="lazy" src={import.meta.env.BASE_URL + "video/mandarin-" + mission.id + ".jpg"}/>;
}

interface Props {
  grade: Kelas;
  completed: Record<string, number>;
  trial: boolean;
  onSubscribe?: () => void;
  sentenceSessions?: Record<string, SentenceSession>;
  onComplete: (id: string, outcomes?: SentenceOutcome[]) => void;
}
export default function MandarinGames({grade, completed, sentenceSessions, trial, onSubscribe, onComplete}: Props) {
  const { bahasa } = useBahasa();
  const tr = translate(bahasa);
  const games = missionIds[grade].map(id => byId.get(id)!);
  const [active, setActive] = useState<Adventure | null>(null);
  const [won, setWon] = useState(false);
  const {shown:readings,toggle} = useReadingPreference();
  const lastCard = useRef<number>();
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (active) {
      title.current?.focus({preventScroll:true});
      title.current?.scrollIntoView({block:"nearest"});
    } else if (lastCard.current !== undefined) {
      document.getElementById(cardId(lastCard.current))?.focus();
      lastCard.current = undefined;
    }
  }, [active, won]);
  function back() {
    lastCard.current = active?.id;
    setActive(null);
    setWon(false);
  }
  const session = active ? sentenceSessions?.["game"+active.id] : undefined;
  function finish(outcomes?:SentenceOutcome[]) {
    if (active && !won) {
      onComplete("game" + active.id, outcomes);
      setWon(true);
    }
  }
  const count = games.filter(m => completed["game" + m.id]).length;
  return <section className="eg-hub mg-hub" aria-labelledby="mg-title">
    <div className="eg-heading">
      <h2 id="mg-title" ref={title} tabIndex={-1}>{active ? won ? tr("Misi selesai!", "Mission complete!", "任務完成！") : tr(...active.title) :
        tr("Permainan Mandarin", "Mandarin games", "華語遊戲")}</h2>
      {active ? <button type="button" onClick={back} className="eg-back mg-back">← {tr("Semua permainan", "All games", "所有遊戲")}</button> :
        <span className="eg-count mg-count">{count}/{games.length} {tr("selesai", "completed", "已完成")}</span>}
    </div>
    <div className="mg-tools"><PinyinSwitch active={readings} toggle={toggle}/><MandarinVoice/></div>
    {active ? won ? <div className="eg-win mg-win">
      <div className="eg-win-art" aria-hidden="true"><Picture mission={active} won/></div>
      <div className="eg-win-copy">
        <h3>{tr(...active.ending)}</h3>
        <ul>{active.words.map((word,i) => <li key={word}><b><Pinyin text={word} show={readings}/></b><span>{tr(...active.meanings[i])}</span>
          {session?.last[i] && <small>{session.last[i]==="independent" ? tr("Disusun sendiri","Built independently","獨立完成") :
            session.last[i]==="transferred" ? tr("Kalimat baru disusun sendiri","New sentence built independently","獨立完成新句子") : tr("Disusun dengan bantuan","Built with help","在提示下完成")}</small>}</li>)}</ul>
        <button type="button" className="eg-replay mg-replay" onClick={() => setWon(false)}>↻ {tr("Main lagi", "Play again", "再玩一次")}</button>
      </div>
    </div> : grade === 1 || grade === 2 || grade === 3
      ? <MandarinJuniorGame grade={grade} mission={active} readings={readings} onComplete={finish}/>
      : <MandarinSeniorGame grade={grade} mission={active} plays={session?.plays} readings={readings} onComplete={finish}/> :
      <><p className="eg-guide">{tr(...descriptions[grade])}</p><div className="eg-grid">
        {games.map((m,index) => {
          const locked = trial && index > 0;
          const played = !!completed["game" + m.id];
          const latest = sentenceSessions?.["game"+m.id]?.last;
          const watched = !!completed["video" + m.id];
          return <button type="button" key={m.id} id={cardId(m.id)} className={"eg-card mg-card " + (index ? "eg-small" : "eg-feature")}
            onClick={() => locked ? onSubscribe?.() : setActive(m)}>
            <span className="eg-art" aria-hidden="true"><Picture mission={m}/></span>
            <span className="eg-card-copy"><strong className="eg-card-title">{tr(...m.title)}</strong>
              <span className="eg-words mg-vocab">{m.words.map((word,i) => <span key={word}>{i > 0 && " · "}<Pinyin text={word} show={readings}/></span>)}</span>
              {(played || watched) && <span className="eg-history">{played ? "✓ " + tr("Selesai", "Completed", "已完成") : tr("Pernah ditonton", "Watched before", "以前看過")}</span>}
              {latest && <small>{tr("Pola diselesaikan sendiri pada sesi terakhir","Patterns solved independently last time","上次獨立完成的句型")} · {latest.filter(outcome=>outcome!=="assisted").length}/{latest.length}</small>}
              <span className={"eg-play" + (locked ? " eg-locked" : "")}><span aria-hidden="true">{locked ? "🔒" : "▶"}</span>
                {locked ? tr("Berlangganan", "Subscribe", "訂閱") : played ? tr("Main lagi", "Play again", "再玩一次") : tr("Main", "Play", "開始玩")}
              </span>
            </span>
          </button>;
        })}
      </div></>}
  </section>;
}

import { useReadingPreference } from "./ReadingPreference";
import { useEffect, useRef, useState } from "react";
import { useBahasa } from "../i18n";
import { planRace, scoreRound, translate, type Round } from "../lib/bibi";
import type { Huruf, Soal } from "../types";
import Ikon from "./Ikon";
import Lebah from "./Lebah";
import { PinyinSwitch } from "./Pinyin";
import BibiQuestion, { Explanation } from "./BibiQuestion";

function Track({ you, bibi, finished }: { you: number; bibi: number; finished: boolean }) {
  const { bahasa } = useBahasa();
  const tr = translate(bahasa);
  const max = finished ? Math.max(you, bibi, 1) : 15;
  return <div className="bee-track">
    {[you,bibi].map((score,i) => (
      <div className="bee-lane" key={i}>
        <strong>{i ? "Bibi" : tr("Kamu","You","你")}</strong>
        <div>
          <div className="bee-trail" style={{ width: score / max * 100 + "%" }}>
            {i ? <Lebah ukuran={42} /> :
              <svg width="38" height="38" viewBox="0 0 40 40" aria-hidden="true">
                <path d="M2 4 38 17 6 35 11 20Z" fill="#fcfdff" stroke="#1552bd" strokeLinejoin="round" strokeWidth="2.6"/>
                <path d="M11 20 38 17 11 25Z" fill="#72bdff" stroke="#1552bd" strokeWidth="2"/>
              </svg>}
          </div>
        </div>
        <b>{score}</b>
      </div>
    ))}
  </div>;
}

function Clock({start, duration}: {start: number; duration: number}) {
  const { bahasa } = useBahasa();
  const tr = translate(bahasa);
  const [left, setLeft] = useState(duration);
  useEffect(() => {
    const timer = window.setInterval(() => {
      const remaining = Math.max(0, duration - (performance.now() - start));
      setLeft(remaining);
      if (!remaining) window.clearInterval(timer);
    }, 100);
    return () => window.clearInterval(timer);
  }, [start, duration]);
  return <div className="bee-clock">
    <span>{left ? tr("Bibi berpikir", "Bibi is thinking", "Bibi 思考中") : tr("Bibi sudah jawab. Tenang saja!", "Bibi answered. Take your time!", "Bibi 答完了。慢慢來！")}</span>
    <div><div style={{width: left / duration * 100 + "%"}} /></div>
    <b>{Math.ceil(left / 1000)}s</b>
  </div>;
}

type Result = ReturnType<typeof scoreRound>;

export default function BibiRace({ pool }: { pool: Soal[] }) {
  const { bahasa } = useBahasa();
  const tr = translate(bahasa);
  const [level, setLevel] = useState(0);
  const {shown: pinyin, toggle: togglePinyin} = useReadingPreference();
  const [rounds, setRounds] = useState<Round[]>([]);
  const [results, setResults] = useState<Result[]>([]);
  const [i, setIndex] = useState(0);
  const [start, setStart] = useState(0);
  const area = useRef<HTMLDivElement>(null);
  const you = results.reduce((n,r) => n + r.you, 0);
  const bibi = results.reduce((n,r) => n + r.bibi, 0);
  const current = rounds[i], result = results[i];
  const finished = rounds.length > 0 && !current;
  const chinese = pool[0].mapel === "zh";

  function next(index: number) {
    setIndex(index);
    setStart(performance.now());
    if (area.current) area.current.scrollTop = 0;
  }
  function begin() {
    setRounds(planRace(pool, level));
    setResults([]);
    next(0);
  }
  function answer(pick: Huruf) {
    const scored = scoreRound(current, pick, performance.now() - start);
    setResults(prev => prev.length === i ? [...prev, scored] : prev);
  }
  const again = tr("Lomba lagi","Rematch","再比一次");
  return <>
    <div className="bee-scroll bee-race" ref={area}>
      <Track you={you} bibi={bibi} finished={finished} />
      {!rounds.length ? (
        <div className="race-lobby">
          <h3>{tr("Siap lepas landas?", "Ready for takeoff?", "準備起飛了嗎？")}</h3>
          <p>{tr("Ada 5 soal. Jawaban benar dapat 2 poin. Kalau sama-sama benar, yang tercepat dapat 1 poin lagi!",
            "Five questions. Each correct answer earns 2 points. When both are right, the faster player gets 1 extra point.",
            "共五題，答對得兩分。雙方都答對時，先答對的人多得一分。")}</p>
          <fieldset>
            <legend>{tr("Pilih kecepatan Bibi","Choose Bibi’s pace","選擇 Bibi 的速度")}</legend>
            <div className="bee-levels">
              {[tr("Santai","Easy","輕鬆"),tr("Sedang","Steady","穩健"),tr("Cepat","Fast","快速")].map((name,n) =>
                <button key={n} type="button" aria-pressed={level === n} onClick={() => setLevel(n)}>
                  <span aria-hidden="true">{["🌱","🌤️","⚡"][n]}</span>{name}
                </button>)}
            </div>
          </fieldset>
          <p>{tr("Cuma Bibi yang dikejar waktu. Kamu santai saja, hatimu tidak berkurang.", "Only Bibi has a timer. Take as long as you need. Your hearts are safe.", "只有 Bibi 要計時。你可以慢慢想，也不會扣愛心。")}</p>
          {chinese && <p>{tr("Cara bacanya muncul setelah kamu menjawab, ya.","After you answer, you can see how to pronounce the words.","作答後可查看詞語的讀音。")}</p>}
        </div>
      ) : finished ? (
        <div className="race-lobby">
          <h3 role="status">{you > bibi ? tr("🏆 Kamu menang!", "🏆 You won!", "🏆 你贏了！")
            : you === bibi ? tr("🤝 Seri!", "🤝 It’s a tie!", "🤝 平手！") : tr("Kali ini Bibi yang menang!", "Bibi won this time!", "這次 Bibi 贏了！")}</h3>
          <p>{results.filter(r => r.you).length} / {rounds.length} {tr("benar", "correct", "題答對")} · {tr("Ketuk untuk meninjau", "Tap a round to review", "點選題目複習")}</p>
          {chinese && <PinyinSwitch active={pinyin} toggle={togglePinyin} />}
          {results.map((r,n) => <details key={n}>
            <summary>{r.you ? "✅" : "📝"} {tr("Soal","Round","題目")} {n+1} · +{r.you} / Bibi +{r.bibi}</summary>
            <BibiQuestion q={rounds[n].q} pick={r.pick} choose={() => {}} pinyin={pinyin} />
            <Explanation q={rounds[n].q} pinyin={pinyin} />
          </details>)}
          <button type="button" className="bee-link" onClick={() => { setRounds([]); setResults([]); next(0); }}>
            {tr("Ganti kecepatan", "Change pace", "更換速度")}
          </button>
        </div>
      ) : <>
        <div className="bee-row">
          <strong>{tr("Soal","Round","題目")} {i + 1} / {rounds.length}</strong>
          {chinese && result && <PinyinSwitch active={pinyin} toggle={togglePinyin} />}
        </div>
        {result ? <div role="status" className="bee-tally">
          {tr("Kamu","You","你")} {result.pick} +{result.you} · Bibi {current.bot} +{result.bibi}
        </div> : <Clock key={i} start={start} duration={current.ms} />}
        <BibiQuestion q={current.q} pick={result?.pick} choose={answer} pinyin={!!result && pinyin} lookup={!!result} />
        {result && <div className={"bee-reveal" + (result.you ? " right" : "")}>
          <strong>{result.you ? tr("Benar!", "You got it!", "答對了！") : tr("Ayo lihat caranya", "Let’s work it out", "一起看看解法")}</strong>
          <Explanation q={current.q} pinyin={pinyin} />
        </div>}
      </>}
    </div>
    {(!current || result) && <div className="bee-foot">
      <button className="bee-main" type="button" onClick={current ? () => next(i + 1) : begin}>
        {finished ? again : !current ? tr("Mulai lomba", "Start race", "開始比賽")
          : i === rounds.length - 1 ? tr("Lihat hasil","See results","查看結果") : tr("Berikutnya","Next round","下一題")}
        <Ikon nama="maju" tebal={3} />
      </button>
    </div>}
  </>;
}

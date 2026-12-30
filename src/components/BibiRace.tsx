import { useReadingPreference } from "./ReadingPreference";
import { useEffect, useRef, useState } from "react";
import { MADU_GAME, MADU_SATU_BINTANG } from "../config/games";
import { useBahasa } from "../i18n";
import { needsPicture, planRace, scoreRound, translate, type Round } from "../lib/bibi";
import { tanggalLokal } from "../lib/jalur";
import { catatanGame, type HasilPermainan } from "../lib/permainan";
import { catatJawaban } from "../lib/progres";
import type { Huruf, Soal } from "../types";
import Ikon from "./Ikon";
import Lebah from "./Lebah";
import { Bintang, HasilGame, Percikan, useGame, useSesiGame } from "./Permainan";
import { PinyinSwitch } from "./Pinyin";
import CobaLagi from "./CobaLagi";
import BibiQuestion, { Explanation } from "./BibiQuestion";

type Result = ReturnType<typeof scoreRound> & { helped: boolean };

function Track({ you, bibi, finished, last }: { you: number; bibi: number; finished: boolean; last?: Result }) {
  const { bahasa } = useBahasa();
  const tr = translate(bahasa);
  const max = finished ? Math.max(you, bibi, 1) : 15;
  return <div className="bee-track lebar">
    {[you,bibi].map((score,i) => {
      const gain = last ? i ? last.bibi : last.you : 0;
      return <div className="bee-lane" key={i}>
        <strong>{i ? "Bibi" : tr("Kamu","You","你")}</strong>
        <div>
          <div className="bee-trail" style={{ width: score / max * 100 + "%" }}>
            {i ? <Lebah ukuran={42} /> :
              <svg width="38" height="38" viewBox="0 0 40 40" aria-hidden="true">
                <path d="M2 4 38 17 6 35 11 20Z" fill="#fcfdff" stroke="#1552bd" strokeLinejoin="round" strokeWidth="2.6"/>
                <path d="M11 20 38 17 11 25Z" fill="#72bdff" stroke="#1552bd" strokeWidth="2"/>
              </svg>}
            {gain > 0 && <em className="bee-gain" key={score} aria-hidden="true">+{gain}</em>}
          </div>
        </div>
        <b>{score}</b>
      </div>;
    })}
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

/** Remembered while the page is open, so a rematch starts with other questions. */
const played = new Set<string>();

export default function BibiRace({ pool }: { pool: Soal[] }) {
  const { bahasa } = useBahasa();
  const tr = translate(bahasa);
  const { progress, update, unit, lewat, onJawab } = useGame();
  const { mulai, selesai, badge } = useSesiGame("race");
  const key = unit?.id ?? pool[0].topik.id;
  const record = catatanGame(progress, "race", key);
  const [level, setLevel] = useState(Math.min(2, record.bintang));
  const {shown: pinyin, toggle: togglePinyin} = useReadingPreference();
  const [rounds, setRounds] = useState<Round[]>([]);
  const [results, setResults] = useState<Result[]>([]);
  const [i, setIndex] = useState(0);
  const [start, setStart] = useState(0);
  const [helped, setHelped] = useState(false);
  const [outcome, setOutcome] = useState<HasilPermainan>();
  // "Try the missed ones": the same questions again, without Bibi or a clock.
  const [missed, setMissed] = useState<Soal[]>([]);
  const [retry, setRetry] = useState(false);
  const area = useRef<HTMLDivElement>(null);
  const you = results.reduce((n,r) => n + r.you, 0);
  const bibi = results.reduce((n,r) => n + r.bibi, 0);
  const right = results.filter(r => r.you).length;
  const current = rounds[i], result = results[i];
  const chinese = pool[0].mapel === "zh";

  function next(index: number) {
    setIndex(index);
    setHelped(false);
    setStart(performance.now());
    if (area.current) area.current.scrollTop = 0;
  }
  function begin() {
    const today = tanggalLokal();
    const recent = (q: Soal) => played.has(q.id) || progress.review?.[q.id]?.day === today;
    const plan = planRace(pool, level, recent, lewat.flatMap(u => u.soal));
    plan.forEach(r => played.add(r.source.id));
    mulai();
    setRounds(plan);
    setResults([]);
    setMissed([]);
    setRetry(false);
    setOutcome(undefined);
    next(0);
  }
  function answer(pick: Huruf) {
    if (result) return;
    setResults([...results, { ...scoreRound(current, pick, performance.now() - start, helped), helped }]);
    const { source, asal } = current, correct = asal[pick] === source.kunci;
    update(p => catatJawaban(p, source, correct, "ulang", ""));
    onJawab?.(source, asal[pick], correct);
  }
  function finish() {
    const won = you > bibi;
    setMissed(rounds.filter((_, n) => !results[n].you).map(r => r.source));
    setOutcome(selesai({
      kunci: key, benar: right, dijawab: rounds.length, nilai: you, menang: won,
      // Stars show the fastest pace the child has beaten.
      bintang: won ? level + 1 : 0,
      madu: (right >= 3 ? MADU_GAME.race.main : MADU_SATU_BINTANG) + (won ? MADU_GAME.race.menang! : 0),
    }));
    setIndex(rounds.length);
  }
  const paces = [tr("Santai","Easy","輕鬆"),tr("Sedang","Steady","穩健"),tr("Cepat","Fast","快速")];
  const best = tr(`${Math.max(you, record.terbaik)} langkah`, `${Math.max(you, record.terbaik)} steps`, `前進 ${Math.max(you, record.terbaik)} 步`)
    + (record.menang ? tr(`, ${record.menang} kali menang`, `, ${record.menang} ${record.menang === 1 ? "win" : "wins"}`, `，贏了 ${record.menang} 次`) : "");

  if (retry) return <CobaLagi soal={missed} onSelesai={left => { setMissed(left); setRetry(false); }} />;

  if (outcome) {
    const again = { label: tr("Main lagi","Play again","再玩一次"), onClick: begin };
    const pace = { label: tr("Ganti kecepatan", "Change pace", "更換速度"), onClick: () => { setOutcome(undefined); setRounds([]); setResults([]); setLevel(Math.min(2, record.bintang)); } };
    return <HasilGame hasil={outcome} badge={badge} terbaik={best}
      gambar={<Track you={you} bibi={bibi} finished />}
      judul={you > bibi ? tr("Kamu menang!", "You won!", "你贏了！") : you === bibi ? tr("Seri!", "It’s a tie!", "平手！") : tr("Kali ini Bibi yang menang!", "Bibi won this time!", "這次 Bibi 贏了！")}
      isi={tr(`${right} dari ${rounds.length} jawabanmu benar.`, `You answered ${right} of ${rounds.length} correctly.`, `${rounds.length} 題中答對 ${right} 題。`) + " "
        + (you > bibi && level < 2 ? tr("Berikutnya, coba kecepatan yang lebih tinggi!", "Next time, try a faster pace!", "下次試試更快的速度吧！") : "")}
      utama={missed.length ? { label: tr("Coba yang salah","Try the missed ones","再試答錯的題目"), onClick: () => setRetry(true) } : again}
      kedua={missed.length ? again : pace}>
      {chinese && <PinyinSwitch active={pinyin} toggle={togglePinyin} />}
      <div className="race-lobby">
        <p>{tr("Ketuk soal untuk melihat caranya.", "Tap a question to see how it works.", "點題目查看解法。")}</p>
        {results.map((r,n) => <details key={n}>
          <summary>{r.you ? "✅" : "📝"} {tr("Soal","Question","題目")} {n+1}</summary>
          <BibiQuestion q={rounds[n].q} pick={r.pick} choose={() => {}} pinyin={pinyin} />
          <Explanation q={rounds[n].q} pinyin={pinyin} />
        </details>)}
      </div>
    </HasilGame>;
  }

  if (!current) return <>
    <div className="bee-scroll bee-race" ref={area}>
      <Track you={0} bibi={0} finished={false} />
      <div className="race-lobby">
        <h3>{tr("Siap lepas landas?", "Ready for takeoff?", "準備起飛了嗎？")}</h3>
        <p>{tr("Ada 5 soal. Jawaban benar membuatmu maju 2 langkah. Kalau Bibi juga benar, yang tercepat maju 1 langkah lagi!",
          "Five questions. A correct answer moves you 2 steps. If Bibi is right too, the faster one moves 1 more step!",
          "共五題，答對前進 2 步。如果 Bibi 也答對，比較快的人再前進 1 步！")}</p>
        <fieldset>
          <legend>{tr("Pilih kecepatan Bibi","Choose Bibi’s pace","選擇 Bibi 的速度")}</legend>
          <div className="bee-levels">
            {paces.map((name,n) =>
              <button key={n} type="button" aria-pressed={level === n} onClick={() => setLevel(n)}>
                <span aria-hidden="true">{["🌱","🌤️","⚡"][n]}</span>{name}
                {record.bintang > n && <span className="sr-only"> · {tr("sudah menang", "already beaten", "已經贏過")}</span>}
              </button>)}
          </div>
        </fieldset>
        {record.main > 0 && <p><Bintang jumlah={record.bintang} /> {tr("Terbaik: ", "Best: ", "最佳：")}{best}</p>}
        <p>{tr("Cuma Bibi yang dikejar waktu. Kamu santai saja, hatimu tidak berkurang.", "Only Bibi has a timer. Take as long as you need. Your hearts are safe.", "只有 Bibi 要計時。你可以慢慢想，也不會扣愛心。")}</p>
        {chinese && <p>{tr("Cara bacanya muncul setelah kamu menjawab, ya.","After you answer, you can see how to pronounce the words.","作答後可查看詞語的讀音。")}</p>}
      </div>
    </div>
    <div className="bee-foot"><button className="bee-main" type="button" onClick={begin}>{tr("Mulai lomba", "Start race", "開始比賽")}<Ikon nama="maju" tebal={3} /></button></div>
  </>;

  const visual = current.q.teks[bahasa].visual ?? current.q.visual;
  const essential = needsPicture(current.q);
  const story = !result ? "" : result.you && result.bibi
    ? result.you > result.bibi ? tr(`Kamu maju ${result.you} langkah. Kamu lebih cepat dari Bibi!`, `You move ${result.you} steps. You were faster than Bibi!`, `你前進 ${result.you} 步，比 Bibi 還快！`)
      : result.bibi > result.you ? tr(`Kamu maju ${result.you} langkah. Bibi lebih cepat, jadi maju ${result.bibi}.`, `You move ${result.you} steps. Bibi was faster and moves ${result.bibi}.`, `你前進 ${result.you} 步。Bibi 比較快，前進 ${result.bibi} 步。`)
      : tr(`Kamu dan Bibi sama-sama maju ${result.you} langkah.`, `You and Bibi both move ${result.you} steps.`, `你和 Bibi 都前進 ${result.you} 步。`)
    : result.you ? tr(`Kamu maju ${result.you} langkah. Bibi salah, jadi diam di tempat.`, `You move ${result.you} steps. Bibi got it wrong and stays put.`, `你前進 ${result.you} 步。Bibi 答錯了，留在原地。`)
    : result.bibi ? tr(`Bibi maju ${result.bibi} langkah. Kejar di soal berikutnya, ya!`, `Bibi moves ${result.bibi} steps. Catch up on the next one!`, `Bibi 前進 ${result.bibi} 步。下一題追上去吧！`)
    : tr("Belum ada yang maju. Yuk, lanjut!", "Nobody moves this time. Let’s go on!", "這次都沒有前進，繼續吧！");
  return <>
    <div className="bee-scroll bee-race" ref={area}>
      <Track you={you} bibi={bibi} finished={false} last={result} />
      <div className="bee-row">
        <strong>{tr("Soal","Question","題目")} {i + 1} / {rounds.length}</strong>
        {chinese && result && <PinyinSwitch active={pinyin} toggle={togglePinyin} />}
      </div>
      {result ? <div role="status" className="bee-tally">{story}{result.you > 0 && <Percikan />}</div> : <Clock key={"clock" + i} start={start} duration={current.ms} />}
      <div key={i}><BibiQuestion q={current.q} pick={result?.pick} choose={answer} pinyin={!!result && pinyin} lookup={!!result} picture={essential || helped} /></div>
      {!result && visual && !essential && !helped && <button type="button" className="bee-assist" onClick={() => setHelped(true)}>
        <Ikon nama="mata" tebal={2.6} /><span>{tr("Minta gambar bantu", "Ask for a helping picture", "看圖提示")}
          <small>{tr("Langkah ekstra untuk yang tercepat jadi hilang", "You give up the extra step for being fastest", "會失去最快的額外一步")}</small></span>
      </button>}
      {result && <div className={"bee-reveal" + (result.you ? " right" : "")}>
        <strong>{result.you ? tr("Benar!", "You got it!", "答對了！") : tr("Ayo lihat caranya", "Let’s work it out", "一起看看解法")}</strong>
        <Explanation q={current.q} pinyin={pinyin} />
      </div>}
    </div>
    {result && <div className="bee-foot">
      <button className="bee-main" type="button" onClick={() => i === rounds.length - 1 ? finish() : next(i + 1)}>
        {i === rounds.length - 1 ? tr("Lihat hasil","See results","查看結果") : tr("Berikutnya","Next question","下一題")}
        <Ikon nama="maju" tebal={3} />
      </button>
    </div>}
  </>;
}

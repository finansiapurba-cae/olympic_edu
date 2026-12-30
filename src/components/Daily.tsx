import { useReadingPreference } from "./ReadingPreference";
import { LoadPanel } from "./Recovery";
import { useResource } from "../lib/loading";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { muatSoal } from "../data/bank";
import { useBahasa } from "../i18n";
import { translate } from "../lib/bibi";
import { pickReview, started, unlocked } from "../lib/garden";
import { RUMPUN, mapelRumpun, rumpunDari } from "../lib/mapel";
import { selangSeling } from "../lib/util";
import { MADU_KEBUN, jawabKebun, sisaMadu } from "../lib/misi";
import { gradeOneMathOrder, susunJalur, tanggalLokal } from "../lib/jalur";
import { acakPilihan, angkaDari, badgeSejak, bintangDari, hurufLayar } from "../lib/permainan";
import type { Kelas, Soal } from "../types";
import BibiQuestion, { Explanation } from "./BibiQuestion";
import Bunga from "./Bunga";
import CobaLagi from "./CobaLagi";
import Lebah from "./Lebah";
import { HasilGame, Percikan, useGame } from "./Permainan";
import { PinyinSwitch, readingAllowed } from "./Pinyin";
import { stopSpeaking } from "./Suara";

/** The flower of the day. It drinks after every answer and blooms after the sixth. */
function Taman({ grade, siram, basah, mekar = 0 }: { grade: Kelas; siram: number; basah: boolean; mekar?: number }) {
  const tr = translate(useBahasa().bahasa);
  return <div className={"taman-harian" + (basah ? " basah" : "") + (siram === 6 ? " mekar" : "")} role="img"
    aria-label={siram === 6 ? tr("Bungamu sudah mekar", "Your flower has bloomed", "你的花開了") : tr(`Bungamu sudah disiram ${siram} dari 6 kali`, `Your flower has been watered ${siram} of 6 times`, `你的花已經澆了 ${siram} 次，共 6 次`)}>
    {Array.from({ length: Math.min(mekar, 8) }, (_, i) => <span className="bunga-lama" key={i} style={{ left: [6, 88, 17, 77, 27, 67, 1, 94][i] + "%", bottom: [4, 6, 15, 17, 3, 5, 20, 22][i] + "%" }}><Bunga nomor={i + 1} selesai={6} total={6} /></span>)}
    <span className="bunga-hari" key={siram}><Bunga nomor={grade} selesai={siram} total={6} /></span>
    <span className="penyiram"><Lebah ukuran={64} /><i /><i /><i /><i /></span>
  </div>;
}

export default function Daily({limit}: {limit?:number}) {
  const { t, bahasa } = useBahasa();
  const tr = translate(bahasa);
  const {grade, subject, progress, update, onJawab, buka} = useGame();
  const [day] = useState(()=>tanggalLokal());
  const {shown: pinyin, toggle: togglePinyin} = useReadingPreference();
  const session = progress.daily?.[grade];
  const picks = session?.day === day ? session.picks : [];
  const [i,setIndex] = useState(picks.length);
  const [initial] = useState(progress);
  const [retry,setRetry] = useState<Soal[]>();
  const [missed,setMissed] = useState<Soal[]>();
  const fresh = useRef(false);
  const loadCards = useCallback(async () => {
    const saved = initial.daily?.[grade];
    // Every subject is loaded, so a garden begun today still opens whatever the child has started since.
    const groups = await Promise.all(RUMPUN.map(async group => ({
      group, subjects: await Promise.all(mapelRumpun(group).map(async name => ({
        name, pool: unlocked(susunJalur(grade, await muatSoal(grade, name), gradeOneMathOrder(initial)), initial, limit),
      }))),
    })));
    if (saved?.day !== day) {
      // Only subjects the child has begun, and always the one on screen.
      const known = groups.map(({group, subjects}) => subjects.filter(s => started(initial, grade, s.name) || (group === rumpunDari(subject) && s.name === subject)))
        .filter(list => list.length).map(list => selangSeling(list.map(s => s.pool)));
      const picked = pickReview(initial, day, known);
      if (!picked.length) throw new Error("Empty review");
      return picked;
    }
    const available = new Map(groups.flatMap(g => g.subjects.flatMap(s => s.pool)).map(q => [q.id, q]));
    const questions = saved.ids.map(id => available.get(id));
    if (questions.length !== 6 || questions.some(q => !q)) throw new Error("Review questions unavailable");
    return questions as Soal[];
  }, [initial, grade, limit, day, subject]);
  const { value: cards, error, retry: reload } = useResource(loadCards);
  // Shuffled the same way all day. Saved answers keep the letters of the question bank.
  const shuffled = useMemo(() => cards?.map(q => acakPilihan(q, angkaDari(day + q.id))), [cards, day]);
  useEffect(() => stopSpeaking, []);
  if (!cards || !shuffled) return <LoadPanel error={error} retry={reload} />;
  const next = (n:number) => {stopSpeaking();setIndex(n);};

  if (retry) return <CobaLagi soal={retry} onSelesai={left => { setMissed(left); setRetry(undefined); }}/>;
  const card = shuffled[i];
  if (!card) {
    const score = picks.filter((h,n)=>h===cards[n].kunci).length;
    const wrong = missed ?? cards.filter((q,n) => picks[n]!==q.kunci);
    const after = sisaMadu(progress);
    const blooms = session?.blooms ?? 1;
    const best = tr(`${blooms} bunga tumbuh di kebunmu`, `${blooms} ${blooms===1 ? "flower" : "flowers"} grown in your garden`, `花園裡種出 ${blooms} 朵花`);
    return <HasilGame badge={badgeSejak(initial.badge, progress)} terbaik={best}
      hasil={{madu:MADU_KEBUN, penuh:false, sebelum:fresh.current ? Math.max(0,after-MADU_KEBUN) : after, sesudah:after, terbaik:blooms, rekor:false, bintang:bintangDari(score,6), bintangTerbaik:3}}
      gambar={<Taman grade={grade} siram={6} basah={false} mekar={blooms-1}/>}
      judul={tr("Bunga hari ini mekar!","Today’s flower bloomed!","今天的花開了！")}
      isi={tr(`${score} dari 6 jawabanmu benar. Besok ada benih baru!`,`You answered ${score} of 6 correctly. There is a new seed tomorrow!`,`6 題中答對 ${score} 題。明天還有新的種子！`)}
      utama={wrong.length ? {label:tr("Coba yang salah","Try the missed ones","再試答錯的題目"), onClick:()=>setRetry(wrong)}
        : {label:tr("Lihat permainan lain","See the other games","看看其他遊戲"), onClick:()=>buka("hub")}}
      kedua={{label:tr("Tinjau jawaban","Review answers","查看答案"), onClick:()=>next(0)}}/>;
  }
  const q = card.soal;
  const pick = hurufLayar(card, picks[i]);
  const hints = readingAllowed(q, bahasa, !!pick);
  return <>
    <div className="bee-scroll garden-quiz" key={i}>
      <Taman grade={grade} siram={Math.max(picks.length, i)} basah={!!pick && i===picks.length-1}/>
      <div className="bee-row"><strong>{t.mapelTab[q.mapel ?? "mtk"]} · {i+1}/6</strong>
        {hints && <PinyinSwitch active={pinyin} toggle={togglePinyin}/>}
      </div>
      {i===0 && !pick && <p>{tr("Jawab enam soal buat menyiram bunga. Hatimu aman, kok.","Water a flower with six answers. No hearts lost.","答六題就能澆花，不扣愛心。")}</p>}
      <div className="coba-soal"><BibiQuestion q={q} pick={pick} pinyin={hints && pinyin}
        choose={h=>{ if(pick) return; const chosen=card.asal[h]; fresh.current=true; update(p=>jawabKebun(p,grade,day,cards,i,chosen)); onJawab?.(cards[i],chosen,h===q.kunci); }}/>
        {pick===q.kunci && i===picks.length-1 && <Percikan/>}</div>
      {pick && <div role="status" className={"bee-reveal" + (pick===q.kunci ? " right" : "")}>
        <strong>{pick===q.kunci ? tr("Benar! Bungamu segar!","Nice work! Your flower loves it!","答對了！花兒喝飽了！") : tr("Bungamu tetap disiram. Coba lihat lagi","Your flower still gets water. Let’s look again","花還是澆到水了。再看一次吧")}</strong>
        <Explanation q={q} pinyin={pinyin}/>
      </div>}
    </div>
    {pick && <div className="bee-foot"><button className="bee-main" onClick={()=>next(i+1)}>
      {i===5 ? tr("Lihat bunga","See your flower","看看花朵") : tr("Lanjut","Next","下一題")} →
    </button></div>}
  </>;
}

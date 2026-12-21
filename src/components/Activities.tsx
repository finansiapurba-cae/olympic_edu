import { lazy, Suspense, useRef, useState } from "react";
import { useBahasa } from "../i18n";
import { translate } from "../lib/bibi";
import { tanggalLokal } from "../lib/jalur";
import type { Kelas, Mapel, Progres } from "../types";
import Bunga from "./Bunga";
import Ikon from "./Ikon";
import Lebah from "./Lebah";
import "./Activities.css";

const Daily = lazy(() => import("./Daily"));
const Discover = lazy(() => import("./Discover"));

export type ActivityProps = {
  grade: Kelas;
  progress: Progres;
  update: (fn: (p: Progres) => Progres) => void;
};

export default function Activities({subject,limit,...props}: ActivityProps & {subject:Mapel; limit?: number}) {
  const {t,bahasa} = useBahasa();
  const tr = translate(bahasa);
  const modal = useRef<HTMLDialogElement>(null);
  const [activity,setActivity] = useState<"daily" | "find" | "grow" | null>(null);
  const daily = props.progress.daily?.[props.grade];
  const count = daily?.day === tanggalLokal() ? daily.picks.length : 0;
  const titles = {
    daily:tr("Kebun Harian","Daily Garden","每日花園"),
    find:tr("Cari kesalahan Bibi","Find Bibi’s Mistake","找出 Bibi 的錯誤"),
    grow:tr("Kebun Hanzi","Character Garden","漢字花園"),
  };
  const second = subject==="zh" ? "grow" : "find";
  const open = (id: keyof typeof titles) => {
    setActivity(id);
    modal.current?.showModal();
  };
  return <>
    <div className="activities">
      <button className="daily-link" onClick={()=>open("daily")}>
        <Bunga nomor={props.grade} selesai={count} total={6}/>
        <span>{titles.daily}<small>{count}/6 · {count===6 ? tr("Mekar!","In bloom!","開花了！") : tr("Semua pelajaran","All subjects","全科複習")}</small></span>
      </button>
      {subject!=="eng" && <button className="discovery-link" onClick={()=>open(second)}>
        {second==="grow" ? <b lang="zh-Hant" aria-hidden="true">字</b> : <Lebah ukuran={50}/>}
        <span>{titles[second]}<small>{second==="grow" ? tr("Gabungkan bagian","Combine parts","組合部件") : tr("Detektif angka","Number detective","數學偵探")}</small></span>
      </button>}
    </div>
    <dialog ref={modal} className="bibi activity" aria-label={activity ? titles[activity] : undefined}
      onClose={()=>{window.speechSynthesis?.cancel(); setActivity(null);}}>
      <header>
        {activity==="find" ? <Lebah ukuran={52}/> : <div className="bud"><Bunga nomor={props.grade} selesai={activity==="daily"?count:6} total={6}/></div>}
        <div><strong>{activity && titles[activity]}</strong><small>{t.jalurKelas(props.grade)}</small></div>
        <button className="bibi-close" aria-label={t.tutupAkun} onClick={()=>modal.current?.close()}><Ikon nama="silang"/></button>
      </header>
      <Suspense fallback={<p className="p-5">{t.jalurMemuat}</p>}>
        {activity==="daily" ? <Daily {...props} limit={limit}/> : activity && <Discover {...props} mode={activity}/>}
      </Suspense>
    </dialog>
  </>;
}

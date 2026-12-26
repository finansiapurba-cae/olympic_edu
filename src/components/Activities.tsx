import { lazy, Suspense, useEffect, useRef } from "react";
import { useBahasa } from "../i18n";
import { translate } from "../lib/bibi";
import { sisaMadu } from "../lib/misi";
import { HIASAN, rumahDari } from "../lib/rumah";
import { isSains } from "../lib/mapel";
import type { Huruf, Kelas, Mapel, Progres, Soal } from "../types";
import Bunga from "./Bunga";
import Ikon from "./Ikon";
import GambarHiasan from "./GambarHiasan";
import Lebah from "./Lebah";
import "./Activities.css";

const Daily = lazy(() => import("./Daily"));
const Discover = lazy(() => import("./Discover"));
const LabBibi = lazy(() => import("./LabBibi"));
const RumahBibi = lazy(() => import("./RumahBibi"));

export type Kegiatan = "daily" | "find" | "grow" | "home" | "lab";

export type ActivityProps = {
  grade: Kelas;
  progress: Progres;
  update: (fn: (p: Progres) => Progres) => void;
};

/** Tombol kegiatan di bawah peta. Kebun Harian dibuka dari Misi hari ini. */
export default function Activities({subject,progress,onOpen}: {subject:Mapel; progress:Progres; onOpen:(k:Kegiatan)=>void}) {
  const tr = translate(useBahasa().bahasa);
  const madu = sisaMadu(progress);
  const milik = rumahDari(progress).punya;
  const baru = HIASAN.some(h => !milik.includes(h.id) && h.harga <= madu);
  return <div className="activities">
    <button className="home-link" onClick={()=>onOpen("home")}>
      <GambarHiasan id="jamur"/>
      <span>{tr("Rumah Bibi","Bibi’s Home","Bibi 的家")}<small>{baru ? tr("Ada hiasan baru!","Something new to get!","有新裝飾可以換！") : tr("Hias dengan madu","Decorate with honey","用蜂蜜佈置")}</small></span>
    </button>
    {isSains(subject) ? <button className="discovery-link" onClick={()=>onOpen("lab")}>
      <b aria-hidden="true">🧪</b>
      <span>{tr("Lab Bibi","Bibi’s Lab","Bibi 的實驗室")}<small>{tr("Tebak lalu uji","Guess, then test","先猜再試")}</small></span>
    </button> : subject!=="eng" && <button className="discovery-link" onClick={()=>onOpen(subject==="zh" ? "grow" : "find")}>
      {subject==="zh" ? <b lang="zh-Hant" aria-hidden="true">字</b> : <Lebah ukuran={50}/>}
      <span>{subject==="zh" ? tr("Kebun Hanzi","Character Garden","漢字花園") : tr("Cari kesalahan Bibi","Find Bibi’s Mistake","找出 Bibi 的錯誤")}
        <small>{subject==="zh" ? tr("Gabungkan bagian","Combine parts","組合部件") : tr("Detektif angka","Number detective","數學偵探")}</small></span>
    </button>}
  </div>;
}

export function ActivityDialog({activity,subject,onClose,limit,onJawab,...props}: ActivityProps & {
  activity: Kegiatan | null;
  subject: Mapel;
  onClose: () => void;
  limit?: number;
  onJawab?: (soal: Soal, pilihan: Huruf, benar: boolean) => void;
}) {
  const {t,bahasa} = useBahasa();
  const tr = translate(bahasa);
  const modal = useRef<HTMLDialogElement>(null);
  useEffect(()=>{ if (activity && !modal.current?.open) modal.current?.showModal(); },[activity]);
  const titles: Record<Kegiatan,string> = {
    daily:tr("Kebun Harian","Daily Garden","每日花園"),
    find:tr("Cari kesalahan Bibi","Find Bibi’s Mistake","找出 Bibi 的錯誤"),
    grow:tr("Kebun Hanzi","Character Garden","漢字花園"),
    lab:tr("Lab Bibi","Bibi’s Lab","Bibi 的實驗室"),
    home:tr("Rumah Bibi","Bibi’s Home","Bibi 的家"),
  };
  return <dialog ref={modal} className="bibi activity" aria-label={activity ? titles[activity] : undefined}
    onClose={()=>{window.speechSynthesis?.cancel(); onClose();}}>
    <header>
      {activity==="find" || activity==="home" || activity==="lab" ? <Lebah ukuran={52}/> : <div className="bud"><Bunga nomor={props.grade} selesai={6} total={6}/></div>}
      <div><strong>{activity && titles[activity]}</strong>{activity!=="home" && <small>{t.jalurKelas(props.grade)}{activity==="lab" && " · "+t.mapelTab[subject]}</small>}</div>
      <button className="bibi-close" aria-label={t.tutupAkun} onClick={()=>modal.current?.close()}><Ikon nama="silang"/></button>
    </header>
    <Suspense fallback={<p className="p-5">{t.jalurMemuat}</p>}>
      {activity==="daily" ? <Daily {...props} limit={limit} onJawab={onJawab}/> : activity==="home" ? <RumahBibi {...props}/>
        : activity==="lab" ? isSains(subject) && <LabBibi {...props} subject={subject}/>
        : activity && <Discover {...props} mode={activity}/>}
    </Suspense>
  </dialog>;
}

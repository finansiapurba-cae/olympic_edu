import { loadScreen } from "./Recovery";
import { useEffect, useRef } from "react";
import { useBahasa } from "../i18n";
import { translate } from "../lib/bibi";
import { kendaraanBaru, kendaraanDipakai } from "../lib/terbang";
import { isSains } from "../lib/mapel";
import { NAMA_GAME } from "../lib/permainan";
import type { Mapel, Progres, Teks3 } from "../types";
import Bunga from "./Bunga";
import Ikon from "./Ikon";
import { BibiNaik } from "./GambarTerbang";
import Lebah from "./Lebah";
import { useGame } from "./Permainan";
import "./Activities.css";
import "./Terbang.css";

const Daily = loadScreen(() => import("./Daily"));
const Discover = loadScreen(() => import("./Discover"));
const Detektif = loadScreen(() => import("./Detektif"));
const Race = loadScreen(() => import("./BibiRace"));
const Tantangan = loadScreen(() => import("./Tantangan"));
const LabBibi = loadScreen(() => import("./LabBibi"));
const Terbang = loadScreen(() => import("./Terbang"));
const RumahBibi = loadScreen(() => import("./RumahBibi"));

/** "hub" is the Permainan tab; everything else opens in the game window. */
export type Kegiatan = "daily" | "find" | "fly" | "grow" | "home" | "lab" | "race" | "try" | "hub";
export const KEBUN_HARIAN: Teks3 = {id:"Kebun Harian", en:"Daily Garden", zh:"每日花園"};
export const RUMAH_BIBI: Teks3 = {id:"Rumah Bibi", en:"Bibi’s Home", zh:"Bibi 的家"};

/** Tombol kegiatan di bawah peta. Kebun Harian dibuka dari Misi hari ini. */
export default function Activities({subject,progress,onOpen}: {subject:Mapel; progress:Progres; onOpen:(k:Kegiatan)=>void}) {
  const tr = translate(useBahasa().bahasa);
  const baru = kendaraanBaru(progress);
  return <div className="activities">
    <button className="terbang-link" onClick={()=>onOpen("fly")}>
      <BibiNaik naik={kendaraanDipakai(progress)}/>
      <span>{tr("Terbang ke Bulan","Fly to the Moon","飛向月球")}<small>{baru ? tr("Ada kendaraan baru!","A new ride to get!","有新坐騎可以換！") : tr("Kemudikan Bibi","Steer Bibi","駕駛 Bibi")}</small></span>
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

/** The window every game plays in. It fills the screen on phones and uses the width on a desktop. */
export function ActivityDialog({activity,onClose,limit}: {activity: Kegiatan | null; onClose: () => void; limit?: number}) {
  const {t,bahasa} = useBahasa();
  const {grade,subject,unit,progress,update} = useGame();
  const modal = useRef<HTMLDialogElement>(null);
  const open = !!activity && activity!=="hub";
  useEffect(()=>{
    if (open && !modal.current?.open) modal.current?.showModal();
    if (!open && modal.current?.open) modal.current.close();
  },[open]);
  const title = activity==="daily" ? KEBUN_HARIAN : activity==="home" ? RUMAH_BIBI : activity && activity!=="hub" ? NAMA_GAME[activity] : undefined;
  const topic = activity==="find" || activity==="fly" || activity==="race" || activity==="lab" || activity==="try" ? unit?.topik[0][bahasa] : undefined;
  return <dialog ref={modal} className="bibi activity main-game" aria-label={title?.[bahasa]} onKeyDown={event => event.stopPropagation()}
    onClose={()=>{window.speechSynthesis?.cancel(); onClose();}}>
    <header>
      {activity==="daily" || activity==="grow" ? <div className="bud"><Bunga nomor={grade} selesai={6} total={6}/></div> : <Lebah ukuran={52}/>}
      <div><strong>{title?.[bahasa]}</strong>{activity!=="home" && <small>{t.jalurKelas(grade)}{topic && " · "+topic}</small>}</div>
      <button type="button" className="bibi-close" aria-label={t.tutupAkun} onClick={()=>modal.current?.close()}><Ikon nama="silang" tebal={2.6}/></button>
    </header>
    {activity==="daily" ? <Daily limit={limit}/> : activity==="home" ? <RumahBibi progress={progress} update={update}/>
      : activity==="grow" ? <Discover/> : !unit ? null
      : activity==="find" ? <Detektif key={unit.id}/> : activity==="race" ? <Race key={unit.id} pool={unit.soal}/>
      : activity==="fly" ? <Terbang key={unit.id} pool={unit.soal}/>
      : activity==="try" ? <Tantangan key={unit.id}/> : activity==="lab" && isSains(subject) && <LabBibi key={unit.id}/>}
  </dialog>;
}

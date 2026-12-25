import { useState } from "react";
import { useBahasa } from "../i18n";
import { translate } from "../lib/bibi";
import "./PaperPicker.css";

export function usePaperIndex(key:string, count:number) {
  const [index,setIndex]=useState(()=>{
    try {
      const i=Number(localStorage.getItem(key));
      return Number.isInteger(i) && i>=0 && i<count ? i : 0;
    } catch {return 0;}
  });
  function select(i:number) {
    setIndex(i);
    try {localStorage.setItem(key,String(i));}
    catch { /* Keep the choice in memory when storage is disabled. */ }
  }
  return [index,select] as const;
}

export function PaperPicker({title,index,count,select}:{
  title:string; index:number; count:number; select:(index:number)=>void
}) {
  const {bahasa}=useBahasa();
  const tr=translate(bahasa);
  const label=tr("Tes","Test","試卷");
  return <div className="paper-picker" role="group" aria-label={title+" · "+tr("Pilih tes","Choose a test","選擇試卷")}>
    <div className="paper-picker-title">{label} {index+1} / {count}</div>
    {Array.from({length:count},(_,i)=><button key={i} type="button" onClick={()=>select(i)}
      aria-label={label+" "+(i+1)} aria-pressed={index===i}>{i+1}</button>)}
  </div>;
}

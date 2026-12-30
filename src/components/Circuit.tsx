import { useState } from "react";
import { useBahasa } from "../i18n";
import { translate } from "../lib/bibi";

/** A switch breaks the common return path. Neither branch bypasses a load. */
export const circuitModel = (advanced:boolean, index:number) =>
  (advanced ? ["series","parallel","meter","cell","coil"] as const : ["cell","lead","one","one","material"] as const)[index];

export default function Circuit({ model }: { model: ReturnType<typeof circuitModel> }) {
  const tr = translate(useBahasa().bahasa);
  const [closed, setClosed] = useState(false);
  const [branch, setBranch] = useState(true);
  const parallel = model === "parallel", coil = model === "coil";
  const [rubber,setRubber] = useState(true);
  const material=model==="material";
  const conducting=closed && !(material && rubber);
  const status = conducting ? coil ? tr("Klip menempel.", "The clip sticks.", "迴紋針被吸住了。")
    : parallel && !branch ? tr("Satu lampu menyala.", "One light stays on.", "還有一盞燈亮著。")
    : model === "one" ? tr("Lampu menyala.", "Light on.", "燈亮了。") :
      tr("Kedua lampu menyala.", "Both lights are on.", "兩盞燈都亮了。")
    : coil ? tr("Klip lepas.", "The clip drops.", "迴紋針掉下來了。") : tr("Lampu padam.", "Lights off.", "燈熄了。");
  const loop = parallel ? tr("Dua jalur.", "Two paths.", "兩條路徑。") : tr("Satu jalur.", "One path.", "一條路徑。");
  const lamp = (x:number,y:number,on=conducting) => <g transform={"translate("+x+" "+y+")"}>
    {on && <circle r="24" fill="#fde36b" stroke="none" opacity=".54"/>}
    <circle r="15" fill={on?"#ffdc42":"#fff"} stroke={on?"#b97000":"#456084"}/>
    <path d="M-9 -9 9 9 M-9 9 9 -9" strokeWidth="2.5"/>
  </g>;
  return <div className="oe-circuit">
    <svg viewBox="0 0 292 126" role="img" aria-label={loop+" "+status} fill="none" stroke="#244260" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M34 48V26H258V106H126M76 106H34V72"/>
      <path d="M14 48H54M23 72H45" strokeWidth="5"/>
      <path d="M9 33v10m-5 -5h10M5 78h9" strokeWidth="2.5"/>
      {model==="cell"&&<text x="46" y="64" fill="#173755" stroke="none" fontSize="13" fontWeight="800">1.5 V</text>}
      {model==="meter"&&<g><rect x="63" y="11" width="60" height="29" rx="7" fill="white" strokeWidth="2.5"/>
        <text x="93" y="30" textAnchor="middle" fill="#173755" stroke="none" fontSize="14" fontWeight="800">{closed?"2 A":"0 A"}</text></g>}
      {model==="lead"&&<path d="M258 44V90" stroke="#10856c" strokeWidth="8"/>}
      {material&&<g>
        <path d="M258 41V91" stroke={rubber?"#334155":"#c87334"} strokeWidth="13"/>
        {rubber && <path d="M254 50h8m-8 10h8m-8 10h8m-8 10h8" stroke="#90a5bf" strokeWidth="3"/>}
        <text x="242" y="70" textAnchor="end" fill="#173755" stroke="none" fontSize="14" fontWeight="800">{rubber?tr("Karet","Rubber","橡膠"):tr("Tembaga","Copper","銅")}</text>
      </g>}
      {parallel && <>
        <path d="M63 38V67H99M131 67H232V26" />
        <circle cx="63" cy="26" r="4" fill="#244260"/><path d="M63 26V38"/>
        <circle cx="232" cy="26" r="4" fill="#244260"/>
        <path d={branch ? "M99 67H131" : "M99 67L128 51"} stroke="#bd5a1e"/>
        {lamp(177,67,closed && branch)}
      </>}
      {coil ? <g>
        <rect x="95" y="18" width="96" height="16" rx="5" fill="#b5c3d3" strokeWidth="2"/>
        <path d="M95 26H191" stroke="#b5c3d3"/>
        {[0,1,2,3,4,5].map(i=><path key={i} d={'M'+(104+13*i)+' 11l7 30'} stroke="#b85823" strokeWidth="6"/>)}
        <path d="M0 0v14a6 6 0 0012 0V-2a4 4 0 00-8 0v14" transform={'translate(138 '+(closed?46:76)+')'} strokeWidth="2.5"/>
      </g> : model==="series" ? <>{lamp(111,26)}{lamp(190,26)}</> : lamp(parallel?177:146,26)}
      <path d={closed?"M76 106H126":"M76 106L118 84"} stroke="#bd5a1e" strokeWidth="6"/>
      {[76,126].map(x => <circle key={x} cx={x} cy="106" r="5" fill="#fff"/>)}
      <text x="189" y="94" textAnchor="middle" fill="#23456b" stroke="none" fontSize="13" fontWeight="800">{loop}</text>
    </svg>
    <div>
      <button type="button" aria-pressed={closed} onClick={()=>setClosed(!closed)}>{closed ? tr("Putuskan", "Disconnect", "斷開") : tr("Sambungkan", "Connect", "接通")}</button>
      {material && <button type="button" onClick={()=>setRubber(!rubber)}>{rubber ? tr("Coba tembaga","Try copper","試試銅") : tr("Coba karet","Try rubber","試試橡膠")}</button>}
      {parallel && <button type="button" aria-pressed={branch} onClick={()=>setBranch(!branch)}>{branch ? tr("Putus jalur 2","Open path 2","斷開路徑 2") : tr("Hubungkan jalur 2","Close path 2","接通路徑 2")}</button>}
      <span role="status">{status}
        {model==="cell"&&<span className="sr-only"> 1.5 V</span>}
        {model==="meter"&&<span className="sr-only">{closed?" 2 A":" 0 A"}</span>}
        {material&&<span className="sr-only">{rubber?tr(" Karet"," Rubber","橡膠"):tr(" Tembaga"," Copper","銅")}</span>}
      </span>
    </div>
  </div>;
}

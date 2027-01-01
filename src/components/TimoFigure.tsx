import { useState, type ReactNode } from "react";
import { useBahasa } from "../i18n";
import { translate } from "../lib/bibi";
import type { Soal } from "../types";
import "./Timo.css";

// The three papers use different layouts. Give each printed diagram its own
// coordinates. Markers belong to the scratch work, never to the score.
type Cube = [number, number, number]; // right, back, up
function Blocks({ cubes }: { cubes: Cube[] }) {
  return <g stroke="#163c64" strokeWidth="1.6" strokeLinejoin="round">
    {cubes.slice().sort(([x,y,z],[a,b,c]) => b-y || z-c || x-a).map(([x,y,z],i) =>
      <g key={i} transform={"translate("+(30*x+10*y)+" "+(-30*z-10*y)+")"}>
        <path d="M0 0l10 -10h30l-10 10Z" fill="#e8f8ff"/>
        <path d="M30 0l10 -10v30l-10 10Z" fill="#679ed1"/>
        <path d="M0 0h30v30H0Z" fill="#bde7ff"/>
      </g>)}
  </g>;
}
const range = (n:number) => Array.from({length:n}, (_,i)=>i);
function GridPattern({ stars }: { stars:boolean }) {
  return <>{[1,3,5].map((size,k) => <g key={k} transform={"translate("+[14,67,174][k]+" "+(135-24*size)+")"}>
    {range(size*size).map(i=>{
      const x=i%size, y=Math.floor(i/size);
      const marked=stars ? !k || (y===size-1 ? x!==k : x===k) : x>=y;
      return <g key={i} transform={"translate("+24*x+" "+24*y+")"}>
        <rect width="24" height="24" stroke="#45769d" fill={marked?"#e0f2ff":"white"}/>
        {marked && (stars ? <path fill="#ba5700" d="M12 3l2.5 6 6.5.5-5 4.2 1.8 6.3-5.8-3.5L6.2 20 8 13.7 3 9.5 9.5 9Z"/>
          : <g fill="none" stroke="#17548f" strokeWidth="1.7"><circle cx="12" cy="12" r="7"/><path d="M7 7l10 10M17 7 7 17"/></g>)}
      </g>;
    })}
    <text x={12*size} y={24*size+22} textAnchor="middle" fontWeight="900" fill="#184770">{stars?k+1:size}</text>
  </g>)}</>;
}
const ink = "#192f53";
function Segments({heat}:{heat:boolean}) {
  // Keep every interior point on its line, so non-adjacent endpoints count too.
  const points = heat
    ? [[30,40],[120,58],[165,67],[285,91],[150,10],[96,96.4],[75,130],[195,181]]
    : [[54,20],[103,20],[217,20],[267,20],[71,95],[129,95],[186,95],[88,170],[155,170]];
  const paths=heat ? [[0,3],[4,6],[4,7],[0,7],[6,7]] : [[0,3],[0,7],[1,8],[2,8],[4,6],[7,8]];
  return <g>
    {paths.map(([a,b],i)=><line key={i} x1={points[a][0]} y1={points[a][1]} x2={points[b][0]} y2={points[b][1]} stroke={ink} strokeWidth="2.6"/>)}
    {points.map(([x,y],i)=><circle key={i} cx={x} cy={y} r="7" fill="#101923"/>)}
  </g>;
}
type Drawing = [string, ReactNode];
function diagram(id:string): Drawing | undefined {
  const outline={stroke:ink,strokeWidth:2.2,fill:"none",strokeLinejoin:"round" as const};
  switch(id){
    case "timo-2018-p1-16":
      return ["0 0 300 122",<path {...outline} d="M25 11h50v50H25ZM75 61h200V11H125v100H75V61M125 111H225V11M175 11v100"/>];
    case "timo-2018-p1-17":
      return ["-34 -88 207 127",<Blocks cubes={[[0,0,0],[3,0,0],[4,0,0],[-1,1,1],[0,0,1],[1,0,1],[2,0,1],[3,0,1],[0,0,2],[0,1,2],[2,0,2],[3,0,2]]}/>];
    case "timo-2018-p1-18":
      return ["0 0 280 160",<path {...outline} d="M60 150 140 10 220 150ZM140 10H220L140 150 100 80H180"/>];
    case "timo-2018-p1-20":
      return ["0 0 310 168",<GridPattern stars={false}/>];
    case "timo-final-2020-21-p1-04":
      return ["0 0 310 168",<GridPattern stars/>];
    case "timo-final-2020-21-p1-19": {
      const group=(n:number):Cube[]=>[[n,n,0],[n,n,1],[n+1,n,1],[n+2,n,1]];
      return ["0 0 455 177",<>
        <g transform="translate(10 79)"><Blocks cubes={group(0)}/></g>
        <g transform="translate(145 94)"><Blocks cubes={range(6).flatMap(group)}/></g>
        <g fill={ink} fontSize={22} fontWeight="900" textAnchor="middle"><text x="58" y="161">1</text><text x="295" y="161">2</text></g>
      </>];
    }
    case "timo-final-2020-21-p1-20":
      return ["-90 -98 225 139",<Blocks cubes={[[0,0,0],[0,1,0],[0,2,0],[0,3,0],[0,3,1],[-3,1,0],[-3,2,0],[-2,2,0],[-2,2,1],[-2,2,2],[-1,2,0],[-1,2,1],[1,2,0],[2,2,1]]}/>];
    case "timo-final-2020-21-p1-21":
      return ["0 0 300 180",<path {...outline} d="M50 50H250V90H210V10H170V170H210V130H50M50 50V170H130V50M90 50V170M50 90H130"/>];
    case "timo-final-2020-21-p1-22": return ["0 0 320 194",<Segments heat={false}/>];
    case "timo-final-2020-21-p1-23":
      return ["0 0 270 188",<>{range(9).map(i=><g key={i} transform={"translate("+(45+i%3*72)+" "+(14+Math.floor(i/3)*60)+")"}>
        {[[0,0],[0,18],[18,18],[0,36],[18,36],[36,36]].map(([x,y],j)=><circle key={j} cx={x} cy={y} r="6" fill={ink}/>)}
      </g>)}</>];
    case "timo-heat-2021-22-g2-16":
      return ["0 0 300 162",<path {...outline} d="M18 59H238V15H106V147H62V59M18 59V103H194V15M150 15V147M62 147H282V103H238V59M238 103V147"/>];
    case "timo-heat-2021-22-g2-17": return ["0 0 320 196",<Segments heat/>];
    case "timo-heat-2021-22-g2-18":
      return ["-20 -107 195 146",<Blocks cubes={[[0,0,0],[1,0,0],[0,1,0],[0,1,1],[-1,2,0],[-1,2,1],[0,2,0],[3,2,0],[0,3,0],[1,3,0],[2,3,0],[2,3,1],[2,3,2],[3,3,0],[3,3,1]]}/>];
    case "timo-heat-2021-22-g2-19":
      return ["0 0 300 184",<path {...outline} fill="#d9f1ff" d="M40 14L67 51 95 14H205L231 51 259 32V167L188 126 199 106H109L95 128H60L40 96Z"/>];
  }
}

// Tiles can be crossed off in any order, for grouping, comparing and counting.
// A dash delegates to the paper's diagram or a column layout.
const tiles: Record<string, string[]> = {
  "timo-2018-p1": [
    "Jacob|+|4|+|3", "1|2|3|4|5|6|7|8|9|10|11|12", "13|+4|→|?|+3|→|?",
    "1|7|13|19|25|?", "A|D|G|J|M|?", "2|3|5|6|8|9", "27|+18|−17",
    "3|3|3|3|3", "35|→|?|→|42", "-", "1|?|8|?|5|?|4|= 8", "1|?|4|?|5|?|7|= 7",
    "16|→|①|②|③|④", "2|5|8|11|14|17|20|232", "1□|2□|3□|4□|5□|6□|7□|8□|9□",
    "-", "-", "-", "△ ○ □|△ ○ □|△ ○ □|△ ? □", "-", "1 + □|2 + □|3 + □|…",
    "1|3|4|7|→|□□ + □□", "15 + 3|17 − 8|18 + 9|12 + 9|19 − 9", "□|+|□□|=|?", "12 × $1|→|? × $2",
  ],
  "timo-final-2020-21-p1": [
    "?|→|+1|→|+1|→|+1", "Chris 12|+|Andy (18 + 3)", "?|Peter|14|= 28", "-",
    "B|F|J|N|R|?", "2|✋|4|✋|6|✋|…", "-", "71|38|55|45|62|29",
    "34 − 37|40 − 43|46 − 49|52 − 55|58 − 61|+64", "22|−37|+28", "A|+A|+A|−A|= 16",
    "24 − 16|25 − 17|26 − 18|27 − 19|28 − 20", "23|27|52|41|72|24|50",
    "A|+3|+2A|+4|+3A|+5|+4A", "243|231|219|207|195|…",
    "99|97|95|93|91|…", "① + ② + ③ + ④|= 49", "4|12|20|28|36|44|?",
    "-", "-", "-", "-", "-", "■▲●▲■|■▲●▲■|■▲●▲■|■ ? ●",
    "4 + 6|9 + 4|8 − 4|17 − 5|5 + 6|11 − 7|16 − 5", "4 × $5|→|? × $2",
    "20203154|20204651|20214320|20193451", "0|2|3|5|7|→|□□ + □□", "1□|2□|3□|4□|5□|…",
    "3|1|4|5|9|14|23|37|…",
  ],
  "timo-heat-2021-22-g2": [
    "28|+1|→|?|→|56", "7 / 5|→|31 / 5|→|1 / 6", "-",
    "K|N|P|S|U|?", "10|Eleanor|?|= 27", "1 − 3|5 − 7|9 − 11|+13", "7|× 2|× 7|× 5", "-",
    "8 × 49|+ 8 × 67|− 8 × 11|− 8 × 5", "14|16|18|20|22|24|26|28",
    "Hannah|5 →|Peter|← 9|Lucy", "5 × 5|+ 9 × 7|− 4 × 4|+ 8 × 8|− 7 × 1|− 2 × 6",
    "94|86|78|70|62|…|?|?", "1□□|→|1|3|5|7|9", "9|?|18|?|3|?|7|= 23",
    "-", "-", "-", "-", "18|→|? + ?", "0|8|5|9|4|→|□□□□", "John|+|Bella|= 17",
    "2|0|5|7|1|8|→|□□ − □□", "3 × $1|4 × $2|2 × $5|→|? × $4",
    "99 ÷ 3|19 + 19|51 − 34|6 × 8|24 + 48|5 × 5|15 + 16",
  ],
};

const sums:Record<string,string[]> = {
  "timo-2018-p1-10": ["B", "2B", "32"],
  "timo-final-2020-21-p1-07": ["9A", "4AA", "538"],
  "timo-heat-2021-22-g2-08": ["A", "BB", "73"],
};
function TileBoard({q}:{q:Soal}) {
  const [picked, setPicked] = useState<number[]>([]);
  const tr = translate(useBahasa().bahasa);
  const sum = sums[q.id];
  if (sum) return <div className="timo-column">{sum.map((n,i)=>
    <div key={i}>{i===1&&<b>+</b>}{n}</div>)}</div>;
  if (q.id==="timo-heat-2021-22-g2-03") return <table className="timo-table"><tbody>
    {[[3,2,6],[5,4,20],[7,6,"?"],[9,8,72]].map((row,i)=>
      <tr key={i}>{row.map((value,j)=><td key={j}>{value}</td>)}</tr>)}
  </tbody></table>;
  const row = tiles[q.paket!][Number(q.id.slice(-2))-1];
  return <>
    <div className="timo-row">{row.split("|").map((token,i)=>
      ["→","…","+","="].includes(token) ? <span key={i}>{token}</span> :
      <button key={i} type="button" data-gap={token.includes("?")} aria-pressed={picked.includes(i)}
        onClick={()=>setPicked(prev=>prev.includes(i)?prev.filter(x=>x!==i):[...prev,i])}>{token}</button>)}</div>
    <p>{tr("Ketuk kartu untuk menandai atau menghapus tanda.", "Tap a tile to mark or unmark it.", "點選卡片來標記或取消標記。")}</p>
  </>;
}

function Markup({drawing, label}:{drawing:Drawing; label:string}) {
  const [box,content]=drawing;
  const tr=translate(useBahasa().bahasa);
  const [marks,setMarks]=useState<[number,number][]>([]);
  const [x,y,w,h]=box.split(" ").map(Number);
  const [cursor,setCursor]=useState([x+w/2,y+h/2]);
  const [keyboard,setKeyboard]=useState(false);
  const mark=(a:number,b:number)=>setMarks(list=>[...list,[a,b]]);
  const instruction=tr("Ketuk gambar untuk menandai.", "Tap the picture to mark it.", "點選圖案做記號。");
  return <>
    <button className="timo-sheet" style={{width:"min(100%, "+Math.round(215*w/h)+"px)"}} type="button"
      aria-label={label+". "+instruction+" "+tr("Gunakan tombol panah dan Enter.", "Use arrow keys and Enter.", "使用方向鍵和 Enter。")}
      onBlur={()=>setKeyboard(false)}
      onKeyDown={e=>{
        if (!e.key.startsWith("Arrow")) return;
        e.preventDefault();
        setKeyboard(true);
        const dx=Number(e.key==="ArrowRight")-Number(e.key==="ArrowLeft");
        const dy=Number(e.key==="ArrowDown")-Number(e.key==="ArrowUp");
        setCursor(([a,b])=>[Math.min(x+w,Math.max(x,a+dx*5)),Math.min(y+h,Math.max(y,b+dy*5))]);
      }}
      onClick={e=>{
        if (!e.detail) return mark(cursor[0],cursor[1]);
        setKeyboard(false);
        const r=e.currentTarget.getBoundingClientRect();
        mark(x+(e.clientX-r.left)*w/r.width,y+(e.clientY-r.top)*h/r.height);
      }}>
      <svg viewBox={box} aria-hidden="true">
        {content}
        {marks.map(([a,b],i)=><circle key={i} cx={a} cy={b} r={w/53} fill="#ef7314" stroke="#fff" strokeWidth="1.3"/>)}
        {keyboard&&<circle cx={cursor[0]} cy={cursor[1]} r={w/40} fill="none" stroke="#ae227a" strokeWidth="2"/>}
      </svg>
    </button>
    <div className="timo-tools">
      <span aria-live="polite">{marks.length ? tr("Tanda", "Marks", "記號")+" · "+marks.length : instruction}</span>
      <button type="button" disabled={!marks.length} onClick={()=>setMarks(m=>m.slice(0,-1))}>↶ {tr("Batal", "Undo", "還原")}</button>
      {marks.length>1&&<button type="button" onClick={()=>setMarks([])}>{tr("Hapus", "Clear", "清除")}</button>}
    </div>
  </>;
}

export default function TimoFigure({q,revealed}:{q:Soal;revealed:boolean}) {
  const {bahasa}=useBahasa();
  const tr=translate(bahasa);
  const drawing=diagram(q.id);
  return <figure key={q.id} className="timo-figure" data-figure={drawing?"drawing":"tiles"}>
    {drawing ? <Markup drawing={drawing} label={q.topik[bahasa]}/> : <TileBoard q={q}/>}
    <figcaption>{revealed ? tr("Jawaban", "Answer", "答案")+" · "+q.teks[bahasa].pilihan[q.kunci]
      : tr("Gambar bantu", "Visual aid", "輔助圖")+" · "+q.topik[bahasa]}</figcaption>
  </figure>;
}

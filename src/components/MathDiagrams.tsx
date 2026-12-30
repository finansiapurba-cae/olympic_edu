import { useState, type ReactNode } from "react";
import { useBahasa } from "../i18n";
import { translate } from "../lib/bibi";

const ink="#1c4261", green="#08795e", blue="#2258a1", orange="#a44d0e";
const mint="#bcefd9", sky="#cce8ff", honey="#ffe7ae";
export const times = (n:number, draw:(i:number)=>ReactNode) => Array.from({length:n},(_,i)=>draw(i));

// Every sketch has a text equivalent. Keep the result out of the accessible name until checked.
export function Sketch({ label, height=140, children }:{label:string; height?:number; children:ReactNode}) {
  return <svg viewBox={`0 0 340 ${height}`} className="oe-sketch" role="img" aria-label={label}
    fill={ink} fontSize="17" textAnchor="middle" strokeLinecap="round" strokeLinejoin="round">{children}</svg>;
}

export function FrogPond({ start, step, revealed }:{start:number; step:number; revealed:boolean}) {
  const tr=translate(useBahasa().bahasa);
  const [hops,setHops]=useState(0);
  const at=revealed?2:hops;
  const numbers=[start, at>0?start+step:"?", revealed?start+step*2:"?"];
  return <>
    <Sketch label={numbers.join(" → +"+step+" → ")} height={155}>
      <rect x="2" y="66" width="336" height="86" fill="#ccf4fb" rx="28"/>
      {times(2,i=><g key={i} transform={`translate(${44+126*i} 0)`}>
        <path d="M8 76 Q63 -18 118 76" fill="none" stroke={at>i?green:blue} strokeWidth="3" strokeDasharray={at>i?"none":"5 6"}/>
        <path d="M104 68 L118 76 L119 59" fill="none" stroke={at>i?green:blue} strokeWidth="3"/>
        <text x="63" y="19" fill={blue}>+{step}</text>
      </g>)}
      {numbers.map((v,i)=><g key={i} transform={`translate(${44+126*i} 96)`}>
        <ellipse cy="5" rx="36" ry="14" fill="#72c9c7"/>
        <path d="M-8 15 A34 15 0 1 1 12 14 L0 2Z" fill={i<=at?"#75ce69":"#b3e89b"} stroke="#287955" strokeWidth="2"/>
        <text y="44" fontSize="21" fill={v==="?"?orange:ink}>{v}</text>
      </g>)}
      <g transform={`translate(${44+126*at} 75)`}>
        <g key={at} className={at&&!revealed?"oe-frog":""}>
          <ellipse cy="17" rx="22" ry="7" fill="#398348"/>
          <ellipse cy="12" rx="15" ry="12" fill="#e1f99c" stroke="#176643" strokeWidth="2"/>
          <ellipse rx="22" ry="14" fill="#74d663" stroke="#176643" strokeWidth="2"/>
          {[-1,1].map(x=><g key={x}><circle cx={x*11} cy="-10" r="8.5" fill="#fff" stroke="#176643" strokeWidth="3"/>
            <circle cx={x*11+1} cy="-9" r="4"/><circle cx={x*11+2} cy="-11" r="1.5" fill="#fff"/>
            <ellipse cx={x*15} cy="3" rx="4" ry="2" fill="#ffac87"/></g>)}
          <path d="M-7 3 Q0 10 7 3" fill="none" stroke={ink} strokeWidth="2.5"/>
        </g>
      </g>
    </Sketch>
    {!revealed && <div className="oe-row">
      <button type="button" className="oe-action" onClick={()=>setHops((at+1)%3)}>
        {at===2?tr("Ulangi","Start over","重新開始"):tr("Lompat","Hop","跳一步")+" +"+step}
      </button>
      <span className="sr-only" aria-live="polite">{tr("Lompatan","Hops","跳躍次數")} {at} / 2 · {numbers[at]}</span>
    </div>}
  </>;
}

export function DigitSort({digits}:{digits:number[]}) {
  const tr=translate(useBahasa().bahasa);
  const [rows,setRows]=useState<number[][]>([[],[]]);
  return <div className="oe-stack">{rows.map((row,n)=><div key={n} className="oe-stack" role="group"
    aria-label={n?tr("Terkecil","Smallest","最小"):tr("Terbesar","Largest","最大")}>
    <div className="oe-row">
      <small>{n?tr("Terkecil","Smallest","最小"):tr("Terbesar","Largest","最大")}</small>
      {digits.map(d=><button key={d} type="button" className="oe-action" aria-pressed={row.includes(d)}
        onClick={()=>setRows(rows.map((r,i)=>i!==n?r:r.includes(d)?r.filter(v=>v!==d):[...r,d]))}>{d}</button>)}
      <span aria-live="polite" style={{minWidth:"4em",letterSpacing:".14em"}}>{digits.map((_,i)=>row[i]??"□").join("")}</span>
    </div>
  </div>)}</div>;
}

export function Garden({length:a,width:b,path=false}:{length:number;width:number;path?:boolean}) {
  const tr=translate(useBahasa().bahasa);
  const scale=Math.min(226/(a+2),115/(b+2)), w=a*scale,h=b*scale;
  const x=170-w/2, y=90-h/2;
  const rim=path?scale:0;
  return <Sketch label={a+" m × "+b+" m"+(path?" · "+tr("Jalan","Path","步道")+" 1 m":"")} height={180}>
    <rect x={x-rim} y={y-rim} width={w+2*rim} height={h+2*rim} fill={honey} stroke={orange} strokeWidth={path?2:5}/>
    <rect x={x} y={y} width={w} height={h} fill={path?sky:mint} stroke={path?blue:orange} strokeWidth="2"/>
    {!path && times(4,i=><circle key={i} cx={i%2?x:x+w} cy={i<2?y:y+h} r="5" stroke={orange} fill={honey} strokeWidth="2"/>)}
    {path && <><path d={`M170 24 V${y-scale/2}`} stroke={orange} strokeWidth="2"/><circle cx="170" cy={y-scale/2} r="3" fill={orange}/>
      <text x="170" y="19" fill={orange}>1 m</text></>}
    <text x="170" y={y+h+rim+22}>{a} m</text>
    <text x={x-rim-6} y="96" textAnchor="end">{b} m</text>
  </Sketch>;
}

const rad=(degree:number)=>degree*Math.PI/180;
export function Triangle({a,b,answer}:{a:number;b:number;answer:string}) {
  // Intersection of rays from the ends of the base at the two given angles.
  const left=1/Math.tan(rad(a)), right=1/Math.tan(rad(b));
  const h=Math.min(120,238/(left+right)), start=(340-h*(left+right))/2, end=340-start;
  const x=start+left*h, y=151-h;
  return <Sketch label={a+"°, "+b+"°, "+answer+"°"} height={184}>
    <path d={`M${start} 151 L${x} ${y} L${end} 151 Z`} stroke={blue} strokeWidth="3" fill={sky}/>
    <path d={`M${start+16} 151 A16 16 0 0 0 ${start+16*Math.cos(rad(a))} ${151-16*Math.sin(rad(a))}
      M${end-16} 151 A16 16 0 0 1 ${end-16*Math.cos(rad(b))} ${151-16*Math.sin(rad(b))}`} stroke={green} strokeWidth="2" fill="none"/>
    <text x={start-5} y="174">{a}°</text><text x={end+5} y="174">{b}°</text>
    <text x={x} y={y-9} fill={orange}>{answer}°</text>
  </Sketch>;
}

export function Angles({total,a,b,answer}:{total:number;a:number;b?:number;answer:string}) {
  const full=total===360, y=full?84:145;
  const values=full?[0,a,a+b!,360]:[0,a,total];
  const labels=full?[a,b!,answer]:[a,answer];
  const point=(d:number,len:number)=>[111+len*Math.cos(rad(d)),y-len*Math.sin(rad(d))];
  const colors=[blue,green,orange];
  return <Sketch label={labels.join("° + ")+"° = "+total+"°"} height={170}>
    {labels.map((v,i)=>{
      const start=values[i], end=values[i+1], k=i===labels.length-1?2:i;
      const r=full?68:98;
      return <g key={i}>
        <path d={`M111 ${y} L${point(start,r)} A${r} ${r} 0 ${end-start>180?1:0} 0 ${point(end,r)} Z`}
          fill={[sky,mint,honey][k]} stroke={colors[k]} strokeWidth="2"/>
        <circle cx="242" cy={44+40*i} r="8" fill={colors[k]}/><text x="281" y={50+40*i} fill={colors[k]}>{v}°</text>
      </g>;
    })}
    <circle cx="111" cy={y} r="4"/>
  </Sketch>;
}

export function Polygon({sides,all,revealed}:{sides:number;all:boolean;revealed:boolean}) {
  const tr=translate(useBahasa().bahasa);
  const [show,setShow]=useState(false);
  const points=Array.from({length:sides},(_,i)=>[170+85*Math.sin(rad(360*i/sides)),100-85*Math.cos(rad(360*i/sides))]);
  return <>
    <Sketch label={sides+" "+tr("sisi","sides","條邊")} height={200}>
      <polygon points={points.join(" ")} stroke={blue} strokeWidth="3" fill={sky}/>
      {points.map(([x,y],i)=><g key={i}>
        {(revealed&&all || i===0&&(revealed||show)) && points.map(([u,v],j)=> j>i+1 && !(i===0&&j===sides-1)
          ?<path key={j} d={`M${x} ${y} L${u} ${v}`} stroke={orange} strokeWidth={1.6} fill="none"/>:null)}
        <circle cx={x} cy={y} r={i?3.2:6} fill={i?blue:orange}/>
      </g>)}
    </Sketch>
    {!revealed && <button type="button" className="oe-action" aria-pressed={show} onClick={()=>setShow(!show)}>
      {show?tr("Sembunyikan garis","Hide lines","隱藏連線"):tr("Hubungkan satu titik sudut","Connect one corner","連接一個頂點")}
    </button>}
  </>;
}

export function CircleModel({kind,a,b}:{kind:"ring"|"half"|"quarter"|"wheel"|"diameter"|"around";a:number;b:number}) {
  const r=64;
  const lit=kind==="half"||kind==="quarter", ring=kind==="ring", around=kind==="around";
  const size=lit?"r = "+a+" cm":ring?"R = "+a+" m":around?"d = ?":"d = "+a+" cm";
  const extra=ring?"r = "+b+" m":around?"C = "+a+" cm":kind==="wheel"?"↻ × "+b:kind==="half"?"½":kind==="quarter"?"¼":"";
  return <Sketch label={size+" "+extra} height={160}>
    <circle cx="93" cy="80" r={r} fill={lit?"#f7fbff":ring?mint:sky} stroke={around?orange:blue} strokeWidth={around?4:2} strokeDasharray={lit?"4 4":undefined}/>
    {lit && <path d={`M93 80 H157 A64 64 0 0 0 ${kind==="half"?"29 80":"93 16"} Z`} stroke={blue} fill={sky} strokeWidth="2"/>}
    {ring && <circle cx="93" cy="80" r={r*b/a} fill="#7dd3fc" stroke={blue} strokeWidth="2"/>}
    <path d={`M${lit||ring?93:29} 80 H157`} stroke={ink} strokeWidth="2.5"/>
    {ring && <path d={`M93 80 v-${r*b/a}`} stroke={orange} strokeWidth="3"/>}
    <circle cx="93" cy="80" r="4"/>
    <text x="246" y={extra?65:85}>{size}</text>
    {extra && <text x="246" y="102" fontSize={lit?25:17} fill={orange}>{extra}</text>}
  </Sketch>;
}

export function Solid({a,b,c,wire=false,unit="cm"}:{a:number;b:number;c:number;wire?:boolean;unit?:string}) {
  const scale=Math.min(180/(a+.54*b),112/(c+.4*b));
  const w=scale*a,h=scale*c,x=scale*.54*b,y=-scale*.4*b;
  return <Sketch label={[a,b,c].join(" × ")+" "+unit} height={165}>
    <g transform={`translate(${166-(w+x)/2} ${80-(h+y)/2})`} strokeWidth="2.5">
      <rect width={w} height={h} fill={wire?"none":sky} stroke={blue}/>
      <path d={`M0 0 l${x} ${y} h${w} l-${x} ${-y}Z`} stroke={green} fill={wire?"none":mint}/>
      <path d={`M${w} 0 l${x} ${y} v${h} l-${x} ${-y}Z`} fill={wire?"none":honey} stroke={orange}/>
      {wire&&<path d={`M${x} ${y} v${h} h${w} M${x} ${y+h} L0 ${h}`} strokeDasharray="5 4" fill="none" stroke={ink}/>}
      <text x={w/2} y={h+21}>{a} {unit}</text>
      <text x={-9} y={h/2+6} textAnchor="end">{c} {unit}</text>
      <text x={w+x+5} y={y+6} textAnchor="start">{b} {unit}</text>
    </g>
  </Sketch>;
}

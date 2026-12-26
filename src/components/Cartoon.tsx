import { memo, useId } from "react";
import type { Adventure, Setting } from "../data/adventures";
import { LanternValley } from "./LanternValley";

const worlds: Record<Setting, string[]> = {
  hills: ["#4fc5fa","#fff5bf","#75c7ba","#3ea87e","#9ada51","#56ae55"],
  snow: ["#7ba4ec","#ffebf0","#9eade4","#7ba1d0","#e1f9ff","#9cd6f6"],
  forest: ["#66d7c8","#fff3af","#6bc8a0","#188e79","#7ac653","#287e61"],
  sea: ["#53b8fa","#fff2cf","#629bcf","#328bd7","#41dadb","#119cbe"],
  stars: ["#21185e","#8954c2","#8157b1","#473790","#8e74d9","#4f419c"],
  town: ["#ff947a","#ffe8ae","#e89091","#c76786","#f8b881","#e59375"],
};
const wave = (t:number) => Math.sin(t * Math.PI * 2);
const spark = "M0-16 Q2-2 12 0 Q2 2 0 16 Q-2 2-12 0 Q-2-2 0-16";
const star = "M-8-51 Q0-68 8-51 L22-27 L50-23 Q67-21 55-7 L35 14 L39 42 Q42 59 25 51 L0 39 L-25 51 Q-42 59-39 42 L-35 14 L-55-7 Q-67-21-50-23 L-22-27Z";
const list = (n:number) => Array.from({length:n},(_,i)=>i);

function Cloud() {
  return <path d="M-87 10Q-88-15-59-15C-66-44-23-69-2-40C19-78 68-58 59-21Q99-20 88 12Q80 22 60 22H-60Q-88 22-87 10" fill="#fff"/>;
}

const Landscape = memo(function Landscape({setting, id, scene}:{
  setting: Setting; id:string; scene:number;
}) {
  const [sky,haze,far,mid,ground,near]=worlds[setting];
  const dark = setting==="stars";
  const water = setting==="sea";
  const frost = setting==="snow";
  return <>
    <defs>
      <linearGradient id={id+"sky"} x2="0" y2="1">
        <stop stopColor={sky}/><stop offset=".78" stopColor={haze}/>
      </linearGradient>
      <radialGradient id={id+"sun"}>
        <stop stopColor="#fff9bf" stopOpacity=".9"/><stop offset="1" stopColor="#fff6ac" stopOpacity="0"/>
      </radialGradient>
      <linearGradient id={id+"land"} x2="0" y2="1">
        <stop stopColor={ground}/><stop offset="1" stopColor={near}/>
      </linearGradient>
    </defs>
    <path fill={"url(#"+id+"sky)"} d="M0 0h800v450H0z"/>
    <g transform={"translate("+(scene===1?550:164)+" "+(scene===1?70:104)+")"}>
      <circle r="137" fill={"url(#"+id+"sun)"}/>
      {dark ? <path fill="#fff2ab" d="M15-52 A54 54 0 1 0 54 25 Q-19 49 15-52"/> :
        <><circle r="48" fill="#fff4a3"/>{list(12).map(i=>
          <rect key={i} transform={"rotate("+i*30+")"} x="-3" y="60" width="6" height="17" rx="3" fill="#fff7b2"/>)}</>}
    </g>
    {dark && list(58).map(i=><circle key={i} cx={i*179%800} cy={i*97%310} r={1+i%3*.45} fill="#fff7d1"/>)}
    {setting==="stars" && <g transform="translate(690 150) rotate(-23)">
      <circle r="65" fill="#fd967f"/><path d="M-60-24Q0-2 60-24M-60 25Q0 48 62 22" stroke="#ffc580" fill="none" strokeWidth="9"/>
      <path d="M-65-12C-233 7 120 57 105-3Q103-8 63-11" stroke="#ffe2a2" fill="none" strokeWidth="11"/>
    </g>}
    <path d="M0 224Q110 110 229 243Q309 177 432 240Q650 102 800 224V450H0Z" fill={far}/>
    {frost && <g><path fill={far} d="M310 300 511 74 714 300Z"/><path fill="#fff" d="M428 168 511 74 592 164 544 146 518 179 489 141Z"/></g>}
    <path d="M0 208 Q129 191 377 297 Q656 176 800 243V450H0Z" fill={mid}/>
    {setting==="town" && list(9).map(i=><g key={i} transform={"translate("+i*96+" "+(212-i%3*28)+")"}>
      <rect x="-39" width="84" height="138" fill={["#ffe6ab","#f79480","#ffd2ab"][i%3]}/>
      <path d="M-50 0 0-44 54 0Z" fill="#ad455e"/>
      {list(4).map(j=><rect key={j} x={j%2*35-23} y={16+Math.floor(j/2)*33} width="14" height="22" rx="6" fill="#89506e"/>)}
    </g>)}
    {["forest","snow"].includes(setting) && list(12).map(i=>
      <g key={i} transform={"translate("+i*78+" 316) scale("+(1+i%3*.31)+")"}>
        <path d="M0 0V-80" stroke="#89516a" strokeWidth="13"/>
        <path d="M0-158 -44-85H-32L-58-37H58L32-85H44Z" fill={frost?"#80aad6":"#167069"}/>
        <path d="M0-158 -41-89 -5-99 18-83 40-90Z" fill={frost?"white":"#288e75"}/>
      </g>)}
    <path d={water?"M0 264H800V450H0Z":"M0 285Q211 238 433 305Q622 247 800 274V450H0Z"} fill={"url(#"+id+"land)"}/>
    {setting==="hills" && <path d="M541 282Q751 314 516 350Q303 379 538 450H763Q399 389 588 356Q771 308 541 282" fill="#ffe196"/>}
    {water && <path d="M0 385Q300 306 800 395V450H0Z" fill="#ffdc94"/>}
    {list(25).map(i=><ellipse key={i} cx={i*139%800} cy={299+i*23%116} rx={water?24:8} ry={2+i%3} fill="#fff" opacity={.15+i%4*.06}/>)}
    {[0,800].map((x,i)=><g key={i} transform={"translate("+x+" 450) scale("+(i?-1:1)+" 1)"}>
      <path d="M0 0V-143 Q42-162 60-104 Q119-121 129-54 Q187-63 205 0Z" fill={near}/>
      {list(13).map(n=><g key={n} transform={"translate("+(n*47%138)+" "+(-15-n*37%81)+") scale("+(0.38+n%4*.2)+")"}>
        {list(5).map(i=><ellipse key={i} transform={"rotate("+i*72+")"} cy="-9" rx="6" ry="9" fill={n%3===0?"#ff9aab":"#fffcdf"}/>)}
        <circle r="6" fill="#ffb431"/>
      </g>)}
    </g>)}
  </>;
});

function Face({t,joy=false,wink=false}:{t:number;joy?:boolean;wink?:boolean}) {
  const happy=joy||t%2.4>2.24;
  return <>
    {[-1,1].map(i=><g key={i} transform={"translate("+i*32+" 0)"}>
      <ellipse cx={i*16} cy="14" rx="13" ry="7" fill="#fa878b"/>
      {(wink ? i===1 : happy)?<path d="M-8 2Q0-10 8 2" stroke="#312043" strokeLinecap="round" strokeWidth="5" fill="none"/>:
        <><ellipse rx="8.5" ry="12" fill="#312043"/><circle cx="-2" cy="-5" r="3.5" fill="white"/></>}
    </g>)}
    <path d="M-11 13Q0 17 11 13C10 34-11 34-11 13" fill="#612542"/>
    <path d="M-7 24Q0 18 7 24Q0 32-7 24" fill="#ff97a0"/>
  </>;
}

function Scout({bunny,t,joy,coat}:{bunny:boolean;t:number;joy:boolean;coat:string}) {
  const fur=bunny?"#fffbec":"#ff893b";
  return <g>
    {!bunny && <g transform={"rotate("+(wave(t*.62)*9)+" -50 -35)"}>
      <path d="M-29-13C-164 26-155-84-148-122Q-137-89-99-91Q-37-93-29-13" fill="#e85c24"/>
      <path d="M-148-122Q-137-89-99-91L-113-74-97-74-141-44Q-155-72-148-122" fill="#fff3d3"/>
    </g>}
    {[-1,1].map(i=><ellipse key={i} cx={i*31} cy="-10" rx="25" ry="15" fill={fur}/>)}
    <path d="M-56-27Q-59-134 0-126Q59-134 56-27Q0 0-56-27" fill={coat}/>
    <path d="M-23-60H23V-42Q0-24-23-42Z" fill="#ffffff" opacity=".38"/>
    <path d="M-66-116Q-113-122-120-80L-98-89-88-75Q-86-101-54-95" fill="#ee4553"/>
    <rect x="-60" y="-118" width="120" height="28" rx="14" fill="#ff5a51"/>
    {[-1,1].map(i=><g key={i} transform={"translate("+i*46+" -83) rotate("+(i===1?-117+wave(t*1.4)*19:25+wave(t)*6)+")"}>
      <rect x="-15" y="-9" width="32" height="52" rx="16" fill={coat}/>
      <ellipse cy="42" rx="17" ry="19" fill={fur}/>
    </g>)}
    <g transform={"translate(4 -164) rotate("+(wave(t*.52)*3-4)+")"}>
      {[-1,1].map(i=><g key={i} transform={"translate("+i*46+" -30) rotate("+(i*(bunny?18+wave(t)*6:11))+")"}>
        {bunny?<><rect x="-20" y="-113" width="42" height="116" rx="22" fill={fur}/><rect x="-10" y="-98" width="22" height="84" rx="12" fill="#ffc1bc"/></>:
          <><path d="M-44 0Q-27-77 0-86Q28-83 39 2Z" fill={fur}/><path d="M-22-16Q-10-67 0-68Q15-60 20-12Z" fill="#a03f3a"/></>}
      </g>)}
      <path d="M-84-5C-78-100 78-100 84-5C109 90-109 90-84-5" fill={fur}/>
      {!bunny && <path d="M-87 5Q-42-10 0 14Q36-9 87 5C92 80-92 80-87 5" fill="#fff2d7"/>}
      <Face t={t} joy={joy}/><ellipse cy="6" rx="7" ry="4" fill={bunny?"#eb9584":"#47254a"}/>
      <g transform="translate(-52 -55) rotate(-25)"><rect x="-30" y="-9" width="60" height="18" rx="8" fill={coat}/>
        <path d="M-24-7Q-9-48 22-8" fill={coat}/><circle cy="-23" r="9" fill="#ffcf38"/></g>
    </g>
  </g>;
}

function Balloon({n,t,tether}:{n:number;t:number;tether:boolean}) {
  const color=["#f44958","#ffbf19","#397af5"][n];
  return <g transform={"rotate("+(wave(t*.53)*9)+")"}>
    {!tether && <path d={"M0 81Q"+(40*wave(t*.49))+" 130 4 186"} fill="none" stroke="#55335d" strokeWidth="4"/>}
    <path d="M-11 90 0 64 11 90Z" fill={color}/>
    <path d="M0 79C-50 75-103-14-55-61C-25-94 41-91 62-52C98 8 37 79 0 79" fill={color}/>
    <path d="M-49-21Q-44-50-21-55" stroke="white" opacity=".7" strokeWidth="13" fill="none" strokeLinecap="round"/>
    <g transform="scale(.78)"><Face t={t}/></g>
  </g>;
}

function ObjectClue({item,prop,count,t}:{item:string;prop?:string;count:number;t:number}) {
  switch(item) {
    case "Brush": return <g transform="rotate(35)">
      <rect x="-14" y="-20" width="28" height="105" rx="14" fill="#ae3861"/>
      <rect x="-45" y="-80" width="90" height="106" rx="40" fill="#e74e78"/>
      <rect x="-34" y="-72" width="68" height="87" rx="30" fill="#ffb9c9"/>
      {list(20).map(i=><circle key={i} cx={-21+i%4*14} cy={-56+Math.floor(i/4)*14} r="4" fill="#702847"/>)}
    </g>;
    case "Whistle": return <g transform="rotate(-24)">
      <path d="M-32-38H85V6H14A46 46 0 1 1-32-38" fill="#217bce"/>
      <circle cx="-31" cy="8" r="33" fill="#5eb0f3"/><path d="M-8-38H17V-22H-8Z" fill="#0c3886"/>
      <path d="M-4-50 -12-69M12-52 17-77M31-48 47-60" stroke="#f08319" strokeWidth="7" strokeLinecap="round"/>
    </g>;
    case "Stamp": return <g transform="rotate(12)">
      <rect x="-57" y="-66" width="114" height="132" fill="#ae3f5e" stroke="#ae3f5e" strokeWidth="12" strokeDasharray="8 5"/>
      <rect x="-48" y="-58" width="96" height="114" fill="#fff4db"/>
      <path d={star} transform="scale(.59)" fill="#ed9d23"/>
      {[-13,0,13].map(y=><path key={y} transform={"translate(0 "+y+")"} d="M14 16 Q30 5 46 16T85 16" fill="none" strokeWidth="4" stroke="#51355a" />)}
    </g>;
    case "Jam": return <>
      <rect x="-47" y="-51" width="94" height="119" rx="19" fill="#bd2149" stroke="#e87288" strokeWidth="6"/>
      <rect x="-55" y="-68" width="110" height="23" rx="6" fill="#ffac40"/>
      <rect x="-47" y="-28" width="94" height="67" fill="white"/>
      <text y="24" textAnchor="middle" fontSize="51">🍓</text>
    </>;
    case "Acorn": return <g transform="rotate(24)">
      <path d="M-52-13Q-50 54 0 70Q50 55 52-13" fill="#b86b31"/>
      <path d="M-25-8Q-27 23-10 32" fill="none" stroke="#f6b97a" strokeWidth="12" strokeLinecap="round"/>
      <path d="M0-48Q0-75 19-79" stroke="#763b23" strokeWidth="12" fill="none"/>
      <path d="M-60-11C-65-76 65-76 60-11Q0 5-60-11" fill="#794325"/>
    </g>;
    case "Grasshopper": return <g transform={"translate(0 "+(10*Math.abs(wave(t)))+")"}>
      <path d="M31-29L62-66M45-27L82-41M-60 55H-30L-52-31 0 20 5 54H19M32 15L48 48H64" fill="none" stroke="#266544" strokeWidth="7" strokeLinecap="round"/>
      <ellipse cx="-16" cy="1" rx="64" ry="22" fill="#5da956"/>
      <ellipse cx="-14" cy="-6" rx="41" ry="15" fill="#b6db59"/>
      <circle cx="41" cy="-7" r="29" fill="#6fc459"/><circle cx="52" cy="-14" r="9" fill="#193650"/>
    </g>;
  }
  return <text fontSize={count>1?54:113} y={count>1?20:38} textAnchor="middle" fontFamily="Apple Color Emoji, Segoe UI Emoji, Noto Color Emoji, sans-serif">{prop?.repeat(count)}</text>;
}

// The main action and the return trip use the same playhead. A route choice
// changes both the vehicle and the trajectory of the next two scenes.
export default function Cartoon({film,scene,seconds=0,route=0,win=false,poster=false}:{
  film:Adventure; scene:number; seconds?:number; route?:number; win?:boolean; poster?:boolean;
}) {
  const id=useId().replace(/:/g,"");
  const bunny=film.id===0, balloons=film.id===101;
  const t=poster?2.4:seconds;
  const p=Math.min(1,t/6);
  const setting=film.setting!;
  const night=bunny && scene===2;
  const flight=scene>0 && !poster;
  const coast=flight && route===1;
  const bounce=Math.abs(wave(t*.48));
  const x=215+42*p+(flight?35:0)+(coast?52*wave(.7*p):0);
  const y=(flight?302:372)-(flight?wave(t*.38)*14:bounce*30)+(coast?41*wave(p):0);
  const targetX=561+Math.sin(t*1.9)*27-50*p+(balloons&&scene===0?110*(p-.5):0);
  const targetY=(bunny?165:185)-wave(.65*t)*13+(bunny&&scene===0?140*p-48:0)+(balloons&&scene===0?80-105*p:0);
  const tether=balloons && !poster && scene>0;
  const prop=film.props?.[scene];
  return <svg className="story-stage" viewBox="0 0 800 450" aria-hidden="true" focusable="false">
    {bunny ? <LanternValley scene={scene} id={id}/> : <Landscape scene={scene} setting={setting} id={id}/>}
    {list(3).map(i=><g key={i} opacity={bunny?.21:.78} transform={"translate("+(120+i*311-12*t)+" "+(70+i%2*45)+") scale("+(i===1?.48:.69)+")"}><Cloud/></g>)}
    {bunny && list(15).map(i=><ellipse key={i} rx="8" ry="4" fill="#ffd6dc"
      transform={"translate("+((i*169+30*t)%810)+" "+((i*91+45*t)%450)+") rotate("+(i*40+94*t)+")"}/>)}
    <ellipse cx={x} cy="378" rx={flight?88:96-bounce*14} ry="12" opacity=".19" fill="#242056"/>
    <g transform={"translate("+x+" "+y+") scale("+(flight?.78:.94)+")"}>
      {flight && (coast?<g transform={"translate(0 12) rotate("+wave(t*.42)*5+")"}>
        <path d="M-152-5H144L32 78-20 34Z" fill="#ffd37d"/>
        <path d="M-152-5 32 78-64 60Z" fill="#f48253"/><path d="M144-5-64 60-28 79Z" fill="#fff9da"/>
        <path d="M-174 7H-310m126 24h-57" stroke="#fff" strokeWidth="7" strokeLinecap="round" opacity=".6"/>
      </g>:<g transform="translate(0 32) scale(1.52 1.32)"><Cloud/></g>)}
      <Scout bunny={bunny} t={t} joy={win} coat={["#077ba6","#8645c4","#2562b8","#098476"][film.id%4]}/>
    </g>
    {balloons && list(poster?3:scene+1).map((i,_,arr)=>{
      const bx=targetX+(i-(arr.length-1)/2)*132;
      const by=targetY+32*wave(t*.3+i*.26)-p*32;
      return <g key={i}>
        {tether && <path d={"M"+bx+" "+by+" Q"+bx+" "+(by+162)+" "+(x+47)+" "+(y-34)}
          fill="none" stroke="#67374c" strokeWidth="3" strokeLinecap="round"
          pathLength="1" strokeDasharray="1" strokeDashoffset={scene===1?1-Math.min(1,p*1.6):0}/>}
        <g transform={"translate("+bx+" "+by+") scale("+(arr.length===3?.8:1.03)+")"}>
          <Balloon n={i} t={t+i} tether={tether}/>
        </g>
      </g>;
    })}
    {bunny && <g transform={"translate("+targetX+" "+(targetY-(night?p*59:0)) +") rotate("+wave(t*.6)*12+") scale(1.32)"}>
      <circle r="119" fill={"url(#"+id+"sun)"}/>
      <path d={star} fill="#ffdf49" stroke="#fff9a7" strokeWidth="6"/>
      <g transform="scale(.54)"><Face t={t} joy={win} wink={night && (win || p>.8)}/></g>
    </g>}
    {!bunny && !balloons && <g transform={"translate("+targetX+" "+(targetY+24)+") rotate("+wave(t*.5)*6+")"}>
      <circle r="118" fill="white" opacity=".25"/><circle r="101" fill="#fff9dc" stroke="white" strokeWidth="6"/>
      {film.id===102 ? <g><circle r="72" fill={["#fdb917","#9bb1d1","#ca794c"][scene]}/><circle fill="none" stroke="#fff9dd" strokeWidth="5" r="60"/>
        <text y="32" fontSize="99" fontWeight="900" textAnchor="middle" fill="white">{scene+1}</text></g> :
      film.id===103 ? <g transform={scene===2?"rotate("+t*120+")":""}>
        {[-1,1].map(side=><g key={side} transform={"translate("+side*30+" 12) scale("+side+" 1) rotate("+(scene===2?0:(scene===0?-1:1)*(52+wave(t)*12))+")"}>
          <rect width="48" height="13" fill="#675c99" rx="6"/>
          <circle cx="47" cy="6" r="11" fill="#ee476d"/>
        </g>)}
        <path d="M-19 34V55M19 34V55M0-32V-65" stroke="#675c99" strokeWidth="12" strokeLinecap="round"/>
        <circle cy="-67" r="9" fill="#ee476d"/>
        <rect x="-31" y="-9" width="62" height="51" fill="#735adc" rx="12"/>
        <circle cy="19" r="9" fill="#ffcc39"/>
        <rect x="-42" y="-55" width="84" height="55" rx="17" fill="#3e2b77" stroke="#8974fe" strokeWidth="7"/>
        <path d="M-15-33V-23M15-33V-23" stroke="#7fffe0" strokeWidth="10" strokeLinecap="round"/>
      </g> : <ObjectClue item={film.words[scene]} prop={prop} count={film.id===104?scene+1:1} t={t}/>}
    </g>}
    {list(win?18:9).map(i=><path key={i} d={spark} fill={i%2?"#fff7aa":"white"}
      transform={"translate("+(405+i*79%361)+" "+(49+i*43%288+8*wave(t+i*.3))+") scale("+(.78+.34*wave(t+i*.2))+")"}/>)}
  </svg>;
}

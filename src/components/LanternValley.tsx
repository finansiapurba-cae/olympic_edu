import { memo } from "react";

function Lantern({x,y,scale=1}:{x:number;y:number;scale?:number}) {
  return <g transform={"translate("+x+" "+y+") scale("+scale+")"}>
    <path d="M0-145V77" stroke="#b63438" strokeWidth="4"/>
    <path d="M-5 51H5L11 89H-11Z" fill="#e24942"/>
    <rect x="-10" y="46" width="20" height="8" rx="4" fill="#ffcb46"/>
    <ellipse rx="42" ry="48" fill="#b82d44"/>
    <ellipse rx="33" ry="48" fill="#f85338"/>
    <ellipse rx="18" ry="47" fill="#ff9551"/>
    <path fill="#ffd050" d="M-19-49H19V-41H-19ZM-19 41H19V49H-19Z"/>
    <path d="M0-19 14 0 0 19-14 0Z" fill="#fff4a6"/>
  </g>;
}

// Three different skies mark the greetings. The mountain silhouettes and
// bridge stay in place while the travellers move across the valley.
export const LanternValley = memo(function LanternValley({id,scene}:{id:string;scene:number}) {
  const night=scene===2;
  const palette=[
    ["#fa9398","#ffe6a0","#cd70a0","#8e5083","#fcc494","#ce7685"],
    ["#69cbe9","#ffedbe","#64b3aa","#307f8c","#89e0ce","#3ba3ae"],
    ["#17184b","#ba739c","#585091","#37396b","#796cbc","#2d3976"]
  ][scene];
  return <>
    <defs>
      <linearGradient id={id+"sky"} x2="0" y2="1">
        <stop stopColor={palette[0]}/><stop offset=".66" stopColor={palette[1]}/>
      </linearGradient>
      <linearGradient id={id+"lake"} x2="0" y2="1">
        <stop stopColor={palette[4]}/><stop offset="1" stopColor={palette[5]}/>
      </linearGradient>
      <radialGradient id={id+"sun"}>
        <stop stopColor="#ffef6c" stopOpacity=".84"/><stop offset="1" stopColor="#fff8bc" stopOpacity="0"/>
      </radialGradient>
    </defs>
    <path d="M0 0H800V450H0Z" fill={"url(#"+id+"sky)"}/>
    <g transform={"translate(400 "+[197,83,92][scene]+")"}>
      <circle r="150" fill={"url(#"+id+"sun)"}/>
      {night?<path fill="#fff5cc" d="M0-54A54 54 0 1 0 54 13Q-24 30 0-54"/>:<circle r="74" fill="#fff8c7"/>}
    </g>
    {night&&Array.from({length:44},(_,i)=><circle key={i} cx={i*113%800} cy={i*97%220} r={1+i%3*.46} fill="#fff7d1"/>)}
    <path d="M0 202Q84 22 159 193T290 189Q346 82 395 214Q449 147 486 193Q596 31 692 176L800 122V337H0Z" fill={palette[2]} opacity=".7"/>
    <path d="M0 216Q114 135 224 229Q389 298 506 225T800 195V348H0Z" fill={palette[3]}/>
    <g transform="translate(701 210)">
      {[0,1,2].map(i=><g key={i} transform={"translate(0 "+(-i*36)+") scale("+(1-.14*i)+")"}>
        <rect x="-38" y="-30" width="76" height="36" fill="#b44343"/>
        {[-1,0,1].map(x=><path key={x} d={"M"+(x*20-6)+"-25h12v22h-12Z"} fill="#ffdf79"/>)}
        <path d="M-63-41Q-46-31-5-56V-63H5V-56Q46-31 63-41Q56-26 35-26H-35Q-56-26-63-41" fill="#36365d"/>
        <path d="M-59-37Q0-19 59-37" stroke="#ffbe58" strokeWidth="4" fill="none"/>
      </g>)}
    </g>
    <path d="M0 265H800V450H0Z" fill={"url(#"+id+"lake)"}/>
    {Array.from({length:41},(_,i)=><rect key={i} x={i*131%755} y={270+i*11%175} width={18+i%5*12} height="4" rx="2" fill="#fff9c5" opacity={i%3*.18+.1}/>)}
    <path d="M-6 350Q188 286 439 406V450H-6Z" fill={palette[3]}/>
    <path d="M-6 328Q188 278 445 406L422 421Q202 342-12 402Z" fill={night?"#6374a0":"#afd163"}/>
    <path d="M378 350Q611 175 820 311V410Q647 220 414 386Z" fill="#ad354c"/>
    <path d="M378 350Q611 175 820 311" stroke="#f89d58" strokeWidth="13" fill="none"/>
    <path d="M382 300Q611 125 820 261" stroke="#d24138" strokeWidth="7" fill="none"/>
    {Array.from({length:9},(_,i)=>{
      const f=i/8;
      const x=382+458*f-20*f*f, y=300-350*f+311*f*f;
      return <g key={i} transform={"translate("+x+" "+y+")"}><path d="M0-13V50" stroke="#a0394a" strokeWidth="10"/><circle cy="-15" r="9" fill="#ffdb76"/></g>;
    })}
    <path d="M-26 178Q31 25 179 37L275-12M56 72 40-10" fill="none" stroke="#653755" strokeWidth="16"/>
    <Lantern x={99} y={128} scale={.8}/><Lantern x={188} y={71} scale={.48}/><Lantern x={745} y={39} scale={.6}/>
    {[0,800].map((x,j)=><g key={x} transform={"translate("+x+" 0) scale("+(j?-1:1)+" 1)"}>
      {Array.from({length:26},(_,i)=><g key={i} transform={"translate("+(i*59%(j?101:182))+" "+(i*39%59-11)+" ) rotate("+i*27+") scale("+(0.7+i%5*.16)+")"}>
        {[0,72,144,216,288].map(a=><ellipse key={a} transform={"rotate("+a+")"} cy="-11" rx="10" ry="15" fill={["#ff96ae","#f86990","#ffd0d6"][i%3]}/>)}
        <circle r="6" fill="#ffdb72"/>
      </g>)}
      {Array.from({length:8},(_,i)=><ellipse key={i} cx={i*23%124} cy={389+i*27%64} rx="57" ry="17" fill={i%2?"#197769":"#46ad84"}/>)}
      {[-60,-30,0,30,60].map(i=><ellipse key={i} transform={"translate(100 413) rotate("+i+")"} rx="11" ry="28" cy="-22" fill={i%60?"#ff8ead":"#ffccde"}/>)}
    </g>)}
  </>;
});

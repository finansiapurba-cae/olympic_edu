import type { Diagram } from "../data/theoryMath";

// The equation below each drawing is the text alternative.
const gold="#ffb624", blue="#407cfa", mist="#dcecff", ink="#23447e";
const times=(n:number,render:(i:number)=>React.ReactNode)=>Array.from({length:n},(_,i)=>render(i));

export default function TheoryDiagram({data:[kind,a,b=0,c=0,d=0]}:{data:Diagram}) {
  function draw() {
    switch(kind) {
      case "honey": return times(a,i=>{
        const gone=b>0 && i>=a-b, cool=b<0 && i< -b;
        const width=Math.min(5,a);
        const columns=i<5?width:a-5;
        return <g key={i} transform={`translate(${124+(i%5-(columns-1)/2)*43} ${a<=5?55:i>=5?80:30})`}>
          <path className="honey-drop" d="M0 -21C-5 -14 -17 -4 -17 5a17 16 0 0 0 34 0C17 -4 5 -14 0 -21Z" strokeWidth="2.5"
            fill={gone?"#eef4fc":cool?"url(#blue-syrup)":"url(#gold-syrup)"} stroke={gone?"#9fb6d2":cool?"#2561d1":"#df8608"} strokeDasharray={gone?"4 3":undefined}/>
          {gone?<path d="M-8 -5 8 11M8 -5 -8 11" strokeLinecap="round" stroke="#849bb7" strokeWidth="3"/>:<>
            <path d="M-11 4Q-11 0 -6 -5" stroke="white" strokeWidth="3.5" opacity=".85" strokeLinecap="round"/>
            <path d="M-5 5v1M5 5v1M-2 10Q0 12 2 10" stroke="#243562" fill="none" strokeWidth="2.2" strokeLinecap="round"/>
          </>}
        </g>
      });
      case "tiles":
      case "fence": {
        const size=Math.min(36,100/(b+(c?1:0)),230/a);
        return <g transform={`translate(${124-a*size/2} ${55-size*(b+(c?1:0))/2})`}>
          {times(a*b+c,i=><rect key={i} x={i%a*size+1} y={Math.floor(i/a)*size+1} width={size-2} height={size-2} rx={size/6}
            fill={kind==="fence"?"#ade7aa":i>=a*b || (d && i%a>=d)?gold:i%a%2===0?"#69bafa":blue}/>)}
          {kind==="fence"&&<rect width={a*size} height={b*size} rx="5" fill="none" stroke="#d88116" strokeWidth="5" strokeDasharray="6 2"/>}
        </g>;
      }
      case "pie":return <g transform="translate(124 55)">
        <circle r="53" fill="#cc7935"/><circle r="50" fill="#ffdd94"/>
        {times(a,i=><path key={i} transform={`rotate(${i*360/a})`} d={`M0 0V-48A48 48 0 0 1 ${48*Math.sin(2*Math.PI/a)} ${-48*Math.cos(2*Math.PI/a)}Z`} fill={i<b?gold:mist} stroke="white" strokeWidth="2.5"/>)}
      </g>;
      case "posts":return times(a,i=><g key={i} transform={`translate(${124+28*(i-(a-1)/2)} 55)`}>
        <path d={b?"M-9 28V-10Q-9 -18 0 -18Q9 -18 9 -10V28H5V11H-5V28ZM-10 4H10":"M-9 29V-18L0 -28L9 -18V29Z"} fill={i===b&&b?blue:gold} stroke={i===b&&b?"#325ea3":"#cc7917"} strokeWidth="2"/>
        <circle r="3" fill="white"/>
      </g>);
      case "bars":{
        const amounts=c?[a,b,c]:[a,b];
        const w=Math.min(30,224/Math.max(...amounts));
        return amounts.map((num,i)=><g key={i} transform={`translate(${124-w*Math.max(...amounts)/2} ${c?8+i*33:19+i*42})`}>
          {times(num,k=><rect key={k} x={k*w+1} width={w-2} height={c?27:32} rx="4" fill={[blue,gold,"#16aa86"][i]}/>)}
        </g>);
      }
      case "axis":{
        const left=Math.min(0,a-1);
        const x=(value:number)=>14+(value-left)*22;
        return <g><path stroke="#95aac6" strokeWidth="3" d="M10 64H238"/>
          {times(11,i=><g key={i}><path stroke={ink} strokeWidth="2" d={`M${x(left+i)} 59v11`}/><text x={x(left+i)} y="89">{left+i}</text></g>)}
          {times((b-a)/(c||1),i=><path key={i} fill="none" stroke={blue} strokeWidth="3" d={`M${x(a+i*(c||1))} 51q${11*(c||1)} -37 ${22*(c||1)} 0`}/>)}
          <circle cx={x(a)} cy="64" r="7" fill={blue}/><circle cx={x(b)} cy="64" r="7" fill={gold}/>
        </g>;
      }
      case "clock":return <g transform="translate(124 55)">
        <circle r="52" fill="#fff" stroke={blue} strokeWidth="5"/>
        {times(12,i=><text key={i} x={39*Math.sin(i*Math.PI/6)} y={5-39*Math.cos(i*Math.PI/6)}>{i||12}</text>)}
        <path stroke={ink} strokeWidth="6" strokeLinecap="round" d="M0 0v-23" transform={`rotate(${240+a*2.5})`}/>
        <path stroke="#ec7d1b" strokeWidth="4" strokeLinecap="round" d="M0 0v-32" transform={`rotate(${a*30})`}/>
        <circle r="4" fill={blue}/>
      </g>;
      case "angle":return <g transform="translate(124 98)">
        <path d="M-88 0A88 88 0 0 1 88 0Z" fill={gold}/>
        <path d={`M0 0H88A88 88 0 0 0 ${88*Math.cos(a*Math.PI/180)} ${-88*Math.sin(a*Math.PI/180)}Z`} fill={blue} />
        <path d="M-100 0H100" stroke={ink} strokeWidth="3"/>
      </g>;
      case "dot":return <g transform="translate(80 91)">
        {times(6,i=><g key={i}>
          <path d={`M0 ${-i*16}h80M${i*16} 0v-80`} stroke={i?"#b5c9df":ink} strokeWidth="1.5"/>
          <text x={i*16} y="16">{i}</text>{i>0&&<text x="-12" y={5-i*16}>{i}</text>}
        </g>)}
        <path d={`M0 0h${16*a}v${-16*b}`} fill="none" stroke={blue} strokeDasharray="4 3" strokeWidth="3"/>
        <circle cx={16*a} cy={-16*b} r="6" fill={gold} stroke="#bd6807" strokeWidth="2"/>
      </g>;
      case "circle": return b?<g transform="translate(124 88)">
        {times(b,i=><g key={i} transform={`translate(0 ${-14*i})`}>
          <path d="M-50 -14v14a50 14 0 0 0 100 0v-14Z" fill={blue} stroke="white"/>
          <ellipse cy="-14" rx="50" ry="14" fill="#91d4ff" stroke="white"/>
        </g>)}
      </g>:<g transform="translate(124 55)">
        <circle r={a*10} fill={mist} stroke={blue} strokeWidth="4"/>
        <path d={`M0 0h${10*a}`} stroke="#eb9121" strokeWidth="4"/>
        <circle r="4" fill={ink}/><text x={10*a+14} y="5">{a}</text>
      </g>;
      case "cube":{
        const w=98/(c+(a+b)*.44);
        return <g transform={`translate(${124-(a-b)*w*.81/2} 6) scale(${w})`} stroke="white" strokeWidth={1.4/w}>
          {times(a*b*c,i=>{
            const x=i%a,y=Math.floor(i/a)%b,z=Math.floor(i/(a*b));
            return <g key={i} transform={`translate(${.81*(x-y)} ${(x+y)*.44+z})`}>
              {z===0&&<path d="M0 0 .81 .44 0 .88 -.81 .44Z" fill="#ffc44b"/>}
              {y===b-1&&<path d="M-.81 .44 0 .88V1.88L-.81 1.44Z" fill="#88cfff"/>}
              {x===a-1&&<path d="M.81 .44 0 .88V1.88L.81 1.44Z" fill={blue}/>}
            </g>;
          })}
        </g>
      }
    }
  }
  return <svg className="theory-figure" viewBox="0 0 248 110" aria-hidden="true" fill={ink} textAnchor="middle" fontSize="14" fontWeight="900">
    <defs>
      <linearGradient id="gold-syrup" x2="0" y2="1"><stop stopColor="#ffdf57"/><stop offset="1" stopColor="#ffa314"/></linearGradient>
      <linearGradient id="blue-syrup" x2="0" y2="1"><stop stopColor="#a6eaff"/><stop offset="1" stopColor="#409afa"/></linearGradient>
    </defs>
    {draw()}
  </svg>;
}

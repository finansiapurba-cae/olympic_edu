import { Fragment, useState, type ReactNode } from "react";
import type { Soal } from "../types";
import { useBahasa } from "../i18n";
import { translate } from "../lib/bibi";
import { Diagram } from "./Visualisasi";
import { Angles, CircleModel, DigitSort, FrogPond, Garden, Polygon, Sketch, Solid, Triangle, times } from "./MathDiagrams";
import MathText from "./MathText";

type Props={soal:Soal; revealed:boolean};

function Row({children}:{children:ReactNode}) {
  return <div className="oe-row">{children}</div>;
}
function Token({children,alt,gap}:{children:ReactNode;alt?:boolean;gap?:boolean}) {
  return <span className={"oe-token"+(gap?" oe-gap":alt?" alt":"")}>{children}</span>;
}
function Cells({count,filled,icon,columns=count,unknown=false}:{
  count:number;filled:number;icon?:string;columns?:number;unknown?:boolean;
}) {
  return <div className="oe-tiles" style={{gridTemplateColumns:`repeat(${columns},minmax(0,1fr))`}}>
    {times(count,i=><span key={i} style={{background:i<filled?"#c4eee0":"#fff4d6",
      border:i<filled?"1px solid #3b987b":"1.5px dashed #b9701b"}}>{i<filled?icon:unknown?"?":""}</span>)}
  </div>;
}

function CountGroups({groups, fraction}: {groups:{icon:string;count:number;size:number}[]; fraction?:boolean}) {
  const tr = translate(useBahasa().bahasa);
  const [marked,setMarked] = useState<string[]>([]);
  const sum = groups.reduce((v,g,row)=>v+marked.filter(id=>id.startsWith(row+"-")).length*g.size,0);
  return <div className="oe-stack">
    {groups.map((g,row)=><div className="oe-count-row" key={row}>{times(g.count,i=>{
      const id=row+"-"+i;
      const active=marked.includes(id);
      return <button type="button" key={id} className="oe-count-group" aria-pressed={active}
        aria-label={tr(`Kelompok ${row+1}, gambar ${i+1}, berisi ${g.size}`, `Group ${row+1}, picture ${i+1}, contains ${g.size}`, `第 ${row+1} 組，第 ${i+1} 張，有 ${g.size} 個`)}
        onClick={()=>setMarked(active?marked.filter(n=>n!==id):[...marked,id])}>
        <b aria-hidden="true">{g.icon}</b><span aria-hidden="true">{g.size<=12 ? "●".repeat(g.size) : "× "+g.size}</span>
      </button>;
    })}</div>)}
    <output>{fraction ? tr("Buku yang dipilih","Books selected","選取的書本") : tr("Jumlah yang dihitung","Counted so far","目前計數")} · {sum}</output>
  </div>;
}

function FactorBoard({total,candidates}:{total:number;candidates:number[]}) {
  const [group,setGroup]=useState<number>();
  const tr=translate(useBahasa().bahasa);
  return <div className="oe-stack">
    <Row>{candidates.map(n=><button type="button" className="oe-action" key={n}
      aria-pressed={group===n} onClick={()=>setGroup(group===n?undefined:n)}>{n}</button>)}</Row>
    <div role="img" aria-label={total+" ÷ "+(group??"?")} className="oe-row">
      {times(Math.ceil(total/(group??total)),i=><span key={i} style={{
        display:"inline-flex",flexWrap:"wrap",maxWidth:"100%",padding:5,borderRadius:10,gap:3,
        border:"1px solid #7caed2",background:"#eff8ff"}}>
        {times(Math.min(group??total,total-i*(group??total)),j=>
          <span key={j} style={{background:"#2565ac",width:10,height:10,borderRadius:"50%"}}/>)}
      </span>)}
    </div>
    <span aria-live="polite">{tr("Kelompok berisi","Group size","每組數量")} {group??"?"}</span>
  </div>;
}

/** Project the known quantities from a template once, then localise the caption.
 * The bank's English template keeps the same order in every interface. Tests exercise
 * every template, including extra practice. No distractor or solution text is parsed. */
export default function MathSupport({soal,revealed}:Props) {
  const {bahasa}=useBahasa();
  const tr=translate(bahasa);
  const prompt=soal.teks.en.pertanyaan;
  const nums=(prompt.match(/\d+/g)??[]).map(Number);
  const [a,b,c,d]=nums;
  const answer=revealed?soal.teks[bahasa].pilihan[soal.kunci]:"?";
  const gap=<Token gap>{answer}</Token>;
  const card=(cue:string,graphic:ReactNode,formula?:string)=>
    <figure key={soal.id} className="oe-math" data-math-aid={soal.topik.en}>
      <figcaption>{cue}</figcaption>
      {graphic}
      {(formula || revealed) && <div className="oe-formula">
        {formula && <span>{formula} =</span>}
        <strong><MathText text={answer}/></strong>
      </div>}
    </figure>;
  const part=(total:string,left:string,right:string,share:number)=>
    <Sketch label={left+" + "+right+" = "+total} height={112}>
      <text x="170" y="22">{total}</text>
      <path d="M10 46V35H330V46" stroke="#7295b1" fill="none" strokeWidth="2"/>
      <rect x="10" y="52" width={320*share-2} height="50" rx="9" fill="#cde8ff"/>
      <rect x={12+320*share} y="52" width={318-320*share} height="50" rx="9" fill="#ffe7ae"/>
      <text x={10+160*share} y="82">{left}</text>
      <text x={170+160*share} y="82" fill="#8e4813">{right}</text>
    </Sketch>;
  const equal=(total:number,groups:number,icon:string)=> <div className="oe-stack">
    <Row><Token>{total} {icon}</Token></Row>
    <Cells count={groups} filled={0} unknown/>
    <small>{groups} {tr("bagian sama besar","equal parts","等份")}</small>
  </div>;

  switch(soal.topik.en) {
    case "Missing addends":
      return card(tr("Cari bagian yang belum terisi.","Find the part that is missing.","找出缺少的那一部分。"),
        <><Cells count={b} filled={a} icon="●" columns={Math.min(10,b)}/><div className="oe-formula">{gap} + {a} = {b}</div></>);
    case "Frog jumps":
      return card(tr("Bantu katak melompat dua kali.","Help the frog make two equal hops.","幫青蛙跳兩次，每次一樣遠。"),
        <FrogPond start={a} step={b} revealed={revealed}/>,a+" + "+b+" + "+b);
    case "Sock pairs": {
      const icon=prompt.includes("glove")?"🧤":prompt.includes("shoe")?"👟":"🧦";
      const reverse=prompt.includes("How many pairs");
      return card(tr("Dua benda membentuk satu pasang.","Two items make one pair.","兩件物品配成一雙。"),
        <div className="oe-stack"><Row><span aria-hidden="true">{icon}</span>
          <Token>● ●</Token><small>1 {tr("pasang","pair","雙")}</small></Row>
          <Row>{times(a,i=>reverse?<span key={i} style={{color:"#2258a1"}}>●</span>:<Token key={i}>● ●</Token>)}</Row>
        </div>,a+(reverse?" ÷ 2":" × 2"));
    }
    case "How many more?":
      return card(tr("Bunga yang ada sudah berwarna. Hitung tempat kosong.","Count the empty spots among the flowers.","已有的花放好了。數一數空格。"),
        <Cells count={a} filled={b} icon="🌸" columns={Math.min(5,a)}/>,a+" − "+b);
    case "Counting legs":
    case "Counting wheels": {
      const legs=soal.topik.en==="Counting legs";
      const first=legs?(prompt.includes("rabbit")?"🐇":prompt.includes("goat")?"🐐":"🐈"):"🚲";
      const second=legs?(prompt.includes("hen")?"🐔":"🦆"):"🛺";
      const x=legs?4:2,y=legs?2:3;
      return card(legs?tr("Ketuk hewan untuk menghitung kakinya. Satu titik berarti satu kaki.","Tap each animal to count its legs. Each dot is one leg.","點選動物來數腳。一個圓點代表一隻腳。"):
        tr("Ketuk kendaraan untuk menghitung rodanya. Satu titik berarti satu roda.","Tap each vehicle to count its wheels. Each dot is one wheel.","點選車輛來數輪子。一個圓點代表一個輪子。"),
        <CountGroups key={soal.id} groups={[{icon:first,count:a,size:x},{icon:second,count:b,size:y}]}/>,a+" × "+x+" + "+b+" × "+y);
    }
    case "Number neighbours":
      return card(tr("Maju satu langkah tiap kali.","Move one step at a time.","每次往前走一格。"),
        <Row><Token>{a}</Token> → {gap} → <Token>{b}</Token></Row>);
    case "Halves":
    case "Double it":
      return card(tr("Gabungkan dua bagian yang sama.","Put two equal parts together.","把兩份一樣多的合起來。"),
        part(answer,String(a),String(a),.5));
    case "Train carriages":
      return card(tr("Tiap gerbong membawa penumpang yang sama banyak.","Each carriage carries the same number of children.","每節車廂的人數相同。"),
        <Row>{times(a,i=><span key={i} style={{display:"grid",textAlign:"center",gap:2}}>
          <Token alt={i%2===0}><small>🪟 🪟</small>{b}</Token><small>●&nbsp; ●</small></span>)}</Row>,a+" × "+b);
    case "Break times":
    case "Film length":
      return card(tr("Ikuti jarum menit dari awal sampai akhir.","Follow the minute hand from start to finish.","跟著分針從開始走到結束。"),
        <Diagram spes={{j:"jam",waktu:[[a,b],[c,d]]}} tampil={revealed}/>);
    case "Shop change":
      return card(tr("Uang yang dibayar terdiri dari harga buku dan kembalian.","The payment covers the book and the change.","付的錢等於書價加找零。"),
        part("🪙 "+b,"📘 "+a,answer,Math.max(.22,Math.min(.78,a/b))));
    case "On and off the bus":
      return card(tr("Ikuti penumpang yang naik lalu turun.","Track who gets on and who gets off.","先看上車人數，再看下車人數。"),
        <Row><Token>🚌 {a}</Token>→<Token alt>+{b}</Token>→<Token>−{c}</Token>→{gap}</Row>);
    case "Mystery fruit":
      return card(tr("Nilai kedua apel sama. Cari nilai satu apel dulu.","Both apples have the same value. Start with one apple.","兩個蘋果的值相同，先求一個。"),
        <div className="oe-stack"><Row><Token>🍎</Token>+<Token>🍎</Token>= {a}</Row>
          <Row><Token>🍎</Token>+<Token alt>🍌</Token>= {b}</Row></div>);
    case "Adding consecutive numbers":
      return card(nums.length===1?tr("Bilangan di tengah berjarak satu dari kedua tetangganya.","The middle number is one step from each neighbour.","中間的數與左右兩數各差一。"):
        tr("Pasangkan bilangan pertama dengan yang terakhir.","Pair the first number with the last.","把第一個數和最後一個數配成一對。"),
        nums.length===1?<Row><Token>□ − 1</Token>+{gap}+<Token>□ + 1</Token>= {a}</Row>:
          <Row>{nums.map((n,i)=><Fragment key={n}>{i!==0?" + ":""}<Token alt={i===0||i===nums.length-1}>{n}</Token></Fragment>)}</Row>);
    case "Garden tiles":
      return card(tr("Lihat banyak baris dan isi tiap baris.","Look at the rows and the tiles in each row.","看看有幾排，每排有幾塊。"),
        <Sketch label={a+" × "+b} height={162}>{times(a*b,i=>{
          const s=Math.min(300/b,150/a);
          return <rect key={i} x={170-(b/2-i%b)*s+1} y={81-(a/2-Math.floor(i/b))*s+1} width={s-2} height={s-2} rx="2"
            fill={Math.floor(i/b)%2?"#9edccc":"#6fa8db"}/>;
        })}</Sketch>,a+" × "+b);
    case "Party portions":
    case "Unit prices": {
      const party=soal.topik.en==="Party portions";
      return card(party?tr("Bagikan semua kue sama rata.","Share all the cakes equally.","把蛋糕平均分配。"):
        tr("Setiap buku punya harga yang sama.","Each book has the same price.","每本書的單價一樣。"),
        party?equal(a,b,"🍰"):equal(b,a,"🪙"),party?a+" ÷ "+b:b+" ÷ "+a);
    }
    case "Ribbon lengths":
      return card(tr("Ubah satuannya ke cm sebelum memotong.","Use centimetres before cutting.","先換成公分，再剪下。"),
        part(b+" m",a+" cm",answer+" cm",Math.max(.29,Math.min(.71,a/(b*100)))),b+" × 100 − "+a);
    case "Number machine":
      return card(tr("Masukkan bilangan dari kiri.","Feed the number in from the left.","從左邊放入數字。"),
        <Row><Token>{c}</Token>→<Token alt>× {a}</Token>→<Token alt>+ {b}</Token>→{gap}</Row>);
    case "Number patterns":
      return card(tr("Bandingkan setiap dua suku yang berdekatan.","Compare each pair of neighbours.","比較相鄰兩數的變化。"),
        <Row>{nums.map(n=><Fragment key={n}><Token>{n}</Token> → </Fragment>)}{gap}</Row>);
    case "Counting shapes":
      return prompt.includes("straight line")?
        card(tr("Pilih dua titik ujung. Coba mulai dari titik paling kiri.","Choose two endpoints. Start with the leftmost point.","選兩個端點。先從最左邊開始。"),
          <Sketch label={a+" "+tr("titik","points","個點")} height={94}><path d="M13 47 H327" stroke="#47769b" strokeWidth="3"/>
            {times(a,i=><circle key={i} cx={19+i*302/(a-1)} cy="47" r="7" fill={i?"#2258a1":"#b35313"}/>)}</Sketch>):
        card(tr("Setiap sisi memakai satu batang.","Each side uses one stick.","每條邊使用一根棒子。"),
          <Sketch label={a+" × △ + "+b+" × □"} height={110}>
            <path d="M16 86 L54 21 L92 86Z" fill="#d2f6e3" stroke="#08795e" strokeWidth="4"/>
            <text x="127" y="61">× {a}</text><text x="170" y="61">+</text>
            <rect x="202" y="21" width="65" height="65" fill="#d8ecff" stroke="#2258a1" strokeWidth="4"/>
            <text x="303" y="61">× {b}</text>
          </Sketch>);
    case "Fencing a garden":
      return card(tr("Telusuri keempat sisi pagar.","Trace all four sides of the fence.","沿著圍籬走完四條邊。"),<Garden length={a} width={b}/>);
    case "Digit cards":
      return card(tr("Ketuk angka sesuai urutan. Ketuk lagi untuk melepas.","Tap digits in order. Tap again to remove a digit.","依序點選數字。再點一次可移除。"),<DigitSort digits={nums}/>);
    case "The missing angle":
      return card(tr("Ketiga sudut segitiga berjumlah 180°.","The three angles add up to 180°.","三角形的三個內角合計 180°。"),<Triangle a={a} b={b} answer={answer}/>);
    case "How many boats?":
      return card(tr("Perahu terakhir tidak harus penuh.","The last boat can leave with empty seats.","最後一艘船不必坐滿。"),
        <div className="oe-stack"><Row><Token>{a} 🧒</Token>→<Token gap>{answer} ⛵</Token></Row>
          <Row>⛵ <Token>{"● ".repeat(b)}</Token></Row></div>);
    case "Factors":
      return prompt.includes("Which of these")?
        card(tr("Coba ukuran kelompok. Periksa apakah ada sisa.","Try group sizes and look for leftovers.","試試每組的數量，看看會不會有剩餘。"),
          <FactorBoard total={a} candidates={nums.slice(1)}/>):
        card(tr("Setiap kelompok sama besar.","Each group has the same size.","每組數量相同。"),equal(b,a,"●"));
    case "Angles": {
      const total=prompt.includes("straight line")?180:prompt.includes("right angle")?90:360;
      return card(tr("Bagian berwarna membentuk sudut","The sectors together make","這些扇形合起來是")+" "+total+"°",
        <Angles total={total} a={a} b={b} answer={answer.replace("°","")}/>);
    }
    case "Class surveys":
      return card(tr("Bagian biru menunjukkan pilihan seni.","Blue squares represent the art vote.","藍色方格代表選美術的比例。"),
        <Diagram spes={{j:"persen",p:a,total:b,hasil:answer}} tampil={revealed}/>);
    case "Tank volume":
      return card(tr("Satu kubus 1 dm³ memuat 1 liter.","A 1 dm³ cube holds 1 litre.","每一立方分米可裝一公升。"),
        <Solid a={a} b={b} c={c} unit="dm"/>,a+" × "+b+" × "+c);
    case "Cycling distances":
      return card(tr("Setiap kotak menunjukkan jarak dalam satu jam.","Each tile shows the distance covered in one hour.","每格表示一小時騎的距離。"),
        <Row>🚲{times(b,i=><Token key={i} alt={i%2===1}>{a}<small>km</small></Token>)}🏁</Row>,a+" × "+b);
    case "Chickens and goats":
      return card(tr("Bandingkan jumlah kaki ayam dan kambing.","Compare the legs on a chicken and a goat.","比較雞和羊的腳數。"),
        <div className="oe-stack"><Row><Token>🐔<small>● ●</small></Token><Token alt>🐐<small>● ● ● ●</small></Token></Row>
          <Row>{a} {tr("kepala","heads","個頭")} · {b} {tr("kaki","legs","隻腳")}</Row></div>);
    case "Fractions of an amount":
      return card(tr(`Ada ${a} buku. Pilih ${b} dari ${c} kelompok yang sama besar.`,`There are ${a} books. Select ${b} of the ${c} equal groups.`,`共有 ${a} 本書。從 ${c} 個相等的組中選 ${b} 組。`),
        <CountGroups key={soal.id} groups={[{icon:"📚",count:c,size:a/c}]} fraction/>,a+" ÷ "+c+" × "+b);
    case "Path around a pool":
      return card(tr("Hanya tepi berwarna kuning yang menjadi jalan.","Only the yellow border is the path.","只有黃色外框是步道。"),<Garden length={a} width={b} path/>);
    case "Volume of a cube": {
      const packed=prompt.includes("packed");
      return card(packed?tr("Bandingkan panjang rusuk kubus besar dan kecil.","Compare the large and small cube edges.","比較大、小正方體的邊長。"):
        tr("Hitung volume satu kubus dulu.","Start with the volume of one cube.","先算一個正方體的體積。"),
        <><Solid a={packed?a:b} b={packed?a:b} c={packed?a:b}/>
          <Row>{packed?<Token alt>{b} cm × {b} cm × {b} cm</Token>:<Token>× {a}</Token>}</Row></>);
    }
    case "Cube roots":
      return card(tr("Cari panjang rusuk dari volume tiap kubus.","Find the side length from each cube’s volume.","根據兩個正方體的體積求出邊長。"),
        <Sketch label={"∛"+b+(prompt.includes("+")?" + ":" − ")+"∛"+d} height={146}>
          {[b,d].map((v,i)=><g key={i} transform={`translate(${27+i*179} 9)`}>
            <path d="M0 30 L34 6 H115 L81 30Z" stroke="#2258a1" fill="#dbf3ff"/>
            <path d="M81 30 L115 6 V86 L81 110Z" stroke="#2258a1" fill="#a0c9e9"/>
            <rect x="0" y="30" width="81" height="80" stroke="#2258a1" fill="#cde8ff"/>
            <text x="40" y="75">{v}</text><text x="40" y="132">?</text>
          </g>)}<text x="170" y="82" fontSize="26">{prompt.includes("+")?"+":"−"}</text>
        </Sketch>);
    case "3D shapes":
      return card(tr("Ikuti setiap rusuk termasuk garis putus-putus.","Trace every edge, including the dashed ones.","沿著所有的邊走，也要算虛線。"),<Solid a={a} b={b} c={c} wire/>);
    case "Discount hunt":
      return card(tr("Kurangi potongan dari harga semula.","Take the discount off the original price.","從原價減去折扣金額。"),
        <div className="oe-stack"><Row>👜 {a} 🪙</Row><Cells count={20} columns={10} filled={(100-b)/5}/>
          <Row><Token alt>{tr("Bayar","Pay","實付")} {answer}</Token><Token gap>−{b}%</Token></Row></div>);
    case "Juice ratios":
      return card(tr("Tiap kotak berisi volume yang sama.","Each part holds the same volume.","每份的容量都一樣。"),
        <div className="oe-stack"><Row><Token alt>🍊 {a}</Token><Token gap>💧 {b}</Token> · {c} L</Row>
          <Cells count={a+b} filled={a}/></div>,c+" ÷ ("+a+" + "+b+") × "+a);
    case "Map scales":
      return card(tr("Ubah jarak peta menjadi cm sebenarnya, lalu km.","Convert the map length to real centimetres, then kilometres.","先換算實際公分數，再換成公里。"),
        <Sketch label={c+" cm · 1 : "+b} height={128}>
          <rect x="13" y="35" width="314" height="61" rx="15" fill="#d6f3e6"/>
          <path d="M29 65 H311" stroke="#23678a" strokeWidth="4"/>
          {times(c+1,i=><path key={i} d={`M${29+i*282/c} 56v18`} stroke="#2258a1" strokeWidth="2"/>)}
          <text x="170" y="24">{c} cm</text><text x="170" y="121">1 : {b}</text>
        </Sketch>);
    case "Balance the scales":
      return card(tr("Kedua sisi sama berat.","Both sides weigh the same.","天平兩邊一樣重。"),
        <Sketch label={a+" × □ + "+b+" kg = "+c+" kg"} height={130}>
          <path d="M170 76 L140 120 H200Z" fill="#ffd786" stroke="#a44d0e" strokeWidth="2"/>
          <path d="M30 77 H310" stroke="#1c4261" strokeWidth="6"/>
          <rect x="14" y="20" width="140" height="54" rx="9" fill="#c7e9ff"/><text x="84" y="54">{a} × □ + {b} kg</text>
          <rect x="186" y="20" width="140" height="54" rx="9" fill="#c7f5e2"/><text x="256" y="54">{c} kg</text>
          <circle cx="170" cy="77" r="6" fill="#a44d0e"/>
        </Sketch>);
    case "Meeting in the middle":
      return card(tr("Kedua kereta memperpendek jarak tiap jam.","Both trains close the gap each hour.","兩列火車每小時都在縮短距離。"),
        <Sketch label={b+" km/h → "+a+" km ← "+c+" km/h"} height={112}>
          <path d="M16 36 V20H324V36 M20 67 H320" stroke="#a4c4d3" fill="none" strokeWidth="2"/>
          <rect x="109" y="2" width="122" height="34" rx="12" fill="#e0f0ff"/><text x="170" y="25">{a} km</text>
          <text x="53" y="76" fontSize="32">🚆</text><text x="287" y="76" fontSize="32">🚆</text>
          <path d="M78 67 H138 l-9 -9 M138 67 l-9 9 M262 67 H202l9 -9M202 67l9 9" stroke="#08795e" fill="none" strokeWidth="4"/>
          <text x="66" y="104">{b} km/h</text><text x="274" y="104">{c} km/h</text>
        </Sketch>);
    case "Polygon diagonals":
      return card(tr("Hubungkan titik sudut dengan titik yang bukan tetangganya.","Connect a corner to corners that are not next to it.","從一個頂點連到不相鄰的頂點。"),
        <Polygon sides={a} all={prompt.startsWith("How many diagonals does")} revealed={revealed}/>);
    case "Area of a circle":
    case "Circumference": {
      const kind=prompt.includes("garden")?"ring":prompt.includes("half circle")?"half":prompt.includes("quarter circle")?"quarter":
        prompt.includes("wheel")?"wheel":prompt.includes("circumference")?"around":"diameter";
      const cue=kind==="ring"?tr("Hitung daerah hijau di luar kolam.","Find the green area outside the pond.","求池塘外的綠色面積。"):
        kind==="wheel"?tr("Satu putaran menempuh satu keliling.","One full turn covers one circumference.","滾一圈的距離就是一個圓周長。"):
        kind==="around"?tr("Garis tengah melewati pusat lingkaran.","The diameter passes through the centre.","直徑通過圓心。"):
        tr("Perhatikan bagian yang diwarnai.","Look at the shaded area.","觀察塗色的範圍。");
      return card(cue,<CircleModel kind={kind} a={a} b={b}/>);
    }
    case "LCM":
      return card(tr("Lanjutkan kedua pola waktu sampai bertemu lagi.","Continue both time patterns until they meet again.","繼續兩個時間規律，找出下次同時閃燈的時間。"),
        <div className="oe-stack">{[a,b].map((v,i)=><Row key={i}>{i?"🔵":"🔴"}<Token>0 s</Token>→<Token>{v} s</Token>→<Token alt>+{v} s</Token>⋯</Row>)}</div>);
    case "GCF":
      return card(tr("Setiap tas harus mendapat isi yang sama.","Every bag must get the same mix.","每袋都要裝一樣多的蘋果和橘子。"),
        <div className="oe-stack"><Row><Token>🍎 {a}</Token><Token alt>🍊 {b}</Token></Row><Row>↓</Row>
          <Row><Token>🍎 🍊</Token>× {gap}</Row></div>);
    default:
      // Future templates still get a labelled scratch board rather than a blank panel.
      return card(soal.topik[bahasa],<Row>{nums.map((n,i)=><Token key={i}>{n}</Token>)}{gap}</Row>);
  }
}

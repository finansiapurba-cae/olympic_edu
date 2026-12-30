import type { Huruf,Kelas,Soal,SpesVisual,Teks3 } from "../../types";
import { makeRng } from "../../../scripts/soal/lib.mjs";
type Options = { step?:number; gaps?:number[]; min?:number; max?:number; visual?:SpesVisual };
type Task=[question:Teks3,answer:number,working:string,options?:Options];
/** A whole number from lo to hi. */
type Dice=(lo:number,hi:number)=>number;
// The first ten questions of a topic use i. Extra map practice passes dice for new numbers.
type Topic=[name:Teks3,create:(i:number,r?:Dice)=>Task];
const tr=(id:string,en:string,zh:string)=>({id,en,zh});
const missing=(a:number,b:number):Task=>[tr("Isi kotak.","Fill the box.","填入正確的數。"),b,"□ + "+a+" = "+(a+b)+" → □ = "+(a+b)+" − "+a+" = "+b];

// Reuse the original answer and spread without consuming extra draws from the bank.
// This keeps saved answers valid and the following topics on their existing question IDs.
function scores(answer:number, spread:number):Task {
  const rng=makeRng(answer*100+spread);
  const findMissing=rng.int(0,2)===0;
  const headroom=100-answer;
  const n=rng.int(findMissing || spread>headroom ? 3 : 2,4);
  const low=answer-spread;
  if(findMissing) {
    const shift=rng.shuffle([-3,-2,-1,1,2,3]).find(d=>{
      const high=answer+spread+(n===3?3:2)*d;
      return high>low && high!==answer && high<=100;
    })!;
    const mean=answer+shift;
    const known=n===3 ? [low,answer+spread+3*shift] : [low,answer+2*shift,answer+spread+2*shift];
    const data=rng.shuffle([...known,null]);
    const list=data.map(v=>v??"□").join(", ");
    const work=n+" × "+mean+" − ("+known.join(" + ")+") = "+answer;
    return [tr("Rata-rata skor "+list+" adalah "+mean+". Berapa skor yang hilang?",
      "The mean of "+list+" is "+mean+". What is the missing score?",
      list+" 的平均分數是 "+mean+"。空格裡應填幾分？"),answer,work,
      {max:100,visual:{j:"rata",data,min:0,target:mean,hasil:answer}}];
  }
  // Split the shortfall between two higher scores, keeping both at or below 100.
  const shortfall=spread+Number(n===4);
  const split=rng.int(Math.max(1,shortfall-headroom),Math.min(spread-1,headroom));
  const data=rng.shuffle(n===2 ? [low,answer+spread] :
    n===3 ? [low,answer+split,answer+shortfall-split] : [low,answer-1,answer+split,answer+shortfall-split]);
  const list=data.join(", ");
  return [tr("Berapa rata-rata dari skor "+list+"?","Find the mean of these scores: "+list+".",
    "得分為 "+list+"。平均幾分？"),answer,"("+data.join(" + ")+") ÷ "+n+" = "+answer,
    {min:low,max:Math.max(...data),visual:{j:"rata",data,min:0,hasil:answer}}];
}

const trails:Record<Kelas,Topic[]> = {
  1:[
    [tr("Kotak penjumlahan","Missing addends","加法填空"),(i,r)=>{
      const [prompt,key,work]=r?missing(r(1,14),r(1,9)):missing(2+i,1+(i*3)%9);
      const expression=work.split(" →")[0];
      return [tr(prompt.id+" "+expression,prompt.en+" "+expression,prompt.zh+expression),key,work];
    }],
    [tr("Lompatan katak","Frog jumps","青蛙跳數"),(i,r)=>{
      const [a,b]=r?[r(1,30),r(2,6)]:[i+1,i<5?2:3];
      return [tr("Katak mulai di "+a+" dan maju dua kali, masing-masing "+b+" langkah. Di angka berapa ia berhenti?",
        "A frog starts on "+a+" and hops forward twice, "+b+" spaces each time. Where does it land?","青蛙從 "+a+" 出發，往前跳兩次，每次 "+b+" 格。最後到哪一格？"),a+2*b,a+" + "+b+" + "+b+" = "+(a+2*b),{gaps:[b]}];
    }],
    [tr("Pasangan kaus kaki","Sock pairs","襪子配對"),(i,r)=>{
      if(r) {
        const n=r(2,15),[id,en,zh]=[["sepatu","shoes","隻鞋子"],["sarung tangan","gloves","隻手套"],["kaus kaki","socks","隻襪子"]][r(0,2)],back=r(0,1)===1;
        return back ? [tr("Bibi punya "+2*n+" "+id+". Berapa pasang yang bisa dibuat?","Bibi has "+2*n+" "+en+". How many pairs can she make?","Bibi 有 "+2*n+" "+zh+"，可以配成幾雙？"),n,n+" + "+n+" = "+2*n]
          : [tr("Ada "+n+" pasang "+id+". Berapa buah semuanya?","There are "+n+" pairs of "+en+". How many "+en+" is that?","有 "+n+" 雙，一共有幾"+zh+"？"),2*n,n+" + "+n+" = "+2*n,{step:2}];
      }
      return [tr("Ada "+(i+1)+" pasang kaus kaki. Berapa kaus kaki semuanya?","How many socks are in "+(i+1)+" "+(i?"pairs":"pair")+"?","有 "+(i+1)+" 雙襪子，共有幾隻襪子？"),2*(i+1),(i+1)+" + "+(i+1)+" = "+2*(i+1),{step:2}];
    }],
    [tr("Berapa lagi?","How many more?","還差多少"),(i,r)=>{
      const a=r?r(6,20):6+i,b=r?r(1,a-1):2+(i*3)%5;
      return [tr("Bibi mau "+a+" bunga. Ia baru punya "+b+". Berapa bunga lagi?","Bibi wants "+a+" flowers. She has "+b+" so far. How many more does she need?","Bibi 想要 "+a+" 朵花，現在有 "+b+" 朵。還差幾朵？"),a-b,a+" − "+b+" = "+(a-b),{max:a}];
    }],
    [tr("Hitung kaki","Counting legs","數一數腳"),(i,r)=>{
      if(r) {
        const a=r(1,4),b=r(1,5),[x,xe,xz]=[["kucing","cat","貓"],["kelinci","rabbit","兔子"],["kambing","goat","山羊"]][r(0,2)],[y,ye,yz]=[["bebek","duck","鴨子"],["ayam","hen","母雞"]][r(0,1)];
        return [tr("Ada "+a+" "+x+" dan "+b+" "+y+". Berapa kaki semuanya?","Count the legs of "+a+" "+xe+(a>1?"s":"")+" and "+b+" "+ye+(b>1?"s":"")+". How many are there?","有 "+a+" 隻"+xz+"和 "+b+" 隻"+yz+"。一共有幾隻腳？"),4*a+2*b,"4 × "+a+" + 2 × "+b+" = "+(4*a+2*b),{step:2}];
      }
      const a=1+i%3,b=1+Math.floor(i/3);
      return [tr("Ada "+a+" kucing dan "+b+" bebek. Berapa kaki semuanya?","There "+(a>1?"are ":"is ")+a+" cat"+(a>1?"s":"")+" and "+b+" duck"+(b>1?"s":"")+". How many legs altogether?","有 "+a+" 隻貓和 "+b+" 隻鴨子。一共有幾隻腳？"),4*a+2*b,"4 × "+a+" + 2 × "+b+" = "+(4*a+2*b),{step:2}];
    }],
    [tr("Tetangga angka","Number neighbours","數字鄰居"),(i,r)=>{
      const [a]=r?[r(2,98)]:[[7,12,19,24,30,38,41,56,69,80][i]];
      return [tr("Angka berapa yang ada di antara "+(a-1)+" dan "+(a+1)+"?","Which number sits between "+(a-1)+" and "+(a+1)+"?",(a-1)+" 和 "+(a+1)+" 的中間是哪個數？"),a,(a-1)+" + 1 = "+a,{max:100}];
    }],
  ],
  2:[
    [tr("Gerbong kereta","Train carriages","火車車廂"),(i,r)=>{
      const [a,b]=r?[r(2,10),r(2,10)]:[i+2,2+i%4];
      return [tr(a+" gerbong masing-masing berisi "+b+" anak. Berapa anak semuanya?",a+" carriages each carry "+b+" children. How many children are there?",a+" 節車廂，每節有 "+b+" 個孩子。一共有幾個孩子？"),a*b,a+" × "+b+" = "+a*b,{gaps:[a,b]}];
    }],
    [tr("Jam istirahat","Break times","休息時間"),(i,r)=>{
      const [a,b]=r?[r(7,14),5*r(1,11)]:[3+i%5,5*(i+1)];
      return [tr("Istirahat dari pukul "+a+".00 sampai "+a+"."+String(b).padStart(2,"0")+". Berapa menit?",
        "Break starts at "+a+":00 and ends at "+a+":"+String(b).padStart(2,"0")+". How many minutes is that?",
        "從 "+a+" 點整休息到 "+a+" 點 "+b+" 分，共幾分鐘？"),b,b+" − 0 = "+b,{step:5,max:60}];
    }],
    [tr("Kembalian toko","Shop change","商店找零"),(i,r)=>{
      const a=r?r(12,60):10+i*3,b=r?a+r(5,40):50+i*5;
      return [tr("Buku harganya "+a+" koin. Kamu membayar "+b+" koin. Berapa kembalianmu?","A book costs "+a+" coins. You pay "+b+". How much change do you get?","一本書 "+a+" 元，付 "+b+" 元，要找回多少元？"),b-a,b+" − "+a+" = "+(b-a),{max:b}];
    }],
    [tr("Naik turun bus","On and off the bus","公車上下車"),(i,r)=>{
      const [a,b,c]=r?[r(12,50),r(3,12),r(2,11)]:[15+i*2,4+i%5,3+(i*2)%7];
      return [tr("Di bus ada "+a+" orang. "+b+" naik, lalu "+c+" turun. Berapa orang sekarang?","There are "+a+" people on a bus. "+b+" get on, then "+c+" get off. How many are on the bus now?","公車上有 "+a+" 人，上來 "+b+" 人，又下去 "+c+" 人。現在有幾人？"),a+b-c,a+" + "+b+" − "+c+" = "+(a+b-c),{gaps:[b,c]}];
    }],
    [tr("Buah misterius","Mystery fruit","神祕水果"),(i,r)=>{
      const [a,b]=r?[r(2,12),r(2,15)]:[2+i,3+(i*3)%8];
      return [tr("🍎 + 🍎 = "+2*a+" dan 🍎 + 🍌 = "+(a+b)+". Berapa nilai 🍌?","🍎 + 🍎 = "+2*a+" and 🍎 + 🍌 = "+(a+b)+". What is 🍌 worth?","🍎 + 🍎 = "+2*a+"，🍎 + 🍌 = "+(a+b)+"。🍌 是多少？"),b,"🍎 = "+a+" → 🍌 = "+(a+b)+" − "+a+" = "+b];
    }],
    [tr("Dua kali lipat","Double it","加倍遊戲"),(i,r)=>{
      const [a]=r?[r(6,75)]:[6+i*3];
      return [tr("Kemarin Bibi mengumpulkan "+a+" tetes madu. Hari ini dua kali lipatnya. Berapa hari ini?","Bibi gathered "+a+" drops of honey yesterday and double that today. How many today?","Bibi 昨天採了 "+a+" 滴蜂蜜，今天採的是昨天的兩倍。今天採了幾滴？"),2*a,"2 × "+a+" = "+2*a,{step:2}];
    }],
  ],
  3:[
    [tr("Kebun petak","Garden tiles","花園鋪磚"),(i,r)=>{
      const [a,b]=r?[r(3,15),r(3,9)]:[i+3,3+i%5];
      return [tr("Taman punya "+a+" baris, tiap baris "+b+" ubin. Berapa ubin?", "A garden has "+a+" rows of "+b+" tiles. How many tiles in all?", "花園有 "+a+" 排地磚，每排 "+b+" 塊。共有幾塊？"),a*b,a+" × "+b+" = "+a*b,{gaps:[a,b]}];
    }],
    [tr("Pesta berbagi","Party portions","派對平分"),(i,r)=>{
      const [a,b]=r?[r(2,12),r(2,9)]:[i+2,3+i%4];
      return [tr(a*b+" kue dibagi rata untuk "+b+" anak. Berapa kue tiap anak?",a*b+" cakes are shared equally among "+b+" children. How many does each child get?",a*b+" 塊蛋糕平均分給 "+b+" 人。每人幾塊？"),a,a*b+" ÷ "+b+" = "+a];
    }],
    [tr("Panjang pita","Ribbon lengths","彩帶長度"),(i,r)=>{
      const [a,b]=r?[r(1,9),r(11,95)]:[i+1,15+i*7];
      return [tr("Pita sepanjang "+a+" m dipotong "+b+" cm. Berapa cm sisanya?", "You cut "+b+" cm off a "+a+" m ribbon. How many centimetres remain?",a+" 公尺的彩帶剪掉 "+b+" 公分。還剩幾公分？"),100*a-b,a+" × 100 − "+b+" = "+(100*a-b),{gaps:[100],max:a*100}];
    }],
    [tr("Hitung roda","Counting wheels","數輪子"),(i,r)=>{
      const [a,b]=r?[r(2,12),r(2,9)]:[2+i,1+i%5];
      return [tr("Ada "+a+" sepeda roda dua dan "+b+" sepeda roda tiga. Berapa roda semuanya?","A shop has "+a+" bicycles and "+b+" tricycles. How many wheels are there altogether?","店裡有 "+a+" 輛兩輪車和 "+b+" 輛三輪車。一共有幾個輪子？"),2*a+3*b,"2 × "+a+" + 3 × "+b+" = "+(2*a+3*b)];
    }],
    [tr("Mesin angka","Number machine","數字機器"),(i,r)=>{
      const [a,b,c]=r?[r(3,12),r(2,9),r(3,25)]:[4+i,2+i%4,5+i*2];
      return [tr("Mesin mengalikan angka dengan "+b+", lalu menambah "+c+". Kalau masuk "+a+", keluar berapa?","A machine multiplies by "+b+", then adds "+c+". You put in "+a+". What comes out?","機器先把數乘以 "+b+"，再加 "+c+"。放進 "+a+"，會出來多少？"),a*b+c,a+" × "+b+" + "+c+" = "+(a*b+c),{gaps:[b,c]}];
    }],
    [tr("Lama film","Film length","電影多長"),(i,r)=>{
      const [h,m,e]=r?[r(1,10),5*r(5,11),5*r(1,11)]:[1+i%6,5*(i%4+7),5*(i+1)];
      const time=(x:number,y:number,sep:string)=>x+sep+String(y).padStart(2,"0");
      return [tr("Film mulai pukul "+time(h,m,".")+" dan selesai pukul "+time(h+1,e,".")+". Berapa menit lamanya?","A film starts at "+time(h,m,":")+" and ends at "+time(h+1,e,":")+". How many minutes long is it?","電影 "+time(h,m,":")+" 開始，"+time(h+1,e,":")+" 結束。片長幾分鐘？"),60-m+e,"(60 − "+m+") + "+e+" = "+(60-m+e),{step:5}];
    }],
  ],
  4:[
    [tr("Harga per buah","Unit prices","算單價"),(i,r)=>{
      const [a,b]=r?[r(3,25),r(3,9)]:[i+4,i%4+4];
      return [tr(b+" buku harganya "+a*b+" koin. Berapa harga satu buku jika semua sama?",b+" identical books cost "+a*b+" coins in total. What is the price of one?",b+" 本相同的書共 "+a*b+" 元。每本多少元？"),a,a*b+" ÷ "+b+" = "+a];
    }],
    [tr("Pagar taman","Fencing a garden","花園圍籬"),(i,r)=>{
      const a=r?r(8,40):10+i,b=r?r(3,a-1):4+i%4;
      return [tr("Kebun berbentuk persegi panjang "+a+" m × "+b+" m. Berapa meter pagar untuk keempat sisinya?", "A rectangular garden measures "+a+" m by "+b+" m. How many metres of fencing surround it?", "長方形花園長 "+a+" 公尺，寬 "+b+" 公尺。四周共需幾公尺圍籬？"),2*(a+b),"2 × ("+a+" + "+b+") = "+2*(a+b),{step:2,gaps:[a+b]}];
    }],
    [tr("Skor rata-rata","Average scores","平均得分"),(i,r)=>{
      const [a,b]=r?[r(20,90),r(2,15)]:[30+i*5,2+i];
      return scores(a,b);
    }],
    [tr("Kartu angka","Digit cards","數字卡片"),(i,r)=>{
      const d=r?r(1,7):0,e=r?r(d+1,8):0;
      const [a,b,c]=r?[d,e,r(e+1,9)]:[[1,3,5],[2,4,7],[1,6,8],[3,5,9],[2,3,8],[4,6,9],[1,2,7],[5,7,8],[3,4,6],[2,5,9]][i];
      const big=100*c+10*b+a,small=100*a+10*b+c;
      return [tr("Dari kartu "+a+", "+b+", "+c+" dibuat bilangan tiga angka terbesar dan terkecil. Berapa selisihnya?","Use the cards "+a+", "+b+" and "+c+" once each to make the largest and the smallest three-digit numbers. What is the difference?","用數字卡 "+a+"、"+b+"、"+c+" 各一次，排出最大和最小的三位數。兩數相差多少？"),big-small,big+" − "+small+" = "+(big-small),{step:9,gaps:[90,99]}];
    }],
    [tr("Sudut yang hilang","The missing angle","找出缺少的角"),(i,r)=>{
      const [a,b]=r?[r(25,80),r(30,75)]:[35+i*5,40+(i*7)%30];
      return [tr("Dua sudut segitiga besarnya "+a+"° dan "+b+"°. Berapa derajat sudut ketiga?","Two angles of a triangle measure "+a+"° and "+b+"°. How many degrees is the third?","三角形的兩個角是 "+a+"° 和 "+b+"°。第三個角是幾度？"),180-a-b,"180 − "+a+" − "+b+" = "+(180-a-b)];
    }],
    [tr("Berapa perahu?","How many boats?","需要幾艘船"),(i,r)=>{
      const b=r?r(3,9):4+i%4,k=r?r(3,12):3+i,a=b*(k-1)+(r?r(1,b-1):1+i%(b-1));
      return [tr(a+" anak naik perahu. Satu perahu muat "+b+" anak. Paling sedikit berapa perahu?",a+" children want to cross a lake. Each boat holds "+b+". What is the smallest number of boats they need?",a+" 個孩子要坐船，每艘最多坐 "+b+" 人。最少需要幾艘？"),k,a+" ÷ "+b+" = "+Math.floor(a/b)+" … "+a%b+" → "+Math.floor(a/b)+" + 1 = "+k];
    }],
  ],
  5:[
    [tr("Survei kelas","Class surveys","班級調查"),(i,r)=>{
      const [a,b]=r?[20*r(1,10),5*r(1,19)]:[20*(1+i%3),5*(i+1)];
      return [tr("Dari "+a+" siswa, "+b+"% memilih seni. Berapa siswa memilih seni?",b+"% of "+a+" students chose art. How many chose art?",a+" 位學生中有 "+b+"% 選美術。幾位學生選美術？"),a*b/100,a+" × "+b+" ÷ 100 = "+a*b/100,{max:a}];
    }],
    [tr("Isi akuarium","Tank volume","魚缸容積"),(i,r)=>{
      const [a,b,c]=r?[r(2,12),r(2,8),r(2,9)]:[i+3,2+i%3,4+i%5];
      return [tr("Ukuran dalam akuarium balok "+a+" × "+b+" × "+c+" dm. Berapa liter jika penuh?","A rectangular tank measures "+a+" × "+b+" × "+c+" dm inside. How many litres does it hold?","長方體魚缸內部為 "+a+" × "+b+" × "+c+" 分米。可裝幾公升水？"),a*b*c,a+" × "+b+" × "+c+" = "+a*b*c+" dm³ = "+a*b*c+" L",{gaps:[a*b,b*c,a*c]}];
    }],
    [tr("Jarak bersepeda","Cycling distances","自行車路程"),(i,r)=>{
      const [a,b]=r?[r(8,30),r(2,6)]:[i+8,2+i%4];
      return [tr("Sepeda melaju "+a+" km/jam selama "+b+" jam. Berapa km jaraknya?","A cyclist travels at "+a+" km/h for "+b+" hours. How far in kilometres?","以每小時 "+a+" 公里的速度騎車 "+b+" 小時。共幾公里？"),a*b,a+" × "+b+" = "+a*b,{gaps:[a,b]}];
    }],
    [tr("Ayam dan kambing","Chickens and goats","雞兔同籠"),(i,r)=>{
      const [g,c]=r?[r(2,20),r(2,20)]:[2+i,3+(i*5)%9];
      return [tr("Di kandang ada ayam dan kambing: "+(g+c)+" kepala dan "+(4*g+2*c)+" kaki. Berapa kambingnya?","A pen holds chickens and goats. There are "+(g+c)+" heads and "+(4*g+2*c)+" legs. How many goats are there?","圍欄裡有雞和羊，共有 "+(g+c)+" 個頭、"+(4*g+2*c)+" 隻腳。羊有幾隻？"),g,"("+(4*g+2*c)+" − 2 × "+(g+c)+") ÷ 2 = "+g,{max:g+c}];
    }],
    [tr("Pecahan dari jumlah","Fractions of an amount","總數的幾分之幾"),(i,r)=>{
      const d=r?r(3,9):3+i%4,n=r?r(1,d-1):1+i%(d-1),k=r?r(3,12):4+i;
      return [tr("Ada "+d*k+" buku. Sebanyak "+n+"/"+d+" adalah buku cerita. Berapa buku cerita?","A shelf holds "+d*k+" books and "+n+"/"+d+" of them are stories. How many are stories?","書架上有 "+d*k+" 本書，其中 "+n+"/"+d+" 是故事書。故事書有幾本？"),n*k,d*k+" ÷ "+d+" × "+n+" = "+n*k,{gaps:[k],max:d*k}];
    }],
    [tr("Jalan di tepi kolam","Path around a pool","泳池邊的步道"),(i,r)=>{
      const a=r?r(5,25):6+i,b=r?r(3,a-1):4+i%4;
      return [tr("Kolam "+a+" m × "+b+" m dikelilingi jalan selebar 1 m. Berapa m² luas jalannya?","A pool measuring "+a+" m by "+b+" m has a path 1 m wide all around it. What is the area of the path in m²?","泳池長 "+a+" 公尺、寬 "+b+" 公尺，四周有 1 公尺寬的步道。步道面積是幾平方公尺？"),(a+2)*(b+2)-a*b,(a+2)+" × "+(b+2)+" − "+a+" × "+b+" = "+((a+2)*(b+2)-a*b),{step:2}];
    }],
  ],
  6:[
    [tr("Berburu diskon","Discount hunt","折扣挑戰"),(i,r)=>{
      const [a,b]=r?[20*r(3,30),5*r(1,14)]:[120+i*20,10+i*5];
      return [tr("Harga tas "+a+" koin, diskon "+b+"%. Berapa yang harus dibayar?","A bag costs "+a+" coins before a "+b+"% discount. What is the sale price?","背包原價 "+a+" 元，降價 "+b+"%。售價多少元？"),a*(100-b)/100,a+" × (100 − "+b+") ÷ 100 = "+a*(100-b)/100,{max:a}];
    }],
    [tr("Rasio jus","Juice ratios","果汁調配"),(i,r)=>{
      const a=r?r(1,8):i%4+2,b=a+1,c=r?r(2,20):i+3;
      return [tr("Rasio sari buah dan air "+a+" : "+b+". Untuk campuran "+(a+b)*c+" L, berapa liter sari buah?","Juice and water are mixed in the ratio "+a+" to "+b+". How many litres of juice are in "+(a+b)*c+" L?","果汁和水的比為 "+a+" 比 "+b+"，混合後共 "+(a+b)*c+" 公升。果汁有幾公升？"),a*c,(a+b)*c+" ÷ ("+a+" + "+b+") × "+a+" = "+a*c,{gaps:[c],max:(a+b)*c}];
    }],
    [tr("Skala perjalanan","Map scales","地圖比例尺"),(i,r)=>{
      const [a,b]=r?[r(2,20),r(1,9)]:[i+3,i%4+2];
      return [tr("Pada peta berskala 1 : "+b+"00000, jarak dua kota "+a+" cm. Berapa km jarak sebenarnya?","On a map at 1 : "+b+"00000 two towns are "+a+" cm apart. How many kilometres apart are they?", "地圖比例尺為 1 比 "+b+"00000，兩地相距 "+a+" 公分。實際距離幾公里？"),a*b,a+" × "+b+"00000 ÷ 100000 = "+a*b,{gaps:[a,b]}];
    }],
    [tr("Timbangan seimbang","Balance the scales","天平方程式"),(i,r)=>{
      const [x,a,b]=r?[r(2,20),r(2,9),r(2,20)]:[3+i,2+i%5,4+(i*3)%11];
      return [tr("Timbangan seimbang: "+a+" kotak sama berat dan "+b+" kg di kiri, "+(a*x+b)+" kg di kanan. Berapa kg satu kotak?","Scales balance with "+a+" equal boxes and "+b+" kg on the left and "+(a*x+b)+" kg on the right. How many kilograms is one box?","天平左邊有 "+a+" 個一樣重的箱子和 "+b+" 公斤，右邊是 "+(a*x+b)+" 公斤，剛好平衡。一個箱子重幾公斤？"),x,"("+(a*x+b)+" − "+b+") ÷ "+a+" = "+x];
    }],
    [tr("Saling mendekat","Meeting in the middle","相向而行"),(i,r)=>{
      const [t,a,b]=r?[r(2,6),5*r(8,18),5*r(6,14)]:[2+i%4,40+i*5,30+i*5];
      return [tr("Dua kota berjarak "+t*(a+b)+" km. Dua kereta berangkat bersamaan dan saling mendekat, "+a+" km/jam dan "+b+" km/jam. Setelah berapa jam bertemu?","Two towns are "+t*(a+b)+" km apart. Two trains leave at the same time and travel towards each other at "+a+" km/h and "+b+" km/h. After how many hours do they meet?","兩地相距 "+t*(a+b)+" 公里，兩列火車同時相向出發，時速分別是 "+a+" 和 "+b+" 公里。幾小時後相遇？"),t,t*(a+b)+" ÷ ("+a+" + "+b+") = "+t];
    }],
    [tr("Diagonal segi banyak","Polygon diagonals","多邊形對角線"),(i,r)=>{
      if(r) {
        const n=r(4,24),kind=r(0,2);
        if(kind===0) return [tr("Dari satu titik sudut segi-"+n+", berapa diagonal yang bisa ditarik?","How many diagonals start at one corner of a polygon with "+n+" sides?","從 "+n+" 邊形的一個頂點可以畫出幾條對角線？"),n-3,n+" − 3 = "+(n-3)];
        if(kind===1) return [tr("Semua diagonal dari satu titik sudut membagi segi-"+n+" menjadi berapa segitiga?","All the diagonals from one corner cut a polygon with "+n+" sides into triangles. How many triangles?","從 "+n+" 邊形的一個頂點畫出所有對角線，會分成幾個三角形？"),n-2,n+" − 2 = "+(n-2)];
        return [tr("Berapa jumlah semua sudut dalam segi-"+n+" (dalam derajat)?","What do all the inside angles of a polygon with "+n+" sides add up to, in degrees?",n+" 邊形的內角和是幾度？"),(n-2)*180,"("+n+" − 2) × 180 = "+(n-2)*180,{step:180}];
      }
      const n=4+i;
      return [tr("Berapa banyak diagonal pada segi-"+n+"?","How many diagonals does a polygon with "+n+" sides have?",n+" 邊形有幾條對角線？"),n*(n-3)/2,n+" × ("+n+" − 3) ÷ 2 = "+n*(n-3)/2];
    }],
  ],
};

/** Choose a numeric rank separately from the saved letter. Use a separate seed so
 * building distractors cannot change the sequence of questions in morePractice. */
function question(kelas:Kelas,topik:Teks3,[prompt,key,work,options={}]:Task,slot:number) {
  const seed=[...prompt.en].reduce<number>((s,c)=>(Math.imul(31,s)+c.charCodeAt(0))>>>0,kelas);
  const rng=makeRng(seed);
  const {step=1,gaps=[],min=1,max=Infinity,visual}=options;
  // Miscounting one group, skipping a step, and place-value slips.
  const distances=[step,2*step,3*step,...gaps];
  if(key>=10*step) distances.push(5*step,10*step);
  const offsets=[...new Set(distances)];
  const below=rng.shuffle(offsets).map(d=>key-d).filter(x=>x>=min);
  const above=rng.shuffle(offsets).map(d=>key+d).filter(x=>x<=max);
  const lower=rng.int(Math.max(0,3-above.length),Math.min(3,below.length));
  const wrong=rng.shuffle([...below.slice(0,lower),...above.slice(0,3-lower)]).map(String);
  wrong.splice(slot,0,String(key));
  const [A,B,C,D]=wrong;
  const text=(pertanyaan:string)=>({pertanyaan,pilihan:{A,B,C,D},pembahasan:[work]});
  return {kelas,topik,extension:true as const,kategori:"Math",kunci:"ABCD"[slot] as Huruf,visual,
    teks:{en:text(prompt.en),zh:text(prompt.zh),id:text(prompt.id)}};
}

export function mathTrails(kelas:Kelas):Soal[] {
  return trails[kelas].flatMap(([topik,create],t)=>Array.from({length:10},(_,i):Soal=>({
    id:"K"+kelas+"-X"+(10*t+i+1),tingkat:i<5?"sedang":"sulit",
    ...question(kelas,topik,create(i),(i*3+Math.floor(i/4)+t+kelas)%4),
  })));
}

/** New numbers for the same topics, for longer lessons on the map. */
export function trailPractice(kelas:Kelas,dice:Dice) {
  return trails[kelas].map(([topik,create])=>({topik,next:()=>question(kelas,topik,create(0,dice),dice(0,3))}));
}

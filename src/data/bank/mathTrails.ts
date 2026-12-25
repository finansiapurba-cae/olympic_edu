import type { Huruf,Kelas,Soal,Teks3 } from "../../types";
type Task=[question:Teks3,answer:number,working:string];
type Topic=[name:Teks3,create:(i:number)=>Task];
const tr=(id:string,en:string,zh:string)=>({id,en,zh});
const missing=(a:number,b:number):Task=>[tr("Isi kotak.","Fill the box.","填入正確的數。"),b,"□ + "+a+" = "+(a+b)+" → □ = "+(a+b)+" − "+a+" = "+b];
const trails:Record<Kelas,Topic[]> = {
  1:[
    [tr("Kotak penjumlahan","Missing addends","加法填空"),i=>{
      const [prompt,key,work]=missing(2+i,1+(i*3)%9);
      const expression=work.split(" →")[0];
      return [tr(prompt.id+" "+expression,prompt.en+" "+expression,prompt.zh+expression),key,work];
    }],
    [tr("Lompatan katak","Frog jumps","青蛙跳數"),i=>{
      const a=i+1,b=i<5?2:3;
      return [tr("Katak mulai di "+a+" dan maju dua kali, masing-masing "+b+" langkah. Di angka berapa ia berhenti?",
        "A frog starts on "+a+" and hops forward twice, "+b+" spaces each time. Where does it land?","青蛙從 "+a+" 出發，往前跳兩次，每次 "+b+" 格。最後到哪一格？"),a+2*b,a+" + "+b+" + "+b+" = "+(a+2*b)];
    }],
    [tr("Pasangan kaus kaki","Sock pairs","襪子配對"),i=>[tr("Ada "+(i+1)+" pasang kaus kaki. Berapa kaus kaki semuanya?","How many socks are in "+(i+1)+" "+(i?"pairs":"pair")+"?","有 "+(i+1)+" 雙襪子，共有幾隻襪子？"),2*(i+1),(i+1)+" + "+(i+1)+" = "+2*(i+1)]],
  ],
  2:[
    [tr("Gerbong kereta","Train carriages","火車車廂"),i=>{
      const a=i+2,b=2+i%4;
      return [tr(a+" gerbong masing-masing berisi "+b+" anak. Berapa anak semuanya?",a+" carriages each carry "+b+" children. How many children are there?",a+" 節車廂，每節有 "+b+" 個孩子。一共有幾個孩子？"),a*b,a+" × "+b+" = "+a*b];
    }],
    [tr("Jam istirahat","Break times","休息時間"),i=>{
      const a=3+i%5,b=5*(i+1);
      return [tr("Istirahat dari pukul "+a+".00 sampai "+a+"."+String(b).padStart(2,"0")+". Berapa menit?",
        "Break starts at "+a+":00 and ends at "+a+":"+String(b).padStart(2,"0")+". How many minutes is that?",
        "從 "+a+" 點整休息到 "+a+" 點 "+b+" 分，共幾分鐘？"),b,b+" − 0 = "+b];
    }],
    [tr("Kembalian toko","Shop change","商店找零"),i=>{
      const a=10+i*3,b=50+i*5;
      return [tr("Buku harganya "+a+" koin. Kamu membayar "+b+" koin. Berapa kembalianmu?","A book costs "+a+" coins. You pay "+b+". How much change do you get?","一本書 "+a+" 元，付 "+b+" 元，要找回多少元？"),b-a,b+" − "+a+" = "+(b-a)];
    }],
  ],
  3:[
    [tr("Kebun petak","Garden tiles","花園鋪磚"),i=>{
      const a=i+3,b=3+i%5;
      return [tr("Taman punya "+a+" baris, tiap baris "+b+" ubin. Berapa ubin?", "A garden has "+a+" rows of "+b+" tiles. How many tiles in all?", "花園有 "+a+" 排地磚，每排 "+b+" 塊。共有幾塊？"),a*b,a+" × "+b+" = "+a*b];
    }],
    [tr("Pesta berbagi","Party portions","派對平分"),i=>{
      const a=i+2,b=3+i%4;
      return [tr(a*b+" kue dibagi rata untuk "+b+" anak. Berapa kue tiap anak?",a*b+" cakes are shared equally among "+b+" children. How many does each child get?",a*b+" 塊蛋糕平均分給 "+b+" 人。每人幾塊？"),a,a*b+" ÷ "+b+" = "+a];
    }],
    [tr("Panjang pita","Ribbon lengths","彩帶長度"),i=>{
      const a=i+1,b=15+i*7;
      return [tr("Pita sepanjang "+a+" m dipotong "+b+" cm. Berapa cm sisanya?", "You cut "+b+" cm off a "+a+" m ribbon. How many centimetres remain?",a+" 公尺的彩帶剪掉 "+b+" 公分。還剩幾公分？"),100*a-b,a+" × 100 − "+b+" = "+(100*a-b)];
    }],
  ],
  4:[
    [tr("Harga per buah","Unit prices","算單價"),i=>{
      const a=i+4,b=i%4+4;
      return [tr(b+" buku harganya "+a*b+" koin. Berapa harga satu buku jika semua sama?",b+" identical books cost "+a*b+" coins in total. What is the price of one?",b+" 本相同的書共 "+a*b+" 元。每本多少元？"),a,a*b+" ÷ "+b+" = "+a];
    }],
    [tr("Pagar taman","Fencing a garden","花園圍籬"),i=>{
      const a=10+i,b=4+i%4;
      return [tr("Kebun berbentuk persegi panjang "+a+" m × "+b+" m. Berapa meter pagar untuk keempat sisinya?", "A rectangular garden measures "+a+" m by "+b+" m. How many metres of fencing surround it?", "長方形花園長 "+a+" 公尺，寬 "+b+" 公尺。四周共需幾公尺圍籬？"),2*(a+b),"2 × ("+a+" + "+b+") = "+2*(a+b)];
    }],
    [tr("Skor rata-rata","Average scores","平均得分"),i=>{
      const a=30+i*5,b=2+i;
      const values=[a+b,a-b,a].join(", ");
      return [tr("Berapa rata-rata dari skor "+values+"?","Find the mean of these scores: "+values+".","得分為 "+values+"。平均幾分？"),a,"("+(a+b)+" + "+(a-b)+" + "+a+") ÷ 3 = "+a];
    }],
  ],
  5:[
    [tr("Survei kelas","Class surveys","班級調查"),i=>{
      const a=20*(1+i%3),b=5*(i+1);
      return [tr("Dari "+a+" siswa, "+b+"% memilih seni. Berapa siswa memilih seni?",b+"% of "+a+" students chose art. How many chose art?",a+" 位學生中有 "+b+"% 選美術。幾位學生選美術？"),a*b/100,a+" × "+b+" ÷ 100 = "+a*b/100];
    }],
    [tr("Isi akuarium","Tank volume","魚缸容積"),i=>{
      const a=i+3,b=2+i%3,c=4+i%5;
      return [tr("Ukuran dalam akuarium balok "+a+" × "+b+" × "+c+" dm. Berapa liter jika penuh?","A rectangular tank measures "+a+" × "+b+" × "+c+" dm inside. How many litres does it hold?","長方體魚缸內部為 "+a+" × "+b+" × "+c+" 分米。可裝幾公升水？"),a*b*c,a+" × "+b+" × "+c+" = "+a*b*c+" dm³ = "+a*b*c+" L"];
    }],
    [tr("Jarak bersepeda","Cycling distances","自行車路程"),i=>{
      const a=i+8,b=2+i%4;
      return [tr("Sepeda melaju "+a+" km/jam selama "+b+" jam. Berapa km jaraknya?","A cyclist travels at "+a+" km/h for "+b+" hours. How far in kilometres?","以每小時 "+a+" 公里的速度騎車 "+b+" 小時。共幾公里？"),a*b,a+" × "+b+" = "+a*b];
    }],
  ],
  6:[
    [tr("Berburu diskon","Discount hunt","折扣挑戰"),i=>{
      const a=120+i*20,b=10+i*5;
      return [tr("Harga tas "+a+" koin, diskon "+b+"%. Berapa yang harus dibayar?","A bag costs "+a+" coins before a "+b+"% discount. What is the sale price?","背包原價 "+a+" 元，降價 "+b+"%。售價多少元？"),a*(100-b)/100,a+" × (100 − "+b+") ÷ 100 = "+a*(100-b)/100];
    }],
    [tr("Rasio jus","Juice ratios","果汁調配"),i=>{
      const a=i%4+2,b=a+1,c=i+3;
      return [tr("Rasio sari buah dan air "+a+" : "+b+". Untuk campuran "+(a+b)*c+" L, berapa liter sari buah?","Juice and water are mixed in the ratio "+a+" to "+b+". How many litres of juice are in "+(a+b)*c+" L?","果汁和水的比為 "+a+" 比 "+b+"，混合後共 "+(a+b)*c+" 公升。果汁有幾公升？"),a*c,(a+b)*c+" ÷ ("+a+" + "+b+") × "+a+" = "+a*c];
    }],
    [tr("Skala perjalanan","Map scales","地圖比例尺"),i=>{
      const a=i+3,b=i%4+2;
      return [tr("Pada peta berskala 1 : "+b+"00000, jarak dua kota "+a+" cm. Berapa km jarak sebenarnya?","On a map at 1 : "+b+"00000 two towns are "+a+" cm apart. How many kilometres apart are they?", "地圖比例尺為 1 比 "+b+"00000，兩地相距 "+a+" 公分。實際距離幾公里？"),a*b,a+" × "+b+"00000 ÷ 100000 = "+a*b];
    }],
  ],
};

export function mathTrails(kelas:Kelas):Soal[] {
  return trails[kelas].flatMap(([topik,create],t)=>Array.from({length:10},(_,i):Soal=>{
    const [prompt,key,work]=create(i);
    const slot=(i*3+Math.floor(i/4)+t+kelas)%4;
    const wrong=[key>1?key-1:key+3,key+1,key+(key>10?10:2)].map(String);
    wrong.splice(slot,0,String(key));
    const [A,B,C,D]=wrong;
    const text=(pertanyaan:string)=>({pertanyaan,pilihan:{A,B,C,D},pembahasan:[work]});
    return {id:"K"+kelas+"-X"+(10*t+i+1),kelas,topik,extension:true,kategori:"Math",tingkat:i<5?"sedang":"sulit",kunci:"ABCD"[slot] as Huruf,
      teks:{en:text(prompt.en),zh:text(prompt.zh),id:text(prompt.id)}};
  }));
}

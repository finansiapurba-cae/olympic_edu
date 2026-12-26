import type { Huruf,Kelas,Soal } from "../../types";
import { languageTrails } from "./languageTrails";

export function englishTrails(kelas:Kelas):Soal[] {
  return languageTrails[kelas].flatMap(([id,en,zh,words],t)=>
    words.flatMap(([han,,meaning,answer,,gap],i)=>[false,true].map((context):Soal=>{
      const index=t*10+i+(context?5:0);
      const slot=(kelas+t+3*i+(context?2:0))%4;
      const options=words.map(row=>row[3]).filter(w=>w!==answer);
      options.splice((i+t+kelas)%4,1);
      options.splice(slot,0,answer);
      const [A,B,C,D]=options;
      const example=gap.replace("___",answer);
      const content=(prompt:string,label:string)=>({
        pertanyaan:context ? gap : prompt,pilihan:{A,B,C,D},
        pembahasan:[label,example],
      });
      return {
        id:"E"+kelas+"-X"+(index+1),kelas,mapel:"eng",extension:true,topik:{id,en,zh},kategori:"English",
        tingkat:context?"sedang":"mudah",kunci:"ABCD"[slot] as Huruf,
        suara:context?example:answer,suaraAkhir:context,
        visual:context?undefined:{j:"gambar",e:answer.replace(/ /g,"").toUpperCase().split("").reverse()},
        teks:{
          en:content("Read the letters backwards. Which word do you hear?",answer),
          id:content("Baca hurufnya dari belakang. Kata apa yang kamu dengar?",answer+" · "+meaning),
          zh:content("從後往前讀字母。你聽到哪個詞？",answer+" · "+han),
        },
      };
    })));
}

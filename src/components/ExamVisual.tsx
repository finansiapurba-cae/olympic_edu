import type { ReactNode } from "react";
import type { Item as EnglishItem } from "../data/englishPaper";
import type { Item as MandarinItem } from "../data/tocfl";
import { useBahasa } from "../i18n";
import { translate } from "../lib/bibi";
import "./ExamVisual.css";

// Only the visible portion of a paper can feed a diagram. In particular, a
// listening task should look the same if the entire recording is replaced.
type EnglishPrompt = Pick<EnglishItem, "prompt" | "passage" | "group" | "seconds" | "pieces" | "options" | "chart" | "minWords">;
type MandarinPrompt = Pick<MandarinItem, "part" | "text">;
type Translate = ReturnType<typeof translate>;
type Icon = "listen" | "reply" | "read" | "picture" | "write" | "speak" | "clock" | "locate" | "pieces" | "compare";

function Sketch({icon}:{icon:Icon}) {
  const sky="#80cfed", gold="#ffd36b", mint="#78ddba", ink="#254569";
  const icons = {
    listen: <><path d="M9 29v-5a15 15 0 0 1 30 0v5" strokeWidth="4"/><rect x="6" y="24" width="9" height="15" rx="4" fill={mint}/><rect x="33" y="24" width="9" height="15" rx="4" fill={mint}/><path d="M19 27v6m5-11v16m5-12v8"/></>,
    reply: <><path d="M8 6h23q5 0 5 5v10q0 5-5 5H17l-8 6 1-6q-6 0-6-5V11q0-5 4-5Z" fill={sky}/><path d="M11 13h16m-16 5h10"/><path d="M22 21h17q5 0 5 5v8q0 4-5 4h-2l1 5-7-5h-9q-5 0-5-4v-8q0-5 5-5Z" fill="#fff"/><path d="M24 30h1m5 0h1m5 0h1" strokeWidth="3"/></>,
    read: <><rect x="6" y="4" width="29" height="37" rx="4" fill="white"/><path d="M12 11h15m-15 6h13m-13 6h7m-7 6h5"/><circle cx="30" cy="28" r="9" fill={sky}/><path d="m37 35 7 8" strokeWidth="4"/><path d="M26 26q1-3 4-3" stroke="white"/></>,
    picture: <><rect x="4" y="7" width="40" height="34" rx="5" fill="white"/><circle cx="15" cy="17" r="5" fill={gold}/><path d="m5 34 11-9 6 5 9-13 12 15v4q0 5-4 5H9q-4 0-4-4Z" fill={mint}/></>,
    write: <><rect x="5" y="6" width="28" height="36" rx="4" fill="white"/><path d="M12 14h14m-14 6h9m-9 6h4m-4 9h4"/><path d="m20 35 2-8L38 9q2-2 5 1t1 5L28 33Z" fill={gold}/><path d="m35 13 6 6M22 27l6 6"/></>,
    speak: <><rect x="16" y="4" width="16" height="26" rx="8" fill={mint}/><path d="M10 22a14 14 0 0 0 28 0M24 36v7m-8 0h16M17 13h5m-5 5h5M8 10l-3-3m3 9H4m36-6 3-3m-3 9h4"/></>,
    clock: <><circle cx="24" cy="25" r="18" fill="white"/><path d="M24 7v5m18 13h-5M24 43v-5M6 25h5"/><path d="M24 25V15m0 10 8 5" strokeWidth="3"/><circle cx="24" cy="25" r="3" fill={gold}/></>,
    locate: <><ellipse cx="24" cy="39" rx="18" ry="5" fill={mint}/><path d="M24 37S10 25 10 17a14 14 0 0 1 28 0c0 8-14 20-14 20Z" fill={gold}/><circle cx="24" cy="17" r="6" fill="white"/></>,
    pieces: <><rect x="4" y="9" width="17" height="13" rx="4" fill={sky}/><rect x="25" y="9" width="19" height="13" rx="4" fill={mint}/><rect x="4" y="27" width="25" height="13" rx="4" fill={gold}/><rect x="33" y="27" width="11" height="13" rx="3" strokeDasharray="3 4"/></>,
    compare: <><circle cx="17" cy="24" r="14" fill={sky}/><circle cx="31" cy="24" r="14" fill={gold}/><path d="M24 12a14 14 0 0 1 0 24 14 14 0 0 1 0-24Z" fill="#fff"/></>,
  };
  return <svg aria-hidden="true" viewBox="0 0 48 48" fill="none" stroke={ink} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">{icons[icon]}</svg>;
}

function Guide({icon,steps,children}:{icon:Icon;steps:string[];children?:ReactNode}) {
  const {bahasa}=useBahasa();
  return <figure lang={bahasa==="zh"?"zh-Hant":bahasa} className="exam-guide" data-exam-aid={icon}>
    <Sketch icon={icon}/>
    <figcaption>
      {children}
      <span className="exam-route">{steps.map((s,i)=><span key={i}>{s}</span>)}</span>
    </figcaption>
  </figure>;
}

function wordTiles(prompt:string, passage:string) {
  const number=/^Gap (\d+)/.exec(prompt)?.[1];
  if(!number) return;
  const letters=new RegExp("\\("+number+"\\)\\s*([A-Za-z]+_+)").exec(passage)?.[1];
  if(!letters) return;
  return <span className="exam-tiles" lang="en" role="img" aria-label={"Gap "+number+", "+letters.replace(/_/g," blank")}>
    {[...letters].map((letter,i)=><span key={i} aria-hidden="true" data-empty={letter==="_"}>{letter}</span>)}
  </span>;
}

function trends([header,...rows]:string[][]) {
  // Same zero baseline and scale for all rows. The accessible table precedes this illustration.
  const max=Math.max(1,...rows.flatMap(r=>r.slice(1).map(x=>Number.parseFloat(x))));
  if(!Number.isFinite(max))return;
  return <span className="exam-chart" aria-hidden="true" lang="en">
    <span>{header.slice(1).map(year=><span key={year}>{year}</span>)}</span>
    {rows.map(([name,...cells])=><span key={name}><span>{name}</span>{cells.map((value,i)=>
      <span key={i}><span style={{width:100*Number.parseFloat(value)/max+"%"}}/></span>
    )}</span>)}
  </span>;
}

function focus(prompt:string, tr:Translate):[Icon,string] {
  if(/\b(why|purpose|reason)\b|為什麼|原因|目的/i.test(prompt))return ["read",tr("Alasan","Reason","原因")];
  if(/\b(where|location|address|venue)\b|哪[個裡兒]地方|在哪|哪裡|地點/i.test(prompt))return ["locate",tr("Tempat","Place","地點")];
  if(/\b(when|time|date|days?|month|year|minutes?|hours?|how long)\b|[幾哪]點|哪一天|什麼時候|多久|星期/i.test(prompt))return ["clock",tr("Waktu","Time","時間")];
  if(/\b(who|whose|name|surname)\b|誰/i.test(prompt))return ["read",tr("Orang","Person","人物")];
  if(/\b(how (much|many)|cost|fee|number|price)\b|[£$]|幾|多少/i.test(prompt))return ["read",tr("Jumlah","Amount","數量")];
  if(/\b(imply|suggest|infer|implied|conclusion|conclude)\b/i.test(prompt))return ["read",tr("Kesimpulan","Inference","推論")];
  return ["read",tr("Detail","Detail","細節")];
}

export function EnglishVisual({item, listening}:{item:EnglishPrompt;listening:boolean}) {
  const tr=translate(useBahasa().bahasa);
  const guide=(icon:Icon,...steps:string[])=><Guide icon={icon} steps={steps}/>;
  const {group,prompt,passage="",seconds,minWords,chart,pieces,options}=item;
  const listen=tr("Dengarkan","Listen","聆聽"), evidence=tr("Bukti","Evidence","證據"), example=tr("Contoh","Example","例子");
  const idea=tr("Gagasan","Main idea","主旨"), reason=tr("Alasan","Reason","理由");
  const limit=seconds?seconds+tr(" dtk"," sec"," 秒"):"";
  const gap=wordTiles(prompt,passage);
  if(gap)return <Guide icon="pieces" steps={[tr("Awal kata","First letters","已知字母"),tr("Isi huruf","Fill letters","補字母"),tr("Kata utuh","Full word","完整單字")]}>{gap}</Guide>;
  if(pieces)return <Guide icon="pieces" steps={[tr("Susun frasa","Order phrases","排列片語"),tr("Baca ulang","Read it back","重讀一遍")]}>
    <span className="exam-tiles">{pieces.map((_,i)=><span key={i} data-empty="true">{i+1}</span>)}</span>
  </Guide>;
  if(chart)return <Guide icon="compare" steps={[tr("Tren","Trend","趨勢"),tr("Bandingkan","Compare","比較"),tr("Data","Figures","數據")]}>{trends(chart)}</Guide>;
  if(seconds) {
    if(/^Listen and repeat/.test(group))return guide("speak",listen,tr("Ulangi","Repeat","跟讀"),limit);
    if(/Long turn/.test(group))return guide("speak",tr("Cerita","Story","故事"),tr("Detail","Details","細節"),limit);
    return guide("speak",idea,example,limit);
  }
  if(/^Write an email/.test(group))return guide("write",tr("Salam","Greeting","問候"),tr("Tujuan","Purpose","目的"),tr("Penutup","Sign-off","結尾"));
  if(/^Academic discussion/.test(group))return guide("write",tr("Pendapat","View","觀點"),reason,tr("Ide baru","New point","新想法"));
  if(minWords)return guide("write",idea,example,minWords+tr(" kata","+ words"," 字以上"));
  if(/^Choose a response/.test(group))return guide("reply",listen,tr("Maksud","Intent","用意"),tr("Balasan","Reply","回應"));
  if(options?.includes("Not given"))return guide("compare",tr("Pernyataan","Claim","陳述"),evidence,tr("Ada atau tidak?","Present or absent?","有無提及？"));
  const range=/\bA[–-]([B-Z])\b/.exec(prompt)?.[1]??(options?.every(x=>/^[A-Z]$/.test(x))?options[options.length-1]:undefined);
  if(range && /paragraph/i.test(prompt))return <Guide icon="read" steps={[tr("Kata kunci","Keyword","關鍵詞"),tr("Makna sama","Same meaning","相同意思")]}>
    <span className="exam-tiles">{[..."ABCDEFGHIJKLMNOPQRSTUVWXYZ".slice(0,range.charCodeAt(0)-64)].map(c=><span key={c}>{c}</span>)}</span>
  </Guide>;
  const [icon,target]=focus(prompt,tr);
  const paragraph=/\bparagraph ([A-Z]|\d+)\b/.exec(prompt)?.[1];
  const source=paragraph?tr("Paragraf ","Paragraph ","段落 ")+paragraph:listening?listen:tr("Teks","Text","文本");
  const wordLimit=/one word or (?:a )?number/i.test(group+" "+prompt)?tr("Kata / angka","Word / number","單字或數字"):
    /one word/i.test(group+" "+prompt)?tr("1 kata","1 word","一個單字"):evidence;
  return guide(icon==="read"&&listening?(/^Conversation/.test(group)?"reply":"listen"):icon,source,target,wordLimit);
}

export function MandarinVisual({item}:{item:MandarinPrompt}) {
  const tr=translate(useBahasa().bahasa);
  const guide=(icon:Icon,...steps:string[])=><Guide icon={icon} steps={steps}/>;
  const picture=tr("Gambar","Picture","圖片"), detail=tr("Detail","Detail","細節"), compare=tr("Cocokkan","Match","配對");
  const listen=tr("Dengarkan","Listen","聆聽"), text=item.text??"";
  switch(item.part) {
    case 1: return guide("listen",picture,listen,compare);
    case 2: return guide("picture",listen,detail,picture);
    case 3: return guide("reply",tr("Pembicara A","Speaker A","說話者甲"),tr("Pembicara B","Speaker B","說話者乙"),picture);
    case 4: return guide("reply",tr("Dialog","Dialogue","對話"),tr("Pertanyaan","Question","問題"),detail);
    case 5:
      if(/不|沒|別/.test(text))return guide("compare",tr("Kalimat","Sentence","句子"),tr("Negasi","Negation","否定"),picture);
      if(/先|後|再|才/.test(text))return guide("clock",tr("Awal","First","先"),tr("Berikutnya","Next","再"),picture);
      return guide("picture",tr("Kalimat","Sentence","句子"),detail,picture);
    case 6: return guide("picture",picture,detail,tr("Kalimat","Sentence","句子"));
    case 7:
    case 8: {
      const [line,target] = text.split("\n");
      const gap=target?.match(/（\d+）/)?.[0];
      const [before,after]=line.split(gap??"＿＿");
      return <Guide icon="pieces" steps={[item.part===7?picture:tr("Cerita","Story","故事"),tr("Isi bagian kosong","Fill the gap","填空"),tr("Baca ulang","Reread","重讀")]}>
        {after!==undefined&&<span className="exam-cloze" lang="zh-Hant">{before.split(/[），。！？]/).pop()}<span>{gap??"?"}</span>{after.split(/[（，。！？]/)[0]}</span>}
      </Guide>;
    }
    default: {
      const [icon,target]=focus(text.split("\n").pop()??"",tr);
      return guide(icon,tr("Pengumuman","Notice","公告"),target,tr("Bukti","Evidence","證據"));
    }
  }
}

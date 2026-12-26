import type { Exam, Item } from "./englishPaper";
import { englishTests } from "./englishTests";
import { studies } from "./examStudies";
import { moreStudies } from "./examStudiesMore";
import { plain, split, teks, type Topic, type TopicSet } from "./topicSets";

// The same tasks as the full tests, regrouped by topic. One passage or recording makes one small set.
const collect=(exam:Exam,test:RegExp)=>englishTests[exam].flatMap(sections=>sections.flatMap(s=>s.items)).filter(q=>test.test(q.group));
function bySource(items:Item[],size:number):TopicSet<Item>[] {
  const groups=new Map<string,Item[]>();
  for(const q of items) {
    const key=q.passage ?? q.audio ?? q.group;
    groups.set(key,[...(groups.get(key)??[]),q]);
  }
  // Recurring titles such as "A reservation" get a running number.
  const label=(q:Item)=>{
    const name=q.group.split(" · ").filter(x=>!/^(Choose an option|One word)/.test(x)).slice(1).join(" · ") || q.group;
    return name[0].toUpperCase()+name.slice(1);
  };
  const names=[...groups.values()].map(g=>label(g[0])), used=new Map<string,number>();
  return [...groups.values()].flatMap((group,k)=>{
    const parts=split(group,size), turn=(used.get(names[k])??0)+1;
    used.set(names[k],turn);
    const name=names[k]+(names.filter(x=>x===names[k]).length>1 ? " "+turn : "");
    return parts.map((set,i)=>({title:name+(parts.length>1 ? " · "+(i+1)+"/"+parts.length : ""),items:set}));
  });
}
const academic=collect("toefl",/^Academic (passage|talk)/i);
const rows=studies.map((group,i)=>[...group,...moreStudies[i]].map(r=>r[0]));
const study=(i:number)=>bySource(academic.filter(q=>rows[i].some(title=>q.group.endsWith(" · "+title))),6);
const other=bySource(academic.filter(q=>!rows.flat().some(title=>q.group.endsWith(" · "+title))),6);
const topic=(id:string,icon:string,title:Topic<Item>["title"],sets:TopicSet<Item>[])=>({id,icon,title,sets});

export const englishTopics:Record<Exam,Topic<Item>[]>={
  toefl:[
    topic("campus","🎓",teks("Percakapan di kampus","Campus conversations","校園對話"),bySource(collect("toefl",/^Conversation/),6)),
    topic("news","📣",teks("Pengumuman lisan","Spoken announcements","口頭公告"),bySource(collect("toefl",/^Announcement/),6)),
    topic("daily","✉️",teks("Email dan pengumuman","Emails and notices","電子郵件和通知"),bySource(collect("toefl",/^Read in daily life/),6)),
    topic("replies","💬",teks("Balasan yang tepat","The right reply","適當回應"),plain(collect("toefl",/^Choose a response/))),
    topic("words","🧩",teks("Lengkapi kata","Complete the words","補全單字"),bySource(collect("toefl",/^Complete the words/),10)),
    topic("sentences","🧱",teks("Susun kalimat","Build a sentence","組合句子"),plain(collect("toefl",/^Build a sentence/),10)),
    topic("cities","🏙️",teks("Kota","City life","城市"),study(0)),
    topic("history","🏺",teks("Sejarah dan benda lama","History and old objects","歷史與舊物"),study(1)),
    topic("nature","🌿",teks("Alam","Nature","自然"),study(2)),
    topic("mind","🧠",teks("Pikiran dan belajar","Mind and learning","心理與學習"),study(3)),
    topic("design","💡",teks("Desain","Design","設計"),study(4)),
    topic("more","🔭",teks("Topik lain","More topics","其他主題"),other),
    topic("speaking","🎤",teks("Berbicara","Speaking","口說"),plain(collect("toefl",/^(Listen and repeat|Take an interview)/),6)),
  ].filter(t=>t.sets.length),
  ielts:[
    topic("booking","📞",teks("Telepon dan pesanan","Calls and bookings","電話與預訂"),bySource(collect("ielts",/^Part 1 · (?!Introduction)/),5)),
    topic("tours","🗺️",teks("Tur dan tempat","Tours and places","導覽與地點"),bySource(collect("ielts",/^Part 2 · (?!Long turn)/),5)),
    topic("projects","🧪",teks("Proyek bersama","Student projects","學生專題"),bySource(collect("ielts",/^Part 3 · (?!Discussion)/),5)),
    topic("lectures","🎧",teks("Kuliah singkat","Short lectures","短篇講座"),bySource(collect("ielts",/^Part 4/),5)),
    topic("history","🏰",teks("Kisah dan sejarah","Stories from the past","歷史故事"),bySource(collect("ielts",/^Passage 1/),7)),
    topic("research","🔬",teks("Penelitian","Research","研究"),bySource(collect("ielts",/^Passage 2/),7)),
    topic("ideas","💭",teks("Gagasan dan opini","Ideas and opinions","想法與觀點"),bySource(collect("ielts",/^Passage 3/),7)),
    topic("speaking","🎤",teks("Berbicara","Speaking","口說"),plain(collect("ielts",/^Part \d · (Introduction|Long turn|Discussion)/),6)),
  ],
};

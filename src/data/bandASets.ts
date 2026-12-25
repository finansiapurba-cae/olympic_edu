import { tocflTests } from "../lib/papers";
import { bandAThemes } from "./bandAForms";
import type { Item } from "./tocfl";
import { plain, split, teks, type Topic } from "./topicSets";

// The same questions as the full tests, regrouped by what they are about.
const all=(()=>{
  const seen=new Set<string>();
  return tocflTests.flatMap(test=>[...test.mini,...test.listening,...test.reading]).filter(q=>{
    const key=[q.text,q.audio,q.image,q.choices[q.answer]].join("|");
    return !seen.has(key) && !!seen.add(key);
  });
})();
const short=all.filter(q=>q.part<8);
const about=(theme:keyof typeof bandAThemes)=>{
  const entries=bandAThemes[theme].flat();
  return short.filter(q=>{
    const key=q.choices[q.answer];
    return entries.some(e=>key===e.icon || (key.includes(e.name) && (e.name.length>1 || key.length<=e.name.length+4)));
  });
};
const taken=new Set<Item>();
const theme=(id:keyof typeof bandAThemes,icon:string,title:Topic<Item>["title"]):Topic<Item>=>{
  const items=about(id).filter(q=>!taken.has(q));
  items.forEach(q=>taken.add(q));
  return {id,icon,title,sets:plain(items)};
};
const texts=(part:number)=>{
  const groups=new Map<string,Item[]>();
  for(const q of all) if(q.part===part) {
    const key=q.text!.split(part===8 ? "\n（" : "\n\n")[0];
    groups.set(key,[...(groups.get(key)??[]),q]);
  }
  return [...groups.values()].flatMap(items=>split(items,6)).map(items=>({items}));
};
const themes=[
  theme("food","🍜",teks("Makanan dan buah","Food and fruit","食物和水果")),
  theme("animals","🐼",teks("Hewan","Animals","動物")),
  theme("places","🚆",teks("Tempat dan perjalanan","Places and travel","地點和交通")),
  theme("time","🕒",teks("Jam","Telling the time","時間")),
  theme("hobbies","🎨",teks("Hobi, olahraga, musik","Hobbies, sport, music","興趣、運動和音樂")),
  theme("things","🎒",teks("Pakaian dan barang","Clothes and belongings","衣服和用品")),
  theme("home","🏠",teks("Rumah dan alat tulis","Home and stationery","家具和文具")),
  theme("work","👩‍🍳",teks("Pekerjaan","Jobs","職業")),
  theme("colours","🌈",teks("Warna","Colours","顏色")),
];
const number=/[元歲頁]|分鐘|隻|^[零一二三四五六七八九十百]+$/;
export const bandATopics:Topic<Item>[]=[
  ...themes,
  {id:"numbers",icon:"🔢",title:teks("Angka dan uang","Numbers and money","數字和金錢"),
    sets:plain(short.filter(q=>!taken.has(q) && number.test(q.choices[q.answer])))},
  {id:"stories",icon:"📖",title:teks("Cerita pendek","Short stories","短文填空"),sets:texts(8)},
  {id:"notices",icon:"📌",title:teks("Pengumuman","Notices","閱讀公告"),sets:texts(9)},
];

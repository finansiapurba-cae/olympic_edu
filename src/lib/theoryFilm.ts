import { mathModels } from "../data/theoryMath";
import { chineseIdeas, englishLabs } from "../data/theoryLanguage";
import { vocabulary } from "../data/bank/kosakata";
import type { Unit } from "./jalur";
import type { Kelas, Mapel } from "../types";

// Every video has six cuts. Cut five leaves time for a prediction before the reveal.
export const cutSeconds = 4;
export const cutCount = 6;

const focus: Record<string,string> = {
  "Birthday party":"eat|play|open", "In the garden":"flower|tree|butterflies",
  "At the playground":"down|up|in", "A day at the zoo":"Lions|Elephants|Monkeys",
  "Baking day":"flour|butter|milk", "At the doctor":"rest|drink|take",
  "Space trip":"Earth|moon|rocket", "Sports day":"quickly|slowly|loudly",
  "Energy around us":"light|television|computer", "Inventor's workshop":"wood|glass|paper",
  "Money sense":"food|home|game", "Digital life":"use|share|ask",
  Greetings:"morning|evening|night", Colours:"red|yellow|green", "Numbers 1–10":"one|two|ten",
  Animals:"swim|jump|fly", Fruits:"pears|bananas|apples", Family:"mother|brother|grandmother",
  "Body parts":"ears|eyes|nose","Classroom things":"This|That|This",
  "Numbers 11–20":"thirteen|fifteen|nineteen","Days of the week":"Monday|Friday|Sunday",
  Shapes:"three|four|round", "Food and drinks":"eat|drink|eat",Clothes:"hat|shoes|socks",
  Feelings:"happy|sad|tired",Opposites:"hot|cold|big", Plurals:"cats|boxes|foxes",
  "Numbers to 100":"twenty-one|thirty-two|forty-five","Months of the year":"June|April|December",
  "Rooms in a house":"kitchen|bedroom|bathroom", Jobs:"a|an|a",
  "Daily activities":"wake|brush|read","am / is / are":"am|is|are","have / has":"have|has|have",
  Prepositions:"in|on|under","Telling the time":"four|half|eight",Weather:"rainy|sunny|windy",
  "Places in town":"library|park|market","Ordinal numbers":"first|second|third",
  "can / can't":"can|can't|can","a / an":"an|a|an","Present continuous":"singing|playing|running",
  "Hobbies and sports":"painting|singing|swimming","Simple present":"ride|rides|reads",
  "Simple past: regular verbs":"played|walked|cleaned","Simple past: irregular verbs":"went|saw|ate",
  Comparatives:"taller|slower|bigger","Question words":"Who|Where|When",Transportation:"by|by|on",
  "Pronouns: my, your, his, her":"my|his|her","Reading: short texts":"park|school|tree",
  Superlatives:"tallest|slowest|biggest","Future: will / going to":"will|going|going",
  "Health problems":"cold|fever|toothache","Directions and places":"left|right|straight",
  "Synonyms and antonyms":"big|large|small","Past: was / were, did":"was|were|Did",
  "Reading: stories":"First|Then|Finally","much / many":"many|much|many",
  "Playground toys":"Kick|Fly|Stack","Getting dressed":"coat|gloves|wear","Night sky":"moon|cloud|star",
  "Ocean life":"teeth|arms|claws","Kitchen tools":"spoon|chopsticks|pot","On the farm":"runs|eats|lays",
  "Library visit":"reader|writer|painter","Camping out":"see|travel|sleep","Town services":"office|station|bakery",
  "Music rehearsal":"audience|conductor|singer","Wild weather":"saw|heard|saw","Sending a parcel":"in|on|on",
  "News desk":"shows|think|has","Water journey":"into|of|into","Planning events":"on|at|in",
  "Class debate":"shade|fun|stories","Preserving heritage":"protected|displayed|repaired",
  "Research skills":"predict|collect|found",
};

// Word pictures are keyed to the word, so reordering lessons never changes their meaning.
const pictures:Record<string,string> = {};
for(const row of [
  "蛋糕🎂 糖果🍬 禮物🎁 花🌸 樹🌳 草🌱 溜滑梯🛝 鞦韆🌳 沙坑🏖️ 獅子🦁 大象🐘 猴子🐒",
  "麵粉🌾 糖🍚 奶油🧈 發燒🤒 咳嗽😷 藥💊 太空人🧑‍🚀 火箭🚀 行星🪐 隊長🧢 比賽🏁 獎牌🏅",
  "電池🔋 太陽能☀️ 風車🌬️ 發明💡 設計📐 工具🛠️ 儲蓄🐷 利息📈 收入💰 密碼🔐 隱私🤫 網路🌐",
  "你好👋 早安🌞 晚安🌙 一🍏 二🍒 三🚦 爸爸👨 媽媽👩 哥哥👦 紅色🔴 黃色🟡 藍色🔵 貓🐱 狗🐶 魚🐟 眼睛👀 耳朵👂 鼻子👃",
  "老師🧑‍🏫 同學👫 教室🏫 蘋果🍎 香蕉🍌 西瓜🍉 米飯🍚 麵條🍜 牛奶🥛 太陽☀️ 雨🌧️ 風💨 門🚪 窗戶🪟 床🛏️ 跑🏃 跳🐸 唱🎤",
  "昨天📅 明天🌅 中午🕛 火車🚂 飛機✈️ 公車🚌 醫院🏥 郵局📮 圖書館📚 本📘 張📄 雙🧦 高興😊 傷心😢 害怕😨 春天🌸 夏天🏖️ 秋天🍂",
  "起床⏰ 刷牙🪥 洗手🧼 東方➡️ 西方⬅️ 北方⬆️ 游泳🏊 攝影📸 旅行🧳 醫生🩺 廚師👨‍🍳 警察👮 誰👤 哪裡📍 為什麼❓ 森林🌲 海洋🌊 沙漠🏜️",
  "春節🧧 元宵節🏮 端午節🐉 雖然🌦️ 所以➡️ 如果🤔 比⚖️ 一樣🟰 最🏆 回收♻️ 節省💧 污染🏭 預習📖 複習🔁 討論💬 誠實🤝 勇敢🦁 耐心⌛",
  "一舉兩得✌️ 半途而廢🛑 畫蛇添足🐍 主角🦸 背景🏞️ 情節📖 蒸發♨️ 凝結💧 融化🧊 原因🔍 結果🎯 證據🧾 邀請💌 拒絕🙅 道歉🙏 譬喻🌈 擬人🌻 誇飾🏔️",
  "球⚽ 風箏🪁 娃娃🧸 帽子🧢 鞋子👟 外套🧥 月亮🌙 星星⭐ 雲☁️ 鯨魚🐳 鯊魚🦈 海星⭐ 湯匙🥄 筷子🥢 盤子🍽️ 馬🐴 綿羊🐑 母雞🐔",
  "書架📚 封面📕 作者✍️ 帳篷⛺ 睡袋🛏️ 手電筒🔦 銀行🏦 麵包店🥖 舞臺🎭 觀眾👏 歌詞🎵 閃電⚡ 雷聲⛈️ 彩虹🌈 地址📍 郵票✉️ 包裹📦",
  "記者🎤 標題📰 事實✅ 水蒸氣♨️ 水滴💧 河流🏞️ 預算🪙 地點📍 日期📅 立場🗣️ 理由💬 反對🙅 古蹟🏛️ 修復🛠️ 展覽🖼️ 調查📋 資料📊 假設🤔",
]) for(const pair of row.split(" ")){
  const key=pair.match(/^\p{Script=Han}+/u)![0];
  pictures[key]=pair.slice(key.length);
}

// Topics returning in a later grade get a different pair of worked and prediction examples.
const variants:Record<string,number>={
  "K1-pasangan-kaus-kaki":14,"K2-menyusun-bilangan":25,"K2-kalimat-matematika":25,
  "K2-waktu":24,"K2-soal-cerita":14,"K3-soal-cerita":25,"K3-pecahan":13,
  "K3-uang":24,"K3-waktu":35,"K3-umur":35,"K3-pesta-berbagi":13,
  "K4-uang":14,"K4-pola-bilangan":14,"K4-keliling-dan-luas":24,
  "K5-pola-bilangan":25,"K5-jarak-bersepeda":14,"K6-bilangan-bulat":25,
  "K6-barisan-bilangan":35,"K6-geometri":13,
};
export function filmPlan(unit:Unit,subject:Mapel){
  const topic=unit.topik[0].en;
  const grade:Kelas=unit.soal[0].kelas;
  const common={id:unit.id,grade,topic};
  if(subject==="mtk"){
    const model=mathModels[topic];
    const pair=variants[unit.id];
    const index=pair?Math.floor(pair/10):1+(grade+unit.nomor-1)%4;
    const target=pair?pair%10:index===4?2:index+1;
    const sample=(n:number)=>{
      const [expression,result,diagram]=model.example(n);
      return {expression,result:String(result),diagram,n};
    };
    return {...common,subject,idea:model.idea,first:sample(index),last:sample(target)};
  }
  if(subject==="eng"){
    const {idea,lines}=englishLabs[topic];
    const keys=focus[topic].split("|");
    const cards=lines.slice(0,3).map((line,i)=>{
      const [picture,...parts]=line.split(" ");
      const sentence=parts.join(" ");
      const term=keys[i];
      const gap=sentence.replace(new RegExp("\\b"+term+"\\b"),"___");
      return {picture,term,sentence,gap};
    });
    return {...common,subject,idea,cards};
  }
  const words=vocabulary[grade].find(([,name])=>name===topic)![3];
  const cards=words.slice(0,3).map(([term,reading,id,en,gap])=>({
    picture:pictures[term],term,reading,id,en,gap,sentence:gap.replace("＿",term),
  }));
  return {...common,subject,idea:chineseIdeas[topic],cards};
}
export type FilmPlan = ReturnType<typeof filmPlan>;

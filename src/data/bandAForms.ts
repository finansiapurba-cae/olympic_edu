import type { Item } from "./tocfl";
import { passages } from "./bandATexts";
import { laterParts } from "./bandAMore";

// A fixed order is essential: answers on the device are stored as option indices.
export type Entry = {icon:string; name:string};
const list=(icons:string,words:string):Entry[]=>words.split(" ").map((name,i)=>({name,icon:icons.split(" ")[i]}));
const fruit=list("🍏 🍌 🍓 🍑 🍉 🍊 🍍 🍇 🍐","青蘋果 香蕉 草莓 桃子 西瓜 橘子 鳳梨 葡萄 梨子");
const pets=list("🐈 🐇 🐕 🐢 🐹 🐦 🐁 🦆 🐓","貓 兔子 狗 烏龜 倉鼠 鳥 老鼠 鴨子 雞");
const zoo=list("🐘 🐒 🦁 🐼 🐻 🦒 🦓 🐧 🐅","大象 猴子 獅子 熊貓 熊 長頸鹿 斑馬 企鵝 老虎");
const food=list("🍕 🍞 🍚 🍜 🥟 🍔 🥗 🍰 🥪","披薩 麵包 白飯 牛肉麵 水餃 漢堡 沙拉 蛋糕 三明治");
const snack=list("🍦 🍫 🍪 🍭 🍩 🍿 🥜 🍮 🥐","冰淇淋 巧克力 餅乾 棒棒糖 甜甜圈 爆米花 花生 布丁 牛角麵包");
const clothes=list("👕 👖 🧢 🧣 🧥 👗 🧦 🧤 👟","上衣 褲子 帽子 圍巾 外套 洋裝 襪子 手套 球鞋");
const travel=list("🚲 🚆 ✈️ 🚌 🚢 🚕 🚗 🛵 🚇","腳踏車 火車 飛機 公車 船 計程車 汽車 機車 捷運");
const places=list("🏥 🏫 🏦 🏠 🏨 🏪 🏣 ⛽ 🏭","醫院 學校 銀行 家 旅館 便利商店 郵局 加油站 工廠");
const sports=list("🏀 ⚽ 🎾 🏓 ⚾ 🏐 🏸 🎱 🏈","籃球 足球 網球 桌球 棒球 排球 羽毛球 撞球 美式足球");
const music=list("🎸 🎹 🥁 🎻 🎷 🎺 🪈 🪗 🪕","吉他 鋼琴 鼓 小提琴 薩克斯風 小號 笛子 手風琴 班卓琴");
const stationery=list("✏️ 📏 ✂️ 📓 📎 ✉️ 📚 🖌️ 🖊️","鉛筆 尺 剪刀 筆記本 迴紋針 信封 書 毛筆 原子筆");
const room=list("🪑 🛏️ 🚪 🪟 🛋️ 🪞 🕰️ 💡 🛁","椅子 床 門 窗戶 沙發 鏡子 時鐘 燈 浴缸");
const pack=list("☂️ 📱 🔑 📷 🕶️ 🎧 🎒 💻 👛","雨傘 手機 鑰匙 相機 太陽眼鏡 耳機 書包 筆記型電腦 零錢包");
const colours=list("🔵 🟡 🟢 🔴 🟠 🟣 ⚫ ⚪ 🟤","藍色 黃色 綠色 紅色 橘色 紫色 黑色 白色 咖啡色");
const clock=list("🕐 🕑 🕒 🕓 🕔 🕕 🕖 🕗 🕘 🕙 🕚 🕛","一點 兩點 三點 四點 五點 六點 七點 八點 九點 十點 十一點 十二點");
const doing=list("🏊 📖 🏃 🚴 🏄 🎨 🧗 🎤 💃","游泳 看書 跑步 騎腳踏車 衝浪 畫畫 攀岩 唱歌 跳舞");
const veg=list("🥕 🍅 🥒 🌽 🥔 🧅 🍆 🥦 🍄","紅蘿蔔 番茄 小黃瓜 玉米 馬鈴薯 洋蔥 茄子 花椰菜 蘑菇");
const work=list("👨‍⚕️ 👩‍🏫 👨‍🍳 👩‍🌾 👮 👩‍🚒 👨‍✈️ 👩‍🔧 👨‍🎨","醫生 老師 廚師 農夫 警察 消防員 飛行員 修理工 畫家");
/** Themes for the small topic sets. */
export const bandAThemes={
  food:[fruit,food,snack,veg],animals:[pets,zoo],things:[clothes,pack],places:[travel,places],time:[clock],
  hobbies:[sports,music,doing],home:[room,stationery],work:[work],colours:[colours],
};
const sizes=["一","兩","三","四","五","六","七","八","九","十"];
const names=["小美","阿明","小安","小林","小文","小月","大華","小白","美玲"];
const days="一二三四五六日";
function number(n:number):string {
  const digits="零一二三四五六七八九";
  const hundreds=Math.floor(n/100), tens=Math.floor(n/10)%10, ones=n%10;
  if(n<10) return digits[n];
  const prefix=hundreds ? digits[hundreds]+"百" : "";
  const middle=tens ? (tens===1 && !hundreds ? "" : digits[tens])+"十" : ones ? "零" : "";
  return prefix+middle+(ones ? digits[ones] : "");
}
const money=(n:number)=>number(n)+"元";

function makePaper(n:number) {
  const pick=(bank:Entry[],offset=0)=>bank[(n+offset)%bank.length];
  const name=(bank:Entry[],offset=0)=>pick(bank,offset).name;
  const icon=(bank:Entry[],offset=0)=>pick(bank,offset).icon;
  const trio=(bank:Entry[],offset:number)=>[0,2,5].map(k=>pick(bank,k+offset));
  const person=(offset=0)=>names[(n+offset)%9];
  const day=(offset=0)=>"星期"+days[(n+offset)%7];
  const listening:Item[]=[],reading:Item[]=[],mini:Item[]=[];
  let seed=347+(n+1)*331;
  function shuffle<T>(items:T[]) {
    const a=items.slice();
    for(let i=a.length-1;i>0;i--){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      const j=Math.floor(seed/4294967296*(i+1));
      [a[i],a[j]]=[a[j],a[i]];
    }
    return a;
  }
  function slots(length:number,count:number) {
    const result:number[]=[];
    while(result.length<length) result.push(...shuffle(Array.from({length:count},(_,i)=>i)));
    return result;
  }
  // Each row puts the key first. Shuffle it into a balanced answer slot for display.
  function part(target:Item[],id:number,size:number,count=3) {
    const positions=slots(size,count);
    return (prompt:string,options:string[],clue:string,image?:string)=>{
      const answer=positions.shift()!;
      const choices=shuffle(options.slice(1));
      choices.splice(answer,0,options[0]);
      const item:Item={part:id,answer,choices,clue};
      if(id===1) {
        item.image=prompt;
        item.spokenOptions=true;
        item.audio="請看圖片。"+choices.map((s,i)=>"選項"+"一二三"[i]+"。"+s).join("。");
      } else if(id<=4) item.audio=prompt;
      else if(id===6) item.image=prompt;
      else {item.text=prompt;item.image=image;}
      target.push(item);
    };
  }
  function readTexts() {
    const {story,extra,note,questions}=passages[n];
    const words:string[]=[];
    const paragraph=story.replace(/\[([^\]]+)\]/g,(_,word)=>"（"+words.push(word)+"）");
    const bank=shuffle([...words,extra]);
    words.forEach((word,i)=>reading.push({part:8,text:paragraph+"\n（"+(i+1)+"）＿＿",choices:bank,answer:bank.indexOf(word),clue:story.replace(/[\[\]]/g,"").split(/[。？！]/).find(s=>s.includes(word))+"。"}));
    const notice=part(reading,9,5,4);
    for(const [question,options,clue] of questions) notice(note+"\n\n"+question,options.split("|"),clue);
  }
  // Tests 11 to 15 use their own sentences. The order of every step above stays fixed for older answers.
  if(n>=9) {
    laterParts({n:n-9,pick,trio,person,day,part,number,
      banks:{fruit,pets,zoo,food,snack,clothes,travel,places,sports,music,stationery,room,pack,colours,clock,doing,veg,work}},{listening,reading,mini},readTexts);
    return {listening,reading,mini};
  }
  const spoken=part(listening,1,10),describe=part(reading,6,15);
  const picture=(add:typeof spoken, bank:Entry[],offset:number,phrase:(x:string)=>string)=>{
    add(icon(bank,offset),trio(bank,offset).map(x=>phrase(x.name)),phrase(name(bank,offset)).replace(/。?$/,"。"));
  };
  picture(spoken,fruit,0,x=>"這是"+x);
  picture(spoken,work,1,x=>"這個人是"+x);
  picture(spoken,sports,2,x=>"他們要買的是"+x);
  picture(spoken,travel,3,x=>"照片裡有"+x);
  picture(spoken,doing,4,x=>"有人在"+x);
  picture(spoken,clock,2,x=>"現在是"+x);
  picture(spoken,pack,5,x=>"這是我忘了帶的"+x);
  picture(spoken,zoo,6,x=>"我們看到了"+x);
  picture(spoken,food,7,x=>"午餐吃"+x);
  const count=1+n%4,other=count%4+1;
  spoken(icon(pets).repeat(count),[sizes[count-1]+"隻"+name(pets),sizes[other-1]+"隻"+name(pets),sizes[count-1]+"隻"+name(pets,3)],"數一數，有"+sizes[count-1]+"隻"+name(pets)+"。");

  const reply=part(listening,2,15),conversation=part(listening,3,15);
  const sentence=part(reading,5,15);
  function match(add:typeof spoken,bank:Entry[],offset:number,line:string,clue?:string) {
    const word=name(bank,offset);
    add(line.replace(/@/g,word).replace(/#/g,name(bank,offset+2)),trio(bank,offset).map(x=>x.icon),clue??"找出「"+word+"」的圖。");
  }
  match(reply,clothes,0,"這是誰的@？是妹妹的。妹妹有什麼？");
  match(reply,food,1,"早上你吃了什麼？我吃了@。");
  match(reply,pack,2,"你在找#嗎？不是，我的@不見了。","他在找"+name(pack,2)+"，不是"+name(pack,4)+"。");
  match(reply,stationery,3,"可以借我用一下@嗎？可以，明天還我就好。");
  match(reply,fruit,4,"今天有#嗎？賣完了。那我買@好了。");
  match(reply,pets,5,"你家養什麼動物？我們家有一隻@。");
  match(reply,sports,6,"今天體育課要上什麼？老師說要上@課。");
  match(reply,places,7,"下一站是哪裡？下一站是@，我們要下車了。");
  match(reply,doing,8,"你最喜歡做什麼？以前喜歡#，現在最喜歡@。");
  match(reply,music,0,"你想學哪一種樂器？我想學@。");
  match(reply,colours,1,"要#的嗎？不了，請給我@的。");
  match(reply,room,2,"這個房間少了什麼？我想應該要有@。");
  match(reply,veg,3,"今天的湯裡有什麼？有你喜歡的@。");
  match(reply,clock,4,"我們幾點出發？@，別遲到喔。");
  match(reply,work,5,"那個人做什麼工作？他是@。");

  match(conversation,clock,0,"你說我們@見，對嗎？我想晚一個小時再見。好啊。請問，原來約幾點？","問的是原來的時間："+name(clock)+"。");
  match(conversation,travel,1,"我知道你平常走路。今天呢？今天我選了@，想試試看。請問，今天他選了什麼交通工具？");
  match(conversation,room,4,"搬家的時候，什麼東西壞了？#沒事，可是@壞了。請問，要修理什麼？");
  match(conversation,food,5,"我點了#，你呢？我還沒點。聽說這裡的@很好吃。好，我就點那個。請問，第二個人要吃什麼？");
  match(conversation,pack,6,"這個包裡的@是你的嗎？那是我弟弟的。我的#也在裡面。請問，弟弟的東西是什麼？");
  match(conversation,zoo,7,"昨天去動物園怎麼樣？太晚到了，只看到@。下次早一點去吧。請問，他看到了什麼？");
  match(conversation,doing,2,"你每天都#嗎？只有週末。平日下班以後，我通常會@。請問，他星期三下班以後通常做什麼？");
  match(conversation,places,3,"第一個地方是#，第二個地方是@。那我們在哪裡見面？在第二個地方見吧。請問，他們在哪裡見面？");
  match(conversation,fruit,8,"這些水果都是送我的嗎？#要留給奶奶，@才是給你的。請問，對方收到哪種水果？");
  match(conversation,music,4,"你們兩個都參加了音樂會嗎？對，我用#，姐姐用@。請問，姐姐用哪一種樂器？");
  match(conversation,snack,0,"弟弟說想吃#，你可以幫我買嗎？店裡只剩下@了。那就買這個吧。最後買了什麼？");
  match(conversation,sports,1,"你週六有比賽嗎？有，上午是@比賽，下午是#比賽。請問，午飯前有什麼比賽？");
  match(conversation,colours,5,"這兩件衣服哪件比較便宜？#的五百元，@的三百元。請問，哪個顏色比較便宜？","三百元比五百元少，所以選"+name(colours,5)+"。");
  match(conversation,stationery,8,"你的桌子好乾淨。對，我剛把#收進抽屜，桌上只留下@。請問，桌上還有什麼？");
  match(conversation,pets,2,"你看，那裡有一隻#。牠旁邊那隻@好可愛，我要拍一張。請問，他想拍什麼動物？");
  const talk=part(listening,4,10,4);
  const hour=(k=0)=>name(clock,k),at=(k=0)=>[k,k+1,k+2,k+3].map(i=>name(clock,i));
  const four=(bank:Entry[],k:number)=>[k,k+1,k+3,k+6].map(i=>name(bank,i));
  const price=20+n*5;
  talk(person()+"，原來的車票是"+hour()+"的，現在要改嗎？對，請幫我改成晚一個小時的。請問，新的車票是幾點的？",at(1).slice(0,3).concat(hour()),hour()+"再過一個小時就是"+hour(1)+"。");
  talk("這本書要多少錢？一本"+money(price)+"。那我買兩本，不用袋子。請問，一共要付多少錢？",[price*2,price,price*2+5,price+5].map(money),"兩本書的價錢是"+money(price*2)+"。");
  talk("請問，"+person()+"在嗎？他現在在"+name(places,1)+"裡，過一會兒才回來。那我晚一點再打。請問，"+person()+"現在在哪裡？",four(places,1),"他還沒有從"+name(places,1)+"回來。");
  talk(person(1)+"的生日是哪一天？"+day()+"。那天我得工作，我們前一天晚上幫他慶祝吧！請問，大家哪一天幫他慶祝生日？",[day(6),day(),day(1),day(2)],day()+"的前一天是"+day(6)+"。");
  talk("誰要去接"+person(2)+"？本來說是爸爸去，可是他還在上班，所以請"+["媽媽","哥哥","姐姐"][n%3]+"去。請問，最後誰去接人？",[[ "媽媽","哥哥","姐姐"][n%3],"爸爸","爺爺","奶奶"],"爸爸還在工作，改請"+["媽媽","哥哥","姐姐"][n%3]+"去。");
  talk("這次旅行一共幾天？我們要住"+number(n+1)+"個晚上，最後一天吃過早飯就回來。請問，這次旅行有幾天？",[2,1,3,4].map(x=>number(n+x)+"天"),"旅行的天數比住的晚上多一天。");
  talk("午餐還有"+name(food,3)+"嗎？還有一份。那就留給"+person(4)+"吧，我吃"+name(food,4)+"。請問，"+person(4)+"的午餐是什麼？",four(food,3),"最後一份"+name(food,3)+"留給了"+person(4)+"。");
  talk("你是怎麼找到我的"+name(pack,1)+"的？我先看了客廳和廚房，都沒有。後來在"+["房間","車上","陽臺"][n%3]+"找到了。請問，東西最後在哪裡找到？",[["房間","車上","陽臺"][n%3],"客廳","廚房","門口"],"後來找到的地方是"+["房間","車上","陽臺"][n%3]+"。");
  talk("請問，從這裡到車站要多久？走路"+number(15+n*2)+"分鐘，騎車只要"+number(5+n)+"分鐘。那我用走的。請問，他要花多少時間？",[15+n*2,5+n,10+n,20+n*2].map(x=>number(x)+"分鐘"),"他決定走路，所以需要"+number(15+n*2)+"分鐘。");
  talk("你們的課幾點開始？"+hour(1)+"開始，上兩個小時，中間不休息。請問，幾點下課？",[hour(3),hour(1),hour(2),hour()],"開始後兩個小時是"+hour(3)+"。");

  match(sentence,fruit,1,"冰箱裡還剩一些@。");
  match(sentence,clothes,2,"天氣變了，我得去買新的@。");
  match(sentence,doing,3,"今天的活動是@。");
  match(sentence,sports,4,"哥哥參加學校的@隊。");
  match(sentence,stationery,5,"抽屜裡放著昨天買的@。");
  match(sentence,food,6,"客人想吃@，不想吃#。");
  match(sentence,room,7,"圖中可以看到@。");
  match(sentence,pets,8,"孩子畫了一隻很可愛的@。");
  match(sentence,music,1,"老師教我們認識的第一種樂器是@。");
  match(sentence,places,2,"她寫信說她剛從@出發。");
  match(sentence,clock,5,"我的鬧鐘設在@。");
  match(sentence,travel,6,"照片上最清楚的交通工具是@。");
  match(sentence,veg,7,"我把@洗乾淨了。");
  match(sentence,work,8,"小時候他希望長大以後能當@。");
  match(sentence,pack,0,"別把你的@忘在車上。");

  picture(describe,clothes,3,x=>"這是新買的"+x+"。");
  picture(describe,snack,4,x=>"今天的點心是"+x+"。");
  picture(describe,clock,6,x=>"時鐘上是"+x+"。");
  picture(describe,places,5,x=>"這張圖代表的地方是"+x+"。");
  picture(describe,stationery,6,x=>"這是"+x+"。");
  picture(describe,room,0,x=>"這張圖裡有"+x+"。");
  picture(describe,veg,1,x=>"這是做晚餐要用的"+x+"。");
  picture(describe,travel,2,x=>"這種交通工具叫"+x+"。");
  picture(describe,colours,3,x=>"圓形是"+x+"的。");
  picture(describe,music,5,x=>"這種樂器是"+x+"。");
  const pair=(bank:Entry[],offset:number)=>{
    const a=name(bank,offset),b=name(bank,offset+1);
    describe(icon(bank,offset)+"　"+icon(bank,offset+1),[a+"在"+b+"的左邊。",a+"在"+b+"的右邊。","兩邊都是"+a+"。"],"從左到右是"+a+"、"+b+"。");
  };
  pair(zoo,0);pair(fruit,2);pair(pack,4);
  const compare=(bank:Entry[],k:number)=>{
    const a=name(bank,k),b=name(bank,k+1);
    describe(icon(bank,k).repeat(count)+"　"+icon(bank,k+1).repeat(other),
      [a+"比"+b+(count>other?"多":"少")+"。",a+"比"+b+(count>other?"少":"多")+"。",a+"和"+b+"一樣多。"],
      a+"的數量是"+number(count)+"，"+b+"的數量是"+number(other)+"。");
  };
  compare(pets,4);compare(sports,7);
  const gap=part(reading,7,10);
  const stall=icon(fruit,3)+" $"+price+"　"+icon(veg,2)+" $"+(price+10)+"\n"+icon(clock,1)+" → "+icon(clock,3);
  gap("左邊賣的是＿＿。",trio(fruit,3).map(x=>x.name),"左邊是"+name(fruit,3)+"。",stall);
  gap(name(veg,2)+"要＿＿元。",[price+10,price,price+20].map(number),"右邊的價錢是"+money(price+10)+"。",stall);
  gap(name(fruit,3)+"比"+name(veg,2)+"＿＿十元。",["便宜","貴","多"],"左邊的價錢比較低。",stall);
  gap("從開始到結束，一共＿＿小時。",["兩個","一個","三個"],hour(1)+"到"+hour(3)+"，共兩個小時。",stall);
  gap("兩種各買一份，要付＿＿元。",[price*2+10,price*2,price*2+20].map(number),"把兩個價錢加起來，是"+money(price*2+10)+"。",stall);
  const scene=icon(clock,2)+"　"+icon(colours,2)+"\n👧 "+icon(doing,1)+"　👦 "+icon(doing,5)+"\n"+icon(pets,3).repeat(count)+" 💤";
  gap("圖上的圓是＿＿的。",trio(colours,2).map(x=>x.name),"圓的顏色是"+name(colours,2)+"。",scene);
  gap("女孩在＿＿。",trio(doing,1).map(x=>x.name),"女孩旁邊的圖表示"+name(doing,1)+"。",scene);
  gap("男孩在＿＿。",trio(doing,5).map(x=>x.name),"男孩旁邊的圖表示"+name(doing,5)+"。",scene);
  gap("圖裡有＿＿隻"+name(pets,3)+"。",[sizes[count-1],sizes[count],sizes[count+1]],"每一個動物圖案代表一隻。",scene);
  gap("這些動物正在＿＿。",["睡覺","吃飯","跑步"],"旁邊的符號表示正在睡覺。",scene);
  readTexts();

  const hear=part(mini,2,5),see=part(mini,5,5);
  match(hear,zoo,3,"動物園裡你最想看什麼？我最想看@。");
  match(hear,stationery,1,"要買#嗎？家裡有了，只要買@就好。");
  match(hear,doing,0,"下午一起去@，好不好？好啊，我也想去！");
  match(hear,veg,5,"你不吃哪種菜？我不吃@，其他都可以。");
  match(hear,clock,3,"表演幾點開始？票上寫的是@。");
  match(see,pack,3,"我的生日禮物是@。");
  match(see,sports,0,"請選出代表@的圖。");
  match(see,snack,2,"他把@分給朋友吃。");
  match(see,pets,1,"公園裡有一隻@。");
  match(see,colours,7,"我想要一個@的圓。");
  return {listening,reading,mini};
}

export const bandAForms=passages.map((_,i)=>makePaper(i));

import type { Item } from "./tocfl";
import type { Entry } from "./bandAForms";

type Add=(prompt:string,options:string[],clue:string,image?:string)=>void;
type Banks=Record<"fruit"|"pets"|"zoo"|"food"|"snack"|"clothes"|"travel"|"places"|"sports"|"music"|"stationery"|"room"|"pack"|"colours"|"clock"|"doing"|"veg"|"work",Entry[]>;
type Kit={
  n:number;
  pick:(bank:Entry[],offset?:number)=>Entry;
  trio:(bank:Entry[],offset:number)=>Entry[];
  person:(offset?:number)=>string;
  day:(offset?:number)=>string;
  part:(target:Item[],id:number,size:number,count?:number)=>Add;
  number:(n:number)=>string;
  banks:Banks;
};
const sizes=["一","兩","三","四","五","六","七","八","九"];
const buildings=["郵局","公園","銀行","學校","醫院"];
const reasons=["感冒了","腳受傷了","家裡有客人","功課太多","太晚睡了"];
const spots=["車上","家裡","公司","學校","朋友家"];
const weather=["風很大","很冷","很熱","是陰天","太陽很大"];

/** Sentences for TOCFL Tests 11 to 15. The first option of each row is correct and is shuffled later. */
export function laterParts({n,pick,trio,person,day,part,number,banks}:Kit,
  {listening,reading,mini}:Record<"listening"|"reading"|"mini",Item[]>,readTexts:()=>void) {
  const {fruit,pets,zoo,food,snack,clothes,travel,places,sports,music,stationery,room,pack,colours,clock,doing,veg,work}=banks;
  const name=(bank:Entry[],k=0)=>pick(bank,k).name;
  const icon=(bank:Entry[],k=0)=>pick(bank,k).icon;
  const four=(list:string[],k=0)=>[0,1,2,3].map(i=>list[(n+k+i)%list.length]);
  const picture=(add:Add,bank:Entry[],k:number,phrase:(x:string)=>string)=>
    add(icon(bank,k),trio(bank,k).map(x=>phrase(x.name)),phrase(name(bank,k)).replace(/。?$/,"。"));
  const match=(add:Add,bank:Entry[],k:number,line:string)=>{
    const word=name(bank,k);
    add(line.replace(/@/g,word).replace(/#/g,name(bank,k+2)),trio(bank,k).map(x=>x.icon),"正確的圖是「"+word+"」。");
  };
  const count=1+n%4,other=count%4+1,total=count+other;

  const spoken=part(listening,1,10);
  picture(spoken,pets,2,x=>"這是一隻"+x);
  picture(spoken,clothes,4,x=>"衣櫃裡有"+x);
  picture(spoken,stationery,1,x=>"桌上有"+x);
  picture(spoken,snack,5,x=>"他想吃"+x);
  picture(spoken,veg,6,x=>"媽媽買了"+x);
  picture(spoken,room,3,x=>"這是新的"+x);
  picture(spoken,music,7,x=>"姐姐會的樂器是"+x);
  picture(spoken,colours,2,x=>"圖上的顏色是"+x);
  picture(spoken,places,0,x=>"這個地方是"+x);
  spoken(icon(pets,5).repeat(count),[count,other,count+4].map(k=>"圖上有"+sizes[k-1]+"隻"+name(pets,5)),"圖上的"+name(pets,5)+"一共有"+sizes[count-1]+"隻。");

  const reply=part(listening,2,15);
  match(reply,travel,0,"你喜歡哪一種交通工具？我最喜歡@。");
  match(reply,zoo,2,"那是什麼動物？那是@，牠正在睡覺。");
  match(reply,snack,3,"下課以後想吃什麼？我想吃@。");
  match(reply,room,5,"你們要買什麼？我們家要換新的@。");
  match(reply,work,3,"你長大以後想做什麼？我想當@。");
  match(reply,music,5,"這是什麼聲音？隔壁的人在練習@。");
  match(reply,clothes,6,"媽媽，我的@在哪裡？已經洗好了，在床上。");
  match(reply,pack,7,"你的生日禮物是什麼？爸爸送我@。");
  match(reply,veg,1,"你要買什麼？請給我一些@。");
  match(reply,doing,2,"你哥哥在做什麼？他在@。");
  match(reply,clock,8,"現在幾點了？已經@了。");
  match(reply,sports,0,"週末要不要一起去看比賽？好啊，我想看@。");
  match(reply,fruit,1,"你帶了什麼水果來？我帶了@。");
  match(reply,colours,4,"你的書包是什麼顏色的？是@的。");
  match(reply,places,5,"我們在哪裡見面？在@門口見吧。");

  const talk3=part(listening,3,15);
  match(talk3,clock,1,"電影@開始，對嗎？不對，那是昨天的時間，今天晚一個小時。請問，昨天的電影幾點開始？");
  match(talk3,food,2,"還有@嗎？剛剛賣完了。那我改吃#好了。請問，什麼東西賣完了？");
  match(talk3,travel,4,"去外婆家，用#太慢了。對啊，所以這次我們選@。請問，他們這次選什麼？");
  match(talk3,clothes,0,"這是你的#嗎？那是我哥哥的，我的@在旁邊。請問，哪一個是他自己的？");
  match(talk3,pack,3,"出門以前，記得拿@。好，#也要拿嗎？那個不用。請問，出門要帶什麼？");
  match(talk3,doing,6,"放假你想做什麼？我想@。可是上次你說想#。我改變主意了。請問，他現在想做什麼？");
  match(talk3,fruit,3,"冰箱裡的@是誰買的？是奶奶買的。#呢？那是鄰居送的。請問，奶奶買了什麼？");
  match(talk3,zoo,5,"你畫的是@嗎？對，我本來想畫#，可是太難了。請問，他畫了什麼？");
  match(talk3,room,1,"新家還缺什麼？#已經買了，還缺@。請問，他們還要買什麼？");
  match(talk3,places,6,"你剛從#回來嗎？對，等一下還要去@。請問，他等一下要去哪裡？");
  match(talk3,stationery,4,"老師說明天要帶@。不是#嗎？那是昨天要帶的。請問，明天要帶什麼？");
  match(talk3,colours,7,"你喜歡#的還是@的？我喜歡#的，可是妹妹喜歡@的，就買她喜歡的吧。請問，他們要買什麼顏色的？");
  match(talk3,snack,8,"這些@是你做的嗎？對，我第一次做。比店裡的#還好吃！請問，他做了什麼？");
  match(talk3,work,6,"你爸爸也是#嗎？不是，他是@。請問，他爸爸做什麼工作？");
  match(talk3,music,2,"你還在學#嗎？去年就沒學了，現在學@。請問，他現在學什麼樂器？");

  const talk=part(listening,4,10,4);
  const ticket=100+n*20,age=9+n,pages=100+n*10,done=60+n*5;
  const price=(k:number)=>number(k)+"元";
  talk("這班火車"+name(clock,3)+"開，現在還有半個小時。那我們先去買水吧。請問，火車幾點開？",[3,4,2,5].map(k=>name(clock,k)),"火車"+name(clock,3)+"開。");
  talk("一張票多少錢？大人"+price(ticket)+"，小孩半價。我們有一個大人和一個小孩。請問，他們一共要付多少錢？",[ticket*3/2,ticket,ticket*2,ticket/2].map(price),"小孩的票是"+price(ticket/2)+"，加起來是"+price(ticket*3/2)+"。");
  talk(person()+"，你怎麼沒去爬山？我本來要去，可是"+reasons[n%5]+"。那你好好休息吧。請問，他為什麼沒去爬山？",four(reasons),"他沒去爬山，因為"+reasons[n%5]+"。");
  talk("今天是"+day()+"嗎？不是，那是昨天。啊，那我們明天就要考試了！請問，今天是星期幾？",[day(1),day(),day(2),day(4)],"昨天是"+day()+"，所以今天是"+day(1)+"。");
  talk("請問，圖書館在"+buildings[(n+1)%5]+"旁邊嗎？那是以前的地方，去年搬到"+buildings[n]+"旁邊了。謝謝你。請問，現在的圖書館在哪裡？",four(buildings).map(x=>x+"旁邊"),"圖書館已經搬到"+buildings[n]+"旁邊。");
  talk("你弟弟幾歲了？我今年"+number(age)+"歲，他比我小三歲。請問，弟弟幾歲？",[age-3,age,age+3,age-2].map(k=>number(k)+"歲"),number(age)+"減三是"+number(age-3)+"。");
  talk("這件衣服可以換大一點的嗎？可以，買衣服的時候有一張單子，你帶了嗎？我放在"+spots[n]+"了，明天再來。請問，單子在哪裡？",four(spots),"他說單子放在"+spots[n]+"。");
  talk("晚上我想煮魚。"+person(3)+"不吃魚，"+person(5)+"也會來，再煮一個湯吧。好，我去買菜。請問，誰不吃魚？",[3,5,4,1].map(k=>person(k)),"不吃魚的人是"+person(3)+"。");
  talk("外面還在下雨嗎？雨停了，現在"+weather[n]+"。那我們不用帶傘了。請問，現在的天氣怎麼樣？",four(weather),"雨已經停了，現在"+weather[n]+"。");
  talk("這本書你看完了嗎？還沒有，一共"+number(pages)+"頁，我看了"+number(done)+"頁。請問，他還有幾頁沒看？",[pages-done,done,pages,pages-done+10].map(k=>number(k)+"頁"),number(pages)+"減"+number(done)+"是"+number(pages-done)+"。");

  const sentence=part(reading,5,15);
  match(sentence,zoo,1,"小朋友最想看的動物是@。");
  match(sentence,travel,5,"我在紙上畫了@。");
  match(sentence,snack,6,"弟弟的手上拿著@。");
  match(sentence,room,4,"工人正在修理@。");
  match(sentence,clothes,7,"這種@在冬天比較貴。");
  match(sentence,veg,2,"先把@洗好，再放進鍋子裡。");
  match(sentence,doing,8,"他每個週末都會@。");
  match(sentence,fruit,5,"她把@放在盤子上。");
  match(sentence,pack,1,"有人把@忘在教室裡了。");
  match(sentence,places,7,"下課以後，他要先去@。");
  match(sentence,clock,6,"我們約@在車站見面。");
  match(sentence,sports,3,"電視上正在播@比賽。");
  match(sentence,work,0,"我的鄰居是一位@。");
  match(sentence,colours,8,"請用@的筆寫名字。");
  match(sentence,music,6,"他從小就開始學@。");

  const describe=part(reading,6,15);
  picture(describe,work,7,x=>"他的工作是"+x+"。");
  picture(describe,sports,5,x=>"他們在看"+x+"比賽。");
  picture(describe,doing,4,x=>"他很喜歡"+x+"。");
  picture(describe,snack,1,x=>"盤子裡有"+x+"。");
  picture(describe,pets,6,x=>"他家養了一隻"+x+"。");
  picture(describe,stationery,7,x=>"她正在找"+x+"。");
  picture(describe,travel,8,x=>"他畫的是"+x+"。");
  picture(describe,music,3,x=>"音樂教室裡有"+x+"。");
  picture(describe,fruit,6,x=>"冰箱裡還有"+x+"。");
  picture(describe,pack,5,x=>"他買了新的"+x+"。");
  for(const [bank,k] of [[clothes,1],[food,4],[room,7]] as const) {
    const a=name(bank,k),b=name(bank,k+1);
    describe(icon(bank,k)+"　"+icon(bank,k+1),["左邊是"+a+"，右邊是"+b+"。","左邊是"+b+"，右邊是"+a+"。","左邊和右邊都是"+a+"。"],"先看左邊，是"+a+"。");
  }
  for(const [bank,k] of [[pets,0],[zoo,3]] as const)
    describe(icon(bank,k).repeat(count)+"　"+icon(bank,k+1).repeat(other),[total,total+1,total-1].map(x=>"一共有"+sizes[x-1]+"隻動物。"),
      sizes[count-1]+"隻"+name(bank,k)+"和"+sizes[other-1]+"隻"+name(bank,k+1)+"，一共"+sizes[total-1]+"隻。");

  const gap=part(reading,7,10);
  const meal=50+n*5,treat=20+n*5;
  const menu=icon(food,1)+" $"+meal+"　"+icon(snack,2)+" $"+treat;
  gap("＿＿比較貴。",[name(food,1),name(snack,2),name(snack,4)],name(food,1)+"的價錢比較高。",menu);
  gap(name(snack,2)+"一份＿＿元。",[treat,meal,treat+10].map(number),"右邊寫的價錢是"+price(treat)+"。",menu);
  gap("兩種東西的價錢差＿＿元。",[30,20,40].map(number),price(meal)+"減"+price(treat)+"是三十元。",menu);
  gap("買兩份"+name(food,1)+"要付＿＿元。",[meal*2,meal,meal*2+10].map(number),"兩份的價錢是"+price(meal*2)+"。",menu);
  gap("買一份"+name(food,1)+"，付一百元，要找＿＿元。",[100-meal,meal+5,100-meal+10].map(number),"一百減"+number(meal)+"是"+number(100-meal)+"。",menu);
  const scene=icon(clock,4)+"　🌧️\n👩 "+icon(doing,3)+"　👨 "+icon(doing,7)+"\n"+icon(pets,4).repeat(count);
  gap("現在是＿＿。",trio(clock,4).map(x=>x.name),"時鐘上是"+name(clock,4)+"。",scene);
  gap("外面在下＿＿。",["雨","雪","課"],"圖上有雲和雨。",scene);
  gap("媽媽在＿＿。",trio(doing,3).map(x=>x.name),"媽媽旁邊的圖是"+name(doing,3)+"。",scene);
  gap("爸爸在＿＿。",trio(doing,7).map(x=>x.name),"爸爸旁邊的圖是"+name(doing,7)+"。",scene);
  gap("他們家有＿＿隻"+name(pets,4)+"。",[count,count+1,count+2].map(k=>sizes[k-1]),"數一數，有"+sizes[count-1]+"隻。",scene);
  readTexts();

  const hear=part(mini,2,5),see=part(mini,5,5);
  match(hear,food,6,"你點了什麼？我點了@。");
  match(hear,travel,2,"這是誰畫的@？是我女兒畫的。");
  match(hear,pack,4,"老師，我找不到@。別急，我們一起找。");
  match(hear,music,8,"樂隊還缺什麼樂器？還缺@。");
  match(hear,places,3,"你現在在哪裡？我在@，馬上就到。");
  match(see,clothes,5,"我想把@送給姐姐。");
  match(see,fruit,7,"市場裡的@很新鮮。");
  match(see,room,6,"奶奶家的@很舊。");
  match(see,doing,1,"妹妹很會@。");
  match(see,stationery,0,"哥哥借給我@。");
}

import { choice, listen, question, read, truth, type Item } from "./englishPaper";
import { ieltsForm } from "./englishForms";
import { moreCases } from "./examStudiesMore";
import { moreEditorials, moreHistories } from "./ieltsStoriesMore";

// IELTS Tests 11 to 15. Every listening script below has ten details in the order of the questions.
const LETTERS="ABCDEFG";
const upper=(s:string)=>s[0].toUpperCase()+s.slice(1);

const calls:[title:string,script:string,answers:[cue:string,answer:string][]][]=[
["Renting a studio",
"Riverside Studios, good morning.\nHello, I'm looking for a room where I can practise the drums. My name's Keller.\nIs that K E L L E R?\nThat's right. I'd need it once a week, if possible on a Tuesday.\nTuesdays are full, I'm afraid. I can offer you Wednesday from six o'clock.\nThat would work. Which floor is it on?\nIt's in the basement, so you won't disturb anybody. There's no window, but we've just put in a new carpet, and that helps with the noise.\nGood. What do I have to pay?\nIt's 12 pounds an hour. For that you get the use of the drums and a mirror, but we ask people to bring their own sticks.\nOf course. And how do I get in?\nThere's a code for the front door. We change it every month and send it by email. The key to your own room hangs behind the piano.\nIs there anywhere to leave a bicycle?\nYes, in the yard. The gate closes at ten, so please don't forget it. Oh, and one more thing. Drinks are fine, but we don't allow food in the rooms.",
[["Surname: ___","Keller"],["Instrument: ___","drums"],["Day of the booking: ___","Wednesday"],["The room is in the ___","basement"],["Something new in the room: a ___","carpet"],["Price per hour: £___","12|twelve"],["The customer must bring ___","sticks"],["The door code is sent by ___","email"],["The room key hangs behind the ___","piano"],["A bicycle can be left in the ___","yard"]]],
["Joining a rowing club",
"Is that the rowing club? I saw your poster at the library and I'd like to join.\nWonderful. Have you rowed before?\nOnly on holiday. I'm really a swimmer.\nThat's helpful. Everyone has to pass a swimming test before going on the water. Can I take your surname?\nIt's Osborne. O S B O R N E.\nThank you. Beginners meet on Saturday mornings. The next course starts in April, and it lasts for eight weeks.\nHow big are the groups?\nWe take six people, plus a coach. You'd be in the yellow boat. It's wider than the others, so it's hard to turn over.\nI'm glad to hear it! What should I wear?\nAnything comfortable, but not a loose jacket. You'll need a pair of old socks, because we lend you the shoes. And please bring a towel.\nIs there somewhere to change?\nYes, next to the workshop. Afterwards most people go to the cafe for soup. It's included in the price.\nAnd how much is the course?\nIt's 85 pounds. You can pay the treasurer on the first day.",
[["The caller saw the poster at the ___","library"],["New members must pass a test in ___","swimming"],["Surname: ___","Osborne"],["Beginners meet on ___","Saturday"],["The course begins in ___","April"],["Number of people in a group: ___","six|6"],["Colour of the beginners' boat: ___","yellow"],["Members should bring old ___","socks"],["The price includes ___","soup"],["Cost of the course: £___","85|eighty-five|eighty five"]]],
["Reporting lost property",
"Lost property office. How can I help?\nI left a bag on a train yesterday evening.\nI see. What was your name, please?\nIt's Whitlock. W H I T L O C K.\nAnd what does the bag look like?\nIt's made of leather, and it's quite small. It's brown, with a silver zip.\nWas there anything inside?\nYes, a book, some glasses and a violin string. It's the glasses I'm worried about. I can't read without them.\nWhich train were you on?\nThe one that leaves the coast at 7.40. I was sitting in the last carriage, next to the door.\nThat train finishes its journey at the airport, so your bag may still be there. Let me check. Someone has handed in a bag, but it's green. Oh, wait. There's another one here, brown, with a zip.\nThat sounds like mine!\nYou'll need to collect it in person. We're beside the taxi stand. Please bring your ticket, if you've still got it.\nI've thrown it away, I'm afraid.\nThen a passport will do. We're open until eight, except on Sunday. There's a charge of 4 pounds.",
[["Surname: ___","Whitlock"],["The bag is made of ___","leather"],["It has a silver ___","zip"],["The customer is worried about the ___","glasses"],["The customer was in the last ___","carriage"],["The train's final stop is the ___","airport"],["The office is beside the ___ stand","taxi"],["The customer will bring a ___","passport"],["The office is closed on ___","Sunday"],["Amount to pay: £___","4|four"]]],
["Ordering a cake",
"Hello, I'd like to order a cake for a surprise party.\nLovely. Who's it for?\nMy grandmother. She'll be ninety. She used to be a pilot, so we'd like something with an aeroplane on it.\nWe can make one from sugar. What flavour would she like?\nShe's fond of lemon. But one of the guests can't eat nuts.\nThat's no problem. We keep a separate kitchen for that. How many people are coming?\nAbout 30.\nThen I'd suggest two layers. When do you need it?\nThe party's on Friday, but could we have it on Thursday? The hall opens early the next morning.\nThat's fine. Shall we deliver it?\nYes, please. It's the village hall on Mill Lane. If nobody's there, you can leave it with the farmer opposite.\nCan I have a name for the order?\nPlease use mine, Delaney. That's D E L A N E Y. And could you write her name on the cake? She's called Rose.\nLike the flower. We'll put it in blue, to go with the aeroplane. You can pay by card when it arrives.",
[["The cake is for the customer's ___","grandmother"],["The cake will be decorated with an ___","aeroplane"],["Flavour: ___","lemon"],["One guest cannot eat ___","nuts"],["Number of guests: ___","30|thirty"],["Day of delivery: ___","Thursday"],["If the hall is empty, give the cake to the ___","farmer"],["Surname for the order: ___","Delaney"],["Name on the cake: ___","Rose"],["Colour of the writing: ___","blue"]]],
["Volunteering at a festival",
"Hello, I'm ringing about volunteering at the storytelling festival.\nThank you for calling. Have you helped us before?\nNo, but I worked at a circus last year, selling tickets.\nThen you'll be used to crowds. May I have your surname?\nIt's Marchetti. M A R C H E T T I.\nThanks. We still need people for the children's tent and for the car park.\nI'd prefer the tent, please.\nGood. The festival is in September, but there's a training day in August. It's held at the castle. You'll be given a map and a radio.\nWhat about clothes?\nWe'll give you a purple shirt. Please wear strong boots, because the field can be muddy.\nAnd is there somewhere to sleep?\nYou can camp beside the river. If you'd rather have a bed, there's a hostel, but it costs extra. All your meals are free. You just need to show your badge.\nThat sounds great. Do I have to send you anything?\nJust a photograph for the badge. We'd like to have it by the end of June.",
[["Previous experience: worked at a ___","circus"],["Surname: ___","Marchetti"],["The caller chooses to work in the ___","tent"],["Training takes place in ___","August"],["Place of training: the ___","castle"],["Colour of the shirt: ___","purple"],["Volunteers should wear ___","boots"],["The camping area is beside the ___","river"],["Meals are free for people with a ___","badge"],["The caller must send a ___","photograph"]]],
];

// site, first use, who saved it, start, what to borrow, what is growing or living there, path, view, closed area, for sale, finish
const tours=[
["Penhallow Mill","a paper factory","a group of artists","the weighing room","helmets","owls","staircase","canal","the drying loft","notebooks","the wheel"],
["Marsh End","an airfield","a retired pilot","the control tower","boots","frogs","boardwalk","sea","the fuel store","honey","the hangar"],
["Quarry Park","a slate mine","the local school","the miners' cottage","torches","bats","railway","valley","the lower gallery","fossils","the forge"],
["Lantern House","a home for sailors","a film company","the front parlour","slippers","swallows","corridor","harbour","the chapel","candles","the kitchen garden"],
["Harrow Wood","a hunting ground","a hospital","the ice cellar","sticks","squirrels","ditch","lake","the rope bridge","jam","the charcoal hut"],
];
// subject, source to use less, person to interview, method, main question, deadline, equipment, number to check, structure, person to thank, ending
const tutorials=[
["street musicians","websites","policeman","questionnaire","why people stop to listen","the end of next week","microphone","dates","by time of day","tutor","recording"],
["school gardens","newspapers","cook","diary","who looks after them in the holidays","the middle of May","camera","temperatures","by season","caretaker","recipe"],
["old shop signs","guidebooks","painter","map","which colours last longest","the first day of term","ladder","addresses","by street","librarian","slideshow"],
["left-handed tools","adverts","carpenter","experiment","how much time they save","a week on Monday","stopwatch","averages","by type of tool","technician","demonstration"],
["night buses","blogs","driver","survey","where passengers feel safe","the last Friday of the month","notebook","totals","by route","manager","poem"],
];
// subject, everyday object, first users, material, problem, animal, improvement, transport, rival, collectors, future
const lectures=[
["the paper bag","bag","grocers","cotton","handles","mice","glue","bicycles","plastic","artists","seaweed"],
["the pencil","pencil","shepherds","wood","breaking","beetles","clay","ships","pens","engineers","bamboo"],
["the umbrella","umbrella","priests","silk","weight","whales","steel","carriages","raincoats","photographers","recycling"],
["the button","button","soldiers","bone","cost","oysters","brass","trains","zips","tailors","printing"],
["the candle","candle","monks","wax","smoke","bees","cotton","mules","gas","restaurants","soya"],
];

function listening(n:number):Item[] {
  const [title,script,answers]=calls[n];
  const [site,use,saver,start,borrow,wildlife,path,view,closed,sale,finish]=tours[n];
  const [subject,less,person,method,focus,deadline,equipment,check,structure,thank,ending]=tutorials[n];
  const [,object,users,material,problem,animal,improvement,transport,rival,collectors,future]=lectures[n];
  const note=(cue:string,answer:string)=>question(cue,answer);
  const select=(prompt:string,rows:string[][],col:number,shift:number)=>{
    const key=(n+shift)%3,options=[rows[(n+1)%5][col],rows[(n+3)%5][col]];
    options.splice(key,0,rows[n][col]);
    return choice(prompt,key,...options);
  };
  const tour="Good afternoon, everybody, and welcome to "+site+". My name's Jo and I'll be with you for the next hour. You may have heard that this was once a prison. That's just a story. It was built as "+use+", and it was busy for more than a century. After it closed, the roof fell in and the council wanted to clear the site. It was saved by "+saver+", who raised the money for repairs. We'll begin in a moment at "+start+", where there's a short exhibition. Before that, please look at your equipment. If you haven't brought any "+borrow+", you'll find some in the box behind me. They're free, but do give them back. Try to speak quietly as we go round, because there are "+wildlife+" living here and this is the time of year when they have their young. From the exhibition we'll follow the old "+path+". It's narrow, so please keep to the left. At the far end you'll have a wonderful view of the "+view+", and we'll stop there for photographs. I'm sorry to say that "+closed+" is closed today. The floor is being replaced, and it should be open again in the spring. If you'd like something to take home, our volunteers sell "+sale+" from the site itself. All the money goes towards the repairs. We'll finish at "+finish+", and there'll be somebody there to answer your questions. Right, if everyone's ready, let's go.";
  const tutorial="So, how's the project on "+subject+" going, you two?\nQuite well, I think. We've collected a lot of material, but most of it comes from "+less+".\nI noticed that. Try to depend on them less. Have you talked to anyone with direct experience?\nNot yet. I was going to suggest a professor.\nI'd start with a "+person+". You'll hear things that no professor could tell you.\nThat's a good idea. We've also been arguing about the method. Sam wants to do a set of interviews, but I think a "+method+" would give us clearer results.\nI agree with you there. What's the main question going to be?\nWe had three. We've decided to concentrate on "+focus+".\nGood, that's much more focused. Can you let me have a draft by "+deadline+"?\nThat should be possible. Is there any equipment we can borrow?\nThe department can lend you a "+equipment+". You'll have to sign for it.\nGreat. Was there anything wrong in the pages we sent you?\nOnly small things. Check the "+check+" on page four, because they don't match the ones in your table. And I'd change the structure. At the moment, it's in the order in which you did things. It'd be easier to follow if you arranged it "+structure+".\nThat makes sense. Should we thank people by name?\nYes, but keep it brief. You must mention the "+thank+", who gave you so much time.\nAnd we thought that we could finish the presentation with a "+ending+".\nWhat a nice idea. People will remember that.";
  const talk="In this series, we've been looking at the history of ordinary things, and today it's the turn of the "+object+". It's so familiar that we rarely ask where it came from. The first people to use something like it regularly were "+users+". They made their own, usually from "+material+", and passed them on to their children. For a long time nobody else took much interest. When merchants tried to sell it in the cities, customers complained about one thing above all, and that was "+problem+". There's a letter from 1790 that calls it a daily annoyance. There were other difficulties too. In one warehouse a whole year's supply was ruined, and the owner blamed "+animal+", although he had no proof. The real change came when a workshop began to use "+improvement+". It was a small step, but it meant that a thousand pieces could be finished in the time once needed for fifty. Now they had to reach the customers. At first they were carried by "+transport+", and the price depended on the distance. By the middle of the last century there was a serious rival. Many people believed that "+rival+" would replace it completely, and several factories closed. That didn't happen. One reason is that "+collectors+" went on asking for the traditional kind, and were willing to pay for it. And what about the future? Several companies are now experimenting with "+future+". It's too early to say whether they'll succeed, but I wouldn't be surprised if we were still using it a hundred years from now.";
  return [
    ...listen("Part 1 · "+title+" · One word or a number",script,...answers.map(([cue,answer])=>note(cue,answer))),
    ...listen("Part 2 · "+site+" · Choose an option or write one word",tour,
      select("What was the site originally?",tours,1,0),select("Who prevented the site from being cleared?",tours,2,2),
      select("Where does the tour begin?",tours,3,1),note("Visitors can borrow ___.",borrow),note("People should be quiet because of the ___.",wildlife),
      note("The group follows the old ___.",path),note("There is a stop to enjoy a view of the ___.",view),
      select("Which part is closed for repairs?",tours,8,0),note("Volunteers sell ___.",sale),select("Where does the tour end?",tours,10,2)),
    ...listen("Part 3 · A project on "+subject+" · Choose an option or write one word",tutorial,
      note("The students have relied too much on ___.",less),note("The tutor suggests talking to a ___.",person),
      note("Method chosen: a ___",method),select("What will the project concentrate on?",tutorials,4,1),
      select("When does the tutor want to see a draft?",tutorials,5,0),note("The department will lend them a ___.",equipment),
      note("They need to check the ___ on page four.",check),select("How should the project be arranged?",tutorials,8,2),
      note("They must thank the ___.",thank),note("The presentation will end with a ___.",ending)),
    ...listen("Part 4 · Lecture on ordinary things · One word only",talk,
      note("Object discussed: the ___",object),note("First regular users: ___",users),note("Early examples were made from ___",material),
      note("Main complaint of customers: ___",problem),note("A warehouse owner blamed ___ for his loss",animal),note("Production increased with the use of ___",improvement),
      note("The goods were first carried by ___",transport),note("Later competition came from ___",rival),
      note("The traditional kind was still wanted by ___",collectors),note("Companies are now testing ___",future)),
  ];
}

const reports=[
["When the evidence talks back","Five research teams were recently invited to a small conference with an unusual rule. Nobody was allowed to present a success without also presenting a weakness. The organisers hoped that this would lead to better conversations than the usual polite applause. The accounts below are based on notes taken by a member of the audience, and each one ends with the plan that the team announced at the close of the day."],
["Second thoughts","A finished study is often followed by an awkward question from somebody at the back of the room. The five examples collected here show what can happen when researchers welcome such a question. In every case the first result was interesting, the objection was fair and the team decided to go back to work. None of the new studies has been completed yet."],
["Small studies, careful plans","Not every investigation needs a laboratory. The projects in this report were carried out with paint, paper, clay and a good deal of patience. Their authors do not claim to have settled anything. What makes them worth reading is the care with which they describe what they do not know, and the practical steps that they intend to take next."],
["The problem with a neat answer","A good explanation is satisfying, and that is exactly why it should be treated with suspicion. Students on a research course were asked to find five studies in which a neat answer had been offered a little too soon. They wrote to the authors, all of whom replied. Their letters describe not only what had been found but also what they would now do differently."],
["Five questions worth asking twice","Repeating a study is less glamorous than beginning one, and it is much harder to find money for it. A foundation has decided to support nothing else. Its first five awards go to teams that have already published a result and are willing to test it again. The summaries that follow were written for the general public and explain why each piece of work deserves a second look."],
];
function report(n:number):Item[] {
  const letters="ABCDE";
  const cases=moreCases.map((group,i)=>{
    const [title,aim,method,result,reason,limit,follow,word,summary]=group[(n+[2,4,1,3,0][i])%5];
    const body=[
      "The first team works on everyday behaviour in public places. Its members wanted to know "+aim+". Rather than ask people for their opinions, they "+method+". It turned out that "+result+". The most likely reason, in their view, was that "+reason+". There was one obvious problem. "+upper(limit)+".",
      "Old objects were the subject of the second account. A museum had been asked "+aim+", and no written record could provide the answer. Its staff "+method+". They were able to show that "+result+". From this they concluded that "+reason+". They also admitted that the evidence was limited, because "+limit+".",
      "The third project took place outdoors. A group of naturalists had often discussed "+aim+". To replace guesses with figures, they "+method+". Their notes agree on the main point: "+result+". They explain this by saying that "+reason+". A visitor to the project was not entirely convinced, however, and mentioned that "+limit+".",
      "How people think and remember was the topic of the fourth study. The psychologists who carried it out were interested in "+aim+". For this purpose they "+method+". When the figures had been checked, it was clear that "+result+". The authors argue that "+reason+". They are the first to point out a weakness in their own work. "+upper(limit)+".",
      "The last example comes from a company that makes household goods. Its designers could not agree on "+aim+". They "+method+", and afterwards they compared what they had seen. "+upper(result)+". The team believes that "+reason+". Before anything was manufactured, a colleague raised an objection. "+upper(limit)+".",
    ][i];
    const target=new RegExp("\\b"+word+"\\b","i");
    const cue=follow.split(/(?<=[.!?]) /).find(line=>target.test(line))!.replace(target,"___");
    return {text:letters[i]+"  "+title+"\n"+body+" "+follow,word,summary,result,reason,cue};
  });
  const claims=[
    truth("According to the report, "+cases[(n+3)%5].result+".","True"),
    truth("The team in project "+letters[n]+" has received money from a private company.","Not given"),
    truth("The team in project "+letters[(n+4)%5]+" said that it could not explain its result.","False"),
  ];
  return read("Passage 2 · "+reports[n][0],[reports[n][1],...cases.map(c=>c.text)].join("\n\n"),
    ...[3,0,4,2,1].map(i=>(i+n)%5).map(i=>question("Which project plans "+cases[i].summary+"? Choose A–E.",letters[i],...letters)),
    ...cases.map((c,i)=>question("ONE WORD from the passage. Project "+letters[i]+" · "+c.cue,c.word)),
    ...claims.slice(n%3),...claims.slice(0,n%3));
}

type Topic={table:string;rows:[string,number,number,number][];single?:boolean;argue:string;first:string[];card:string;points:string;last:string[]};
const topics:Topic[]=[
{table:"adults who used four methods to find their way in an unfamiliar town",rows:[["Paper map",61,34,12],["Asking people",48,39,27],["Telephone",9,44,86],["Street signs",55,52,41]],
 argue:"Some people believe that relying on technology is making us less able to solve everyday problems by ourselves. To what extent do you agree or disagree?",
 first:["Do you find it easy to learn your way around a new place?","Do you prefer walking or taking public transport in a city?","What is the most interesting street near your home?","Have you ever helped a visitor who was lost?","Do you like to plan a day out carefully?","Which place in your country would you recommend to a visitor?"],
 card:"a time when you got lost",points:"where you were, how it happened and how you found your way",
 last:["Why do some people enjoy travelling without a plan?","How has technology changed the way people travel?","Should children be allowed to walk to school by themselves?","What can cities do to help visitors find their way?","Will people still learn to read maps in the future?"]},
{table:"employees who took part in four types of meeting at least once a week",rows:[["Whole team",72,64,58],["One to one",35,47,63],["By telephone",41,38,22],["By video",3,17,69]],
 argue:"In many workplaces, people spend a large part of the day in meetings. What are the reasons for this, and how could the time be used better?",
 first:["Do you usually speak or listen more in a group?","Do you prefer talking on the telephone or sending messages?","Who is the best listener you know?","When do you like to be quiet?","Do you enjoy meeting new people?","What do you usually talk about with your friends?"],
 card:"a conversation that you remember well",points:"who you talked to, what you talked about and where it took place",
 last:["What makes someone a good listener?","Why do some people find silence uncomfortable?","Are people less patient than they were in the past?","How can teachers encourage quiet students to speak?","Is it better to discuss a problem in person or in writing?"]},
{table:"visitors who took part in four activities at a museum",rows:[["Guided tour",44,37,29],["Audio guide",12,33,46],["Workshop",8,15,31],["Cafe",39,52,67]],
 argue:"Some people think that museums should be free for everybody. Others believe that visitors should pay. Discuss both views and give your own opinion.",
 first:["How often do you go to a museum?","Did you visit museums when you were at school?","Do you like taking photographs?","What kind of objects do you keep at home?","Do you prefer modern or old buildings?","Is there anything you would like to collect?"],
 card:"an object that is important to you",points:"what it looks like, how you got it and how long you have had it",
 last:["Why do people keep things that they no longer use?","What can we learn from ordinary objects of the past?","Should museums return objects to the countries they came from?","How could museums attract more young people?","Will people visit museums less when collections are available online?"]},
{table:"travellers who arranged four parts of a holiday before leaving home",rows:[["Transport",83,88,91],["Hotel",66,79,85],["Meals",31,24,17],["Trips",28,35,53]],
 argue:"Some people plan their lives in detail for many years ahead. Others prefer to take each opportunity as it comes. Which approach do you think is more likely to lead to a satisfying life?",
 first:["Do you usually make plans for the weekend?","Do you write lists?","What do you do when it rains on your day off?","Are you usually early or late?","Do you like surprises?","What was the last thing you changed your mind about?"],
 card:"a plan that you had to change",points:"what the plan was, why it had to be changed and what you did instead",
 last:["Why do large projects often take longer than expected?","Is it important for children to learn how to plan?","Do people today have too many choices?","What kinds of job need careful planning?","Can a mistake sometimes have a good result?"]},
{table:"workers in four services who regularly worked at night",rows:[["Transport",26,29,37],["Health",42,41,43],["Shops",7,18,30],["Factories",38,27,19]],
 argue:"In some cities, shops and services are now open for twenty-four hours a day. Do the advantages of this outweigh the disadvantages?",
 first:["What time do you usually get up?","Do you feel more awake in the morning or in the evening?","Is your neighbourhood quiet at night?","What do you do to relax before you go to sleep?","Do you often eat late in the evening?","Did you go to bed early when you were a child?"],
 card:"a person whose work helps other people",points:"who the person is, what the work involves and how you know about it",
 last:["Which jobs receive less respect than they deserve?","Should people who work at night be paid more?","How does working at night affect family life?","How might the hours that people work change in the future?","Is it a good idea for cities to be active all night?"]},
];

export const moreIelts=moreHistories.map(({title,paragraphs,claims,notes,find},n)=>{
  const history=read("Passage 1 · "+title,paragraphs.map((p,i)=>LETTERS[i]+"  "+p).join("\n\n"),
    ...claims.map(([statement,answer])=>truth(statement,answer)),
    ...notes.map(([cue,answer])=>question("ONE WORD from the passage. "+cue+".",answer)),
    ...find.map(([cue,answer])=>question("Which paragraph mentions "+cue+"?",answer,..."ABCDEF")));
  const [name,parts]=moreEditorials[n];
  const essay=read("Passage 3 · "+name,parts.map((p,i)=>LETTERS[i]+"  "+p[2].replace(/[[\]]/g,"")).join("\n\n"),
    ...[4,1,6,3,0,5,2].map(i=>(i+n)%7).map(i=>question("Which paragraph best fits this heading? "+parts[i][0],LETTERS[i],...LETTERS)),
    ...parts.map(([,cue,text])=>question("ONE WORD from the passage. "+cue+".",text.match(/\[([^\]]+)\]/)![1])));
  const {table,rows,argue,first,card,points,last}=topics[n];
  const change=rows.map(([row,a,,b])=>({row,diff:b-a})).sort((a,b)=>b.diff-a.diff);
  return ieltsForm(listening(n),[...history,...report(n),...essay],{
    group:"Task 1 · about 20 minutes",prompt:"The table shows the percentage of "+table+" in three different years. People could choose more than one answer. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.",
    chart:[["Category","2004","2014","2024"],...rows.map(([row,...v])=>[row,...v.map(x=>x+"%")])],
    minWords:150,tip:"Start with an overview: "+change[0].row+" rose the most and "+change[3].row+" fell the most. Then support it with figures from the first and last years.",
  },{
    group:"Task 2 · about 40 minutes",prompt:argue+" Give reasons for your answer and include any relevant examples from your own knowledge or experience.",minWords:250,
    tip:"Decide on your position before you write. Give each paragraph one main idea and finish by answering the question directly.",
  },first,{
    group:"Part 2 · Long turn",prompt:"Describe "+card+". You should say "+points+", and explain how you felt about it. Take one minute to prepare, then speak for up to two minutes.",seconds:120,
    tip:"Use the three points as a simple plan. Add small details that help the listener to picture the scene.",
  },last);
});

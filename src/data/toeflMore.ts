import { gaps, toeflForm } from "./englishForms";
import { choice, listen, read } from "./englishPaper";
import { moreStudies } from "./examStudiesMore";

// Tests 11 to 15. Kept apart from the earlier set so the order of saved answers never moves.
const visits=[
  ["observatory","the road up the hill is blocked by snow","the planetarium","a warm hat","find a planet through a telescope","the glass doors facing the pond","star maps","a flickering lamp on the stairs"],
  ["cheese dairy","the cooling system has broken down","the agricultural college","a covered container","press a small cheese","the loading bay behind the kitchens","hairnets","a slippery patch beside the sink"],
  ["map library","the reading room is being rewired","the geography department","a magnifying lens","compare three versions of one map","the porter's desk","cotton gloves","a shelf that was coming away from the wall"],
  ["boat yard","the slipway is under repair","the maritime museum","waterproof shoes","tie the knots used by sailors","the anchor by the front gate","lengths of rope","a cracked plank on the walkway"],
  ["puppet theatre","the stage is needed for a rehearsal","the children's library","an old sock","build a talking puppet","the mural on the north wall","buttons and thread","a broken hinge on a storage box"],
];
const jobs=[
  ["garden committee","record which vegetables are ripe","a photograph of a plant you have grown","the head gardener","the harvest supper","a basket of produce"],
  ["student clinic","arrange leaflets in the waiting room","a leaflet you have designed","the practice manager","a week of free health checks","a first aid course"],
  ["debating society","time the speakers","a summary of a recent debate","the club president","a contest between six colleges","a ticket to the national final"],
  ["bicycle workshop","label the spare parts","a drawing of a bicycle wheel","the chief mechanic","a sale of repaired bicycles","a free set of lights"],
  ["music archive","type the titles of old recordings","a list of ten songs you know well","the sound engineer","an evening of folk music","a copy of a rare recording"],
];
const projects=[
  ["a podcast about night workers","one of the interviews was never saved","ask the baker to talk to us again","the audio studio","edit the opening episode"],
  ["a guide to local birds","two of the photographs are labelled incorrectly","check the names against a field guide","the zoology museum","send the pages to the printer"],
  ["a model of the old harbour","the plans are drawn at different scales","redraw them all at the same size","the architecture workshop","cut the wooden pieces"],
  ["a report on school lunches","only one school has replied","visit the other schools in person","the education office","compare the menus"],
  ["a short film about a tailor","the shop will be closed for a fortnight","film the outdoor scenes first","the drama department","record the voice of the narrator"],
];
const debates=[
  ["Should universities ask students to work in mixed teams from different departments?","An engineer and a historian notice different things about the same bridge.","It takes weeks before team members even understand one another's vocabulary.","working with other people","a time when somebody helped you finish a task","working in a team or working alone","What could schools do to help shy pupils contribute to group work?"],
  ["Should every student be required to volunteer in the local community?","I learned more about my city in one month at a food bank than in two years on campus.","Help that is given because of a rule may not be given with much care.","helping in the community","a person in your neighbourhood you admire","helping one person regularly or helping at large events","How could a town encourage people of different ages to help each other?"],
  ["Should examinations be replaced by projects?","A project shows how someone deals with a problem that has no quick answer.","It is hard to be certain how much of a project is the student's own work.","tests and examinations","a test you remember clearly","a short exam or a long project","How should schools find out whether pupils are learning enough?"],
  ["Should campus shops stop selling food in disposable packaging?","People soon get used to carrying a cup or a box of their own.","Someone who forgets a container may simply skip lunch.","reducing waste","something old that you still use","repairing things or replacing them","What could a city do to reduce the amount of rubbish it produces?"],
  ["Should students be allowed to choose all of their own courses?","I work much harder in subjects I have picked myself.","I would never have discovered statistics if it had not been compulsory.","choosing what to study","a subject that turned out to be more interesting than you expected","courses with a fixed plan or courses with many options","Who should help young people decide what to study, and how?"],
];
const talk=[
  ["Who left this umbrella here?|I think it belongs to Priya.","Who's going to feed the fish over the holiday?|My neighbour has agreed to do it.","Who took these photographs?|A student from the art school.","Who can show me how the scanner works?|Ask Daniel, he uses it every day.","Who won the quiz last night?|The team from the chemistry department."],
  ["When does the exhibition open?|The day after tomorrow.","When did you hear about the job?|My cousin told me on Sunday.","When will the lift be working again?|Not before Thursday, I'm afraid.","How soon do you need the key back?|Any time before five.","When is your sister's concert?|On the last weekend of the month."],
  ["Where did you find that chair?|At a second-hand shop near the river.","Where can I hang my coat?|On the hooks behind the door.","Where's the meeting being held?|In the small room on the second floor.","Where do these plates go?|In the cupboard above the sink.","Where did you learn to skate?|On the frozen lake behind our house."],
  ["How long have you been waiting?|Nearly half an hour.","How many chairs should I put out?|Forty, just to be safe.","How heavy is the parcel?|A little under three kilos.","How often do you call your parents?|Twice a week, usually.","How much paint is left?|Enough for one more wall."],
  ["Why is the street full of flags?|There's a parade this afternoon.","Why did you change your topic?|I couldn't find enough sources.","Why are you carrying a torch?|The path isn't lit after nine.","Why was the bus so late?|A tree had fallen across the road.","Why didn't you order dessert?|I'm already full."],
  ["Could you hold the ladder for a moment?|Sure, I've got it.","Would you mind checking my spelling?|Not at all, leave it on my desk.","Could you turn off the fan?|I'll do it, it's rather chilly in here.","Can you give me a hand with these bags?|Of course, I'll take the big one.","Could you explain the last question again?|Yes, let me draw a diagram."],
  ["Shall we sit inside or on the terrace?|Outside, while the sun is still out.","Do you want to go by boat or by bridge?|The boat sounds more fun.","Would you like the soup or the salad?|Something hot would be nice.","Should I send a letter or an email?|An email will get there sooner.","Do you want to meet before or after class?|Afterwards, I've got a lab first."],
  ["I thought you didn't like coffee.|I've only recently started drinking it.","Wasn't the museum closed for repairs?|It opened again on Saturday.","Didn't you live near the airport?|We moved to the centre in spring.","I thought the shop sold batteries.|They've stopped stocking them.","Isn't Professor Webb teaching this course?|She's on leave until autumn."],
  ["I can't get this jar open.|Try running it under hot water.","My shoes are completely soaked.|Leave them by the heater to dry.","I keep forgetting my password.|You could use a phrase instead of a word.","This map doesn't show our street.|It must be an old edition.","I've lost the page I was reading.|Here, use this as a bookmark."],
  ["How do I get a locker?|Speak to the attendant at the gym.","How do you stop the alarm?|Press the red switch twice.","How can I find out who my tutor is?|There's a list on the noticeboard.","How do I turn this sofa into a bed?|Pull the strap under the seat.","How can I get a copy of the slides?|They're uploaded after every lecture."],
  ["Has the rain stopped yet?|Almost, it's just a drizzle now.","Did you manage to fix the tap?|Yes, it only needed a new washer.","Have you ever been to an opera?|Once, when I was at school.","Did the package come from abroad?|Yes, my aunt posted it from Lisbon.","Is this seat taken?|No, go ahead."],
  ["What's that noise upstairs?|They're moving the furniture.","What do you usually have for breakfast?|Toast and a piece of fruit.","What did the vet say about the cat?|She's healthy but a bit overweight.","What's the best way to learn a poem?|I say it aloud while I'm walking.","What are you going to wear to the ceremony?|The grey suit I bought last year."],
  ["Let's plant some herbs on the balcony.|I'll pick up a bag of soil.","Why don't we invite the new neighbours?|Lovely, I'll bake something.","Let's get off one stop earlier.|Good thinking, it's a pleasant walk.","Shall we start without Marco?|He'd want us to wait, I think.","Why don't you ask for a discount?|I did, but the price is fixed."],
  ["Thanks for looking after my plants.|They were no trouble at all.","Sorry to call so late.|Don't worry, I was still up.","Congratulations on your prize!|Thank you, I really didn't expect it.","I'm sorry, I've broken your cup.|It was chipped already, honestly.","Thanks for the recipe.|Let me know how it turns out."],
  ["Which bag is yours?|The one with the green strap.","Which bus did you take?|The number nine, from the market.","Which room are we in today?|The same one as last week.","Which of these is cheaper?|The smaller one, by two dollars.","Which story did you like best?|The one about the lighthouse."],
];
const gapTexts=[
[
"Ice on a lake|A lake freezes from the top down. Water be~comes heavier as it co~ols, until it is cl~ose to freezing. Then something unu~sual happens. The coldest wa~ter grows lighter and stays near the sur~face. Ice forms there and fl~oats, because it takes up more ro~om than the liquid beneath it. The fr~ozen layer protects fish from the bitter wi~nd above.",
"Reading aloud|Reading a story aloud sl~ows the reader down. The voice has to de~cide which words matter and where to pa~use. Listeners cannot tu~rn back a page, so they pay cl~oser attention to each sen~tence. Many writers read their own wo~rk to an empty ro~om before they show it to any~one. A clumsy phrase is much ea~sier to hear than to see.",
"Desert roads|Roads across a desert are difficult to main~tain. Strong winds ca~rry sand onto the surface during the ni~ght. Drivers who tr~avel early may find that part of the ro~ute has vanished. In some pl~aces, workers plant rows of sh~rubs beside the road. The pl~ants slow the wind and ca~use it to drop the sand be~fore it reaches the traffic.",
"A town market|The weekly market be~gins long before sunrise. Farmers unload their cr~ates by the light of small la~mps. Regular customers arrive ea~rly, since the best fr~uit is usually sold within an ho~ur. By noon the prices st~art to fall. Sellers would ra~ther accept a little less mo~ney than carry heavy boxes ho~me again.",
"Mending clothes|A small hole in a sleeve can be re~paired in a few minutes. The first st~ep is to choose thread of a sim~ilar colour. Short, even stit~ches pull the edges to~gether without creating a hard li~ne. Some people prefer to use a bri~ght thread instead. The repair then be~comes a decoration, and the shirt te~lls part of its own his~tory.",
],[
"Lighthouse keepers|Before lights were automatic, keepers li~ved beside them all ye~ar. Their main ta~sk was to keep the lamp bur~ning until dawn. They cleaned the gl~ass every morning and wr~ote notes about the weather. Supplies came by bo~at, sometimes several we~eks late. Many keepers gr~ew vegetables in small walled gar~dens to protect them from the salt air.",
"Learning to juggle|Beginners usually wa~tch their hands. An experienced juggler lo~oks at the highest po~int of each throw. From that brief gli~mpse, the brain can pre~dict where the ball will la~nd. The skill impr~oves with short sessions rather than lo~ng ones. After a few days, the hands se~em to move with~out being told.",
"Sound in a hall|A concert hall is filled with refl~ected sound. Some of the mu~sic travels straight to the lis~tener. The rest bou~nces off the walls and arrives a mo~ment later. If the delay is sh~ort, the two sounds bl~end into one. If it is too great, the no~tes become unclear. Curtains and soft se~ats can reduce the pro~blem.",
"Borrowed words|Languages have always bor~rowed words from their neigh~bours. A new fruit often arrives with its fo~reign name. Over ti~me, speakers change the so~unds to suit their own ha~bits. After a century, few people rem~ember that the word came from abr~oad. Dictionaries may re~cord the journey, but everyday speakers ra~rely need to know it.",
"Bees and maps|A honeybee that finds food returns to the hive and da~nces. The angle of the dan~ce shows the dir~ection of the flowers. Its len~gth suggests how far the others must fl~y. Bees that follow the dancer le~ave soon afterwards and se~arch the right area. They still use sm~ell and sight to find the ex~act plant, so the message does not need to be per~fect.",
],[
"Night trains|A night train saves a traveller the co~st of a hotel. Passengers bo~ard in the evening and wa~ke in another city. The carriages are di~vided into small rooms with narrow be~ds. Engineers try to avoid sud~den stops, because a gentle jo~urney matters more than a fa~st one. Breakfast is ser~ved about an hour be~fore arrival.",
"Clay pots|A clay pot keeps water cool without any elec~tricity. Tiny amounts of water pa~ss through the clay and re~ach the outer surface. There the water dr~ies in the warm air. This process takes he~at away from the pot. The met~hod works best in a dry cli~mate. On a damp day the air already ho~lds a great deal of moi~sture, so the effect is we~aker.",
"Shadows at noon|The shadow of a po~st is longest in the morning and the eve~ning. Around noon it be~comes short because the sun is hi~gh. By marking the end of the sh~adow every hour, a class can ma~ke a simple clock. The marks are not ev~enly spaced. If the class returns a mo~nth later, the shadow falls in a slig~htly different pl~ace.",
"Choosing a colour|Paint often looks different at ho~me from the way it loo~ked in the shop. The li~ght in a room changes during the day, and nearby fur~niture affects how we see a co~lour. For this rea~son, decorators paint a large sq~uare on the wall and leave it for several da~ys. They look at it in sun~light and after dark before they ma~ke a decision.",
"City foxes|Foxes have learned to li~ve in many large cities. They sl~eep under sheds during the day and se~arch for food when the streets are qu~iet. City foxes tra~vel shorter distances than those in the co~untry, since food is ea~sier to find. Most resid~ents never see them. A row of small footp~rints in fresh sn~ow may be the only clue.",
]];

const days=["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"];
const people=["Omar","Lucia","Henrik","Mei","Tessa"];
const actions=["leave a message with the receptionist","cancel through the student app","write to the organiser","return your ticket at the desk","tell your group leader"];
const problems=["my name was missing from the list","I was charged for two places","the email had no attachment","the site said that the date had already passed","the page froze before I could pay"];
const papers=["your passport","last month's invoice","the original receipt","a signed form","your enrolment letter"];
const groups=["final-year students","members of the film club","trainee teachers","students living off campus","part-time students"];
const spots=["the bicycle racks","the lecture theatre","the rose garden","the ticket machine","the statue of the founder"];
const amounts=["five","seven","nine","eleven","fourteen"];
const upper=(s:string)=>s[0].toUpperCase()+s.slice(1);

function build(n:number) {
  let state=(n+1)*90533;
  function shuffle<T>(items:T[]) {
    const result=items.slice();
    for(let k=result.length-1;k>0;k--){
      state=(Math.imul(state,1664525)+1013904223)>>>0;
      const j=Math.floor(state/4294967296*(k+1));
      [result[j],result[k]]=[result[k],result[j]];
    }
    return result;
  }
  const get=(a:string[],k=0)=>a[(n+k)%a.length];
  function ask(prompt:string,list:string[],answer:string) {
    const options=shuffle([answer,...shuffle(list.filter(v=>v!==answer)).slice(0,3)]);
    return choice(prompt,options.indexOf(answer),...options);
  }
  const from=(prompt:string,pool:string[][],col:number,idx=n)=>ask(prompt,pool.map(row=>row[col]),pool[idx][col]);
  const pick=(prompt:string,values:string[],k=0)=>ask(prompt,values,get(values,k));
  const day=(k=0)=>get(days,k);
  const [place,why,venue,bring,activity,door,provided,fault]=visits[n];
  const [office,task,sample,manager,event,reward]=jobs[n];
  const [project,problem,fix,source,after]=projects[n];
  const notice=read("Read in daily life · Before you set out",
    "Thank you for booking the "+place+" trip. We have had to make one alteration. Because "+why+", we will use "+venue+" instead. Everything else, including the starting time, stays as it was. When you arrive, go to "+door+", where a member of staff will tick your name off the list.\n\nThe highlight of the session is the chance to "+activity+". "+upper(provided)+" will be waiting for you, but you must supply "+bring+" yourself. Several people are still hoping for a place. If your plans change, "+get(actions)+" no later than "+day(3)+" and somebody else will be able to go.",
    from("What made the change necessary?",visits,1),
    from("Where will names be checked?",visits,5),
    from("What is described as the best part of the session?",visits,4),
    from("What do participants have to bring?",visits,3),
    pick("What should people do if they can no longer come?",actions));
  const email=read("Read in daily life · An extra pair of hands",
    "Hello everyone,\n\nThe "+office+" is getting ready for "+event+" and we are one person short. The job is to "+task+", which normally takes an afternoon. Until last week we were accepting only "+get(groups)+". That rule has now been dropped, so anybody may come forward. You will learn everything you need on the day.\n\nIf this appeals to you, reply by "+day(1)+" and attach "+sample+". "+upper(manager)+" will read the replies and telephone three people on "+day(4)+". We cannot offer wages. We can, however, promise "+reward+" to whoever takes the job.\n\nBest wishes,\n"+get(people),
    from("What will the helper be asked to do?",jobs,1),
    pick("Who was able to apply under the old rule?",groups),
    from("What should be sent with a reply?",jobs,2),
    pick("When will some applicants receive a call?",days,4),
    from("What will the helper receive?",jobs,5));
  const academic=moreStudies.map((group,i)=>{
    const [title,question,method,result,interpretation,limit]=group[n];
    const prompts=[
      from("What did the researchers want to find out?",group,1),
      from("How was the evidence collected?",group,2),
      from("What was the main finding?",group,3),
      from("How did the researchers account for the finding?",group,4),
      from("Which weakness in the study is mentioned?",group,5),
    ];
    if(i<2) return read("Academic passage · "+title,[
      "Streets, stations and shops are full of small decisions. Most of them are made in a second or two and forgotten just as quickly, which is why people are poor witnesses to their own behaviour. A research team that wanted to know "+question+" therefore chose not to rely on interviews alone. Instead, the team "+method+".",
      "Old objects are silent, but they are seldom completely uninformative. A scratch, a stain or an unexpected repair can preserve a decision that nobody thought worth writing down. With this in mind, a museum team asked "+question+". There was no single document that could settle the matter, so the researchers "+method+".",
    ][i]+"\n\nA pattern appeared sooner than expected. "+upper(result)+". Describing a pattern is one thing and explaining it is another. The team's own suggestion was that "+interpretation+". This account fits the evidence and has the advantage of being simple.\n\nIt may also be incomplete. When the work was presented, a member of the audience pointed out that "+limit+". The team accepted the criticism. Its published report describes the explanation as a reasonable first guess and invites others to repeat the work in different conditions.",...prompts);
    const lecture=[
      "Good morning. Last week we talked about asking small questions, and here is a lovely example. Some ecologists wondered "+question+". It sounds simple, doesn't it? They "+method+". Then they sat down to compare their notes. "+upper(result)+". Now, how would you explain that? Their answer was that "+interpretation+". Before you write that down as a fact, though, remember that "+limit+". For next week, think of one change that would make the test fairer.",
      "Let me begin with something you have probably experienced yourselves. Psychologists have long been curious about "+question+". In the study I'd like to describe, they "+method+". I was surprised by what came out of it. "+upper(result)+". The authors believe that "+interpretation+". That's plausible. My one hesitation is that "+limit+". So when you read the article tonight, ask yourselves how far the conclusion can be stretched.",
      "Today's case comes from product testing. A company couldn't agree on "+question+", so it handed the problem to a group of students. They "+method+". The recordings were very clear on one point. "+upper(result)+". Why might that be? The students argued that "+interpretation+". Their client was impressed, but asked a good question, because "+limit+". A second round of tests is planned for the summer.",
    ][i-2];
    return listen("Academic talk · "+title,lecture,...prompts.filter((_,j)=>j!==i-2));
  });
  const advice=listen("Conversation · Office hours",
    "Come in. How is "+project+" coming along?\nIt was going well until yesterday. Then I found out that "+problem+".\nOh dear. Is there any way around it?\nThat's what I wanted to ask you. I could choose a completely different subject.\nI wouldn't. You've done too much work for that. If I were you, I'd "+fix+". Have you spoken to anyone at "+source+"? They deal with this sort of thing all the time.\nI hadn't thought of them. If they can help, I'll be able to "+after+" by "+day(2)+".\nGood. Send me a short note when it's done.",
    from("What difficulty does the student describe?",projects,1),from("What does the professor recommend?",projects,2),
    from("Who does the professor think could help?",projects,3),from("What does the student hope to do next?",projects,4));
  const desk=listen("Conversation · At the front desk",
    "Hi, I've got a question about the "+get(visits.map(v=>v[0]),1)+" trip. I tried to book, but "+get(problems)+".\nThat's happened to a few people. I can put it right, but I'll need to see "+get(papers,1)+".\nI haven't got it with me. Could I come back later?\nI finish at four. After that you'd have to find my colleague "+get(people,2)+", who'll be by "+get(spots,3)+" until six.\nThat's perfect. My last class ends at five.",
    pick("Why does the student need help?",problems),pick("What does the student have to show?",papers,1),
    pick("Who will be available after four o'clock?",people,2),pick("Where will the colleague be?",spots,3));
  const plan=listen("Conversation · Planning a stall",
    "Have you seen the plan for our stall at "+get(jobs.map(j=>j[4]),2)+"? "+get(people,3)+" drew it.\nIt looks great, but the tables cost "+get(amounts,1)+" dollars each. Do we need so many?\nTwo would be enough. Let's spend the rest on a banner.\nAll right. When do we have to pay?\nThe form says "+day(5)+", but the office is closed then, so we'd better do it the day before.\nFine. I'll meet you at "+get(spots,1)+" and we can go together.",
    pick("Who drew the plan?",people,3),pick("How many dollars does one table cost?",amounts,1),
    pick("On which day will they pay?",days,4),pick("Where are the speakers going to meet?",spots,1));
  const [unit,duty,,,occasion]=jobs[(n+3)%5];
  const announce=listen("Announcement · A change of plan",
    "Could I have your attention for a moment? This is for everyone helping the "+unit+" with "+occasion+". So many of you have offered to "+duty+" that we're going to divide you into two teams. Please come to "+get(spots,2)+" at noon on "+day(6)+" to find out which team you're in. If you can't be there, "+get(actions,2)+" and we'll choose for you.",
    from("What are the listeners preparing for?",jobs,4,(n+3)%5),pick("Where should helpers go to learn about their team?",spots,2),
    pick("When will the teams be announced?",days,6),pick("What should absent helpers do?",actions,2));
  const offer=listen("Announcement · A special offer",
    "Good news for "+get(groups,3)+". From today until "+day(2)+", you can borrow a laptop for "+get(amounts,3)+" days instead of the usual three. Just take "+get(papers,4)+" to the help desk and we'll do the rest. Please note that chargers aren't included, so bring your own if you have one.",
    pick("Who is the offer for?",groups,3),pick("When does the offer end?",days,2),
    pick("For how many days can a laptop be borrowed?",amounts,3),pick("What has to be shown at the help desk?",papers,4));
  const pairs=talk.map(row=>row[n].split("|"));
  const replies:Parameters<typeof toeflForm>[1]=pairs.map(([line,answer],i)=>{
    const options=shuffle([answer,...[2,5,9].map(k=>pairs[(i+k)%pairs.length][1])]);
    return [line,options.indexOf(answer),options[0],options[1],options[2],options[3]];
  });
  const [debate,yes,no,theme,memory,preference,policy]=debates[n];
  return toeflForm([
    ...gapTexts.flatMap(bank=>{const [title,text]=bank[n].split("|");return gaps(title,text);}),
    ...notice,...email,...academic[0],...academic[1],
  ],replies,[...advice,...desk,...plan,...announce,...offer,...academic.slice(2).flat()],[
    ["Why did they move the event?","The organisers|moved it because|"+why+"|this week"],
    ["What are you looking forward to?","I can't wait|to "+activity+"|with my classmates|next week"],
    ["What did the guide say?","She reminded us|to bring|"+bring+"|for the session"],
    ["Where should I wait?","You should|wait beside|"+door+"|until ten"],
    ["Who is running the event?","It is organised|by the "+office+"|every year|in autumn"],
    ["What will you be doing there?","I have offered|to "+task+"|before the guests|arrive"],
    ["What went wrong?","We have just|found out that|"+problem+"|unfortunately"],
    ["How can we solve it?","The easiest solution|would be to|"+fix+"|this afternoon"],
    ["When will you finish?","I hope to|"+after+"|by the end|of "+day(2)],
    ["Do you know who to ask?","My professor|suggested|contacting|"+source],
  ],{
    email:{group:"Write an email · aim for 7 minutes",prompt:"You borrowed something from the "+office+" and it was damaged while you were using it. Write to "+manager+". Explain what you borrowed and what happened, apologise, and suggest how you could put it right.",tip:"Say why you are writing in the first line, give the facts in order and end with a clear offer."},
    discussion:{group:"Academic discussion · aim for 10 minutes",passage:"Professor: "+debate+"\n\nIris: "+yes+"\n\nTom: "+no,prompt:"Write a response that adds to the discussion. Say which student you find more convincing and support your view with a reason or example of your own.",minWords:100,tip:"Mention one classmate by name, then add an idea that nobody has raised yet."},
    repeats:["The trip starts at "+venue+".","Please wait beside "+door+".","You will need to bring "+bring+".","Everyone will be able to "+activity+".","We noticed "+fault+" and reported it.","The "+office+" needs somebody to "+task+" on "+day(5)+".","Although "+why+", nobody has asked for a refund so far."],
    interview:["I'd like to ask you about "+theme+". Tell me about "+memory+".","Which suits you better, "+preference+"? Why?","Has your attitude to "+theme+" changed since you were a child? In what way?",policy],
  });
}
export const moreToefl=visits.map((_,index)=>build(index));

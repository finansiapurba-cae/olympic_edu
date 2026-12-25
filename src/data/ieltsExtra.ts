import { read, question, truth } from "./englishPaper";
import { ieltsForm } from "./englishForms";
import { histories } from "./ieltsHistories";
import { editorials } from "./ieltsEditorials";
import { fieldReport } from "./ieltsField";
import { listeningSections } from "./ieltsAudio";

const topics=[
  ["residents using four ways to travel to work","Bus|Rail|Car|Bicycle","Some cities are removing parking spaces to create more room for pedestrians. Do the advantages outweigh the disadvantages?","walking","a street you enjoy walking along","how you found it, what you see there and when you visit","streets designed for walking","cars in city centres"],
  ["students attending four types of optional classes","Music|Drama|Dance|Art","Some people think arts classes should be compulsory throughout secondary school. Others favour letting students choose. Discuss both views and give your opinion.","drawing","a creative skill you would like to learn","what attracted you to it, what you would need and who could help you","creative education","specialist training"],
  ["families borrowing four kinds of material from a library","Fiction|History|Science|Comics","Public libraries increasingly provide services beyond lending books. Is this a positive or negative development?","reading","a book that changed your opinion","where you found it, what it was about and what you thought before reading it","public libraries","free access to information"],
  ["adults taking part in four kinds of exercise","Running|Cycling|Yoga|Tennis","Employers should give staff time during the working day for physical activity. To what extent do you agree or disagree?","exercise","a physical activity you tried with other people","what you did, how you prepared and who joined you","group exercise","competitive sport"],
  ["households using four types of local shop","Bakery|Market|Butcher|Grocer","Large stores are replacing small neighbourhood businesses in many towns. What problems can this cause and what measures could address them?","shopping locally","a small business you know well","what it sells, where it operates and who its customers are","local businesses","online shopping"],
  ["visitors taking part in four outdoor activities","Hiking|Fishing|Camping|Climbing","Visitors to natural areas should pay a fee to help protect them. Discuss the benefits and drawbacks and give your view.","spending time outdoors","a natural place that surprised you","how you got there, what you saw and what you had expected","nature tourism","limits on visitor numbers"],
  ["households using four sources of local news","Radio|TV|Websites|Print","Some people get all their local news from social media. Why has this happened and what effects might it have on communities?","following the news","a piece of news you shared with someone","where you heard it, what happened and who you told","local journalism","social media"],
];
const values=[
  [[24,28,31],[12,16,18],[58,46,35],[6,10,16]],
  [[42,38,33],[18,25,31],[16,25,36],[32,34,32]],
  [[65,58,54],[22,27,28],[14,20,33],[17,31,44]],
  [[21,23,30],[25,25,26],[8,21,34],[17,12,9]],
  [[51,44,36],[24,31,42],[36,23,18],[54,49,41]],
  [[32,35,46],[28,22,17],[12,26,31],[8,13,16]],
  [[54,47,35],[66,62,52],[12,34,73],[59,44,21]],
];
const letters="ABCDEFG";

export const extraIelts=histories.map(({title,paragraphs,claims,notes,find},n)=>{
  const history=read("Passage 1 · "+title,paragraphs.map((p,i)=>letters[i]+"  "+p).join("\n\n"),
    ...claims.map(([statement,answer])=>truth(statement,answer)),
    ...notes.map(([note,answer])=>question("ONE WORD from the passage. "+note+".",answer)),
    ...find.map(([cue,answer])=>question("Which paragraph contains "+cue+"?",answer,..."ABCDEF")));
  const [name,parts]=editorials[n];
  const essay=read("Passage 3 · "+name,parts.map((p,i)=>letters[i]+"  "+p[2].replace(/[\[\]]/g,"")).join("\n\n"),
    ...[3,0,5,1,6,2,4].map(i=>{const part=parts[(i+n)%7];return question("Which paragraph best fits this heading? "+part[0],letters[(i+n)%7],...letters);}),
    ...parts.map(([,cue,text])=>question("ONE WORD from the passage. "+cue+".",text.match(/\[([^\]]+)\]/)![1])));
  const [table,labels,argument,hobby,subject,points,theme,related]=topics[n];
  const rows=labels.split("|");
  const biggest=values[n].map(([a,,b],i)=>({name:rows[i],diff:b-a})).sort((a,b)=>b.diff-a.diff);
  return ieltsForm(listeningSections(n),[...history,...fieldReport(n),...essay],{
    group:"Task 1 · about 20 minutes",prompt:"The table shows the percentage of "+table+" in a town in three years. "+(n?"People could select more than one category. ":"Each person chose one main method. ")+"Summarise the main features and make relevant comparisons.",
    chart:[["Category","2002","2012","2022"],...values[n].map((v,i)=>[rows[i],...v.map(x=>x+"%")])],
    minWords:150,tip:"Compare "+biggest[0].name+" and "+biggest[3].name+". Identify the largest rise and fall in percentage points and support the overview with figures.",
  },{
    group:"Task 2 · about 40 minutes",prompt:argument+" Support your ideas with reasons and examples.",minWords:250,
    tip:"Address every part of the question. Develop your main points with examples and link your conclusion to your argument.",
  },[
    "How important is "+hobby+" in your daily routine?","How did you feel about "+hobby+" when you were younger?",
    "Who do you usually talk to about "+hobby+"?","What do visitors notice first about your "+["neighbourhood","school or workplace","home town","local park","nearest shopping street","favourite outdoor space","local town centre"][n]+"?",
    ["Do you usually travel on foot?","Do you like using bright colours?","Do you prefer quiet places?","How often do you meet friends outside?","Do you enjoy buying gifts?","Do you like travelling in winter?","How often do you listen to the radio?"][n],
    ["What makes a journey enjoyable?","What kind of art do you display at home?","When do you usually read for pleasure?","Do you prefer mornings or evenings for sport?","How do you decide where to buy something?","How do you prepare for a long trip?","What makes a story interesting to you?"][n],
  ],{
    group:"Part 2 · Long turn",prompt:"Describe "+subject+". Say "+points+". Explain why this matters to you. Take one minute to prepare, then speak for up to two minutes.",seconds:120,
    tip:"Set the scene and give specific details. Describe your reaction and what has stayed with you.",
  },[
    "How have attitudes to "+theme+" changed in your community?",
    "Who benefits most from "+theme+", and why?",
    "How might opinions about "+related+" differ between generations?",
    "What problems could arise if the government gave too little attention to "+theme+"?",
    "How do you expect technology to affect "+related+" in the next decade?",
  ]);
});

import { gaps, toeflForm } from "./englishForms";
import { choice, listen, read } from "./englishPaper";
import { studies } from "./examStudies";
import { discussions, exchanges, jobs, projects, visits } from "./examCampus";
import { gapTexts } from "./examGaps";

const capital=(s:string)=>s.charAt(0).toUpperCase()+s.slice(1);
const dates=["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"];
const rooms=["the entrance hall","the seminar room","the west gate","the courtyard","the information desk","the main stairs","the bus shelter"];
const people=["Jade","Noah","Clara","Leon","Anna","Victor","Nina"];
const costs=["six","eight","ten","twelve","fifteen","eighteen","twenty"];
const actions=["email the coordinator","sign the attendance sheet","phone the department","update the booking portal","visit the faculty office","contact the class representative","complete the online form"];
const issues=["the confirmation went to an old email address","the system recorded the wrong date","a duplicate payment appeared","the booking shows only one place","the wrong surname was entered","the receipt is missing","the access code has expired"];
const documents=["a bank statement","a student card","a confirmation email","a letter from a tutor","a booking number","a payment receipt","a copy of the timetable"];
const audiences=["new students","club officers","graduate assistants","visiting researchers","student athletes","residence advisers","exchange students"];

function build(n:number) {
  let state=(n+1)*76543;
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
  const opts=(answer:string,all:string[])=>shuffle([answer,...shuffle(all.filter(v=>v!==answer)).slice(0,3)]);
  function ask(prompt:string,list:string[],answer:string) {
    const values=opts(answer,list);
    return choice(prompt,values.indexOf(answer),...values);
  }
  const from=(prompt:string,pool:string[][],col:number,idx=n)=>ask(prompt,pool.map(row=>row[col]),pool[idx][col]);
  const pick=(prompt:string,values:string[],k=0)=>ask(prompt,values,get(values,k));
  const [place,why,venue,bring,activity,door,provided]=visits[n];
  const [office,task,example,manager,event,reward]=jobs[n];
  const day=(k=0)=>get(dates,k);
  const [project,problem,fix,source,after]=projects[n];
  const deadline=day(2);
  const shortRead=read("Read in daily life · Field visit",
    "A change to our "+place+" visit\n\nOur host has just called. As "+why+", the session will take place at "+venue+". The date on the booking page is correct, but please ignore the directions printed below it. Look for "+door+" when you arrive. A guide will meet you there.\n\nYou will have the opportunity to "+activity+". Please bring "+bring+". We will provide "+provided+" for everyone. If the move makes it impossible for you to attend, please "+get(actions)+" by "+deadline+" so that we can offer your place to someone on the waiting list.",
    from("Why has the location changed?",visits,1),
    from("Where will the guide be waiting?",visits,5),
    from("What will participants be able to do?",visits,4),
    from("Which item should each participant supply?",visits,3),
    pick("How should a student release an unwanted place?",actions));
  const email=read("Read in daily life · Volunteer invitation",
    "From "+get(people)+" at the "+office+"\nSubject: Help with "+event+"\n\nCould you spare two hours next week? We need someone to "+task+". The advertised position was originally reserved for "+get(audiences)+", but there were too few applications. We now welcome students from any programme. No previous experience is necessary.\n\nPlease send "+example+" to "+manager+" before noon on "+day(3)+". We will invite a small number of applicants for an informal conversation the following morning. Although there is no payment, everyone who completes a shift will receive "+reward+".",
    from("What would the successful applicant do?",jobs,1),
    pick("Who initially had exclusive access to the position?",audiences),
    from("What must accompany the application?",jobs,2),
    pick("When will shortlisted applicants be interviewed?",dates,4),
    from("What is offered in return for a completed shift?",jobs,5));
  const academic=studies.map((group,i)=>{
    const [title,question,method,result,interpretation,limit]=group[n];
    const prompts=[
      from("What were the researchers trying to establish?",group,1),
      from("Which procedure did the team use?",group,2),
      from("What did the researchers observe?",group,3),
      from("Which explanation did the team suggest?",group,4),
      from("What makes the conclusion uncertain?",group,5),
    ];
    if(i<2) {
      const intro=i===0 ? "Urban planners often have to predict how a change in the built environment will affect people using it. An attractive drawing is rarely enough to settle the matter. In one local study, the planners wanted to find out " :
        "Surviving objects may answer questions their makers never thought to ask. Small details overlooked when an object was new can become particularly informative when similar examples are placed side by side. One group of historians set out to discover ";
      const passage=intro+question+". To move beyond informal impressions, they "+method+".\n\nThe clearest pattern emerged when the observations were brought together. The investigators found that "+result+". How should this be interpreted? In their first report, they suggested that "+interpretation+". The distinction between the observation and the proposed explanation became important when colleagues examined the report.\n\nOne difficulty was that "+limit+". The team therefore treated its explanation as provisional. A second investigation would need to address this weakness before a general conclusion could be drawn.";
      return read("Academic passage · "+title,passage,...prompts);
    }
    const opening=[
      "Today I want to take you into the field. We were curious about ",
      "Think about the last time you volunteered for an experiment. You probably weren't told the exact question until afterwards. In this example, a group of students wanted to discover ",
      "Here's a puzzle from a practical design class. The students disagreed about ",
    ][i-2];
    const talk=opening+question+". To find out, "+(i===2?"we":"they")+" "+method+". And what happened? "+capital(result)+". One possible reason is that "+interpretation+". Keep in mind, though, that "+limit+". Imagine you have the chance to run this investigation again. What would you change to make the evidence more convincing?";
    return listen("Academic talk · "+title,talk,...prompts.filter((_,j)=>j!==i-2));
  });
  const conversation=listen("Conversation · Project advice",
    "Can I ask you about my assignment? I'm working on "+project+" and I've run into trouble.\nWhat happened? We agreed on a plan last week.\nWe did, but "+problem+". I thought I might have to start all over again.\nI don't think that's necessary. Why don't you "+fix+"? Try "+source+". They helped my last group with something similar.\nThat's a relief. Once that's sorted out I can "+after+". Do I need to request an extension?\nOnly if you can't get an answer by "+day()+".",
    from("What has disrupted the assignment?",projects,1),from("What solution is suggested?",projects,2),
    from("Where should the student seek assistance?",projects,3),from("What does the student intend to do after resolving the problem?",projects,4));
  const booking=listen("Conversation · A reservation",
    "Good morning. I made a reservation for the "+get(visits.map(v=>v[0]),2)+" visit, but "+get(issues)+".\nCan you come to "+get(rooms)+" this afternoon? Someone there can check your record.\nI'm in class until five. Will anyone still be there?\nNo, but there's a special session for "+get(audiences,2)+" tomorrow morning. You can come then. Please bring "+get(documents,3)+".\nWill a photo on my phone do?\nThat's fine as long as everything is easy to read.",
    pick("What went wrong with the reservation?",issues),pick("Where can the record be checked?",rooms),
    pick("Who is tomorrow's session intended for?",audiences,2),pick("What should the student show on the phone?",documents,3));
  const group=listen("Conversation · A group presentation",
    "Has "+get(people,1)+" finished the slides on "+get(projects.map(p=>p[0]),3)+" yet?\nAlmost. We're keeping the photographs, but the "+get(costs)+" minutes we have won't allow time for a video.\nCould we share a link afterwards?\nYes. "+get(people,3)+" has offered to send it to everyone. Are we still meeting on "+day(5)+" to practise?\nThe room is booked that day. Let's meet the day after at "+get(rooms,2)+" instead.\nGreat, I'll tell the others.",
    pick("Who has been preparing slides?",people,1),pick("How many minutes are available?",costs),
    pick("Who will distribute a link?",people,3),pick("What day do they finally choose for rehearsal?",dates,6));
  const [unit,work,,,occasion]=jobs[(n+3)%7];
  const announce=listen("Announcement · Training",
    "This is a message for volunteers at the "+unit+". Preparations for "+occasion+" are well under way. Even if you already know how to "+work+", please attend the training on "+day(1)+". We'll gather at "+get(rooms,4)+" before splitting into smaller groups. Anyone with a timetable clash should "+get(actions,4)+" today. Please don't send someone else in your place.",
    from("Which event is being prepared?",jobs,4,(n+3)%7),pick("When is training?",dates,1),
    pick("Where should volunteers gather?",rooms,4),pick("What should a volunteer with another commitment do?",actions,4));
  const fair=listen("Announcement · Membership",
    "Before you leave the activities fair, a reminder that "+get(audiences,4)+" can join the outdoor society for just "+get(costs,2)+" dollars this term. You must show "+get(documents,5)+" to claim the discount. The booth closes tonight but the same price will be available online until "+day(4)+". After that, the regular fee applies to everyone.",
    pick("Which group receives a discount?",audiences,4),pick("How many dollars is the reduced fee?",costs,2),
    pick("What evidence is required?",documents,5),pick("What is the last day of the online offer?",dates,4));
  const pairs=exchanges.map(row=>row[n].split("|"));
  const replies:Parameters<typeof toeflForm>[1]=pairs.map(([line,answer],i)=>{
    // Choose distractors from different speech acts to leave one appropriate reply.
    const options=shuffle([answer,...[1,2,3].map(k=>pairs[(i+k)%pairs.length][1])]);
    return [line,options.indexOf(answer),options[0],options[1],options[2],options[3]];
  });
  const [debate,yes,no,theme,memory,preference,policy]=discussions[n];
  return toeflForm([
    ...gapTexts.flatMap(bank=>{const [title,text]=bank[n].split("|");return gaps(title,text);}),
    ...shortRead,...email,...academic[0],...academic[1]
  ],replies,[...conversation,...booking,...group,...announce,...fair,...academic.slice(2).flat()],[
    ["Which visit did you book?","I signed up|for the "+place+"|visit|last week"],
    ["Why has the venue changed?","The organiser|explained that|"+why+"|this month"],
    ["Where should we meet?","We have agreed|to meet|at "+venue+"|after lunch"],
    ["What should I take?","The guide|asked us|to bring|"+bring],
    ["Who sent the invitation?",get(people)+"|sent it|on behalf of|the "+office],
    ["What do volunteers do?","They have|been asked|to "+task+"|before the event"],
    ["Where can I get help?","Have you|considered|asking|"+source],
    ["What are you working on?","My group|has been|working on|"+project],
    ["When is the deadline?","Please send|your application|before noon|on "+day(3)],
    ["What do we need next?","Our first priority|is to|"+fix+"|as soon as possible"],
  ],{
    email:{group:"Write an email · aim for 7 minutes",prompt:"You noticed "+visits[n][7]+" during a visit to "+venue+". Write to the host. Describe what you saw, explain why it matters for future visitors and offer a practical suggestion.",tip:"Identify the visit, explain the effect clearly and make a polite request."},
    discussion:{group:"Academic discussion · aim for 10 minutes",passage:"Professor: "+debate+"\n\nMara: "+yes+"\n\nBen: "+no,prompt:"Add your view to the discussion. Respond to one student's argument and develop your position with a specific example.",minWords:100,tip:"Make your position clear and add a reason the other students have not considered."},
    repeats:["Welcome to "+venue+".","Our visit begins on "+day(5)+".","Remember to bring "+bring+".","The group will meet at "+door+".","Today you will have a chance to "+activity+".","The guide will provide "+provided+" for everyone in your group.","Before you leave this afternoon, please thank "+get(people)+" for arranging our visit."],
    interview:["Tell me about "+memory+". What stands out in your memory?","Which do you prefer, "+preference+"? Explain your reasons.","How has your experience of "+theme+" changed over the years?",policy],
  });
}

export const extraToefl=visits.map((_,index)=>build(index));

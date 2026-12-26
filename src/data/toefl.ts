import { choice as q, listen, read, section, type Item, type Section } from "./englishPaper";

function complete(topic:string, text:string):Item[] {
  const answers:string[]=[];
  const passage = text.replace(/(\w+)~(\w+)/g,(_,start,end)=>{
    answers.push(start+end);
    return "("+answers.length+") "+start+"_".repeat(end.length);
  });
  return answers.map((word,i)=>({ group:"Complete the words · "+topic, passage,
    prompt:"Gap "+(i+1)+". Type the complete word, including the letters shown.", answers:[word] }));
}

const reading = [
  ...complete("Sound maps","Some urban researchers study cities with their ears. By reco~rding the sou~nds of a neighbourhood at diff~erent times of day, they can iden~tify changes that a pho~tograph might miss. A street that appears qu~iet in the afternoon may become a bu~sy market before sunrise. Residents often rec~ognise a particular location from a sin~gle familiar noise, such as a station bell or a vendor’s vo~ice."),
  ...complete("A floating garden","In a floating garden, roots extend directly into water. A li~ght frame supp~orts the plants and keeps their lea~ves above the surface. As the roots gr~ow, they provide she~lter for small fish. The design can ad~apt to seasonal changes in water lev~els. However, gardeners must reg~ularly inspect the frame because a str~ong current can pull it away from its anc~hor."),
  ...complete("Reading rooms","Public libraries were once designed primarily for silent study. Today, many also prov~ide space for group work. Architects often sep~arate these activities by placing meeting ro~oms near the entrance and study desks at the ba~ck. Thick curtains can abs~orb some noise, while glass walls allow staff to ob~serve a room without disturbing readers. Such chan~ges help a single buil~ding serve several pur~poses throughout the we~ek."),
  ...read("Read in daily life · Studio notice",
    "PRINT STUDIO  /  Thursday 14 March\nThe extractor fan is being replaced from 9 a.m. until noon. During this period, the presses will be unavailable. The design computers in Room 4 remain open. Print bookings that start before noon have automatically moved to the same time on Friday. If that time does not suit you, reply to this notice by Wednesday afternoon. The afternoon paper workshop will begin as planned at 2 p.m. Bring a digital copy of your design. We will supply card and ink.",
    q("Why was the notice issued?",1,"To cancel a workshop","To explain a temporary closure","To recruit a technician","To introduce new software"),
    q("Which equipment can still be used on Thursday morning?",2,"Ink rollers","Printing presses","Design computers","The new fan"),
    q("What happens to a Thursday 10 a.m. reservation by default?",0,"It moves to Friday morning.","It is refunded.","It starts at noon.","It moves to another room."),
    q("Who needs to reply?",3,"All workshop participants","Anyone using Room 4","All Friday customers","Anyone unable to attend the replacement slot"),
    q("What should a workshop participant supply?",2,"Card","Ink","A design file","A laptop")),
  ...read("Read in daily life · Project email",
    "From: Nia, Campus Radio\nSubject: Neighbourhood voices\nThanks for volunteering to interview local businesses. We now have enough bakery interviews, so please prioritise repair shops and laundries. Work in pairs. One person should monitor sound levels while the other asks questions. The interview itself can be as long as you like, but send only a 90-second extract by Monday. Save the original too, as we may need a longer version for the archive. Before you leave the shop, ask the owner to sign the broadcast permission form. A photograph is optional.",
    q("What is Nia’s main aim?",0,"To coordinate field interviews","To advertise a business","To invite an audience","To review a broadcast"),
    q("Which interview is least needed?",2,"A laundry owner","A bicycle mechanic","A baker","A phone repairer"),
    q("What does the second team member do?",1,"Choose photographs","Check recording levels","Translate questions","Collect payments"),
    q("What should the team send by Monday?",3,"A written report","A full recording","A photo album","A short edited recording"),
    q("Why retain the original?",1,"To estimate costs","For possible archive use","For a class examination","For the owner to broadcast")),
  ...read("Academic passage · The value of a second route",
    `For years, a town evaluated its cycle network by counting kilometres of new paths. The figure was easy to publish but failed to show whether riders could actually reach their destinations. Ten kilometres of path beside a river might add little practical value if there were no safe crossing at either end.

A second measure, directness, compared the length of the shortest available route with the straight-line distance between two points. It exposed some of these gaps. Yet a network that scored well on directness could still depend on a single bridge. Whenever that bridge closed for maintenance, apparently well-connected neighbourhoods became isolated.

Planners therefore experimented with a third measure. For each journey, they removed one link from a digital map and calculated how much further a cyclist would have to travel. A short street behind a railway station proved surprisingly important. Although few cyclists normally used it, it provided an alternative to a busy underpass during floods. In ordinary traffic counts its contribution had been almost invisible.

The exercise did not lead the town to abandon its earlier indicators. A path that supplies an alternative route may still be unpleasant to ride, and direct connections remain valuable on ordinary days. Instead, the new measure allowed planners to recognise the potential cost of losing an apparently minor link before deciding where to spend a limited maintenance budget.`,
    q("Why does the author mention the riverside path?",1,"To praise scenic design","To illustrate the limits of measuring length","To explain bridge construction","To estimate cycling speeds"),
    q("What did directness fail to capture?",2,"Route length","Straight-line distance","Dependence on a single connection","Distance between districts"),
    q("In paragraph 3, “link” means",0,"a stretch of the route","an online address","a planning committee","a bicycle chain"),
    q("Why was the street behind the station important?",3,"It served the most riders.","It was short and scenic.","It prevented floods.","It offered a detour when the underpass flooded."),
    q("What conclusion do the planners reach?",1,"Count only new paths.","Use several complementary measures.","Replace all bridges.","Prioritise the busiest roads exclusively.")),
  ...read("Academic passage · How exhibitions shape memory",
    `An exhibition organiser noticed that visitors could often name a striking object but rarely explain what connected it to the other displays. To investigate, she prepared two versions of a small exhibition on domestic technology. Both contained the same twelve objects and the same printed descriptions. In one room, objects were arranged chronologically. In the other, they were grouped by the household problem each was intended to solve.

Visitors were assigned to rooms by drawing coloured tickets. Immediately afterwards, both groups recognised roughly the same number of objects in a set of photographs. A week later, however, visitors who had seen the problem-based arrangement were more likely to describe a relationship between two objects that looked quite different. For example, they connected a clay pot to a modern refrigerator because both could help preserve food.

There was a trade-off. Visitors to the chronological display were better at placing unfamiliar devices in approximately the right historical period. The organiser proposed that visitors had used the arrangement itself as an aid to reasoning. The exhibition had effectively suggested which questions to ask.

The observations concern a small collection and a narrow range of visitors. A permanent museum attracting many age groups would need to test whether the pattern persisted. Even so, curators might begin by deciding what kind of understanding they hope visitors will take away, before settling on an order for their exhibits.`,
    q("What remained constant in the two rooms?",2,"The order of objects","The visitors","The written descriptions","The organising principle"),
    q("When was recognition of individual objects assessed?",1,"Before entry","Immediately after the visit","A week later","A month later"),
    q("Why mention a clay pot and refrigerator?",0,"They illustrate a common function.","They were made together.","Visitors confused them.","They were absent from the display."),
    q("What was a benefit of chronological order?",3,"Longer visits","Better identification of materials","More detailed descriptions","Better estimates of historical period"),
    q("What limits the conclusion?",2,"Different labels","No comparison group","A small collection and limited audience","No delayed assessment")),
];

const exchanges: [string,number,string,string,string,string][] = [
  ["Would you mind closing that window?",1,"It was installed yesterday.","Of course, it’s getting chilly.","It’s a short walk.","I printed two copies."],
  ["How soon can I pick up my student card?",2,"The card is blue.","Use the side door.","It should be ready by noon.","I picked the larger one."],
  ["Isn’t the lecture in the west building?",0,"It was moved to the library.","I went by train.","He studied biology.","It costs ten dollars."],
  ["Who’s taking notes today?",3,"About an hour.","On the board.","There are three pages.","I offered to do it."],
  ["Why don't we share a taxi?",1,"She drove yesterday.","Good idea. I’ll book one.","It was already open.","I like your shoes."],
  ["When does registration close?",2,"The queue is short.","I’m in the laboratory.","At five this evening.","It’s an online course."],
  ["Can I borrow your charger after class?",0,"Sure, just bring it back tonight.","I've already paid.","The classroom is upstairs.","It usually lasts an hour."],
  ["Which route did the guide recommend?",2,"She lives nearby.","I read it last week.","The one along the canal.","We invited the whole class."],
  ["I’m afraid I’ve left my key inside.",1,"The lecture was useful.","Let’s call the caretaker.","I’d prefer a salad.","The test is on Friday."],
  ["Did you manage to reserve a study room?",3,"The room has six chairs.","The library is old.","It’s our first meeting.","No, they were all taken."],
  ["Do I have to submit a printed copy too?",0,"A digital file is enough.","I've read the first chapter.","She bought a new printer.","My wallet is empty."],
  ["How was the guest lecture?",2,"In the main hall.","It starts at three.","Much clearer than I expected.","He came from overseas."],
  ["Where should we leave our bags?",1,"By half past ten.","In the lockers downstairs.","The bags were expensive.","There are only a few seats."],
  ["I thought your presentation was tomorrow.",3,"I prefer the shorter title.","It lasted ten minutes.","It’s about marine life.","So did I, but they changed the schedule."],
  ["Would you rather meet before lunch or afterwards?",0,"Afterwards works better for me.","The cafe is downstairs.","We ordered soup.","It took thirty minutes."],
];

const listening = [
  ...exchanges.flatMap(([audio,index,...options],i)=>listen("Choose a response · "+(i+1),audio,
    q("Choose the most appropriate reply.",index,...options))),

  ...listen("Conversation · The equipment desk",
    "Hi, I booked a camera for the weekend, but I can’t find my confirmation.\nLet me check. You reserved a tripod, but the camera request is still pending.\nIs that because I haven’t completed the safety course?\nExactly. There’s a session at four today. Bring your student card and we can release the camera afterwards.\nThanks. Could I collect both items tomorrow morning?\nYes, but remember that we close at eleven on Saturdays.",
    q("What does the student want to check?",1,"A class grade","A camera reservation","A library fine","A job application"),
    q("Which item is already confirmed?",3,"A lens","A microphone","A screen","A tripod"),
    q("What must the student do before borrowing the camera?",2,"Pay a fee","Submit a film","Attend safety training","Return a key"),
    q("Why mention eleven o’clock?",0,"The desk closes then.","The session begins then.","The camera is due back.","The weekend starts then.")),
  ...listen("Conversation · The field report",
    "Your field notes are detailed, but I couldn’t tell why you chose these two gardens.\nThey’re the same size, but one is next to a road. I wanted to compare bird visits.\nGood. Put that explanation before the results. Did you observe at the same time each day?\nOnly on weekdays. The gates opened later on Sundays.\nThen separate the Sunday counts in your chart. Otherwise readers may think every difference is caused by traffic.",
    q("What is initially unclear?",0,"The reason for choosing the gardens","The names of the birds","The submission date","The title of the chart"),
    q("What do the gardens have in common?",1,"Traffic levels","Size","Location","Opening hours every day"),
    q("Why were some observations later?",3,"It rained.","The student was ill.","Birds arrived late.","The gates opened later."),
    q("What change does the instructor propose?",2,"Eliminate the chart","Count cars instead","Show Sunday data separately","Collect only Sunday data")),
  ...listen("Conversation · Poster printing",
    "The conference is tomorrow and the print shop says our poster will cost twice what we budgeted.\nDid you choose glossy paper?\nYes. I assumed it was required.\nThe guidelines only specify the dimensions. Matte paper is cheaper and reflects less light in the exhibition hall.\nGreat. I’ll change the order. Can you email me the revised graph first?\nI sent it to the group folder this morning. Use the file marked final.",
    q("What problem do the speakers face?",2,"A missing invitation","A cancelled event","An unexpectedly high price","A broken projector"),
    q("What is specified by the conference?",0,"Poster dimensions","Paper finish","Printing company","Font colour"),
    q("What other benefit does matte paper offer?",1,"It is waterproof.","It reduces glare.","It needs less ink.","It lasts longer."),
    q("Where is the new graph?",3,"In a notebook","At the print shop","On a poster","In a shared folder")),
  ...listen("Announcement · Library move",
    "During roof repairs, the music collection will be kept in the basement of the arts building. Scores and books can be borrowed as usual, but recordings must be played there. Please use the courtyard entrance because the main stairs are closed. The move begins on Monday and should take three weeks. Your loan periods will be extended by seven days automatically.",
    q("Why is the collection moving?",1,"A festival","Repairs","An exhibition","A donation"),
    q("What must remain on site?",0,"Recordings","Scores","Books","Bags"),
    q("How should visitors enter?",2,"Main stairs","Through the cafe","From the courtyard","By the bridge"),
    q("What happens to existing loans?",3,"They are recalled.","They are cancelled.","They require a deposit.","They are extended for a week.")),
  ...listen("Announcement · Night walk",
    "Anyone joining the astronomy walk should meet outside the physics building at eight, not at the observatory as previously announced. A coach will take us up the hill. Bring a warm jacket and a torch with a red filter to protect everyone’s night vision. If the sky clouds over, we will return early for a demonstration in the planetarium. There is no charge, but coach seats must be booked online by noon.",
    q("Where is the new meeting point?",2,"The planetarium","The observatory","The physics building","The coach station"),
    q("Why use red filters?",1,"To identify groups","To preserve night vision","To photograph stars","To save batteries"),
    q("What is planned for cloudy weather?",0,"An indoor demonstration","A later departure","A refund","A different hill"),
    q("What must students do by noon?",3,"Buy a ticket","Collect a torch","Meet the guide","Reserve a seat online")),
  ...listen("Academic talk · The edges of forests",
    "A map may show two forests of equal area, yet their habitats can differ dramatically. Imagine one compact circle of trees and another forest shaped like a narrow ribbon. The ribbon has more edge relative to its area. Near an edge, sunlight and wind reach places that would be shaded and sheltered inside a compact forest. Plants that need light may thrive there, while organisms that depend on damp, stable conditions can struggle. When a road cuts through woodland, the area cleared for pavement is only one part of the change. New edges appear on either side. That is why a planner concerned about interior habitat might route a road around an existing clearing.",
    q("What distinction does the speaker emphasise?",0,"Area and shape","Age and height","Public and private ownership","Summer and winter"),
    q("Which forest has proportionally more edge?",2,"The oldest","The circular one","The narrow one","The tallest"),
    q("What may thrive along an edge?",1,"Plants requiring constant shade","Plants needing light","Organisms requiring stable moisture","Deep-water plants"),
    q("Why does a road matter beyond the cleared land?",3,"It increases the forest area.","It changes the soil everywhere.","It prevents all plant growth.","It creates additional edges.")),
  ...listen("Academic talk · Measuring attention",
    "Suppose a museum wants to know which exhibits engage visitors. One tempting measure is the time people spend beside each display. It is simple and unobtrusive. But imagine that the longest visits occur beside a confusing map. Is that fascination, or frustration? To find out, a research team recorded dwell time and then asked a sample of visitors to explain the display in their own words. They found that some visitors who paused only briefly could explain the central idea quite accurately. The team did not discard the timing data. Instead, unusually long or short visits became a signal to investigate further, rather than a verdict on the quality of an exhibit.",
    q("Which measure is discussed first?",1,"Ticket sales","Time spent at a display","Number of photographs","Visitor age"),
    q("What does the example of the map demonstrate?",3,"Maps attract children.","Labels are unnecessary.","Maps are always popular.","Long visits may reflect confusion."),
    q("What did researchers ask visitors to do?",2,"Design a map","Return the next day","Explain a display","Predict other visitors’ reactions"),
    q("How did the team finally use timing data?",0,"To flag cases for further study","To rank all exhibits","To replace interviews","To set ticket prices")),
  ...listen("Academic talk · The history of mending",
    "Older catalogues often describe a repaired bowl simply as damaged. That judgement makes sense if you want to reconstruct its original appearance. But a historian studying everyday life might value the repair itself. Small paired holes on either side of a crack can show where a metal staple once held the pieces together. Repeated repairs suggest that someone considered the bowl worth keeping. They do not tell us exactly why. Perhaps replacements were expensive, or perhaps that particular bowl carried a family memory. Comparing the cost of new bowls in shop records with the frequency of repairs can help test the economic explanation. Personal attachments, of course, are less likely to appear in a ledger.",
    q("Why might a repair interest a historian?",2,"It reveals the exact price.","It identifies the painter.","It provides evidence of use.","It dates the clay precisely."),
    q("What may paired holes indicate?",1,"A maker’s signature","A former metal fastening","A decorative pattern","A firing error"),
    q("What cannot repeated repairs alone establish?",3,"That the bowl cracked","That repairs took place","That it was retained","The owner’s exact motivation"),
    q("Why examine shop records?",0,"To test a cost explanation","To locate a family photograph","To measure the bowl","To identify the staple material")),
];

const sentences = [
  ["When is the meeting?", "The committee|will meet|in the library|tomorrow morning"],
  ["What did the tutor ask?", "She wanted to know|whether|I had completed|the survey"],
  ["Why did you walk?", "By the time|I arrived|the last bus|had already left"],
  ["What did the report show?", "The results|were more encouraging|than|we had expected"],
  ["Who can borrow a camera?", "Students|who complete the training|can borrow|a camera"],
  ["Why is the hall empty?", "The concert|has been postponed|because of|the storm"],
  ["What would help?", "If we had|more time|we could collect|additional samples"],
  ["How did the speaker begin?", "The speaker|began by explaining|how the device|works"],
  ["What happens next?", "Once the forms|have been signed|we can start|the project"],
  ["Did the trial change anything?", "Not only|did the trial reduce waste|but it also|saved money"],
];
const writing:Item[] = sentences.map(([prompt,line],i)=>{
  const parts=line.split("|");
  const order=[[2,0,3,1],[1,3,0,2],[3,2,1,0],[2,1,3,0]][i%4];
  return {group:"Build a sentence",prompt,pieces:order.map(j=>parts[j]),answers:[parts.join(" ")]};
});
writing.push(
  {group:"Write an email · aim for 7 minutes",prompt:"You booked a room for a student exhibition, but the building will close early that day. Write to the events coordinator. Explain the conflict, suggest an alternative arrangement and ask for confirmation before you notify the exhibitors.",tip:"Check that the recipient knows what changed, what you propose and when you need a reply. Use a courteous tone."},
  {group:"Academic discussion · aim for 10 minutes",passage:"Professor Ellis: Should a university require every student to take a course outside their main subject?\n\nJin: My design class helped me communicate scientific ideas.\n\nAmara: Compulsory courses can delay students who already have a demanding degree.",prompt:"Contribute to the discussion. State and support your view and add something new to the debate.",minWords:100,tip:"Develop a reason with a concrete example. Connect it to another contribution without simply repeating it."});
const repeat = ["Welcome to the campus garden.","Please keep to the marked paths.","The greenhouse is just beyond the pond.","You can leave your bags in the lockers by the gate.","Our volunteers will show you how to collect seeds safely.","If you have any questions about the plants, please ask a guide.","Before you leave the garden, remember to return your tools to the wooden shed."];
const interview = ["Tell me about a skill you learned outside school.","What made learning that skill easier or harder than you expected?","Would you rather learn a new skill alone or in a group? Explain why.","Should universities give students credit for skills gained through volunteering? Support your opinion."];
export const toefl: Section[] = [
  section("reading",30,reading),section("listening",29,listening),section("writing",23,writing),
  section("speaking",8,[
    ...repeat.map((audio,i)=>({group:"Listen and repeat",prompt:"Repeat the sentence as accurately as possible.",audio,seconds:8+i,tip:"Compare your recording with the original. Check omitted words, stress and clarity."})),
    ...interview.map(prompt=>({group:"Take an interview",prompt,audio:prompt,seconds:45,tip:"Answer directly and support your opinion with a specific detail."})),
  ]),
];

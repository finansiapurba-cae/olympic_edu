import { studies } from "./examStudies";
import { question, read, truth } from "./englishPaper";

// Follow-up proposals, matched to each case study in the same row.
const extensions=[
[
["They now intend to place two identical screens on different floors. Each will display a live picture from a camera above the courtyard for half the day. The image will then be switched off without moving the equipment. This should keep the space available for conversation exactly the same.","screens","a test using a view supplied by technology"],
["A landscape architect offered to build a series of benches with adjustable backs. These would allow the researchers to change their arrangement without moving the seats to a different part of the park. Weekend visitors would be included in the next survey, particularly those arriving in family groups.","backs","a way to alter furniture without relocating it"],
["For the following season, organisers have agreed to keep the symbol but vary the height of the signs. On some days they will also count the number of suitcases carried past the turn, a rough indication of how many travellers may be unfamiliar with the route.","suitcases","an indirect measure of the presence of newcomers"],
["An automatic counter at the entrance to the car park has kept a record of every arrival since it opened. The planners hope to separate the effect of the two changes by examining evenings when the car park was closed for cleaning but the lamps were operating as usual.","cleaning","a comparison made possible by a maintenance routine"],
["Staff will fit a sign that can be turned without tools. They will change its direction every hour and record the temperature at the start of each period. They are particularly interested in whether people who walk straight past the fountain return to it a few minutes later.","temperature","a plan to monitor weather during repeated changes"],
["Photographs taken before the performance show the edges filling up while the performer was still setting out equipment. The team wants to compare these with pictures from days when a temporary railing runs down the middle. Will that create a new place to sit without getting in the way?","railing","a proposal to create an extra boundary"],
["A weather station at the end of the bridge has since made its records available. Comparing rainy mornings with similar amounts of traffic but different wind conditions could show whether commuters value protection from wind as well as rain. A nearby camera records the angle of open umbrellas.","umbrellas","a visible clue to a previously unrecorded weather condition"],
],[
["The curator is now looking for an account of the sale of the equipment. A dated receipt could establish the point at which a familiar mark ceased to be reliable evidence of a particular printer. A search of auction catalogues has already turned up a description of a box of borders.","receipt","a transaction that could date a change of ownership"],
["The group is comparing the handwriting with that on letters sent between the families. Some of the letters refer to meals and include dates for social visits. A match between the writers could establish the earliest occasion on which a particular version of the recipe could have been passed on.","handwriting","identifying writers through a second type of document"],
["The researchers have been given access to a collection of everyday clothes preserved by a farming family. Wear around the buttonholes may indicate whether an elaborate jacket was used regularly or kept for special occasions. They will compare the garments with dated portraits of several members of the family.","buttonholes","physical signs that a garment was used repeatedly"],
["Copies of the same story survive in a series of personal scrapbooks. Their owner noted the date on which each newspaper reached her village. Her notes could provide a rare check on the difference between the date printed on a newspaper and the date on which someone actually read it.","scrapbooks","a distinction between publication and arrival"],
["The next step is to look for holes that no longer serve a purpose. Where a beam has been shortened or turned around, an unused hole sometimes indicates an earlier joint. Beams with this feature will be treated as a separate group when the dates are compared again.","holes","a way of detecting a second use for an object"],
["A register of visitors to the town lists several photographers as guests at a nearby hotel. Their dates of arrival and departure can be compared with appointments recorded in a studio diary. This may reveal whether the same room was available to more than one photographer in a given week.","hotel","evidence from the accommodation trade"],
["One reader seems to have pressed so hard that a faint impression of the writing remains on the page beneath. By examining these impressions under light from the side, the investigators hope to establish the order of additions even when the colour of the writing is identical.","impressions","a physical trace visible under special lighting"],
],[
["The owner of the garden has agreed to leave the dish in place throughout the rainy season. A small camera will record visitors while a neighbour measures rainfall in a gauge nearby. The team will compare days on which natural pools are available with days on which the ground is dry.","gauge","monitoring an alternative supply of water"],
["Coloured markers have been attached to the bank to show the height of the stream. The next release will take place after several days of rainfall. Observers standing on a nearby bridge will record whether objects still collect in the same places when the roots are completely covered.","markers","a second experiment with submerged obstacles"],
["The researchers plan to sink a small thermometer into each pot. They will also move some pots into the shade of a cloth stretched over a frame far from the hedge. This arrangement should help them distinguish between the effects of shade and the presence of other plants.","thermometer","artificial replication of a natural source of shade"],
["A quiet lane where the council has recently installed lamps offers a useful comparison. The observers will record a full hour before sunrise and note the time at which the lights go out. Road repairs are expected to divert most vehicles away from the site during the first week.","sunrise","an opportunity created by a temporary diversion"],
["Fine nets will be placed across short sections of the path to catch seeds moving in from the sides. By counting the contents of the nets after each windy day the researchers hope to estimate how evenly new plants have the opportunity to establish themselves across the site.","nets","a way of measuring the arrival of new plant material"],
["Two observers will now count from opposite sides of the bank at the same time. An assistant will then compare their sketches of the position of each insect. If the two records disagree most in areas with thick vegetation, the earlier counts may need to be treated with caution.","sketches","a comparison of independent visual records"],
["The team will use video to follow individual visitors from their first arrival until they leave the display. A clock in the corner of the image will allow separate visits to be distinguished. This will also show how often an insect returns to the flower on which it started.","video","tracking a single visitor over time"],
],[
["A new group of listeners will hear unfamiliar speakers from their own district alongside classmates who grew up elsewhere. They will also hear samples with the words removed and only the rhythm preserved. This should indicate which features of a familiar voice carry the most useful information.","rhythm","removing verbal content from a recording"],
["A set of invented names for imaginary tools will replace the familiar words. An illustrator has drawn each object in use so that students have a chance to infer its function. None of the names will appear in the instructions for the activity or on the consent form.","tools","creating unfamiliar objects to avoid prior knowledge"],
["The next version of the exercise will use a screen that reveals one short section of the story at regular intervals. Both groups will therefore spend the same amount of time on each section. Students will signal a suspected omission by touching a button beneath the screen.","screen","controlling the pace of reading"],
["In a new trial, each volunteer will wear headphones playing a continuous sound. The observer will remain outside the room so that even a glance at a watch cannot give the volunteer a clue. The team will compare easy and difficult sorting tasks for each individual.","headphones","preventing incidental signals from reaching participants"],
["Before another walk, everyone will draw an ordinary object from memory. Independent judges will rate these drawings without knowing who made them. Participants with similar ratings will then be assigned to different groups so that experience is spread as evenly as possible.","judges","assessing an existing skill before assigning groups"],
["An actor will greet each visitor using exactly the same words. On alternate occasions the actor will include a name in the greeting. Visitors will be asked to identify the speaker from a list after completing a separate task in another room.","actor","standardising a social encounter"],
["The next group will be divided according to the year in which students entered the university. Within each year, a computer will assign the date of the reminder by chance. The text of the message and the address from which it is sent will remain unchanged.","computer","random allocation within smaller groups"],
],[
["A supplier has offered four grips made from the same mould. Two will have a smooth surface and two will be rough. Half of each type will be painted a contrasting colour. This should allow the effects of appearance and touch to be examined separately.","mould","separating a visual feature from a physical sensation"],
["The same shapes will be covered with paper sleeves so that the liquid is hidden. Participants will first lift each container and then estimate how much it holds. A second group will be allowed to look at the containers but will have to leave them on the table.","sleeves","preventing participants from seeing the contents"],
["A designer has enlarged the illustrations without changing their sequence. A second version keeps the original size but divides the instructions between two sides of the package. Both will be tried with people who have never seen the earlier designs or taken part in the first experiment.","illustrations","a revision that preserves the order of the instructions"],
["A second doorway is available at the opposite end of the workshop. Groups entering through different doors will be directed to the same controls. Investigators will record which lamp each person looks at first, as well as the number of incorrect selections made before the task is finished.","doorway","changing the direction from which users approach"],
["The researchers will invite volunteers to carry empty trays along a route shared with other pedestrians. Each tray will hold a small device measuring changes in angle. This allows the team to record sudden movements without risking a spill when people need to pass one another.","angle","measuring instability without using liquids"],
["A local hotel has agreed to lend a corridor for an afternoon between departures and arrivals. Staff will push the trolley over carpet and then over a strip of hard flooring at the same speed. A microphone will remain at a fixed distance from the wheels throughout the trial.","microphone","repeating a comparison on two surfaces in a working building"],
["The workshop has supplied a set of lamps that can be adjusted in small steps. The operators will read the dial at each setting without moving their chairs. Investigators will record the lowest level of light at which each design can still be read accurately from that distance.","lamps","establishing the minimum illumination needed for a task"],
]];
const themes=[
  "How much can a single observation tell us?",
  "Small clues that change an investigation",
  "Learning to challenge an attractive explanation",
  "Finding the right comparison",
  "Looking beyond the first result",
  "The conditions behind a measurement",
  "Why researchers return to the field",
];
const intros=[
  "A first investigation can be valuable even when it leaves a question unanswered. At a recent meeting, five teams were asked to present one result and then describe an observation that might persuade them to change their minds. The audience included researchers from quite different fields. Their most useful suggestions often came from experience with a completely different kind of evidence.",
  "A bent nail or a shadow on a wall might seem like a minor detail until it calls an entire argument into question. Five research groups recently exchanged notes on the small practical difficulties they encountered in the course of much larger projects. Each group had to explain why a detail mattered and how it intended to find out more.",
  "When an explanation fits the evidence neatly, it is tempting to end the investigation there. A college research programme takes a different approach. Before a project can receive a second year of funding, its authors must identify a weakness in their own account and propose a way to examine it. The following proposals illustrate the range of responses.",
  "A comparison can conceal a difficulty. Two places that appear much alike at noon may be very different at dusk. Two documents with different dates may have been written on the same afternoon. In a collection of recent projects, investigators have been trying to establish just which differences matter when evidence from two sources is brought together.",
  "At a workshop for new researchers, the most popular session concerned the period between finishing one study and starting another. Participants were invited to examine real decisions about equipment, access and the selection of evidence. Each of the following accounts ends with a proposal. None of the proposed changes had been tested when the accounts were prepared.",
  "It is easy to record a number and forget the conditions under which it was obtained. That problem extends beyond laboratories. Even researchers who work with words and images have to decide how the circumstances in which a record was made affect what it can tell us. Five accounts from a research exhibition illustrate the point. Visitors were invited to suggest one additional observation for each exhibit before reading the research team's plans. Several suggestions came from people with practical experience of using the equipment on display.",
  "Returning to a familiar investigation can involve more than collecting another set of observations. A change of position, a conversation with an owner or a piece of borrowed equipment can open up a new line of enquiry. The five teams described here have each made plans to revisit a question that appeared straightforward when they first encountered it.",
];
const uppercase=(s:string)=>s[0].toUpperCase()+s.slice(1);
const letters="ABCDE";
export function fieldReport(n:number) {
  const cases=studies.map((set,i)=>{
    const j=(n+[1,3,5,2,4][i])%7;
    const [title,aim,method,result,reason,limit]=set[j];
    const [follow,word,summary]=extensions[i][j];
    const body=[
      "The design of a public space often says more about what a planner hoped would happen than about what people actually do there. To investigate "+aim+", a planning team "+method+". The results were striking. "+uppercase(result)+". The team suggested that "+reason+". A colleague pointed out a difficulty with this reading of the evidence. "+uppercase(limit)+". The planners have taken that suggestion seriously.",
      "In the archive, a group of historians wanted to discover "+aim+". They "+method+". Several weeks passed before the individual records were brought together. It then became clear that "+result+". On the basis of this pattern the historians argued that "+reason+". They were careful to qualify the claim, however, since "+limit+". A new source of information could help resolve the difficulty.",
      "Field biologists faced a different challenge when they asked "+aim+". Working in small groups, they "+method+". Their combined records showed that "+result+". If their interpretation is correct, "+reason+". Conditions in the field are difficult to reproduce exactly, however. In this particular investigation, "+limit+". The group has identified a practical way to explore the importance of that detail.",
      "One group working with human participants asked "+aim+". After a short preliminary exercise the researchers "+method+". When the results were compared, one feature attracted particular attention. "+uppercase(result)+". According to the research team, "+reason+". The discussion that followed brought a further consideration to light. "+uppercase(limit)+". This has led to a change in how the next session will be organised.",
      "The final case came from a product design workshop. Faced with the question of "+aim+", the designers "+method+". Their notes show that "+result+". They attributed the effect to a simple mechanism. In their view, "+reason+". Before putting the proposal into production, the workshop manager asked the designers to consider one further detail. "+uppercase(limit)+". The designers have since prepared a new trial.",
    ][i];
    const target=new RegExp("\\b"+word+"\\b","i");
    const note=follow.split(/(?<=[.!?]) /).find(line=>target.test(line))!.replace(target,"___");
    return {text:letters[i]+"  "+title+"\n"+body+" "+follow,word,summary,result,reason,note};
  });
  const matchOrder=[2,4,1,0,3].map(i=>(i+n)%5);
  const claims=[
    truth("The researchers reported that "+cases[n%5].result+".","True"),
    truth("The report gives the exact cost of the follow-up to project "+letters[(n+2)%5]+".","Not given"),
    truth("The team in project "+letters[(n+1)%5]+" explicitly rejected the idea that "+cases[(n+1)%5].reason+".","False"),
  ];
  if(n%2) claims.reverse();
  return read("Passage 2 · "+themes[n],[intros[n],...cases.map(c=>c.text)].join("\n\n"),
    ...matchOrder.map(i=>question("Which project proposes "+cases[i].summary+"? Choose A–E.",letters[i],...letters)),
    ...cases.map((c,i)=>question("ONE WORD from the passage. Project "+letters[i]+" · "+c.note,c.word)),
    ...claims.slice(n%3), ...claims.slice(0,n%3));
}

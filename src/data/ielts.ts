import { choice as q, question as fill, truth, listen, read, section, type Section } from "./englishPaper";

const listening = [
  ...listen("Part 1 · Course booking · One word or a number",
    `Good morning, Riverside Art Centre. How can I help?
Hello. I’d like to book a Saturday course. My surname is Porter. That’s P O R T E R.
Thanks. We have painting in the morning and pottery in the afternoon.
I’ve done plenty of painting already. Pottery, please. Is it in the main building?
No, you’ll be in the converted barn behind the cafe. The class starts at two, but arrive fifteen minutes early to collect an apron.
Is it a large group?
Our usual limit is twelve, but there are only eight wheels, so we take eight. There are still two places left.
I saw a price of fifty pounds online.
That includes lunch. Without the meal it’s thirty-five pounds.
I’ll eat at home, thanks. Should I buy any clay?
No, materials are included. Just bring a towel. We have lockers, and you can borrow a key from reception.
Can I take my work home on Saturday?
It needs to dry before we fire it. We’ll send you an email when it’s ready, usually after ten days.
Could you post it to me?
We can’t post fragile work. You can collect it yourself or send a friend with your receipt.`,
    fill("Customer’s surname","Porter"),fill("Chosen course","pottery"),fill("Class location, the converted ___","barn"),
    fill("Arrive ___ minutes early.","15|fifteen"),fill("Maximum number of students","8|eight"),fill("Fee without lunch, £___","35|thirty-five|thirty five"),
    fill("Bring a ___ from home.","towel"),fill("Collect a locker key from ___.","reception"),fill("Notification by ___","email|e-mail"),
    fill("A friend collecting the work must bring the customer’s ___.","receipt")),
  ...listen("Part 2 · Visitor briefing",
    `Welcome to Willow Island. The island was once a working farm. When the last farmer retired, a group of residents purchased the land to protect the birds that nest here. Today most running costs are met by donations. Our small shop pays for itself but contributes little more.
Before we set off, please check that you have drinking water. The fountain by the bridge is being repaired, and there are no other taps along the path. The western trail is open again after last month’s repairs. However, the tower remains closed because a pair of owls has moved in. You may take photographs, provided you switch off the flash.
There are three ways to explore. The blue walk is the shortest and has a hard, level surface suitable for wheelchairs. The red route climbs to the old quarry, which gives the best view of the mainland. The green route follows the river and is the only one where dogs are permitted, on a lead.
Now a few arrangements for this afternoon. Anyone joining the guided walk should meet by the windmill, rather than here at the shop. Our guide will be carrying a yellow flag. The walk ends at the orchard, where you can taste some of the fruit. Finally, the return boat will leave at five. The ticket says half past five, but the captain needs to leave earlier because of the tide.`,
    q("Why did residents purchase the island?",2,"To operate a farm","To open a shop","To protect nesting birds"),
    q("What pays most operating expenses?",0,"Donations","Shop profits","A council grant"),
    q("Why bring water?",1,"The shop has sold out.","The fountain is out of service.","The tap water tastes unpleasant."),
    q("Why is the tower closed?",2,"Storm damage","Painting work","Birds are nesting there."),
    q("Which trail is wheelchair accessible?",0,"Blue","Red","Green"),
    q("Which trail offers the best mainland view?",1,"Blue","Red","Green"),
    q("Which trail allows dogs?",2,"Blue","Red","Green"),
    fill("Meeting point for the guided walk (one word)","windmill"),fill("Colour of the guide’s flag (one word)","yellow"),
    q("Why has the boat departure changed?",1,"A private booking","Tidal conditions","A mechanical problem")),
  ...listen("Part 3 · Research planning",
    `Have you read our tutor’s comments on the transport proposal, Ben?
Yes, Lara. She liked the focus on evening travel, but said surveying the entire city would be unrealistic. I think we should concentrate on students living near campus.
I agree about limiting the area. But residents who work here have different routines. We should include staff as well.
Good point. How should we contact them? Posters were cheap last year, but hardly anyone responded.
What about an invitation through the university newsletter?
Yes, it reaches both groups. I’d avoid mentioning cycling in the headline, though. We might attract mainly cyclists.
Right. Our first question asks how long a typical journey takes. Our tutor thought the word typical was ambiguous.
Let’s ask about their most recent journey instead. And the question on cost should include an option for people who travel free.
Fine. How many people should test the survey before we launch?
Six would be enough. Three students and three staff members. I can recruit them from the library.
Thanks, Ben. I’ll adapt the questionnaire. Who’s going to prepare the map for our presentation?
I’ll do that too. You’re better at analysing the numbers.
I’m happy to work on the statistics. We both need to practise answering questions afterwards. The tutor can see us on Thursday, but we should rehearse together on Tuesday.
Agreed. Let’s book the same room we used for the last project.`,
    q("What concern did the tutor raise?",0,"Geographical scope","The choice of evening travel","The presentation length"),
    q("Who will be surveyed?",2,"Students only","Local families","Students and employees"),
    q("How will invitations be distributed?",1,"Posters","A newsletter","Telephone calls"),
    q("Why avoid cycling in the headline?",2,"It is irrelevant.","The word is too technical.","It could bias the sample."),
    q("Which journey will respondents describe?",0,"Their latest one","Their longest one","Their average one"),
    q("What cost option will be added?",1,"A monthly rate","No cost","An unknown fare"),
    fill("How many people will pilot the survey? (one number)","6|six"),
    q("Who will produce the map?",0,"Ben","Lara","Both"),
    q("Who will analyse the figures?",1,"Ben","Lara","Both"),
    fill("Day of the students’ own rehearsal (one word)","Tuesday")),
  ...listen("Part 4 · Lecture notes · One word only",
    `Today I’ll describe how our museum rebuilt the smell of a nineteenth-century bakery for an exhibition. We started with written accounts, especially diaries. Recipes told us what went into the bread, but diaries also described the smoke and the materials used to clean the floor.
Our team next examined the surviving building. Behind a later wall we found the original oven, which was made from brick. Records showed that the baker bought oak for fuel, although cheaper pine was widely available. A layer of ash below the floor supported the accounts of frequent fires.
We invited a modern baker to make small batches of bread. During each trial, air was collected in special bags. A chemist compared those samples with the air in an empty kitchen. This helped isolate the contribution of the bread itself. We then recruited volunteers who rated each sample for intensity, rather than how pleasant they found it.
Early tests revealed a problem. People entering the exhibition from the cafe found the experience less convincing. The smell of coffee followed them into the gallery. We solved this by moving the entrance to the garden.
For the final display, we used a button to release a tiny amount of scent. A continuous supply would have made visitors less sensitive to it. To allow the air to clear, a timer prevents a second release for a minute. Anyone wishing to avoid the scent can follow a separate route marked with a symbol of a leaf. Next year we plan to use the same method to explore the smells of a printing workshop.`,
    fill("Most useful personal written sources","diaries"),fill("Material used to construct the oven","brick"),fill("Type of wood purchased for fuel","oak"),
    fill("Material found under the floor","ash"),fill("Air samples were stored in special ___.","bags"),
    fill("Volunteers judged the ___ of the smell.","intensity"),fill("Unwanted smell from the cafe","coffee"),
    fill("New entrance via the ___","garden"),fill("Visitors press a ___ to release scent.","button"),fill("The alternative route is marked with a ___.","leaf")),
];

const reading = [
  ...read("Passage 1 · A library of things",
    `A  When the library in the small town of Roseford moved its reference collection upstairs, the staff were left with an empty room facing the market square. Suggestions for the space included a second reading room and a shop selling stationery. Then a librarian noticed something odd about an annual survey. Several readers said they had borrowed books on practical subjects but had been unable to try the activities described in them. The barrier was neither the complexity of the instructions nor a lack of time. They could not justify buying equipment for a project that might take a single weekend.

B  The staff proposed lending objects alongside books. Rather than asking residents which tools they would like to own, the library asked them to describe a task they had put off. This distinction mattered. Many people initially requested a ladder, but their written descriptions showed that what they really wanted was a way of picking fruit from high branches. A lightweight fruit picker could do the job without requiring anyone to climb. It was also easier to transport. The picker became one of the first objects acquired for the collection.

C  At the start, the library accepted almost every donation it was offered. Within weeks, the room was full of items that seemed useful but could not be lent. Some lacked essential parts. Others worked perfectly, yet the staff had no reliable means of checking their condition after each loan. A donated sewing machine, for example, produced beautiful stitches when operated by its previous owner. None of the librarians knew enough about it to recognise an incorrectly fitted needle. The library consequently introduced a rule that every object must have a named volunteer responsible for demonstrating and checking it.

D  There was also a practical problem with the physical arrangement of the room. Objects had been grouped by size, with the largest on shelves beside the door. This made the collection look tidy but meant that someone borrowing a drill had to cross the room to find a suitable bit. The librarians experimented with putting everything for a particular job in a single case. They photographed each open case from above and fixed the photograph inside the lid. Borrowers could then check the contents themselves before returning the case. Missing components became much less common.

E  Borrowing periods were initially set at three weeks, exactly as they were for books. The decision had an unexpected effect. Many borrowers used an item on the first day and then kept it until the official return date. Others abandoned a project when they discovered how long the waiting list was. Rather than introducing fines, the library offered a choice of collection dates and reduced the usual loan to four days. An extension was available if nobody else had booked the item. Demand was particularly heavy during the spring, when the fruit trees needed pruning.

F  The town council wanted to know how much money the scheme had saved residents. Simply multiplying the retail price of each object by the number of times it had been borrowed produced an impressive figure. It also assumed that every borrower would otherwise have bought the item. In fact, some said they would have asked a neighbour, while others would have done nothing. A follow-up questionnaire therefore asked about alternative plans. The revised estimate of financial savings was smaller, but the responses revealed benefits that the original calculation ignored.

G  One was the opportunity to acquire skills. Helpers who had expected to spend their shifts inspecting equipment found themselves explaining how to use it. Several borrowers returned later to demonstrate a technique they had mastered at home. The library now reserves one evening a month for these informal exchanges. Visitors need no library card to attend. Staff deliberately leave the programme open until a week before the event so that new interests can be accommodated.

H  Roseford has since received enquiries from larger towns. When asked for a list of essential purchases, the manager sends a blank copy of the original survey instead. She points out that the fruit picker, so successful in an area with many old orchards, might rarely leave the shelf in a district of apartment blocks. The most useful starting point, in her view, is a good account of the problems residents actually face.`,
    truth("The former reference room had a view of the market square.","True"),
    truth("Survey respondents mainly complained that the books were difficult to understand.","False"),
    truth("A local business paid for the first fruit picker.","Not given"),
    truth("Initially, every object offered to the library was rejected.","False"),
    truth("Some equipment in working order could not be lent.","True"),
    truth("The previous owner of the sewing machine became a volunteer.","Not given"),
    fill("Objects were first arranged according to their ___. (one word)","size"),
    fill("A photograph was attached inside each case’s ___. (one word)","lid"),
    fill("The revised standard loan lasts ___ days. (one word or number)","four|4"),
    fill("Demand was especially high in ___. (one word)","spring"),
    q("Why was the first savings estimate misleading?",2,"It included staff salaries.","It excluded seasonal demand.","It assumed borrowing always replaced a purchase.","It used the wrong retail prices."),
    q("What happens on the monthly evening?",0,"Visitors share practical knowledge.","Staff inspect every object.","New members register.","The council reviews its budget."),
    q("Why does the manager send a blank survey?",1,"The stock list is confidential.","Each community needs different items.","The equipment is no longer available.","Residents prefer printed instructions.")),

  ...read("Passage 2 · A river beneath the streets",
    `A  In photographs taken from the hill above Northbridge, a line of narrow parks appears to wind through the town. On the ground, it is difficult to see any connection between them. A playground ends at a supermarket car park. A few streets further on, an allotment lies behind a row of houses. The clue to their unusual arrangement can be found on an early map. These apparently unrelated spaces follow the former course of a stream that now runs through a brick tunnel beneath the town.

B  The decision to enclose the stream was taken in stages. Factory owners wanted level ground on which to extend their workshops. Residents complained about the smell of waste discharged into the water. Building a tunnel promised to solve both problems without requiring the town to purchase expensive land. The project began beside the market, where space was at a premium. Upstream sections remained open for another generation. By the time the last stretch was covered, the factories that had originally pressed for the work had closed.

C  Decades later, water began to appear in the basements of shops during heavy rainfall. The most obvious explanation was that the old tunnel had become blocked. Engineers sent a small camera through it and discovered very little debris. What had changed was the surrounding landscape. Gardens had given way to extensions and paved driveways. Water that once soaked slowly into the soil now reached the drainage system almost immediately. The volume arriving in a short period could exceed the capacity of a tunnel that had previously been adequate.

D  A conventional remedy would have been to replace the existing structure with a larger one. The work would have required closing the main shopping street for months. An alternative proposal was to uncover selected sections of the stream and allow water to spread over low ground in the parks. These areas would normally remain dry and could still be used for recreation. During storms they would temporarily hold water, releasing it gradually once the peak flow had passed. The proposal attracted interest because the town already owned much of the necessary land.

E  The first trial took place in a park beside a primary school. Designers expected the main objection to concern the loss of a football pitch. At a public meeting, however, parents were more worried about the depth of the proposed channel. Instead of putting a fence around the water, the landscape team drew a much wider channel with gently sloping sides. They built a full-size model of one bank using sand and invited families to walk down it. The exercise persuaded many residents that a change in shape could address their concerns.

F  To find out whether the trial reduced flooding, researchers installed gauges at both ends of the park. They also monitored a nearby enclosed stretch of stream. The first year produced few useful comparisons. The two areas experienced storms at different times, and the heaviest rainfall occurred just after an instrument had been damaged. In the second year the researchers added rain gauges at several intermediate points. These allowed them to select events that had delivered similar amounts of rain to each area over a comparable period.

G  The results suggested that the open section delayed the arrival of the highest flow downstream, particularly during short storms. There was little difference during prolonged rainfall, when the ground in the park was already saturated. The finding discouraged the council from presenting the technique as a complete solution. Instead it proposed combining new open sections with measures to slow water before it reached the stream. One example was a grant to help householders replace solid paving with materials through which water could pass.

H  A less predictable outcome concerned the use of the park itself. Before the work began, most visitors entered by one gate and left by another without stopping. Observers now recorded people gathering at the bends in the stream, where leaves and twigs accumulated in small pools. Teachers began bringing pupils to measure how quickly floating objects moved along different stretches. These activities were absent from the original financial assessment. Although officials still needed evidence about flood prevention before approving further construction, the parks department now had an independent reason to support the scheme.

I  Other towns have asked whether opening a stream will produce the same effects in a densely built district. The designers recommend first identifying the spaces in which water could safely remain for several hours. Simply removing a roof from a narrow channel, they warn, would do little to change the rate at which water travels through it.`,
    ...["Evidence from an old document that explains a modern pattern","Different motives for concealing a watercourse","Rejection of an initial explanation for flooding","A demonstration that changed some residents’ views","Reasons why an early comparison proved difficult","An unexpected educational use"].map((text,i)=>fill("Which paragraph contains this information? Write A–I. "+text,["A","B","C","E","F","H"][i])),
    fill("A ___ revealed that the tunnel contained little debris. (one word)","camera"),
    fill("Building a larger tunnel would have closed the main shopping ___. (one word)","street"),
    fill("Designers made the model bank out of ___. (one word)","sand"),
    fill("Researchers added rain ___ at intermediate points. (one word)","gauges"),
    q("When was the effect on peak flow most apparent?",1,"During prolonged rainfall","During brief storms","When the park was saturated","During dry weeks"),
    q("What would the proposed household grant encourage?",3,"New garden buildings","Larger drains","Rainwater tanks","Permeable surfaces"),
    q("Which feature is essential to the designers’ approach?",0,"Room for temporary storage of water","A completely straight channel","A roof over every bend","A continuous fence")),
  ...read("Passage 3 · The useful inconvenience of a rough model",
    `A  A beautifully finished model has an obvious attraction. A client can imagine walking through the proposed building, using the future ticket machine or sitting in the new chair. The designer, meanwhile, has tangible evidence of weeks of work. Yet some experienced design teams deliberately bring awkward cardboard constructions to their first meetings, even when they could produce a convincing digital image in an afternoon. Their choice raises a question. When the aim is to learn what people think, can a more accurate representation produce a less useful answer?

B  Consider a team asked to redesign the entrance to a community theatre. At its first meeting the team displayed an illustration so detailed that individual programmes could be seen on a counter. The committee spent much of the discussion deciding whether the counter should be made of wood or metal. Nobody asked why visitors had to pass the counter twice, first to collect a ticket and later to leave a coat. Only when a caretaker traced the route taken by a school party did the problem become apparent. By then several decisions about the layout had already been made.

C  It is tempting to blame the committee for becoming distracted by trivial matters. But a presentation is also an invitation to pay attention to certain features. If a designer has specified the grain of the wood while leaving the movement of visitors invisible, it is hardly surprising that the discussion concerns furniture. A crude plan with movable counters and a handful of figures might have made the movement of a crowd easier to explore. Its lack of detail would have served a deliberate purpose.

D  Another explanation concerns the social cost of criticism. People may hesitate to suggest a fundamental change when they believe it would destroy hours of someone else’s labour. A model held together with tape appears to offer permission to pull it apart. In workshops run by one design studio, participants are given spare pieces of cardboard and a pair of scissors before the facilitator asks any questions. The tools communicate an expectation that something will be changed. According to the studio, participants are particularly willing to propose alternatives once they have watched the facilitator cut into the model.

E  Such observations are persuasive, but they leave an important uncertainty. Cardboard models and polished presentations are rarely used under identical conditions. Early meetings may involve fewer people, a less formal room and a designer with more freedom to make changes. Any of these differences could encourage discussion. To isolate the effect of the model, a researcher would need to vary its finish while keeping the brief, the facilitator’s behaviour and the opportunity to suggest changes as similar as possible. Even then, counting the suggestions would reveal little about their value.

F  There are also situations in which roughness actively obstructs understanding. A team developing a handheld device discovered that users of a foam model repeatedly changed their grip. The designers initially interpreted this as evidence that the handle was too wide. When a second model was made with the same dimensions but the correct weight, the behaviour disappeared. The light foam had encouraged people to hold the device in a way they would never have adopted with the working product. A more realistic model was needed, though only in one respect.

G  This last qualification points towards a more productive distinction. Instead of arranging models on a single scale from rough to finished, we might ask which characteristics need to be represented faithfully for a particular decision. A theatre entrance can be modelled with plain blocks if their positions and relative sizes are accurate. A handle can lack its final colour and surface pattern while having exactly the right mass. The most informative model may combine considerable precision in one dimension with almost comic simplicity in another.

H  There is a further advantage to making these choices explicit. Before showing a model, a designer can tell participants which features are open to revision and which are constrained by decisions already taken. A group asked to consider the movement of visitors can then judge whether the model gives them enough information to do so. In effect, the participants can question the testing method as well as the proposal.

I  None of this makes a finished presentation redundant. Once the main decisions have been made, it can reveal conflicts between details that were previously examined in isolation. It can also help a wider audience understand what has been agreed. The mistake is to expect a single representation to support every stage of an enquiry. A model is most useful when its makers know what they are still trying to find out.`,
    q("What question is introduced in paragraph A?",1,"Why is cardboard expensive?","Can realism limit useful feedback?","Who owns a model?","How fast can an image be produced?"),
    q("What did the theatre committee initially overlook?",3,"The cost of building work","The size of the school","The counter material","The route taken by visitors"),
    q("How does the writer view the committee’s behaviour?",0,"As a reasonable response to the image","As deliberate obstruction","As evidence of poor training","As a refusal to consider cost"),
    q("What do the spare tools communicate?",2,"Safety rules","The price of the materials","Permission to alter the model","A time limit"),
    q("What problem does paragraph E identify?",1,"Few designers use models.","Several factors change together.","Participants cannot count suggestions.","Finished models are unavailable."),
    ...["A larger number of suggestions necessarily means better feedback.","The first device model was too light to reproduce normal behaviour.","The device designers subsequently patented their handle.","Every feature of a model should be equally accurate.","Participants should be able to question the testing method.","A finished model can be valuable near the end of a project."].map((text,i)=>q("Does the writer agree? "+text,[1,0,2,1,0,0][i],"Yes","No","Not given")),
    fill("What held the rough model together in paragraph D? (one word)","tape"),
    fill("Which material was used in the first handheld model? (one word)","foam"),
    q("Which statement best summarises the writer’s position?",2,"Always use the cheapest model.","Clients should build their own models.","Choose the degree of realism according to the question.","Wait until the design is complete before testing it.")),
];
const part1 = ["Do you prefer studying in the morning or the evening? Why?","What is the quietest place near your home?","How often do you visit a library?","What kind of things do you enjoy making?","Who taught you to make something for the first time?","Would you like to learn a new practical skill?"];
const part3 = ["Why do people sometimes find it difficult to ask for help?","What could schools do to encourage pupils to help one another?","Can online communities offer the same support as neighbours?","Should governments reward people for volunteering?","How might the way people share skills change in the future?"];
export const ielts: Section[] = [
  section("listening",30,listening),section("reading",60,reading),
  section("writing",60,[
    {group:"Task 1 · about 20 minutes",prompt:"The table shows the percentage of commuters using each main form of transport in a city in three years. Summarise the information by selecting and reporting the main features and make comparisons where relevant.",chart:[["Mode","2005","2015","2025"],["Car","56%","48%","39%"],["Bus","22%","24%","23%"],["Rail","12%","15%","21%"],["Cycling","4%","7%","11%"],["Walking","6%","6%","6%"]],minWords:150,tip:"Include an overview. Compare the decline in car use with the growth of rail and cycling. Check your figures and avoid speculation."},
    {group:"Task 2 · about 40 minutes",prompt:"Some people believe that public money should be spent on improving existing parks. Others believe that creating new parks in areas without green space should be the priority. Discuss both views and give your own opinion. Support your answer with reasons and examples.",minWords:250,tip:"Address both views, develop your position and support it with examples. Task 2 carries more weight than Task 1."},
  ]),
  section("speaking",13,[
    ...part1.map(prompt=>({group:"Part 1 · Introduction and interview",prompt,seconds:40,tip:"Give a personal answer and add a reason or example."})),
    {group:"Part 2 · Long turn",prompt:"Describe a time when someone helped you learn something. Say who helped you, what you were learning, how they helped and why you remember the experience. Take one minute to prepare, then speak for up to two minutes.",seconds:120,tip:"Develop a connected account and explain the significance of the experience."},
    ...part3.map(prompt=>({group:"Part 3 · Discussion",prompt,seconds:65,tip:"Develop an argument. Compare examples or consider an alternative perspective."})),
  ]),
];

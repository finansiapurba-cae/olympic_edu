import { choice, listen, section, type Item, type Section } from "./englishPaper";

// Each marker keeps the visible prefix and hides one character per missing letter.
export function gaps(topic:string, text:string):Item[] {
  const keys:string[]=[];
  const passage=text.replace(/(\w+)~(\w+)/g,(_,start,end)=>{
    keys.push(start+end);
    return "("+keys.length+") "+start+"_".repeat(end.length);
  });
  return keys.map((word,i)=>({group:"Complete the words · "+topic,passage,
    prompt:"Gap "+(i+1)+". Type the complete word, including the letters shown.",answers:[word]}));
}

type Reply = [string,number,string,string,string,string];
type Dialogue = { email:Item; discussion:Item; repeats:string[]; interview:string[] };
export function toeflForm(reading:Item[], replies:Reply[], recordings:Item[], sentences:[string,string][],
  {email, discussion, repeats, interview}:Dialogue):Section[] {
  const short=replies.flatMap(([audio,key,...options],i)=>listen("Choose a response · "+(i+1),
    audio,choice("Choose the most appropriate reply.",key,...options)));
  const arrangements=[[1,3,2,0],[3,2,0,1],[2,1,3,0],[2,0,3,1],[1,2,0,3]];
  const build=sentences.map(([prompt,target],i)=>{
    const parts=target.split("|");
    return {group:"Build a sentence",prompt,pieces:arrangements[i%arrangements.length].map(j=>parts[j]),answers:[parts.join(" ")]};
  });
  return [
    section("reading",30,reading),section("listening",29,[...short,...recordings]),
    section("writing",23,[...build,email,discussion]),
    section("speaking",8,[
      ...repeats.map((audio,i)=>({group:"Listen and repeat",prompt:"Repeat the sentence as accurately as possible.",audio,
        seconds:8+i,tip:"Compare your recording with the sentence. Listen for word endings, stress and pauses."})),
      ...interview.map(prompt=>({group:"Take an interview",prompt,audio:prompt,seconds:45,
        tip:"Make your main point early. Add a reason and a specific experience to illustrate it."})),
    ]),
  ];
}

export function ieltsForm(listening:Item[],reading:Item[],chart:Item,essay:Item,first:string[],turn:Item,last:string[]):Section[] {
  return [
    section("listening",30,listening),section("reading",60,reading),section("writing",60,[chart,essay]),
    section("speaking",13,[
      ...first.map(prompt=>({group:"Part 1 · Introduction and interview",prompt,seconds:40,
        tip:"Use a personal detail to explain your answer. Vary the way you start each response."})),
      turn,
      ...last.map(prompt=>({group:"Part 3 · Discussion",prompt,seconds:65,
        tip:"Explain why your view might change in different circumstances. Support it with a specific example."})),
    ]),
  ];
}

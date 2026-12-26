import type { Exam, Skill } from "./englishPaper";
import { toefl } from "./toefl";
import { toeflTwo } from "./toeflTwo";
import { toeflThree } from "./toeflThree";
import { ielts } from "./ielts";
import { ieltsTwo } from "./ieltsTwo";
import { ieltsThree } from "./ieltsThree";
import { extraToefl } from "./toeflExtra";
import { extraIelts } from "./ieltsExtra";
import { moreToefl } from "./toeflMore";
import { moreIelts } from "./ieltsMore";

// Append new forms without reordering. Their positions identify saved attempts.
export const englishTests = {
  toefl: [toefl, toeflTwo, toeflThree,...extraToefl,...moreToefl],
  ielts: [ielts, ieltsTwo, ieltsThree,...extraIelts,...moreIelts],
};

// Test 1 uses the original keys so existing timers and answers stay intact.
export const attemptId = (index:number, id:string) => index===0 ? id : "test"+(index+1)+":"+id;

export function testSections(exam:Exam, index:number) {
  const sections = englishTests[exam][index];
  const tasks = (skill:Skill)=>sections.find(s=>s.skill===skill)!.items;
  const start = exam==="toefl" ? 30 : 0;
  const sample = {id:"sample" as const, minutes:10, items:[
    ...tasks("reading").slice(start,start+4), ...tasks("listening").slice(0,4),
    tasks("writing")[0], tasks("speaking")[0],
  ]};
  return [...sections.map(s=>({...s,id:s.skill})),sample];
}

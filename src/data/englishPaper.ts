export type Exam = "toefl" | "ielts";
export type Skill = "reading" | "listening" | "writing" | "speaking";
export type Item = {
  group: string;
  prompt: string;
  passage?: string;
  audio?: string;
  answers?: string[];
  options?: string[];
  pieces?: string[];
  minWords?: number;
  seconds?: number;
  chart?: string[][];
  tip?: string;
};
export type Section = { skill: Skill; minutes: number; items: Item[] };
export function section(skill: Skill, minutes: number, items: Item[]): Section {
  return {skill,minutes,items};
}
export function question(prompt: string, answer: string, ...options: string[]) {
  return { prompt, answers: answer.split("|"), options: options.length ? options : undefined };
}
type Task = ReturnType<typeof question>;

export const read = (group:string, passage:string, ...tasks:Task[]):Item[] =>
  tasks.map(task=>({...task,group,passage}));
export const listen = (group:string, audio:string, ...tasks:Task[]):Item[] =>
  tasks.map(task=>({...task,group,audio}));

export function match(item:Item, input:string) {
  const normalize = (s:string)=>s.trim().toLowerCase().replace(/[’]/g,"'").replace(/\s+/g," ").replace(/[.?!]$/,"");
  return !!input.trim() && !!item.answers?.some(answer=>normalize(answer)===normalize(input));
}
export const words = (input:string)=>input.trim().split(/\s+/).filter(Boolean).length;
export const choice = (prompt:string,correct:number,...options:string[])=>
  question(prompt,options[correct],...options);
export const truth = (prompt:string,answer:"True"|"False"|"Not given") =>
  question(prompt,answer,"True","False","Not given");

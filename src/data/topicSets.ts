import type { Teks3 } from "../types";

export type TopicSet<T>={title?:string; items:T[]};
export type Topic<T>={id:string; icon:string; title:Teks3; sets:TopicSet<T>[]};
export const teks=(id:string,en:string,zh:string):Teks3=>({id,en,zh});

/** Split into sets of at most `size`, as evenly as possible, so no set is left with one question. */
export function split<T>(items:T[],size:number):T[][] {
  const count=Math.ceil(items.length/size);
  return Array.from({length:count},(_,i)=>items.slice(Math.round(i*items.length/count),Math.round((i+1)*items.length/count)));
}
export const plain=<T,>(items:T[],size=8):TopicSet<T>[]=>split(items,size).map(set=>({items:set}));

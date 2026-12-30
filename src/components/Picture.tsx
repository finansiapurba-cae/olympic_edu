import sprite from "../scene-art.svg?url";
import "./Picture.css";

export const symbol = /\p{Extended_Pictographic}\uFE0F?(?:\u200D\p{Extended_Pictographic}\uFE0F?)*/gu;
const split = new RegExp("("+symbol.source+")","gu");

export function Picture({text}:{text:string}) {
  // External SVG symbols cannot be referenced from a data URI in single-file exports.
  const id = [...text.replace(/\uFE0F/g,"")].map(c=>c.codePointAt(0)!.toString(16)).join("-");
  if (text.match(symbol)?.[0] !== text || sprite.startsWith("data:")) return <span>{text}</span>;
  return <span className="scene-icon"><svg viewBox="0 0 36 36" aria-hidden="true"><use href={sprite+"#p"+id}/></svg>
    <span className="sr-only">{text}</span></span>;
}

export function Pictograms({text}:{text:string}) {
  return <>{text.split(split).map((part,i)=>i%2 ? <Picture key={i} text={part}/> : part)}</>;
}

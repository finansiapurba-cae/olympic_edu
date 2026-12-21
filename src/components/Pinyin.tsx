import readings from "../data/pinyin.json";

const dictionary: Record<string, string> = readings;

export function Pinyin({ text }: { text?: string }) {
  const reading = text && dictionary[text];
  return reading ? <span lang="zh-Latn" className="reading" aria-hidden="true">{reading}</span> : null;
}

export function PinyinSwitch({ active, toggle }: { active: boolean; toggle: () => void }) {
  return <button type="button" className="reading-switch" aria-pressed={active} onClick={toggle}>Pinyin</button>;
}

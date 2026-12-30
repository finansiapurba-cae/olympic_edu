import { createContext, useContext, useState, type ReactNode } from "react";
import { zhuyin } from "../lib/zhuyin";

type Notation = "pinyin" | "zhuyin";
const key = "oe-reading-notation";
const shownKey = "oe-reading-shown";
const englishKey = "oe-mandarin-english";
const ReadingContext = createContext<{
  notation: Notation; choose: (value: Notation) => void;
  /** One remembered choice for every learning screen. Exams keep their own, off by default. */
  shown: boolean; toggle: () => void;
  english: boolean; toggleEnglish: () => void;
}>({
  notation: "pinyin", choose: () => {}, shown: true, toggle: () => {},
  english: false, toggleEnglish: () => {},
});

export function ReadingProvider({ children }: { children: ReactNode }) {
  const [notation, setNotation] = useState<Notation>(() => {
    try { return localStorage.getItem(key) === "zhuyin" ? "zhuyin" : "pinyin"; }
    catch { return "pinyin"; }
  });
  const [shown, setShown] = useState(() => {
    try { return localStorage.getItem(shownKey) !== "no"; }
    catch { return true; }
  });
  const [english, setEnglish] = useState(() => {
    try { return localStorage.getItem(englishKey) === "yes"; }
    catch { return false; }
  });
  function toggleEnglish() {
    setEnglish(!english);
    try { localStorage.setItem(englishKey, english ? "no" : "yes"); } catch { /* Session only. */ }
  }
  function toggle() {
    setShown(!shown);
    try { localStorage.setItem(shownKey, shown ? "no" : "yes"); } catch { /* Kept for this visit. */ }
  }
  function choose(value: Notation) {
    setNotation(value);
    try { localStorage.setItem(key, value); } catch { /* Available for this visit. */ }
  }
  return <ReadingContext.Provider value={{notation, choose, shown, toggle, english, toggleEnglish}}>{children}</ReadingContext.Provider>;
}

export const useReadingPreference = () => useContext(ReadingContext);

export function ReadingText({ value }: { value: string }) {
  const {notation} = useReadingPreference();
  return <span lang={notation === "pinyin" ? "zh-Latn" : "zh-Bopo"}>
    {notation === "pinyin" ? value : value.replace(/\p{Script=Latin}+/gu, zhuyin)}
  </span>;
}

/** In the Chinese interface, the quoted reading is part of the question itself. */
export function ReadingPrompt({ text }: { text: string }) {
  return <>{text.split(/(「[\p{Script=Latin}\s]+」)/u).map((part, index) =>
    index % 2 ? <span key={index}>「<ReadingText value={part.slice(1, -1)} />」</span> : part)}</>;
}

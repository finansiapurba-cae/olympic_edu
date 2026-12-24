import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useBahasa } from "../i18n";
import { sentenceWords, type WordPart } from "../lib/wordLookup";
import { englishWords } from "../lib/englishLookup";
import { Pinyin } from "./Pinyin";
import "./WordSentence.css";

type Selection = { index: number; button: HTMLButtonElement };

function lookupHint(language: string) {
  return language === "id" ? "Ketuk kata untuk melihat artinya" : language === "en" ? "Tap a word for its meaning" : "點選詞語查看翻譯";
}

export function WordHint() {
  const { bahasa } = useBahasa();
  return <span className="lookup-hint">{lookupHint(bahasa)}</span>;
}

// Keep sentence endings on the same line as the preceding word on narrow screens.
function groupPunctuation(text: string, english: boolean) {
  const words: Array<WordPart & {suffix: string}> = [];
  for (const part of english ? englishWords(text) : sentenceWords(text)) {
    const suffix = part.text.match(/^[，。！？、：」.,!?:;”")…]+/)?.[0];
    if (words.length && suffix) {
      words[words.length - 1].suffix += suffix;
      if (part.text.length === suffix.length) continue;
      words.push({text: part.text.slice(suffix.length), reading: "", suffix: ""});
    } else words.push({...part, suffix: ""});
  }
  return words;
}

// Only use this in study text. Answer buttons and exam prompts stay separate.
export default function WordSentence({ text, show = false, english = false }: {text: string; show?: boolean; english?: boolean}) {
  const { bahasa } = useBahasa();
  const parts = useMemo(() => groupPunctuation(text, english), [text, english]);
  const [active, setActive] = useState<Selection>();
  const card = useRef<HTMLSpanElement>(null);
  const id = useId();
  const selected = active && parts[active.index];
  const close = bahasa === "id" ? "Tutup" : bahasa === "en" ? "Close" : "關閉";
  const help = lookupHint(bahasa);

  useLayoutEffect(() => { setActive(undefined); }, [text, show, english]);
  useLayoutEffect(() => {
    if (!active || !card.current) return;
    const panel = card.current;
    // The lesson can scroll itself as feedback or an audio notice appears.
    const place = () => {
      const anchor = active.button.getBoundingClientRect();
      if (anchor.bottom < 0 || anchor.top > window.innerHeight) return setActive(undefined);
      const { width, height } = panel.getBoundingClientRect();
      const middle = anchor.left + anchor.width / 2;
      const left = Math.max(10, Math.min(middle - width / 2, document.documentElement.clientWidth - width - 10));
      const above = anchor.top >= height + 18;
      panel.style.left = left + "px";
      panel.style.top = (above ? anchor.top - height - 10 : anchor.bottom + 10) + "px";
      panel.style.setProperty("--pointer", Math.max(16, Math.min(width-16, middle-left)) + "px");
      panel.dataset.side = above ? "above" : "below";
    };
    place();
    window.addEventListener("scroll", place, true);
    return () => window.removeEventListener("scroll", place, true);
  }, [active, bahasa]);

  useEffect(() => {
    if (!active) return;
    const dismiss = () => setActive(undefined);
    const outside = (event: Event) => {
      const target = event.target as Node;
      if (!active.button.contains(target) && !card.current?.contains(target)) dismiss();
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      dismiss();
      active.button.focus({preventScroll:true});
    };
    document.addEventListener("pointerdown", outside, true);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", escape);
    window.addEventListener("resize", dismiss);
    return () => {
      document.removeEventListener("pointerdown", outside, true);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", escape);
      window.removeEventListener("resize", dismiss);
    };
  }, [active]);

  const language = english ? "en" : "zh-Hant";
  return <span className="word-sentence" lang={language} role="group" aria-label={help}>
    {parts.map((part, index) => !part.meaning ? part.text + part.suffix : <span key={index} className="word-unit">
      <button type="button" className="lookup-word" title={help}
        aria-expanded={active?.index === index} aria-describedby={active?.index === index ? id : undefined}
        onClick={event => setActive(active?.index === index ? undefined : {index, button:event.currentTarget})}>
        {english ? part.text : <Pinyin text={part.text} show={show} reading={part.reading} />}
      </button>{part.suffix}
    </span>)}
    {active && selected?.meaning && createPortal(
      <span className={english ? "word-gloss english-gloss" : "word-gloss"} ref={card} id={id} role="status">
        <span className="gloss-head">
          <strong lang={language}>{selected.text}</strong>
          {!english && show && <span lang="zh-Latn">{selected.reading}</span>}
          <button type="button" aria-label={close} onClick={() => {
            active.button.focus({preventScroll:true});
            setActive(undefined);
          }}>×</button>
        </span>
        {english ? <>
          {bahasa !== "zh" && <span lang="id">{selected.meaning[0]}</span>}
          {bahasa !== "id" && <span lang="zh-Hant">{selected.meaning[1]}</span>}
        </> : <span lang={bahasa === "id" ? "id" : "en"}>{selected.meaning[bahasa === "id" ? 0 : 1]}</span>}
      </span>, active.button.closest("dialog") ?? document.body
    )}
  </span>;
}

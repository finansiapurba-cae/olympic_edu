import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useBahasa } from "../i18n";
import { sentenceWords, type WordPart } from "../lib/wordLookup";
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
function groupPunctuation(text: string) {
  const words: Array<WordPart & {suffix: string}> = [];
  for (const part of sentenceWords(text)) {
    if (words.length && /^[，。！？、：」]$/.test(part.text)) words[words.length - 1].suffix += part.text;
    else words.push({...part, suffix: ""});
  }
  return words;
}

// Only use this in study text. Answer buttons and exam prompts stay plain Pinyin.
export default function WordSentence({ text, show }: {text: string; show: boolean}) {
  const { bahasa } = useBahasa();
  const parts = useMemo(() => groupPunctuation(text), [text]);
  const [active, setActive] = useState<Selection>();
  const card = useRef<HTMLSpanElement>(null);
  const id = useId();
  const selected = active && parts[active.index];
  const close = bahasa === "id" ? "Tutup" : bahasa === "en" ? "Close" : "關閉";
  const help = lookupHint(bahasa);

  useLayoutEffect(() => { setActive(undefined); }, [text, show]);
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

  return <span className="word-sentence" lang="zh-Hant" role="group" aria-label={help}>
    {parts.map((part, index) => <span key={index} className="word-unit">
      {part.meaning ? <button type="button" className="lookup-word" title={help}
        aria-expanded={active?.index === index} aria-describedby={active?.index === index ? id : undefined}
        onClick={event => setActive(active?.index === index ? undefined : {index, button:event.currentTarget})}>
        <Pinyin text={part.text} show={show} reading={part.reading} />
      </button> : part.text}{part.suffix}
    </span>)}
    {active && selected?.meaning && createPortal(
      <span className="word-gloss" ref={card} id={id} role="status">
        <span className="gloss-head">
          <strong lang="zh-Hant">{selected.text}</strong>
          {show && <span lang="zh-Latn">{selected.reading}</span>}
          <button type="button" aria-label={close} onClick={() => {
            active.button.focus({preventScroll:true});
            setActive(undefined);
          }}>×</button>
        </span>
        <span lang={bahasa === "id" ? "id" : "en"}>{selected.meaning[bahasa === "id" ? 0 : 1]}</span>
      </span>, active.button.closest("dialog") ?? document.body
    )}
  </span>;
}

import { useReadingPreference } from "./ReadingPreference";
import { isSains } from "../lib/mapel";
import { useEffect, useRef, useState } from "react";
import { meta } from "../data/bank";
import { useBahasa } from "../i18n";
import { arithmetic, labels, lookup, normalize, translate, wordHint } from "../lib/bibi";
import { mathTip, problemTip } from "../lib/bibiTips";
import { acak } from "../lib/util";
import type { Bahasa, Huruf, Soal } from "../types";
import type { BibiContext } from "./Bibi";
import BibiQuestion, { Explanation, Speak } from "./BibiQuestion";
import Ikon from "./Ikon";
import { Pinyin, PinyinSwitch } from "./Pinyin";

type Message = {
  user?: string;
  text?: string;
  phrase?: [string, string];
  reply?: [string, string];
  question?: Soal;
  pick?: Huruf;
  solution?: Soal;
};

/** The answer of a science question without its picture. */
const keyword = (q: Soal, lang: Bahasa) => q.teks[lang].pilihan[q.kunci].replace(/^\P{L}+/u, "");

type Action = "hint" | "practice" | "explain" | "example" | "talk";

const topics = Object.values(meta.kelas).flatMap(g => g.topik.map(t => t.nama))
  .sort((a,b) => b.en.length - a.en.length);

export default function BibiChat({ pool, words = [], lesson }: BibiContext) {
  const { bahasa } = useBahasa();
  const tr = translate(bahasa);
  const english = pool[0].mapel === "eng";
  const chinese = pool[0].mapel === "zh";
  const science = isSains(pool[0].mapel);
  const {shown: pinyin, toggle: togglePinyin} = useReadingPreference();
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<Message[]>([]);
  const area = useRef<HTMLDivElement>(null);
  const current = lesson?.question ?? pool[0];
  const active = history.find(m => m.question && !m.pick)?.question;
  const last = [...history].reverse().find(m => m.solution)?.solution;
  const focus = active ?? lesson?.question ?? last ?? current;
  const example = chinese ? current.kata ?? current.teks.en.pilihan[current.kunci] : "34 − 12";
  const help = lesson && !lesson.checked
    ? tr("Aku bisa kasih petunjuk. Coba jawab dulu, nanti kita bahas bareng!", "I can give a clue. Try the question first, then we can go through the answer.", "我可以給你提示。先試試看，答完再一起看解法。")
    : english ? tr("Coba kuis, lihat contoh, atau ketik frasa bahasa Inggris dari topik ini.",
      "Try a quiz, see an example or type an English phrase from this topic.",
      "試試小測驗、看看例句，或輸入這個主題的英文短語。")
    : chinese ? tr(`Ketik kata yang sudah terbuka, misalnya “${example}”, atau coba kuis.`,
      `Type an unlocked word like “${example}” in Chinese, pinyin, English or Indonesian. Or try a quiz.`,
      `輸入已解鎖的詞，例如「${example}」，也可以用拼音、英文或印尼文。還可以試試小測驗。`)
    : science ? tr(`Ketik kata seperti “${keyword(pool[0], bahasa)}”, minta petunjuk, atau coba kuis.`,
      `Type a word like “${keyword(pool[0], bahasa)}”, ask for a hint or try a quiz.`,
      `輸入「${keyword(pool[0], bahasa)}」這樣的詞、請我給提示，或試試小測驗。`)
    : tr("Ketik hitungan seperti 34 − 12, nama topik, atau coba kuis.", "Type a sum like 34 − 12, ask about a math topic, or try a quiz.", "試著輸入 34 − 12 這樣的算式，問數學主題，或來個小測驗。");
  const actions: Record<Action,string> = {
    hint: tr("Petunjuk","Give me a hint","給我提示"),
    practice: tr("Kuis","Quiz me","考考我"),
    explain: tr("Jelaskan","Explain it","解釋一下"),
    example: tr("Contoh","Show an example","舉個例子"),
    talk: tr("Ayo ngobrol","Let’s chat","聊聊天"),
  };
  const buttons: Action[] = lesson ? [lesson.checked ? "explain" : "hint", "example"] :
    active ? ["hint"] : chinese ? ["practice", "example", "talk"] : ["practice", "hint", "example"];
  const tip = (q: Soal) => q.mapel === "zh" ? wordHint(q, bahasa) : q.mapel === "eng"
    ? tr("Coba baca tiap pilihan keras-keras. Mana yang paling pas?", "Read each choice aloud. Which one fits the situation?", "把選項念出來，哪一個適合這個情境？")
    : problemTip(q, bahasa);
  const recent = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = area.current;
    if (box && recent.current) box.scrollTop = Math.min(box.scrollHeight, recent.current.offsetTop - 12);
  }, [history]);

  function answer(pick: Huruf) {
    if (!active) return;
    const good = pick === active.kunci;
    const reply = good ? tr("Benar!","Exactly!","答對了！") : tr("Coba lihat langkah ini, ya.","Here’s how to get there.","一起看看解法。");
    setHistory(prev => [...prev.map(m => m.question === active && !m.pick ? {...m,pick} : m),
      { user: pick, text: reply, solution: active }].slice(-24));
    setInput("");
  }

  function respond(user: string, action?: Action): Message {
    const query = normalize(user);
    const intent = action ?? (
      /^(?:quiz me|quiz|kuis|latihan|practice|next|another|考考我|再來一題|練習)$/.test(query) ? "practice" :
      /hint|clue|help|petunjuk|bantu|提示|幫我/.test(query) ? "hint" :
      /^(?:why|explain|explain it|how|kenapa|jelaskan|mengapa|為什麼|解釋一下)$/.test(query) ? "explain" :
      /^(?:example|contoh|舉例|例子)$/.test(query) ? "example" : undefined
    );
    if (intent === "hint") return { text: tip(focus) };
    if (intent === "explain" && !active && (lesson?.checked || last)) return { solution: lesson?.question ?? last };
    if (intent === "example" && !active) {
      if (chinese) {
        // The sentence to put in order is the answer itself.
        if (lesson && !lesson.checked && current.susunan) return { text: tip(current) };
        if (lesson && !lesson.checked) {
          return { text: tr("Yang pas di sini apa, ya?", "What would fit here?", "這裡可以填什麼？"),
            phrase: [current.teks.en.pembahasan[1].replace(example, "＿"), ""] };
        }
        return {solution:last ?? current};
      }
      const sample = pool.find(q => q.id !== focus.id && q.topik.en === focus.topik.en);
      return sample ? {question: sample, pick: sample.kunci, solution: sample} : {text:tip(focus)};
    }
    if (lesson && !lesson.checked) return { text: help + "\n" + tip(current) };
    if (intent === "practice" && !lesson && !active) {
      const q = acak(pool.filter(q => q.id !== last?.id))[0] ?? current;
      return {text: tr("Pilih jawaban atau ketik A–D.","Tap a choice or type A–D.","點選答案或輸入 A–D。"), question:q};
    }
    if (active) return { text: tr("Pilih A, B, C, atau D. ","Try A, B, C or D. ","試試看 A、B、C 或 D。") + tip(active) };
    if (chinese) {
      const question = lookup(user, words.length ? words : pool);
      if (intent === "talk" || /^(hi|hello|halo|你好|ni hao|nihao)$/.test(query)) {
        return { phrase: ["你好！你好嗎？", "nǐ hǎo nǐ hǎo ma"], solution: question,
          text: tr("Halo! Apa kabar? Coba balas", "Hello! How are you? Try replying", "可以回答"), reply: ["我很好。", "wǒ hěn hǎo"] };
      }
      if (/^(我很好|wo hen hao|很好|hen hao|我很好你呢)$/.test(query)) {
        return { phrase: ["我也很好，謝謝！", "wǒ yě hěn hǎo xiè xie"], text: tr("Aku juga baik, terima kasih!", "I’m well too, thank you!", "我也很好，謝謝！") };
      }
      if (/^(謝謝|xie xie|xiexie|thank you|thanks|terima kasih)$/.test(query)) {
        return { phrase: ["不客氣！", "bú kè qì"], solution: question, text: tr("Sama-sama!", "You’re welcome!", "可以這樣回答。") };
      }
      if (/^(再見|zai jian|zaijian|bye|goodbye)$/.test(query)) {
        return { phrase: ["明天見！", "míng tiān jiàn"], solution: question, text: tr("Sampai besok!", "See you tomorrow!", "明天再聊。") };
      }
      if (question) return {solution:question};
    } else if (english) {
      const match = pool.find(q => normalize(q.teks.en.pilihan[q.kunci]) === query);
      if (match) return {question: match, pick: match.kunci, solution: match};
      if (/^(hello|hi|hey)$/.test(query)) return {text:"Hello! How are you today?"};
    } else if (science) {
      // The longest matching term wins, so "red blood cells" is not read as "cell".
      const match = pool.flatMap(q => (["id","en","zh"] as const).map(l => ({q, name: normalize(keyword(q, l))})))
        .filter(({name}) => name && ` ${query} `.includes(/\p{Script=Han}/u.test(name) ? name : ` ${name} `))
        .sort((a,b) => b.name.length - a.name.length)[0];
      if (match) return {text: match.q.teks[bahasa].pembahasan[0]};
    } else {
      const sum = arithmetic(user, bahasa);
      if (sum) return {text:sum};
      const simple = [
        [/\b(add|plus|tambah)\b|加法/, "Addition"],
        [/\b(subtract|minus|kurang)\b|減法/, "Subtraction"],
        [/\b(multiply|times|kali)\b|乘法/, "Multiplication"],
        [/\b(divide|bagi)\b|除法/, "Division"],
        [/\b(fraction|pecahan)\b|分數/, "Fractions"],
      ] as const;
      const simpleTopic = simple.find(([pattern]) => pattern.test(query));
      const topic = topics.find(t =>
        Object.values(t).some(name => query.includes(normalize(name))));
      if (topic || simpleTopic) return {text:mathTip(topic?.en ?? simpleTopic![1], bahasa)};
    }
    if (intent === "explain" || /^(hi|hello|halo|你好|help)$/.test(query)) return {text:tip(focus)};
    return {text:tr("Hmm, aku belum paham. ", "I didn’t recognize that yet. ", "我還沒看懂。") + help};
  }
  function send(raw: string, action?: Action) {
    const user = raw.trim();
    if (!user) return;
    if (active && !action) {
      const pick = labels.find(h => user.toUpperCase() === h || user === active.teks[bahasa].pilihan[h]);
      if (pick) return answer(pick);
    }
    const reply = respond(user, action);
    setHistory(prev => [...prev, {user,...reply}].slice(-24));
    setInput("");
  }
  return <>
    <div className="bee-chat-tools">
      <small>{tr("Bot belajar lokal","On-device study bot","裝置上的學習機器人")}</small>
      {chinese && <PinyinSwitch active={pinyin} toggle={togglePinyin} />}
      <button type="button" className="bee-link" onClick={() => {setHistory([]); setInput(""); window.speechSynthesis?.cancel();}}>
        {tr("Hapus","Clear","清除")}
      </button>
    </div>
    <div ref={area} className="bee-scroll bee-chat" role="log" aria-label={tr("Obrolan","Chat","對話")}>
      <div className="bee-bubble">
        <strong>{tr("Hai, aku Bibi!", "Hi, I’m Bibi!", "嗨，我是 Bibi！")}</strong>
        <p>{lesson?.checked ? tr("Mau membahas jawabanmu?", "Let’s go over your answer.", "一起看看你的答案吧。") : help}</p>
      </div>
      {history.map((m,n) => <div key={n} ref={n === history.length - 1 ? recent : undefined}>
        <p className="bee-user">{m.user}</p>
        <div className="bee-bubble">
          {m.phrase && <div className="bee-phrase">
            <Pinyin text={m.phrase[0]} reading={m.phrase[1] || undefined} show={pinyin} /> <Speak text={m.phrase[0]} />
          </div>}
          {m.text && <p>{m.text}</p>}
          {m.reply && <button type="button" className="bee-reply" onClick={() => send(m.reply![0])}>
            <Pinyin text={m.reply[0]} reading={m.reply[1]} show={pinyin} /><Ikon nama="maju" />
          </button>}
          {m.question && <BibiQuestion q={m.question} pick={m.pick} pinyin={pinyin} choose={answer} />}
          {m.solution && <Explanation q={m.solution} pinyin={pinyin} />}
        </div>
      </div>)}
    </div>
    <div className="bee-foot">
      <div className="bee-chips">
        {buttons.map(action => <button type="button" key={action} onClick={() => send(actions[action], action)}>{actions[action]}</button>)}
      </div>
      <form onSubmit={e => {e.preventDefault(); send(input);}}>
        <input aria-label={tr("Pesan untuk Bibi","Message Bibi","傳訊息給 Bibi")} maxLength={150}
          value={input} onChange={e => setInput(e.target.value)}
          placeholder={active ? "A / B / C / D" : tr("Tanya Bibi…","Ask Bibi…","問問 Bibi…")} autoComplete="off" />
        <button type="submit" disabled={!input.trim()} aria-label={tr("Kirim","Send","送出")}><Ikon nama="maju" tebal={3} /></button>
      </form>
    </div>
  </>;
}

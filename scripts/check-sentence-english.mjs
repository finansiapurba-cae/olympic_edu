import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";

const vite = await createServer({server:{middlewareMode:true, hmr:false, watch:null},
  optimizeDeps:{noDiscovery:true, include:[]}, appType:"custom"});
try {
  const load = path => vite.ssrLoadModule("/src/"+path);
  const { mandarin } = await load("data/bank/mandarin.ts");
  const { acakPilihan } = await load("lib/permainan.ts");
  const { PenyediaBahasa } = await load("i18n.tsx");
  const { ReadingProvider } = await load("components/ReadingPreference.tsx");
  const { default: English, hasSentenceGap } = await load("components/SentenceEnglish.tsx");
  const all = [];
  for (let grade=1; grade<=6; grade++) {
    const translations = JSON.parse(readFileSync("src/data/bank/translation"+grade+".json","utf8"));
    const bank = mandarin(grade);
    const gaps = bank.filter(hasSentenceGap);
    const prompts = gaps.map(q => q.teks.en.pertanyaan.split("\n")[1]);
    assert.deepEqual(Object.keys(translations).sort(), [...prompts].sort(), "Grade "+grade);
    for (const q of gaps) {
      const prompt = q.teks.en.pertanyaan.split("\n")[1];
      assert.equal(q.englishSentence,translations[prompt],q.id);
      assert.match(q.englishSentence,/^[^{}]*\{[^{}]+\}[^{}]*$/,q.id);
      assert.equal(prompt.replace("＿",q.kata),q.teks.en.pembahasan[1],q.id);
    }
    for (const q of bank) {
      assert(q.englishSentence?.trim(),q.id);
      assert(!/[＿_\p{Script=Han}]/u.test(q.englishSentence), q.id);
      const shuffled = acakPilihan(q, () => 0.1).soal;
      assert.equal(shuffled.englishSentence,q.englishSentence);
      all.push(shuffled);
    }
  }
  const bear = all.find(q=>q.id==="C1-D003");
  for (const [pathname,label] of [["/en/","English translation"],["/","Terjemahan Inggris"],["/zh-hant/","英文翻譯"]]) {
    globalThis.window = {location:{pathname}};
    const render = (q,answered) => renderToStaticMarkup(h(PenyediaBahasa,null,h(ReadingProvider,null,h(English,{q,answered}))));
    globalThis.localStorage = {getItem:()=>null};
    const off = render(bear,false);
    assert(off.includes(label) && off.includes('aria-pressed="false"') && !off.includes("Little Bear"));
    globalThis.localStorage = {getItem:key=>key==="oe-mandarin-english" ? "yes" : null};
    for (const q of all) {
      const before = render(q,false);
      if (hasSentenceGap(q)) {
        assert(before.includes("sentence-blank") && !before.includes("<mark>"),q.id);
        const hidden = render({...q,englishSentence:q.englishSentence.replace(/\{[^{}]+\}/, "{HIDDEN}")},false);
        assert.equal(hidden,before,q.id+" leaked a missing word");
      } else assert.equal(before,"",q.id+" gave a clue before grading");
      const after = render(q,true);
      assert(after.includes(label) && !/[{}]/.test(after) && !after.includes("sentence-blank"),q.id);
    }
    assert(render(bear,false).includes("Little Bear") && !render(bear,false).includes("Good night"));
    assert(render(bear,true).includes("<mark>Good night</mark>"));
    assert.equal(render({...bear,mapel:"eng"},true),"");
  }
  console.log("Checked "+all.filter(hasSentenceGap).length+" English gaps and "+all.length+" examples in three interface languages.");
} finally { await vite.close(); }

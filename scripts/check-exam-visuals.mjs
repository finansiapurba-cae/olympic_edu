import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";

const vite=await createServer({
  server:{ middlewareMode:true, hmr:false, watch:null },
  optimizeDeps:{ noDiscovery:true, include:[] }, appType:"custom",
});
try {
  const load=path=>vite.ssrLoadModule("/src/"+path);
  const {englishTests}=await load("data/englishTests.ts");
  const {tocflTests}=await load("lib/papers.ts");
  const {englishTopics}=await load("data/englishSets.ts");
  const {bandATopics}=await load("data/bandASets.ts");
  const {EnglishVisual,MandarinVisual}=await load("components/ExamVisual.tsx");
  const {PenyediaBahasa}=await load("i18n.tsx");
  const {symbol}=await load("components/Picture.tsx");
  const english=Object.values(englishTests).flat(2).flatMap(t=>t.items);
  const mandarin=tocflTests.flatMap(t=>[...t.mini,...t.listening,...t.reading]);
  const practice=topics=>topics.flatMap(t=>t.sets.flatMap(s=>s.items));
  const enPractice=practice(Object.values(englishTopics).flat()),zhPractice=practice(bandATopics);
  for(const q of enPractice)assert(english.includes(q),"Standalone English practice question needs checking");
  for(const q of zhPractice)assert(mandarin.includes(q),"Standalone Band A practice question needs checking");

  // Each source is reused in practice, mini tests and full exams. Check the
  // actual files behind every image and picture option, including sequences.
  const sprite=readFileSync("src/scene-art.svg","utf8"), ids=new Set();
  const symbols=new Set([...sprite.matchAll(/<symbol id="(.*?)"/g)].map(m=>m[1]));
  for(const q of mandarin)for(const source of [q.image??"",...q.choices]) {
    for(const glyph of source.match(symbol)??[]) {
      const id=[...glyph.replace(/\uFE0F/g,"")].map(c=>c.codePointAt(0).toString(16)).join("-");
      ids.add(id);
      assert(symbols.has('p'+id),"Missing picture "+glyph);
    }
  }
  const hidden=["audio","tip","answers","choices","answer","clue"];
  const visible=q=>new Proxy(q,{get(item,k){
    if(hidden.includes(k))throw Error("Visual accessed hidden field "+k);
    return item[k];
  }});
  for(const [lang,path] of [["id","/"],["zh-Hant","/zh-hant/"],["en","/en/"]]){
    globalThis.window={location:{pathname:path}};
    const render=(component,q)=>{
      const markup=renderToStaticMarkup(h(PenyediaBahasa,null,
        h(component,{item:visible(q),listening:!!q.audio})));
      assert(markup.includes('lang="'+lang+'"')&&markup.includes('<svg')&&markup.includes('<figcaption>'));
      assert(!/NaN|undefined|Infinity|\[object Object\]/.test(markup));
      return markup;
    };
    for(const q of english){
      const markup=render(EnglishVisual,q);
      if(q.group.startsWith("Complete the words")){
        const letters=q.passage.split("("+q.prompt.match(/\d+/)[0]+")")[1].trim().split(/\s/)[0];
        assert.equal(markup.match(/data-empty="true"/g)?.length,letters.match(/_/g).length);
      }
      if(q.chart)assert.equal(markup.match(/width:/g)?.length,(q.chart.length-1)*(q.chart[0].length-1));
    }
    for(const q of mandarin){
      const markup=render(MandarinVisual,q);
      if(q.part===7||q.part===8)assert(markup.includes("exam-cloze"));
      if(q.part===8)assert(markup.includes(q.text.split("\n").pop().replace(/＿/g,"")));
    }
  }
  console.log("Exam visuals checked in three languages:",english.length,"English,",mandarin.length,"TOCFL,",enPractice.length+zhPractice.length,"topic placements,",ids.size,"picture assets.");
}finally{delete globalThis.window;await vite.close();}

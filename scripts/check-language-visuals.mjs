// Actual front-end rendering, in each language. Poison answer keys while a clue is visible.
import assert from "node:assert/strict";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { createServer } from "vite";
const vite=await createServer({server:{middlewareMode:true,hmr:false,watch:null},optimizeDeps:{noDiscovery:true,include:[]},appType:"custom"});
try {
  const load=path=>vite.ssrLoadModule("/src/"+path);
  const {muatSoal}=await load("data/bank/index.ts");
  const {default:Visual}=await load("components/QuestionVisual.tsx");
  const {PenyediaBahasa}=await load("i18n.tsx");
  const sprite=readFileSync("src/scene-art.svg","utf8");
  const symbols=new Set([...sprite.matchAll(/<symbol id="(.*?)"/g)].map(m=>m[1]));
  const all=[];
  for (let g=1;g<=6;g++) for(const m of ["eng","zh","fis","bio","kim"]) all.push(...await muatSoal(g,m));
  let added=0,checks=0;
  for(const [lang,path] of [["en","/en/"],["id","/"],["zh","/zh-hant/"]]) {
    globalThis.window={location:{pathname:path}};
    const render=(q,revealed)=>renderToStaticMarkup(h(PenyediaBahasa,null,h(Visual,{soal:q,revealed})));
    for(const q of all) {
      const tag=q.id+" "+lang;
      if(lang==="en"&&!q.visual&&!q.teks[lang].visual) added++;
      const before=render({...q,get kunci(){throw Error("Unexpected answer access "+tag);}},false);
      const after=render(q,true);
      for (const html of [before,after]) {
        assert.match(html,/class="(picture-board|oe-circuit)|<figure/,tag);
        assert.doesNotMatch(html,/NaN|undefined|Infinity|\[object Object\]|class="(?:scene-chip|place-tiles)"(?: lang="en")?><\/|class="scene-stage"><\//,tag);
        for(const [,id] of html.matchAll(/<use [^>]*#(p[0-9a-f-]+)"/g)) assert(symbols.has(id),tag+" missing "+id);
      }
      if (q.mapel==="eng" && q.teks.en.pertanyaan.startsWith("Listen")) {
        assert(!before.includes(">"+q.suara+"<")&&!before.includes("scene-item found"),tag);
        assert.equal(before.match(/<use /g)?.length,4,tag);
        assert(after.includes("scene-item found"),tag);
      }
      if(q.id==="E3-079") {
        assert(q.teks[lang].pertanyaan.includes("Rina ___ a big house."));
        assert.equal(q.teks[lang].pilihan[q.kunci],"has");
      }
      checks++;
    }
  }
  assert.equal(all.length,2075);
  assert.equal(added,1600);
  console.log(checks+" English, Mandarin and science checks across 3 languages, before/after marking. "+added+" newly illustrated questions.");
} finally {await vite.close();}

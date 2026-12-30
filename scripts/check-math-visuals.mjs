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
  const load = path => vite.ssrLoadModule("/src/"+path);
  const {muatSoal} = await load("data/bank/index.ts");
  const bank=[];
  for(let grade=1;grade<=6;grade++) bank.push(...await muatSoal(grade));
  const packets=JSON.parse(readFileSync("src/data/bank/paket.json")).flatMap(p=>p.soal);
  const all=bank.concat(packets);
  const {default:Visual}=await load("components/QuestionVisual.tsx");
  const sprite=readFileSync("src/scene-art.svg","utf8");
  const symbols=new Set([...sprite.matchAll(/<symbol id="(.*?)"/g)].map(m=>m[1]));
  const {PenyediaBahasa}=await load("i18n.tsx");
  const topics=new Set();
  let added=0, frogs=0;
  const errors=[];
  const original=console.error;
  console.error=(...parts)=>{if(errors.length<5)errors.push(parts.join(" "));};
  try {
    for (const [language,path] of [["id","/"],["zh","/zh-hant/"],["en","/en/"]]) {
      globalThis.window = {location:{pathname:path}};
      const render=element => renderToStaticMarkup(h(PenyediaBahasa,null,element));
      for(const q of all) {
        const specs=q.teks[language].visual??q.visual;
        const id=q.id+" "+language;
        // A hidden key or working must never be consulted while building a fresh diagram.
        const before={...q,get kunci(){throw Error("Leaked answer key "+id);}};
        const markup=render(h(Visual,{soal:before,revealed:false}));
        if(specs?.j==="hitung") {
          const size=specs.grup.reduce((n,g)=>n+g.n,0);
          assert.equal(markup.match(/aria-pressed="false"/g)?.length,size,id);
          assert.equal(markup.match(/class="scene-icon"/g)?.length,size,id);
          for(const [,icon] of markup.matchAll(/#(p[0-9a-f-]+)"/g))assert(symbols.has(icon),id+" missing "+icon);
        }
        assert(markup.includes("<figure") && markup.includes("</figcaption>"), id);
        assert(!/NaN|undefined|Infinity|\[object Object\]|°°/.test(markup),id);
        if(!specs) {
          if(language==="en") {
            added++; topics.add(q.topik.en);
            if(q.topik.en==="Frog jumps") {
              frogs++;
              assert(markup.includes("Hop +") && markup.includes("→") && markup.includes("?"),id);
            }
          }
          assert(!markup.includes("<figcaption>"+q.topik[language]+"</figcaption>"),"Unhandled topic "+id);
          const solution=render(h(Visual,{soal:q,revealed:true}));
          assert(solution.includes(q.teks[language].pilihan[q.kunci]),id);
          assert(!/NaN|undefined|Infinity|\[object Object\]|°°/.test(solution),id);
        }
      }
    }
  } finally { console.error=original; delete globalThis.window; }
  assert.deepEqual(errors,[]);
  assert.equal(frogs,60);
  assert(added>0);
  console.log("Math diagrams checked in three languages:",bank.length,"map,",packets.length,"competition,",added,"new across",topics.size,"topics.");
} finally {
  await vite.close();
}

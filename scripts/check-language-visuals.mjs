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
  const {symbol}=await load("components/Picture.tsx");
  const sprite=readFileSync("src/scene-art.svg","utf8");
  const symbols=new Set([...sprite.matchAll(/<symbol id="(.*?)"/g)].map(m=>m[1]));
  const all=[];
  for (let g=1;g<=6;g++) for(const m of ["eng","zh","fis","bio","kim"]) all.push(...await muatSoal(g,m));
  // A pre-answer illustration can use the printed prompt and, for the tile
  // game, the already placed first word. Nothing else is needed.
  function unseen(q,tag) {
    const blocked=()=>{throw Error("Unexpected answer access "+tag);};
    const copy={...q,get kunci(){return blocked();}};
    if(q.mapel!=="zh")return copy;
    for(const field of ["kata","suara"])Object.defineProperty(copy,field,{get:blocked});
    copy.teks=Object.fromEntries(Object.entries(q.teks).map(([lang,t])=>[lang,{
      ...t,get pilihan(){return blocked();},get pembahasan(){return blocked();}
    }]));
    if(q.susunan)copy.susunan=new Proxy(q.susunan,{get(tiles,k){
      return k==="length"||k==="0"?tiles[k]:blocked();
    }});
    return copy;
  }
  let added=0,checks=0;
  const patterns={};
  for(const [lang,path] of [["en","/en/"],["id","/"],["zh","/zh-hant/"]]) {
    globalThis.window={location:{pathname:path}};
    const render=(q,revealed)=>renderToStaticMarkup(h(PenyediaBahasa,null,h(Visual,{soal:q,revealed})));
    const toneBoards=new Set();
    for(const q of all) {
      const tag=q.id+" "+lang;
      if(lang==="en"&&!q.visual&&!q.teks[lang].visual) added++;
      const before=render(unseen(q,tag),false);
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
      if(q.mapel==="eng" && before.includes('data-clue="calendar"')){
        const strip=before.split('class="picture-calendar"')[1].split("</div>")[0];
        const slots=[...strip.matchAll(/<span[^>]*>([^<]+)<\/span>/g)].map(match=>match[1]);
        const target=slots.indexOf("?");
        assert(target>=0,tag);
        assert.equal(new Set(slots).size,slots.length,tag+" ambiguous calendar labels");
        if(q.topik.en==="Ordinal numbers"){
          assert.equal(target+1,Number(q.teks.en.pertanyaan.match(/\d+/)[0]),tag);
          slots.forEach((slot,i)=>assert.equal(slot,i===target?"?":String(i+1),tag));
        }else{
          const names=slots.length===7?"Monday Tuesday Wednesday Thursday Friday Saturday Sunday":
            "January February March April May June July August September October November December";
          assert.equal(names.split(" ")[target],q.teks.en.pilihan[q.kunci],tag);
        }
      }
      if(q.mapel==="zh"){
        const pattern=q.pola??"base";
        if(lang==="en")patterns[pattern]=(patterns[pattern]??0)+1;
        const line=q.teks[lang].pertanyaan.split("\n").pop();
        if(pattern==="dengar"){
          assert.match(before,/data-clue="tones"/,tag);
          assert.equal((before.match(/<svg /g)??[]).length,5,tag);
          toneBoards.add(before.replace(q.id,""));
        }
        if(pattern==="baca"){
          assert.match(before,/data-clue="characters"/,tag);
          assert.equal(before.match(/class="mandarin-square"/g)?.length,[...line].length,tag);
          assert(!before.includes("<use "),tag);
        }
        if(pattern==="susun"){
          assert.match(before,/data-clue="sentence"/,tag);
          assert.equal(before.match(/class="scene-chip gap"/g)?.length,q.susunan.length-1,tag);
          assert(before.includes(">"+q.susunan[0]+"<"),tag);
          assert(!after.includes("scene-chip gap"),tag);
          assert.equal(after.match(/class="scene-chip"/g)?.length,q.susunan.length,tag);
        }
        if(pattern==="gambar"){
          const expected=line.match(symbol);
          assert(expected?.length,tag);
          for(const html of [before,after]){
            assert.equal(html.match(/<use /g)?.length,expected.length,tag);
            for(const pic of expected)assert(html.includes(">"+pic+"<"),tag);
          }
        }
        if(pattern==="dialog" || (pattern==="base" && lang==="zh" && q.suaraAkhir)){
          assert.match(before,/data-clue="cloze"/,tag);
          assert.match(before,/class="scene-chip gap">\?<\/span>/,tag);
          const turns=line.split("」「").length;
          assert.equal(before.match(/class="mandarin-speech"/g)?.length,turns,tag);
          for(const [,word] of before.matchAll(/<b>([^<]+)<\/b>/g))assert(line.includes(word),tag);
        }
        if(pattern==="dengar"||pattern==="baca"||pattern==="dialog")assert.match(after,/data-clue="scene"/,tag);
      }
      if(q.id==="E3-079") {
        assert(q.teks[lang].pertanyaan.includes("Rina ___ a big house."));
        assert.equal(q.teks[lang].pilihan[q.kunci],"has");
      }
      checks++;
    }
    assert.equal(toneBoards.size,1,"Listening diagrams cannot vary with the hidden recording");
  }
  assert.deepEqual(patterns,{base:660,dialog:330,baca:330,dengar:330,susun:330,gambar:173});
  assert.equal(all.length,3568);
  assert.equal(added,3093);
  console.log(checks+" English, Mandarin and science checks across 3 languages, before/after marking. "+added+" newly illustrated questions.");
} finally {await vite.close();}

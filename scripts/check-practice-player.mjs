// Component test with in-memory progress. No account, backend, or production access.
import { createRequire } from "node:module";
import assert from "node:assert/strict";
import { build, preview } from "vite";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import react from "@vitejs/plugin-react";
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH || "playwright-core");
const fixture = `<html><head><meta name="viewport" content="width=device-width, initial-scale=1"></head>
<body><div id="root"></div><script type="module">
import {createElement as h, useState, StrictMode} from "react";
import {createRoot} from "react-dom/client";
import "katex/dist/katex.min.css";
import "@fontsource-variable/nunito";
import "/src/index.css";
import {PenyediaBahasa} from "/src/i18n.tsx";
import {ReadingProvider} from "/src/components/ReadingPreference.tsx";
import MathPractice from "/src/pages/Beranda.tsx";
import Latihan from "/src/pages/Latihan.tsx";
import {progresBaru} from "/src/lib/progres.ts";
const noop = () => {};
function Harness(){
  const [progress,update]=useState(()=>progresBaru("Test"));
  const [grade,setGrade]=useState(1);
  const [settings,select]=useState({kelas:1,tingkat:"campuran",mode:"latihan",durasiMenit:20});
  const [turn,setTurn]=useState(0);
  const start=s=>{select(s);setTurn(x=>x+1);};
  return turn ? h(Latihan,{key:turn,progres:progress,ubah:update,pengaturan:settings,
    onPengaturan:start,onUlang:()=>start(settings),keBeranda:()=>setTurn(0),keStatistik:noop})
    : h(MathPractice,{kelas:grade,sets:true,trial:false,progres:progress,awal:settings,onMulai:start,onGrade:setGrade});
}
createRoot(document.getElementById("root")).render(h(StrictMode,null,h(PenyediaBahasa,null,h(ReadingProvider,null,h(Harness)))));
</script></body></html>`;
// Build the isolated page once. A dev server can reload while Vite optimizes a lazy module.
const outDir = await mkdtemp(join(tmpdir(),"oe-practice-"));
let browser,server;
try {
  await build({configFile:false, publicDir:false, logLevel:"warn", plugins:[react(),{
    name:"practice-player", transformIndexHtml:{order:"pre", handler:()=>fixture}
  }],build:{outDir,emptyOutDir:false}});
  server=await preview({configFile:false,build:{outDir},preview:{host:"127.0.0.1",port:0}});
  browser=await chromium.launch({...(process.env.CHROME_PATH ? {executablePath:process.env.CHROME_PATH} : {channel:"chrome"}),args:["--mute-audio"]});
  const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:"reduce"});
  const errors=[];
  page.setDefaultTimeout(9000);
  page.on("pageerror",error=>{errors.push(error.message);console.error(error.message)});
  const loc=s=>page.locator(s);
  const button=name=>page.getByRole("button",{name,exact:true});
  const question=async id=>loc('[data-question-visual="'+id+'"]').waitFor();
  const answer=async i=>{
    await page.getByRole("radio").nth(i).click();
    await button("Check Answer").click();
    await button("Next Question").click();
  };
  await page.goto("http://127.0.0.1:"+server.httpServer.address().port+"/en/");
  await loc('.ps-categories [data-category="standar"]').click();
  await loc(".ps-detail .ps-quick").click();
  await question("standar-1-01");
  assert.equal(await loc(".ps-progress span").count(),5);
  await button("Ask Bibi").click();
  await button("Give me a hint").click();
  await loc(".bee-bubble").nth(1).waitFor();
  assert((await loc(".bee-bubble").nth(1).innerText()).length > 15);
  await page.keyboard.press("Escape");
  await loc(".practice-tools-toggle").click();
  await loc(".practice-tools-board").click();
  const strokes = loc(".practice-tools-board path");
  assert.equal(await strokes.count(),1);
  await loc(".practice-tools-clear").click();
  assert.equal(await strokes.count(),0);
  await loc(".practice-tools-undo").click();
  assert.equal(await strokes.count(),1);
  await loc(".practice-tools-notes").fill("5+4");
  await loc(".practice-tools-toggle").click();
  await loc(".practice-tools-toggle").click();
  assert.equal(await loc(".practice-tools-notes").inputValue(),"5+4");
  assert.equal(await strokes.count(),1);
  await loc(".practice-tools-toggle").click();
  await button("Type answer").click();
  const field=loc('input[inputmode="numeric"]');
  await field.fill("9");
  await field.press("Enter");
  await loc(".ps-progress [data-state=correct]").waitFor();
  await button("Next Question").click();
  await question("standar-1-02");
  assert.equal(await loc(".practice-tools-notes").inputValue(),"");
  await answer(1);
  await answer(3);
  await answer(2);
  await answer(0);
  await page.getByText("Round complete!",{exact:true}).waitFor();
  await loc(".ps-review").click();
  await question("standar-1-02");
  assert(await button("Skip question").isDisabled());
  await answer(0);
  await button("Back to math practice").click();
  assert.equal(await loc(".ps-active .ps-meter").innerText(),"5/12");
  assert.equal(await loc(".ps-retry").count(),0);
  await loc(".ps-detail .ps-quick").click();
  await question("standar-1-06");
  await button("Skip question").click();
  await question("standar-1-07");
  await answer(0);
  await button("Finish").click();
  await button("Back to math practice").click();
  assert.equal(await loc(".ps-active .ps-meter").innerText(),"6/12");
  await loc(".ps-detail .ps-all").click();
  await question("standar-1-06");
  await button("Finish").click();
  await button("Back to math practice").click();
  await loc('[data-path="osn"]').click();
  await loc(".ps-topics button").nth(1).click();
  const selected=(await loc(".ps-topics [aria-pressed=true]").innerText()).split(" · ")[0];
  await loc(".ps-filter .ps-all").click();
  await loc("[data-question-visual]").waitFor();
  assert((await loc("main").innerText()).includes(selected));
  await button("Finish").click();
  await button("Back to math practice").click();
  assert((await loc(".ps-topics [aria-pressed=true]").innerText()).startsWith(selected));
  assert.deepEqual(errors,[]);
  console.log("PASS Bibi, scratchpad, typing, scoring, round, correction, resume, skipped question and OSN topic.");
} finally {
  await browser?.close();
  if(server) await new Promise(resolve => server.httpServer.close(resolve));
  await rm(outDir,{recursive:true, force:true});
}

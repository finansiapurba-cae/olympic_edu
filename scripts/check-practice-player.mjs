// Component test with in-memory progress. No account, backend, or production access.
import { createRequire } from "node:module";
import assert from "node:assert/strict";
import { build, preview } from "vite";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import react from "@vitejs/plugin-react";
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH || "playwright-core");
const olympiad = createRequire(import.meta.url)("../src/data/bank/paket.json").find(p => p.id === "osd-2025-1");
const grade4 = olympiad.soal.filter(q => q.kelas === 4);
const grade5 = olympiad.soal.filter(q => q.kelas === 5);
const correctChoice = q => "ABCD".indexOf(q.kunci);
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
  const changeGrade=async grade=>{
    const bank=loc('[data-path="bank"]');
    await bank.click();
    const pick=loc(".ps-grades button").nth(grade-1);
    await pick.click();
    assert.equal(await pick.getAttribute("aria-pressed"),"true");
    await bank.click();
  };
  const meter=async (id,n,total)=>{
    const pack=loc('[data-pack="'+id+'"]');
    await pack.locator(".ps-pick").click();
    assert.equal(await pack.locator(".ps-meter").innerText(),n+"/"+total);
  };
  const answer=async i=>{
    await page.getByRole("radio").nth(i).click();
    await button("Check Answer").click();
    await button("Next Question").click();
  };
  await page.goto("http://127.0.0.1:"+server.httpServer.address().port+"/en/");
  await loc('.ps-categories [data-category="standar"]').click();
  await meter("standar-1",0,4);
  assert.equal(await loc(".ps-detail .ps-quick").count(),0);
  await loc(".ps-detail .ps-all").click();
  await question("standar-1-01");
  assert.equal(await page.getByRole("progressbar").getAttribute("aria-valuemax"),"4");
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
  await page.getByText("Correct! Great job.",{exact:true}).waitFor();
  assert.equal(await page.getByRole("progressbar").getAttribute("aria-valuenow"),"1");
  await button("Next Question").click();
  await question("standar-1-02");
  assert.equal(await loc(".practice-tools-notes").inputValue(),"");
  await answer(1);
  await question("standar-1-03");
  await answer(3);
  await question("standar-1-04");
  await answer(2);
  await page.getByText("Question set finished",{exact:true}).waitFor();
  await loc(".ps-review").click();
  await question("standar-1-02");
  assert(await button("Skip question").isDisabled());
  await answer(0);
  await button("Back to math practice").click();
  await meter("standar-1",4,4);
  assert.equal(await loc(".ps-retry").count(),0);

  // Keep one mistake in each of two grades of the same source set.
  // A five-question round must follow the original order within Grade 4.
  await changeGrade(4);
  await loc('.ps-categories [data-category="indonesia"]').click();
  await meter(olympiad.id,0,grade4.length);
  await loc(".ps-detail .ps-quick").click();
  for (const [i,q] of grade4.slice(0,5).entries()) {
    await question(q.id);
    assert.equal(await loc(".ps-progress span").count(),5);
    assert.equal(await loc(".ps-progress [data-state=missed]").count(),i ? 1 : 0);
    assert.equal(await loc(".ps-progress [data-state=correct]").count(),Math.max(0,i-1));
    await answer(i ? correctChoice(q) : (correctChoice(q)+1)%4);
  }
  await page.getByText("Round complete!",{exact:true}).waitFor();
  await button("Back to math practice").click();
  await meter(olympiad.id,5,grade4.length);
  assert.equal(await loc(".ps-detail .ps-retry").count(),1);

  await changeGrade(5);
  await meter(olympiad.id,0,grade5.length);
  assert.equal(await loc(".ps-detail .ps-retry").count(),0);
  await loc(".ps-detail .ps-all").click();
  await question(grade5[0].id);
  await button("Skip question").click();
  await question(grade5[1].id);
  await answer((correctChoice(grade5[1])+1)%4);
  await button("Finish").click();
  await button("Back to math practice").click();
  await meter(olympiad.id,1,grade5.length);
  await loc(".ps-detail .ps-all").click();
  await question(grade5[0].id);
  await button("Finish").click();
  await button("Back to math practice").click();

  for (const [grade,questions,count,miss] of [[4,grade4,5,grade4[0]],[5,grade5,1,grade5[1]]]) {
    await changeGrade(grade);
    await meter(olympiad.id,count,questions.length);
    await loc(".ps-detail .ps-retry").click();
    await question(miss.id);
    assert(await button("Skip question").isDisabled());
    assert.equal(await page.getByRole("progressbar").getAttribute("aria-valuemax"),"1");
    await answer(correctChoice(miss));
    await button("Back to math practice").click();
    await meter(olympiad.id,count,questions.length);
    assert.equal(await loc(".ps-detail .ps-retry").count(),0);
  }
  await changeGrade(1);
  await loc('[data-path="osn"]').click();
  await loc(".ps-topics button").nth(1).click();
  const selected=(await loc(".ps-topics [aria-pressed=true]").innerText()).split(" · ")[0];
  await loc(".ps-filter .ps-all").click();
  await loc("[data-question-visual]").waitFor();
  assert((await loc("main").innerText()).includes(selected));
  await button("Finish").click();
  await button("Back to math practice").click();
  assert((await loc(".ps-topics [aria-pressed=true]").innerText()).startsWith(selected));
  const timo = createRequire(import.meta.url)("../src/data/bank/timo.json");
  for (const [id,items] of Object.entries(timo)) {
    await changeGrade(items[0].kelas);
    await loc('.ps-categories [data-category="internasional"]').click();
    await meter(id,0,items.length);
    await loc(".ps-detail .ps-all").click();
    await question(items[0].id);
    const source = loc("cite.timo-source:has(+ .question-heading)");
    assert.equal(await source.getAttribute("data-source"),id);
    assert.equal(await source.getAttribute("data-number"),"1");
    assert.match(await source.innerText(),/Adapted from TIMO/);
    const tile=loc(".timo-row button").first();
    await tile.click();
    assert.equal(await tile.getAttribute("aria-pressed"),"true");
    await answer((correctChoice(items[0])+1)%4);
    await question(items[1].id);
    assert.equal(await source.getAttribute("data-number"),"2");
    await button("Finish").click();
    await button("Back to math practice").click();
    await meter(id,1,items.length);
    await loc(".ps-detail .ps-retry").click();
    await question(items[0].id);
    assert.equal(await source.getAttribute("data-number"),"1");
    await answer(correctChoice(items[0]));
    await button("Back to math practice").click();
  }
  console.log("PASS all TIMO packs, sources directly above prompts, interactive cards and retries.");
  assert.deepEqual(errors,[]);
  console.log("PASS Bibi, scratchpad, typing, scoring, grade-specific packs, quick round, isolated reviews, resume, skipped question and OSN topic.");
} finally {
  await browser?.close();
  if(server) await new Promise(resolve => server.httpServer.close(resolve));
  await rm(outDir,{recursive:true, force:true});
}

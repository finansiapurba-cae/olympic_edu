// Run with the same PLAYWRIGHT_PATH and CHROME_PATH as check-english-games.mjs.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { createServer } from "vite";
import react from "@vitejs/plugin-react";

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH || "playwright-core");
// Mount the two real game libraries in isolation so all ten missions can be played
// without contacting an account. A seeded random stream makes this test repeatable.
const fixture = `<main></main><script type="module">
  import {createElement as h,useState} from "react";
  import {createRoot} from "react-dom/client";
  import {PenyediaBahasa} from "/src/i18n.tsx";
  import {ReadingProvider} from "/src/components/ReadingPreference.tsx";
  import {PenyediaGame} from "/src/components/Permainan.tsx";
  import {progresBaru} from "/src/lib/progres.ts";
  import English from "/src/components/EnglishGames.tsx";
  import Mandarin from "/src/components/MandarinGames.tsx";
  import {makeRng} from "/scripts/soal/lib.mjs";
  Math.random = makeRng(42).next;
  const props = {grade:1, completed:{}, trial:false, onComplete:()=>{}};
  function Games() {
    const [progress,update]=useState(()=>progresBaru());
    const value={grade:1,subject:"eng",progress,update,lewat:[],buka:()=>{}};
    return h(PenyediaGame,{value},h(English,{trial:false}),h(Mandarin,props));
  }
  createRoot(document.querySelector('main')).render(h(PenyediaBahasa, null, h(ReadingProvider,null,h(Games))));
</script>`;
const vite = await createServer({
  configFile:false, server:{host:"127.0.0.1", port:0, hmr:false, watch:null},
  plugins:[react(), {name:"junior-games", configureServer(server) {
    server.middlewares.use(async (req, res, next) => {
      if (req.url !== "/en/") return next();
      res.setHeader("Content-Type", "text/html; charset=utf-8");
      res.end(await server.transformIndexHtml("/en/index.html", fixture));
    });
  }}],
});
let browser;
try {
  await vite.listen();
  browser = await chromium.launch({...(process.env.CHROME_PATH ? {executablePath:process.env.CHROME_PATH} : {channel:"chrome"}), args:["--mute-audio"]});
  const page = await browser.newPage({ viewport:{width:390,height:844}, hasTouch:true, reducedMotion:"reduce" });
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  page.setDefaultTimeout(8000);
  page.setDefaultNavigationTimeout(45000); // A cold Vite start may also optimize dependencies.
  await page.clock?.install();
  await page.goto("http://127.0.0.1:"+vite.httpServer.address().port+"/en/");
  const cards=page.locator('[id^="english-game-"]');
  await cards.first().waitFor();
  assert.equal(await cards.count(),5);
  const field=page.locator(".ej-finds button");
  const pictures=()=>field.evaluateAll(buttons=>buttons.map(b=>b.getAttribute("aria-label")));
  const targets=new Set();
  let newPrompts=0,newFields=0;
  // English uses one continuous field per play. Six catches remove one object
  // each, leaving two decoys. A hint or a wrong catch should never reroll it.
  for(let game=0;game<5;game++){
    await cards.nth(game).tap();
    await page.locator(".english-dialog .eg-go").tap();
    const plays=[],fields=[];
    for(let run=0;run<2;run++){
      if(run)await page.locator(".english-dialog .hasil-kaki .bee-soft").tap();
      const words=[];
      for(let round=0;round<6;round++){
        await page.locator(".ej-dots i.current:nth-child("+(round+1)+")").waitFor();
        const before=await pictures();
        assert.equal(before.length,8-round);
        const target=await page.locator(".ej-taskline h3 b").textContent();
        const pick=before.indexOf(target),wrong=before.findIndex(w=>w!==target);
        assert(pick>=0&&wrong>=0);
        if(!round){targets.add(pick);fields.push(before.join("|"));}
        if(round)assert.notEqual(target,words[round-1]);
        words.push(target);
        await field.nth(wrong).tap();
        await page.locator(".ej-bubble[data-ada]").waitFor();
        assert.deepEqual(await pictures(),before);
        await field.nth(pick).tap();
        await page.clock?.fastForward(1350);
      }
      assert.equal(new Set(words).size,3);
      await page.locator(".english-dialog .hasil-game").waitFor();
      plays.push(words.join("|"));
    }
    if(plays[0]!==plays[1])newPrompts++;
    if(fields[0]!==fields[1])newFields++;
    await page.locator(".english-dialog .bibi-close").tap();
    await page.locator(".english-dialog").waitFor({state:"hidden"});
  }
  assert(newPrompts>=3&&newFields>=4,"English replays should vary the prompts and the field");
  assert(targets.size>=3,"Grade 1 English keeps putting the first target in one place");

  const missions=page.locator('[id^="mandarin-game-"]');
  assert.equal(await missions.count(),5);
  const positions={stamps:new Set(),boxes:new Set()};
  const source=page.locator(".mj-stamps button");
  const destination=page.locator(".mj-boxes button");
  const next=page.locator(".mj-next");
  const board=()=>page.evaluate(()=>({
    stamps:Array.from(document.querySelectorAll(".mj-stamps button"),b=>Number(b.dataset.word)),
    boxes:Array.from(document.querySelectorAll(".mj-boxes button"),b=>Number(b.dataset.destination)),
  }));
  let changed=0;
  for(let game=0;game<5;game++){
    await missions.nth(game).tap();
    const rounds=[];
    for(let run=0;run<2;run++){
      if(run)await page.locator(".mg-replay").tap();
      const moves=[];
      for(let round=0;round<3;round++){
        await source.first().waitFor();
        const before=await board();
        for(const group of [before.stamps,before.boxes])assert.equal(new Set(group).size,3);
        const pick=before.stamps.indexOf(round),place=before.boxes.indexOf(round);
        assert(pick>=0&&place>=0);
        positions.stamps.add(pick);
        positions.boxes.add(place);
        moves.push([pick,place]);
        await source.nth((pick+1)%3).tap();
        assert.deepEqual(await board(),before);
        await destination.nth(place).tap();
        assert.equal(await next.count(),0);
        assert.deepEqual(await board(),before);
        await source.nth(pick).tap();
        await destination.nth((place+1)%3).tap();
        assert.equal(await next.count(),0);
        assert.deepEqual(await board(),before);
        await destination.nth(place).tap();
        assert.deepEqual(await board(),before);
        await next.tap();
      }
      await page.locator(".mg-win").waitFor();
      rounds.push(JSON.stringify(moves));
    }
    if(rounds[0]!==rounds[1])changed++;
    await page.locator(".mg-back").tap();
  }
  assert(changed>=4,"Mandarin games repeat their winning moves");
  for(const group of Object.values(positions))assert.deepEqual(group,new Set([0,1,2]));
  assert.deepEqual(errors, []);
  console.log("All 10 Grade 1 games passed. Checked 90 rounds including retries, hints and replays.");
} finally {
  await browser?.close();
  await vite.close();
}

// Run with the same PLAYWRIGHT_PATH and CHROME_PATH as check-english-games.mjs.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { createServer } from "vite";
import react from "@vitejs/plugin-react";

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH || "playwright-core");
// Mount the two real game libraries in isolation so all ten missions can be played
// without contacting an account. A seeded random stream makes this test repeatable.
const fixture = `<main></main><script type="module">
  import {createElement as h} from "react";
  import {createRoot} from "react-dom/client";
  import {PenyediaBahasa} from "/src/i18n.tsx";
  import English from "/src/components/EnglishGames.tsx";
  import Mandarin from "/src/components/MandarinGames.tsx";
  import {makeRng} from "/scripts/soal/lib.mjs";
  Math.random = makeRng(42).next;
  const props = {grade:1, completed:{}, trial:false, onComplete:()=>{}};
  createRoot(document.querySelector('main')).render(h(PenyediaBahasa, null, h(English,props), h(Mandarin,props)));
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
  await page.goto("http://127.0.0.1:"+vite.httpServer.address().port+"/en/");
  const positions = {pictures:new Set(), stamps:new Set(), boxes:new Set()};
  for (const name of ["english","mandarin"]) {
    const en = name === "english";
    const cards = page.locator('[id^="'+name+'-game-"]');
    await cards.first().waitFor();
    assert.equal(await cards.count(), 5);
    const source = page.locator(en ? ".ej-finds button" : ".mj-stamps button");
    const destination = page.locator(en ? ".ej-basket" : ".mj-boxes button");
    const next = page.locator(en ? ".ej-next" : ".mj-next");
    const board = () => page.evaluate(() => ({
      pictures: Array.from(document.querySelectorAll(".ej-finds button"), b=>b.ariaLabel),
      stamps: Array.from(document.querySelectorAll(".mj-stamps button"), b=>Number(b.dataset.word)),
      boxes: Array.from(document.querySelectorAll(".mj-boxes button"), b=>Number(b.dataset.destination)),
    }));
    let changed = 0;
    for (let game=0; game<5; game++) {
      await cards.nth(game).tap();
      const rounds = [];
      for (let run=0; run<2; run++) {
        if (run) await page.locator(".eg-replay").tap();
        const moves = [];
        for (let round=0; round<3; round++) {
          const before = await board();
          for (const group of en ? [before.pictures] : [before.stamps,before.boxes]) assert.equal(new Set(group).size, 3);
          const pick = en ? before.pictures.indexOf(await page.locator(".ej-taskline h3 b").textContent()) : before.stamps.indexOf(round);
          const place = en ? 0 : before.boxes.indexOf(round);
          assert(pick >= 0 && place >= 0);
          positions[en ? "pictures" : "stamps"].add(pick);
          if (!en) positions.boxes.add(place);
          moves.push([pick,place]);
          await source.nth((pick+1)%3).tap();
          assert.deepEqual(await board(), before);
          await destination.nth(place).tap();
          assert.equal(await next.count(), 0);
          assert.deepEqual(await board(), before);
          await source.nth(pick).tap();
          if (!en) {
            await destination.nth((place+1)%3).tap();
            assert.equal(await next.count(), 0);
            assert.deepEqual(await board(), before);
          }
          await destination.nth(place).tap();
          assert.deepEqual(await board(), before);
          await next.tap();
        }
        await page.locator(".eg-win").waitFor();
        rounds.push(JSON.stringify(moves));
      }
      if (rounds[0] !== rounds[1]) changed++;
      await page.locator(".eg-back").tap();
    }
    assert(changed >= 4, name+" games repeat their winning moves");
  }
  for (const group of Object.values(positions)) assert.deepEqual(group,new Set([0,1,2]));
  assert.deepEqual(errors, []);
  console.log("All 10 Grade 1 games passed. Checked 60 rounds including retries, hints and replays.");
} finally {
  await browser?.close();
  await vite.close();
}

import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { preview } from "vite";

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH || "playwright-core");
let server, browser;
try {
  if (!process.env.BASE_URL) {
    server = await preview({configFile:false, preview:{host:"127.0.0.1", port:0}, build:{outDir:"dist"}});
  }
  const origin = process.env.BASE_URL || "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch({...(process.env.CHROME_PATH ? {executablePath:process.env.CHROME_PATH} : {channel:"chrome"})});
  for (const [path, title, start] of [["/", "Gratis hari ini", "Mulai pelajaran ini"], ["/en/", "Free today", "Start this lesson"], ["/zh-hant/", "今天免費學", "開始這堂課"]]) {
    const context = await browser.newContext({viewport:{width:390, height:844}});
    const page = await context.newPage();
    await page.goto(new URL(path + "?home=1", origin).href);
    const card = page.locator("#free-today");
    await card.getByRole("heading", {name:title, exact:true}).waitFor();
    const previewLevel = page.locator("#trial-preview .sample-level");
    const action = card.getByRole("link", {name:start});
    for (let grade = 1; grade <= 6; grade++) {
      await page.locator("select[name=grade]").selectOption(String(grade));
      for (const subject of ["mtk", "eng", "zh", "bio"]) {
        await page.locator("select[name=subject]").selectOption(subject);
        const level = (await previewLevel.innerText()).replace(/\s+/g, " ");
        assert.equal((await card.locator("p").first().innerText()).replace(/\s+/g, " "), level);
        const topic = await card.locator("p").nth(1).innerText();
        assert(topic.split("·")[1]?.trim(), "The free topic must have a name");
        const url = new URL(await action.getAttribute("href"),origin);
        assert.equal(url.pathname,path);
        assert.equal(url.searchParams.get("grade"),String(grade));
        assert.equal(url.searchParams.get("subject"),subject);
      }
    }
    await page.locator("select[name=grade]").selectOption("5");
    await action.click();
    await page.locator(".lesson h1").waitFor();
    await page.locator(".lesson").getByText(/B5-\d+/).first().waitFor();
    await context.close();
  }
  console.log("All 72 free lesson cards match the selected grade, subject and language. Each locale starts a Grade 5 biology lesson.");
} finally {
  await browser?.close();
  if (server) await new Promise(resolve => server.httpServer.close(resolve));
}

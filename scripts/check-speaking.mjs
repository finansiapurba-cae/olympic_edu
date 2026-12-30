// Run against a production build with playwright-core and CHROME_PATH or an existing BASE_URL.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { preview } from "vite";

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH || "playwright-core");
const resultsKey = "oe-topic-sets-v1:coba";

async function check(browser, base, width) {
  const context = await browser.newContext({ viewport: { width, height: 844 }, reducedMotion:"reduce" });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  // Simulated, local microphone only. No real permission or audio is used.
  await page.addInitScript(key => {
    localStorage.setItem("kms-coba", "1");
    if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify({
      "toefl:speaking:1":3, "ielts:speaking:1":3, "toefl:campus:1":2,
    }));
    Object.defineProperty(navigator, "mediaDevices", {value: {
      async getUserMedia() {
        if (!window.allowRecording) throw new Error("No microphone");
        return { getTracks: () => [] };
      },
    }});
    Object.defineProperty(window,"MediaRecorder",{value:class {
      constructor(stream) { this.stream = stream; }
      start() { this.state = "recording"; }
      stop() {
        this.state = "inactive";
        this.ondataavailable({data:new Blob(["mock"],{type:"audio/webm"})});
        this.onstop();
      }
    }});
  }, resultsKey);
  await context.route("**/*", route => new URL(route.request().url()).origin === base.origin ? route.continue() : route.abort());
  const get = name => page.getByRole("button",{ name, exact:true }).first();
  const saved = () => page.evaluate(key => JSON.parse(localStorage.getItem(key)), resultsKey);
  const firstSet = page.locator(".set-list button").first();
  const speaking = page.locator(".topic-grid button").filter({ hasText: "Speaking" });
  const end = page.locator(".set-end");
  try {
    await page.goto(new URL("/en/",base).href);
    await get("Exams").click();
    for (const [exam,title] of [["toefl","TOEFL iBT"],["ielts","IELTS Academic"]]) {
      await get(title).click();
      assert.match(await speaking.innerText(), /0\/\d+ sets/);
      await speaking.click();
      assert.match(await firstSet.innerText(), /Ungraded/);
      assert.equal(await page.locator(".set-stars").count(), 0);
      await firstSet.click();
      const total = await page.locator(".set-dots i").count();
      assert.ok(total >= 3);
      // A failed microphone must never count as an answer.
      await page.locator(".record").click();
      await page.locator(".speaking [role=status]").filter({hasText:"Microphone unavailable"}).waitFor();
      for (let i=0;i<total;i++) await get("Skip").click();
      assert.match(await end.innerText(), /All prompts skipped/);
      assert.ok((await end.innerText()).includes("0/"+total+" practised · "+total+" skipped"));
      assert.equal(await end.locator(".set-stars").count(), 0);
      const key = exam+":speaking:1";
      assert.equal((await saved())[key].completed,false);
      await get("Do it again").click();
      await get("I spoke aloud →").click();
      await page.evaluate(()=> { window.allowRecording = true; });
      await page.locator(".record").click();
      await page.locator(".record.live").click();
      await get("Next →").click();
      for (let i=2;i<total;i++) await get("Skip").click();
      assert.match(await end.innerText(),/1 recorded · 1 self-reported/);
      assert.equal(await end.locator(".set-stars").count(), 0);
      const {recorded,self,skipped,completed} = (await saved())[key];
      assert.deepEqual({recorded,self,skipped,completed}, {recorded:1,self:1,skipped:total-2,completed:false});
      await get("Do it again").click();
      for (let i=0;i<total;i++) await get("I spoke aloud →").click();
      assert.ok((await end.innerText()).includes(total+"/"+total+" practised · 0 skipped"));
      assert.equal(await end.locator(".set-stars").count(), 0);
      assert.equal((await saved())[key].completed,true);
      await get("Speaking").click();
      await page.locator(".set-back").click();
      assert.match(await speaking.innerText(), /1\/\d+ sets/);
      await page.evaluate(()=> { window.allowRecording = false; });
    }
    await page.reload();
    await get("Statistics").click();
    await page.getByRole("button",{name:/For parents and teachers/}).click();
    const report=page.locator("section").filter({hasText:"Last topic set for each exam"});
    const parentText=await report.innerText();
    assert.match(parentText,/TOEFL · Set 1/);
    assert.match(parentText,/IELTS · Set 1/);
    assert.match(parentText,/self-reported/);
    await get("Exams").click();
    await page.locator(".topic-grid button").filter({hasText:"Campus conversations"}).click();
    assert.equal(await firstSet.locator(".set-stars .on").count(), 2);
    await firstSet.click();
    const count=await page.locator(".set-dots i").count();
    for(let i=0;i<count;i++) {
      await page.locator(".test-options button").first().click();
      await page.locator(".set-foot .set-next").click();
    }
    await end.locator(".set-stars").waitFor();
    assert.match(await end.innerText(), /\d+\/\d+ correct/);
    assert.ok((await saved())["toefl:campus:1"]>=2);

    // In a mixed mini test, self-reported speech must not change the raw score.
    await get("Full tests").click();
    await page.locator("#exam-toefl .exam-mini").click();
    await page.locator(".sound-check .start-reading").click();
    await page.locator(".sheet-grid button").last().click();
    await get("I spoke aloud").click();
    await get("Submit section").click();
    await get("Confirm").click();
    const mini=await page.locator(".test-results").innerText();
    assert.match(mini,/0 \/ 9 correct/);
    assert.match(mini,/1\/1 practised · 0 skipped · Ungraded/);
    await page.locator(".sheet-grid button").last().click();
    assert.match(await page.locator(".test-review").innerText(), /Practised · self-reported/);
    await get("Retake").click();
    await get("Confirm").click();
    await page.locator(".sound-check .start-reading").click();
    await get("Submit section").click();
    await get("Confirm").click();
    assert.match(await page.locator(".test-results").innerText(), /0\/1 practised · 1 skipped · Ungraded/);
    await page.locator(".sheet-grid button").last().click();
    assert.match(await page.locator(".test-review").innerText(), /Skipped/);
    assert.deepEqual(errors,[]);
  } catch(error) {
    console.error((await page.locator("body").innerText()).slice(0,1000),errors);
    throw error;
  } finally { await context.close(); }
}

let server, browser;
try {
  if (!process.env.BASE_URL) server=await preview({configFile:false,preview:{host:"127.0.0.1",port:0},build:{outDir:process.env.BUILD_DIR || "dist"}});
  const base=new URL(process.env.BASE_URL || "http://127.0.0.1:"+server.httpServer.address().port);
  browser=await chromium.launch({...(process.env.CHROME_PATH ? {executablePath:process.env.CHROME_PATH} : {channel:"chrome"}),args:["--mute-audio"]});
  for(const width of [390,1280]) await check(browser,base,width);
  console.log("TOEFL and IELTS speaking, legacy stars, parent report and scored controls passed at 390px and 1280px.");
} finally {
  await browser?.close();
  if(server) await new Promise(resolve=>server.httpServer.close(resolve));
}

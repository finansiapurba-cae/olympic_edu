import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { preview } from "vite";
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH || "playwright-core");

async function check(browser,base,exam,voice) {
  const width=voice==="success"?1280:375;
  const context=await browser.newContext({viewport:{width,height:844},reducedMotion:"reduce",serviceWorkers:"block"});
  await context.route("**/*",r=>new URL(r.request().url()).origin===base.origin?r.continue():r.abort());
  const page=await context.newPage();
  page.setDefaultTimeout(12000);
  const errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  const chinese=exam==="band-a";
  await page.addInitScript(voice=>{
    localStorage.setItem("kms-coba","1");
    window.samples=[];
    const mock={
      getVoices:()=>[],cancel(){},addEventListener(){},removeEventListener(){},
      speak(u){
        window.samples.push([u.lang,u.text]);
        setTimeout(()=>{u.onstart?.();if(voice==="error")u.onerror?.({error:"voice-unavailable"});else u.onend?.();},40);
      }
    };
    Object.defineProperty(window,"speechSynthesis",{value:voice==="unavailable"?undefined:mock});
    window.SpeechSynthesisUtterance=class {constructor(text){this.text=text;}};
  },voice);
  const attempt=()=>page.evaluate(({key,id})=>JSON.parse(localStorage.getItem(key)||"{}")[id],{key:"oe-"+exam+"-v1:coba",id:chinese?"mini":"sample"});
  const button=name=>page.getByRole("button",{name,exact:true}).first();
  try {
    await page.goto(new URL("/en/",base).href);
    if(chinese) {
      await page.locator(".map-toolbar").getByRole("button",{name:"Chinese"}).click();
      await page.locator(".chinese-tools").getByRole("button",{name:"TOCFL"}).click();
    } else {
      await button("Exams").click();
      await button(exam==="toefl"?"TOEFL iBT":"IELTS Academic").click();
    }
    await button("Full tests").click();
    const launch=page.locator(chinese?".exam-list article .primary":"#exam-"+exam+" .exam-mini").first();
    await launch.click();
    await page.locator(".sound-check").first().waitFor();
    assert.equal(await attempt(),undefined,"Timer started during preflight");
    await button("Back").click();
    await launch.click();
    if(voice!=="unavailable") {
      await button("Play sample").click();
      if(voice==="error") await button("Try again").waitFor();
      else await button("I heard it · Start test").waitFor();
      const samples=await page.evaluate(()=>window.samples);
      assert.equal(samples.length,1);
      assert.equal(samples[0][0],chinese?"zh-TW":"en-US");
    }
    assert.equal(await attempt(),undefined);
    const reading=voice!=="success";
    if(reading) {
      assert.equal(await button("I heard it · Start test").count(),0);
      await page.locator(".sound-check .start-reading").first().click();
    } else await button("I heard it · Start test").click();
    await page.locator(chinese?".paper":".sheet-grid").waitFor();
    const saved=await attempt();
    assert.equal(saved.assisted,reading);
    assert.equal(saved.readingMode,reading);
    if(chinese) {
      const prompt=page.locator(".paper .prompt");
      assert.equal(await prompt.count(),reading?1:0);
      await page.locator(".paper .page-nav .primary").click();
      assert.equal(await prompt.count(),reading?1:0);
      if(reading){
        await page.locator(".exam .library-heading .soft").click();
        await launch.click();
        await prompt.waitFor();
        assert.equal((await attempt()).index,1);
        assert.deepEqual(await page.evaluate(()=>window.samples),voice==="error"?[["zh-TW","你好，我是比比。"]]:[]);
      }
    } else {
      // Some mixed papers start with reading. Find the first listening question.
      const sheet=page.locator(".sheet-grid button");
      for(let i=0; i<await sheet.count() && !await page.locator(".test-audio").count(); i++) await sheet.nth(i).click();
      await page.locator(".test-audio").waitFor();
      assert.equal(await page.locator(".test-audio .test-passage").count(),reading?1:0);
    }
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1));
    assert.deepEqual(errors,[]);
    console.log(exam,voice,"passed at",width);
  } catch(error) {
    console.error(exam,voice,(await page.locator("body").innerText()).slice(0,850),errors);
    throw error;
  } finally {await context.close();}
}
let server,browser;
try {
  server=await preview({configFile:false,preview:{host:"127.0.0.1",port:0},build:{outDir:process.env.BUILD_DIR||"dist"}});
  const base=new URL("http://127.0.0.1:"+server.httpServer.address().port);
  browser=await chromium.launch({...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:"chrome"}),args:["--mute-audio"]});
  for(const exam of ["band-a","toefl","ielts"]) for(const voice of ["unavailable","error","success"]) await check(browser,base,exam,voice);
} finally {
  await browser?.close();
  if(server) await new Promise(resolve=>server.httpServer.close(resolve));
}

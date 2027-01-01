import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH);
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH});
try{
 for(const width of [320,375,390,768]){
 const p=await browser.newPage({viewport:{width,height:840}});
 await p.goto("https://olympic-edu.netlify.app/en/?start=trial&grade=1&subject=mtk");
 await p.locator(".lesson .oe-object").first().waitFor(); await p.locator(".lesson [role=radio]").first().click();
 const badge=p.locator("#nl-badge-frame");
 await badge.waitFor({timeout:7000}).catch(()=>{});
 console.log(width,await badge.boundingBox(),await p.locator(".lesson .sticky button").last().boundingBox(),await badge.getAttribute("style").catch(()=>null));
 await p.close();
 }
}finally{await browser.close();}
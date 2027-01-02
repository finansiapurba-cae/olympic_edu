// Takes the still pictures for the question films. node shots.cjs <jobs.json>: { url, shots: [{ file, state }] }
const { chromium } = require("playwright");
(async () => {
  const { url, shots } = JSON.parse(require("fs").readFileSync(process.argv[2], "utf8"));
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1.5, reducedMotion: "reduce" });
  const wrong = []; page.on("pageerror", e => wrong.push(String(e)));
  await page.addInitScript(l => localStorage.setItem("kms-bahasa", l), shots[0].state.langs[0]);
  await page.goto(url, { waitUntil: "networkidle" });
  await page.addStyleTag({ content: "*,*::before,*::after{animation:none!important;transition:none!important}.oe-count>p{display:none!important}" });
  await page.evaluate(() => document.fonts.ready);
  for (const { file, state } of shots) {
    await page.evaluate(s => window.film(s), state);
    await page.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map(i => i.decode().catch(() => {}))]));
    await page.screenshot({ path: file });
  }
  await browser.close();
  if (wrong.length) { console.error(wrong.join("\n")); process.exit(1); }
})();

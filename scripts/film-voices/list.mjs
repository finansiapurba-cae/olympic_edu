// Lists every Indonesian and English line Bibi says in the topic videos, with its file name.
//   node scripts/film-voices/list.mjs > /tmp/lines.json
//   python scripts/film-voices/make.py /tmp/lines.json --model <folder with Supertonic 3>
import { createServer } from "vite";

const vite = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
const load = path => vite.ssrLoadModule(path);
const { filmScript, spoken } = await load("/src/lib/filmScript.ts");
const { filmPlan } = await load("/src/lib/theoryFilm.ts");
const { muatSoal } = await load("/src/data/bank/index.ts");
const { susunJalur } = await load("/src/lib/jalur.ts");
const { recordingId, bibiHello } = await load("/src/lib/mandarinAudio.ts");

const lines = { id: {}, en: {} };
for (const [lang, text] of Object.entries(bibiHello)) lines[lang][recordingId(text)] = text;
for (let grade = 1; grade <= 6; grade++) for (const subject of ["mtk", "eng", "zh"]) {
  for (const unit of susunJalur(grade, await muatSoal(grade, subject))) {
    const plan = filmPlan(unit, subject);
    for (const language of ["id", "en", "zh"]) for (const { text, lang } of filmScript(plan, language).cuts.flatMap(spoken)) {
      if (lang !== "zh") lines[lang][recordingId(text)] = text;
    }
  }
}
console.log(JSON.stringify(lines));
await vite.close();

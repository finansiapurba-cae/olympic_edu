// Counts the extra Math practice from src/data/bank/more.ts and writes the totals the app shows
// before a grade is loaded. Run after changing a template: node scripts/count-practice.mjs
import fs from "node:fs";
import { createServer } from "vite";
const file = "src/data/bank/more.json";
if (!fs.existsSync(file)) fs.writeFileSync(file, "{}\n");
const vite = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
const { muatSoal } = await vite.ssrLoadModule("/src/data/bank/index.ts");
const out = {};
for (let k = 1; k <= 6; k++) {
  out[k] = {};
  for (const q of (await muatSoal(k)).filter((x) => x.more)) {
    const row = (out[k][q.topik.id] ??= { tingkat: {}, kategori: {} });
    row.tingkat[q.tingkat] = (row.tingkat[q.tingkat] ?? 0) + 1;
    row.kategori[q.kategori] = (row.kategori[q.kategori] ?? 0) + 1;
  }
}
await vite.close();
fs.writeFileSync(file, JSON.stringify(out) + "\n");
console.log(Object.entries(out).map(([k, t]) => `${k}: ${Object.values(t).flatMap((x) => Object.values(x.tingkat)).reduce((a, b) => a + b, 0)}`).join(", "));

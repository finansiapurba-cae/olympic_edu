// Copies the strokes of every character taught in the Chinese topics into src/data/goresan, one file per grade.
// Run after changing the words in src/data/bank/kosakata.ts. The full character set is large, so it isn't a dependency:
//   npm install --prefix /tmp/strokes hanzi-writer-data@2.0.1
//   npm run strokes -- /tmp/strokes/node_modules/hanzi-writer-data
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { createServer } from "vite";

const source = process.argv[2];
if (!source) throw new Error("Pass the folder of hanzi-writer-data. See the top of this script.");
const vite = await createServer({
  server: { middlewareMode: true, hmr: false, watch: null }, optimizeDeps: { noDiscovery: true, include: [] }, appType: "custom",
});
try {
  const { vocabulary } = await vite.ssrLoadModule("/src/data/bank/kosakata.ts");
  for (const [grade, topics] of Object.entries(vocabulary)) {
    const chars = [...new Set(topics.flatMap(([, , , words]) => words.flatMap(([w]) => [...w])))].sort();
    const lines = chars.map(char => {
      const { strokes, medians } = JSON.parse(readFileSync(join(source, char + ".json"), "utf8"));
      return JSON.stringify(char) + ":" + JSON.stringify({ strokes, medians });
    });
    writeFileSync(`src/data/goresan/${grade}.json`, "{\n" + lines.join(",\n") + "\n}\n");
  }
} finally { await vite.close(); }

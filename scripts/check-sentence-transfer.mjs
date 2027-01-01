// Node 20 uses the project's Vite loader. Newer Node can read these type-only data modules directly.
import assert from "node:assert/strict";
let server;
async function load(path) {
  if (process.features.typescript) return import(new URL("../src/data/" + path, import.meta.url));
  server ??= await (await import("vite")).createServer({configFile:false,server:{middlewareMode:true},appType:"custom"});
  return server.ssrLoadModule("/src/data/" + path);
}
try {
  const {mandarinSentences,transferSentence} = await load("mandarinSeniorGames.ts");
  const originalText = new Set(Object.values(mandarinSentences).flat().map(r=>r.meaning[2]));
  const seen = new Set();
  let count = 0;
  for (const [mission,rounds] of Object.entries(mandarinSentences)) {
    for (const [i,original] of rounds.entries()) {
      for (let replay=0;replay<2;replay++) {
        const {data,goal} = transferSentence(+mission,i,replay);
        assert.equal(data.tiles.length,original.tiles.length);
        assert.equal(data.tiles.filter((t,j)=>t.text!==original.tiles[j].text).length,1,"One lexical substitution preserves this construction");
        assert.deepEqual(data.alternate,original.alternate,"Keep every allowed word order");
        assert.equal(data.tiles.map(t=>t.text).join("")+"。",data.meaning[2]);
        assert(data.tiles.every(t=>t.text && t.reading));
        assert(goal && !goal.includes(data.meaning[2].slice(0,-1)));
        assert(data.meaning[0]!==original.meaning[0] && data.meaning[1]!==original.meaning[1]);
        assert(!originalText.has(data.meaning[2]) && !seen.has(data.meaning[2]));
        assert.deepEqual(data,transferSentence(+mission,i,replay+2).data);
        seen.add(data.meaning[2]);count++;
      }
    }
  }
  assert.equal(count,30);
  const {evidenceFor} = await load("englishSeniorGames.ts");
  let cases=0, discriminating=0;
  for (const id of [121,123,125,126]) {
    for (const level of [1,2]) {
      const rounds = evidenceFor(id,level);
      assert.equal(rounds.length,3);
      for (const r of rounds) {
        assert.equal(new Set([...r.evidence,...r.otherNotes]).size,4);
        assert.equal(new Set([r.answer,...r.alternatives]).size,3);
        if(r.exclusions) {
          assert.deepEqual(r.exclusions,r.evidence);
          assert.equal(r.exclusions.length,r.alternatives.length);
          discriminating++;
        }
        cases++;
      }
    }
  }
  const lamp=evidenceFor(125,2)[2];
  assert.equal(lamp.answer,"The battery cannot power the lamp.");
  assert.match(lamp.exclusions[lamp.alternatives.indexOf("The bulb has failed.")],/bulb.*lights up/);
  assert.match(lamp.exclusions[lamp.alternatives.indexOf("The switch has failed.")],/switch.*on and off/);
  assert.equal(discriminating,6);
  console.log(count+" fresh Mandarin sentences; "+cases+" English evidence cases, including "+discriminating+" paired exclusions.");
} finally {await server?.close();}

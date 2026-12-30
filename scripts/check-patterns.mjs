import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { createServer } from "vite";

// Recompute the answers from the actual questions, independent of the answer key.
function solve(q) {
  const prompt = q.teks.en.pertanyaan;
  const numbers = prompt.match(/\d+/g).map(Number);
  const [a,b,c,d] = numbers;
  switch (q.topik.en) {
    case "Missing addends": return b-a;
    case "Frog jumps": return a+2*b;
    case "Sock pairs": return prompt.includes("How many pairs") ? a/2 : 2*a;
    case "How many more?": return a-b;
    case "Counting legs": return 4*a+2*b;
    case "Number neighbours": return (a+b)/2;
    case "Train carriages":
    case "Garden tiles":
    case "Cycling distances": return a*b;
    case "Break times":
    case "Film length": return 60*(c-a)+d-b;
    case "Shop change": return b-a;
    case "On and off the bus": return a+b-c;
    case "Mystery fruit": return b-a/2;
    case "Double it": return 2*a;
    case "Party portions": return a/b;
    case "Ribbon lengths": return b*100-a;
    case "Counting wheels": return 2*a+3*b;
    case "Number machine": return a*c+b;
    case "Unit prices": return b/a;
    case "Fencing a garden": return 2*(a+b);
    case "Average scores": {
      const { data, target, hasil } = q.visual;
      assert.equal(q.visual.j, "rata");
      assert.ok(data.every(v => v === null || v > 0 && v <= 100), q.id);
      const missing = prompt.includes("□");
      assert.equal(data.filter(x => x === null).length, Number(missing));
      const mean = missing ? numbers.pop() : undefined;
      assert.equal(target, mean, q.id);
      assert.deepEqual(numbers, data.filter(v => v !== null), q.id);
      const sum = numbers.reduce((s,x) => s+x);
      const answer = missing ? mean*(numbers.length+1)-sum : sum/numbers.length;
      assert.equal(hasil, answer, q.id);
      assert(!numbers.includes(answer), q.id);
      for (const text of Object.values(q.teks)) {
        assert(text.pertanyaan.includes(data.map(v => v ?? "□").join(", ")), q.id);
        if (missing) assert(text.pertanyaan.includes(String(mean)), q.id);
        assert(text.pembahasan[0].endsWith(" = "+answer), q.id);
      }
      return answer;
    }
    case "Digit cards": return 99*(Math.max(a,b,c)-Math.min(a,b,c));
    case "The missing angle": return 180-a-b;
    case "How many boats?": return Math.ceil(a/b);
    case "Class surveys": return a*b/100;
    case "Tank volume": return a*b*c;
    case "Chickens and goats": return (b-2*a)/2;
    case "Fractions of an amount": return a*b/c;
    case "Path around a pool": return (a+2*c)*(b+2*c)-a*b;
    case "Discount hunt": return a*(100-b)/100;
    case "Juice ratios": return c*a/(a+b);
    case "Map scales": return b*c/100000;
    case "Balance the scales": return (c-b)/a;
    case "Meeting in the middle": return a/(b+c);
    case "Polygon diagonals":
      if (prompt.includes("triangles")) return a-2;
      if (prompt.includes("angles of")) return 180*(a-2);
      if (prompt.includes("one corner")) return a-3;
      return a*(a-3)/2;
    default: assert.fail(q.topik.en);
  }
}

const vite = await createServer({
  server:{ middlewareMode:true, hmr:false, watch:null },
  optimizeDeps:{ noDiscovery:true, include:[] }, appType:"custom",
});
try {
  const { muatSoal } = await vite.ssrLoadModule("/src/data/bank/index.ts");
  const items = [];
  const ranks = [0,0,0,0], letters = [0,0,0,0];
  for (let grade = 1; grade <= 6; grade++) {
    const bank = (await muatSoal(grade)).filter(q => q.extension);
    const topics = new Set(bank.map(q => q.topik.en));
    assert.equal(topics.size, 6);
    for (const topic of topics) {
      const set = bank.filter(q => q.topik.en === topic);
      assert.equal(set.length, 60);
      const positions = [0,0,0,0], numeric = [0,0,0,0];
      for (const q of set) {
        const answer = solve(q);
        for (const { pilihan } of Object.values(q.teks)) {
          assert.deepEqual(Object.keys(pilihan), [..."ABCD"]);
          assert.deepEqual(pilihan, q.teks.en.pilihan);
          assert.equal(Number(pilihan[q.kunci]), answer, q.id);
        }
        const values = Object.values(q.teks.en.pilihan).map(Number);
        assert(values.every(x => Number.isInteger(x) && x > 0), q.id);
        assert.equal(new Set(values).size, 4, q.id);
        const rank = values.filter(x => x < answer).length, letter = "ABCD".indexOf(q.kunci);
        ranks[rank]++; numeric[rank]++; letters[letter]++; positions[letter]++;
      }
      for (const counts of [positions,numeric]) assert(counts.every(n => n > 0 && n < 30), topic+" "+counts);
    }
    items.push(...bank);
  }
  assert.equal(items.length, 2160);
  for (const counts of [ranks,letters]) assert(counts.every(n => n >= items.length*.20 && n <= items.length*.30));
  // Saved daily picks are letters, and review queues refer to the IDs from the earlier bank.
  const saved = items.map(q => [q.id, q.kunci, q.teks.en.pilihan[q.kunci]]);
  assert.equal(createHash("sha256").update(JSON.stringify(saved)).digest("hex"),
    "3b66311cda0696e60eef074e308829f1b9c09632f95e6494b8b38cb4131dbbe3");
  const scores = items.filter(q => q.topik.en === "Average scores");
  const missing = scores.filter(q => q.visual.data.includes(null));
  assert(missing.length >= 10 && missing.length <= 40);
  assert.deepEqual(new Set(scores.map(q => q.visual.data.length)), new Set([2,3,4]));
  assert.deepEqual(new Set(missing.map(q => q.visual.data.indexOf(null))), new Set([0,1,2,3]));
  console.log(items.length, "math extensions passed. Ranks", ranks, "letters", letters, "missing scores", missing.length);
} finally {
  await vite.close();
}

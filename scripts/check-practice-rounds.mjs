import assert from "node:assert/strict";
import { createServer } from "vite";

const server = await createServer({ configFile: false, server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true, include: [] }, appType: "custom" });
try {
  const load = name => server.ssrLoadModule("/src/" + name + ".ts");
  const { meta, muatSoal, KATEGORI_OSN } = await load("data/bank/index");
  const { practicePool, practiceQueue, recordPractice } = await load("lib/practiceRound");
  const { kunciKelompok, progresBaru } = await load("lib/progres");
  const { coachTip } = await load("lib/bibiCoach");
  const base = { kelas: 1, tingkat: "campuran", durasiMenit: 20, mode: "paket", roundSize: 5 };
  let total = 0;
  for (const pack of meta.paket) {
    let p = progresBaru();
    const s = { ...base, paket: pack.id };
    const key = kunciKelompok(s);
    const pool = await practicePool(s, p);
    assert.equal(pool.length, pack.total);
    for (const q of pool) for (const lang of ["id","en","zh"]) assert(coachTip(q,lang)?.trim(), q.id + " " + lang);
    const first = practiceQueue(pool,s,p);
    assert.deepEqual(first, pool.slice(0,5));
    p = recordPractice(p, s, pool, first[1], false);
    assert.equal(practiceQueue(pool,s,p)[0].id, first[0].id);
    p = recordPractice(p, s, pool, first[0], true);
    assert.equal(practiceQueue(pool,s,p)[0].id, first[2].id);
    const review = { ...s, mode: "ulang", roundSize: undefined };
    p.salahIds.push("different-package-01");
    const missed = await practicePool(review,p);
    assert.deepEqual(missed.map(q => q.id), [first[1].id]);
    p = recordPractice(p,review,missed,missed[0],true);
    assert.equal(p.sudahDikerjakan[key].length,2);
    assert.deepEqual(p.salahIds, ["different-package-01"]);
    for (let i=2; i<pool.length; i+=5) {
      const batch = practiceQueue(pool,s,p);
      assert.deepEqual(batch,pool.slice(i,i+5));
      for (const q of batch) p = recordPractice(p,s,pool,q,true);
    }
    assert.equal(p.poolTuntas,1);
    assert.equal(practiceQueue(pool,s,p)[0].id,first[0].id);
    assert.equal(p.sudahDikerjakan[key].length,pool.length);
    p = recordPractice(p,s,pool,first[0],true);
    assert.deepEqual(p.sudahDikerjakan[key],[first[0].id]);
    assert.equal(p.poolTuntas,1);
    total += pool.length;
  }
  let count = 0;
  for (let kelas=1;kelas<=6;kelas++) {
    const bank = await muatSoal(kelas);
    count += bank.length;
    assert.equal(bank.length, meta.kelas[kelas].total);
    for (const level of ["osn","campuran","mudah","sedang","sulit"]) {
      const osn = level === "osn";
      const s = { ...base, kelas, focus:osn ? "osn" : "bank", mode:osn ? "osn" : "latihan", tingkat:osn ? "campuran" : level };
      const filtered = bank.filter(q => osn ? q.kategori === KATEGORI_OSN : level === "campuran" || q.tingkat === level);
      const p = progresBaru();
      assert.deepEqual(await practicePool(s,p),filtered);
      for (const topic of new Set(filtered.map(q => q.topik.id))) {
        const scoped = { ...s,topic };
        const group = await practicePool(scoped,p);
        assert.deepEqual(group, filtered.filter(q => q.topik.id === topic));
        assert.notEqual(kunciKelompok(s),kunciKelompok(scoped));
        const next = recordPractice(p,scoped,group,group[0],false);
        next.salahIds.push(bank.find(q => q.topik.id !== topic).id);
        assert.deepEqual(await practicePool({...scoped,mode:"ulang"},next),[group[0]]);
      }
    }
  }
  console.log("PASS",meta.paket.length,"sets,",total,"questions with hints in three languages,",count,"bank questions, all grade/topic filters, review and replay.");
} finally { await server.close(); }

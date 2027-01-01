import assert from "node:assert/strict";
import { createServer } from "vite";

const server = await createServer({ configFile: false, server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true, include: [] }, appType: "custom" });
try {
  const load = name => server.ssrLoadModule("/src/" + name + ".ts");
  const { meta, muatSemuaPaket, muatSoal, KATEGORI_OSN } = await load("data/bank/index");
  const { countInPool, packsForGrade, practicePool, practiceQueue, recordPractice } = await load("lib/practiceRound");
  const { kunciKelompok, progresBaru } = await load("lib/progres");
  const { coachTip } = await load("lib/bibiCoach");
  const base = { kelas: 1, tingkat: "campuran", durasiMenit: 20, mode: "paket", roundSize: 5 };
  const source = await muatSemuaPaket();
  const { papers } = await load("data/bank/timo");
  const expectedPages = [[10,8,7],[0,9,10,4,7],[0,8,8,4,5]];
  const { default: Credit } = await server.ssrLoadModule("/src/components/TimoSource.tsx");
  const { PenyediaBahasa } = await server.ssrLoadModule("/src/i18n.tsx");
  const { createElement: h } = await import("react");
  const { renderToStaticMarkup: render } = await import("react-dom/server");
  for (const [index,paper] of papers.entries()) {
    const questions = source.find(p=>p.id===paper.id).soal;
    assert.equal(questions.length, paper.total);
    for (const [i,q] of questions.entries()) {
      const number=i+1;
      assert.equal(q.id,paper.id+"-"+String(number).padStart(2,"0"));
      assert.equal(q.kelas,paper.kelas[0]);
      const pages=expectedPages[index];
      const first=pages.findIndex((_,n)=>pages.slice(0,n+1).reduce((a,b)=>a+b)>=number)+1;
      const expected=index===1&&[19,23].includes(number)?first+"–"+(first+1):String(first);
      for (const [lang,pathname] of [["id","/"],["en","/en/"],["zh","/zh-hant/"]]) {
        globalThis.window={location:{pathname}};
        const credit=render(h(PenyediaBahasa,null,h(Credit,{pack:q.paket,question:q.id})));
        assert(credit.includes('data-page="'+expected+'"') && credit.includes('data-number="'+number+'"') && credit.includes(paper.judul[lang]),q.id+lang);
        const text=q.teks[lang];
        assert.equal(new Set(Object.values(text.pilihan)).size,4);
        assert(text.pertanyaan && text.pilihan[q.kunci] && text.pembahasan.length>=2);
        assert(text.petunjuk && coachTip(q,lang)===text.petunjuk);
      }
    }
  }
  delete globalThis.window;
  console.log("PASS 80 TIMO questions with source, page, original number, choices, coaching and explanations in three languages.");
  const all = new Set();
  const totals = [];
  for (let kelas=1;kelas<=6;kelas++) {
    const packs = packsForGrade(source,kelas);
    totals.push(packs.reduce((sum, p) => sum + p.total, 0));
    assert.deepEqual(new Set(packs.map(p => p.kategori)), new Set(["indonesia","internasional","standar"]));
    for (const original of source) {
      const eligible = original.soal.filter(q => q.kelas === kelas);
      const other = original.soal.filter(q => q.kelas !== kelas).map(q => q.id);
      const pack = packs.find(p => p.id === original.id);
      let p = progresBaru();
      const s = { ...base, kelas, paket: original.id };
      const key = kunciKelompok(s);
      const pool = await practicePool(s, p);
      assert.deepEqual(pool, eligible);
      if (!eligible.length) {
        assert.equal(pack,undefined);
        continue;
      }
      assert.equal(pool.length, pack.total);
      assert.deepEqual(pack.soal,pool);
      for (const q of pool) {
        assert(!all.has(q.id));
        all.add(q.id);
        for (const lang of ["id","en","zh"]) assert(coachTip(q,lang)?.trim(),q.id+" "+lang);
      }

      // A legacy mixed-grade paper can have more answers than this entire grade.
      // Starting and replaying this grade must never clear another grade's work.
      p.sudahDikerjakan[key] = [...other];
      p.salahIds = [...other,"different-package-01"];
      const first = practiceQueue(pool,s,p);
      assert.deepEqual(first,pool.slice(0,5));
      p = recordPractice(p,s,pool,first[1],false);
      assert.equal(practiceQueue(pool,s,p)[0].id,first[0].id);
      p = recordPractice(p,s,pool,first[0],true);
      assert.equal(practiceQueue(pool,s,p)[0].id,first[2].id);
      const review = { ...s, mode:"ulang", roundSize:undefined };
      const missed = await practicePool(review,p);
      assert.deepEqual(missed.map(q => q.id),[first[1].id]);
      p = recordPractice(p,review,missed,missed[0],true);
      assert.equal(countInPool(pool,p.sudahDikerjakan[key]),2);
      assert.deepEqual(p.salahIds,[...other,"different-package-01"]);
      for (let i=2; i<pool.length; i+=5) {
        const batch = practiceQueue(pool,s,p);
        assert.deepEqual(batch,pool.slice(i,i+5));
        for (const q of batch) p = recordPractice(p,s,pool,q,true);
      }
      assert.equal(p.poolTuntas,1);
      assert.equal(practiceQueue(pool,s,p)[0].id,first[0].id);
      assert.equal(countInPool(pool,p.sudahDikerjakan[key]),pool.length);
      p = recordPractice(p,s,pool,first[0],true);
      assert.deepEqual(p.sudahDikerjakan[key],[...other,first[0].id]);
      assert.equal(p.poolTuntas,1);
    }
  }
  const total = all.size;
  assert.equal(total,source.reduce((n,p) => n + p.soal.length,0));
  console.log("Verified exclusive grade totals",totals,"and legacy progress, mistakes and replay.");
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

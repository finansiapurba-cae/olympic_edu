import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync, readdirSync, statSync } from "node:fs";
import katex from "katex";
import { createServer } from "vite";

// Fingerprints of the extra Math practice (src/data/bank/more.ts), by grade.
const morePrints = { 1: "7428cc3aa252", 2: "ed49515eb7e1", 3: "1baaa1f28fc9", 4: "c4bdbffe2c95", 5: "b5877e287621", 6: "293ccf6633be" };

// Load the same TypeScript modules and lazy JSON imports used by the browser.
const vite = await createServer({
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true, include: [] },
  appType: "custom",
});
try {
  const { muatSoal, mapelDariId, meta } = await vite.ssrLoadModule("/src/data/bank/index.ts");
  const { gradeOneMathOrder, susunJalur, jalurBaru, selesaikanSimpul, simpulKini, soalUjian, pilihSoal, soalPengganti, catatTampil, soalLatihanHati, banyakSoal, semuaSoal, SOAL_MANDARIN, statusSimpul, lulus, tumbuh, bentukSoal, jawabanAngka, tebakanBibi } = await vite.ssrLoadModule("/src/lib/jalur.ts");
  const { progresBaru, catatJawaban } = await vite.ssrLoadModule("/src/lib/progres.ts");
  {
    const bank = await muatSoal(1, "mtk");
    const start = progresBaru();
    const original = { ...start, jalur: { ...jalurBaru(), selesai: { "K1-pengurangan-p1": 1 } } };
    const oldPath = susunJalur(1, bank, gradeOneMathOrder(original));
    const newPath = susunJalur(1, bank, gradeOneMathOrder(start));
    assert.equal(oldPath[0].id, "K1-pengurangan");
    assert.equal(simpulKini(oldPath, original.jalur), "K1-pengurangan-p2");
    assert.deepEqual(newPath.slice(0,3).map(u => u.id), ["K1-bilangan","K1-penjumlahan","K1-pengurangan"]);
    assert.equal(newPath[0].simpul[0].soal[0].visual.j, "hitung");
    assert.equal(gradeOneMathOrder({ ...original, gradeOneMathOrder: "foundations" }), "foundations");
    assert.deepEqual(oldPath.flatMap(u => u.simpul.map(s => s.id)).sort(), newPath.flatMap(u => u.simpul.map(s => s.id)).sort());
  }
  const { mandarin } = await vite.ssrLoadModule("/src/data/bank/mandarin.ts");
  const { vocabulary } = await vite.ssrLoadModule("/src/data/bank/kosakata.ts");
  const { planRace, labels, scoreRound, lookup, wordHint, arithmetic } = await vite.ssrLoadModule("/src/lib/bibi.ts");
  const { RUMPUN, SAINS, AWALAN, isSains, mapelRumpun } = await vite.ssrLoadModule("/src/lib/mapel.ts");
  const { selangSeling } = await vite.ssrLoadModule("/src/lib/util.ts");
  const { mathTip, problemTip } = await vite.ssrLoadModule("/src/lib/bibiTips.ts");
  assert.match(arithmetic("What is 17 + 89?", "en"), /106$/);
  assert.match(arithmetic("9 − 12", "en"), /9 − 12 = -3/);
  assert.match(arithmetic("berapa 12 kali 3?", "id"), /36$/);
  assert.match(arithmetic("１５除以４是多少？", "zh"), /3 餘 3/);
  assert.match(arithmetic("7 / 0", "en"), /undefined/);
  for (const invalid of ["18 - 2 * 3", "0.01+6", "abc(1+1)", "-1 + 2", ""]) {
    assert.equal(arithmetic(invalid, "en"), undefined);
  }
  const greetings = mandarin(1).slice(0,5);
  for (const query of ["how do you say hello in Chinese?", "halo", "nǐ hǎo", "nihao", "你好"]) {
    assert.equal(lookup(query, greetings).suara, "你好");
  }
  assert.equal(lookup("cat", greetings), undefined);
  const { reading, listening } = await vite.ssrLoadModule("/src/data/tocfl.ts");
  const { mini } = await vite.ssrLoadModule("/src/data/tocfl.ts");
  const { readBook, score, tocflTests } = await vite.ssrLoadModule("/src/lib/papers.ts");
  const { pickReview, answerHistory, unlocked, water } = await vite.ssrLoadModule("/src/lib/garden.ts");
  const { jawabKebun, catatMisi, misiHari, bukaHadiah, sisaMadu, tugasUntuk, misiSelesai } = await vite.ssrLoadModule("/src/lib/misi.ts");
  const { HIASAN, beli, taruh, simpanHiasan, rumahDari } = await vite.ssrLoadModule("/src/lib/rumah.ts");
  const { blooms } = await vite.ssrLoadModule("/src/data/characters.ts");
  const { resetPractice, practiceKey, bandASelectionKey, englishKey, englishSelectionKey } = await vite.ssrLoadModule("/src/lib/practice.ts");
  const { englishTests, testSections, attemptId } = await vite.ssrLoadModule("/src/data/englishTests.ts");
  const { match, words } = await vite.ssrLoadModule("/src/data/englishPaper.ts");
  const layouts = {
    toefl:[["reading",50,30],["listening",47,29],["writing",12,23],["speaking",11,8]],
    ielts:[["listening",40,30],["reading",40,60],["writing",2,60],["speaking",12,13]],
  };
  const material = new Set();
  let total = 0;
  for(const [exam,tests] of Object.entries(englishTests)) {
    assert.equal(tests.length,15);
    const attempts = new Set();
    for(const [index,sections] of tests.entries()) {
      const name=exam+" Test "+(index+1);
      assert.deepEqual(sections.map(s=>[s.skill,s.items.length,s.minutes]),layouts[exam],name);
      const papers=testSections(exam,index);
      const sample=papers.find(s=>s.id==="sample");
      assert.equal(sample.minutes,10);
      assert.equal(sample.items.length,10);
      for(const paper of papers) {
        const key=attemptId(index,paper.id);
        if(index===0) assert.equal(key,paper.id);
        assert(!attempts.has(key));
        attempts.add(key);
      }
      const readingItems=sections.find(s=>s.skill==="reading").items;
      const passages=new Set(readingItems.map(q=>q.passage));
      const audio=new Set(sections.find(s=>s.skill==="listening").items.map(q=>q.audio));
      if(exam==="ielts") {
        assert.equal(passages.size,3);
        assert.equal(audio.size,4);
        assert(words([...passages].join(" "))>=2000,name);
        for(const text of audio) assert.equal(sections[0].items.filter(q=>q.audio===text).length,10);
        if(index>=3) for(const q of [...readingItems,...sections[0].items]) {
          if(q.options) continue;
          const source=(q.passage || q.audio).toLowerCase();
          assert(q.answers.some(answer=>source.includes(answer.toLowerCase())),name+" "+q.prompt+" "+q.answers);
        }
      } else if(index>0) {
        assert.equal(passages.size,7);
        assert.equal(audio.size,23);
        for(let n=0;n<30;n++) {
          const item=readingItems[n], blank=item.passage.split("("+((n%10)+1)+") ")[1].split(/[ .,]/)[0];
          assert.match(blank, /^[a-z]+_+$/);
          assert(item.answers[0].startsWith(blank.replaceAll("_","")));
          assert.equal(blank.length,item.answers[0].length);
        }
      }
      for(const text of [...passages,...audio]) {
        assert(!material.has(text),name+" reuses material");
        material.add(text);
      }
      for(const part of sections) {
        assert.equal(sample.items.filter(q=>part.items.includes(q)).length,["reading","listening"].includes(part.skill)?4:1);
        for(const q of part.items) {
          total++;
          assert(q.group && q.prompt);
          if(part.skill==="listening") assert(q.audio && q.answers);
          if(part.skill==="reading") assert(q.passage && q.answers);
          if(part.skill==="speaking") assert(q.seconds && q.tip);
          if(!q.answers) {assert(q.tip);continue;}
          assert(!match(q,"") && match(q,"  "+q.answers[0].toUpperCase()+"  "));
          if(q.options) {
            assert.equal(new Set(q.options).size,q.options.length,q.prompt);
            assert.equal(q.options.filter(o=>match(q,o)).length,1);
          }
          if(q.pieces) {
            assert.equal(new Set(q.pieces).size,4);
            assert.deepEqual(q.pieces.join(" ").split(" ").sort(),q.answers[0].split(" ").sort());
          }
        }
      }
    }
  }
  console.log("Checked 30 English papers,",total,"tasks and 30 mini tests.");
  const readings = (await vite.ssrLoadModule("/src/data/pinyin.json")).default;
  assert.equal(readings["半途而廢"], "bàn tú ér fèi");
  assert.equal(readings["這件事只做了一半就放棄，真是半途而廢。"],
    "zhè jiàn shì zhǐ zuò le yí bàn jiù fàng qì， zhēn shì bàn tú ér fèi。");
  assert.match(readings["這件事只做了一半就放棄，真是＿。"], /zhǐ zuò/);
  assert.equal(readings["只有一隻鞋"], "zhǐ yǒu yì zhī xié");
  const { collections, films } = await vite.ssrLoadModule("/src/data/films.ts");
  const { englishAdventures, mandarinAdventures } = await vite.ssrLoadModule("/src/data/adventures.ts");
  assert.equal(englishAdventures.length,27);
  assert.deepEqual(mandarinAdventures.map(a=>a.id),films.map(f=>f.id));
  const adventures = [...englishAdventures,...mandarinAdventures];
  assert.equal(new Set(adventures.map(a=>a.id)).size,57);
  assert.equal(new Set(adventures.map(a=>a.title[1])).size,57);
  assert.equal(new Set(adventures.flatMap(a=>a.clues.map(c=>c[1]))).size,171);
  for (const film of adventures) {
    assert(collections[film.group]);
    assert.equal(film.clues.length,3);
    assert.equal(new Set(film.words).size,3);
    assert.equal(film.meanings.length,3);
    for (const row of [film.title,film.ending,...film.clues,...film.meanings]) {
      assert(row.length===3 && row.every(s=>s.trim()),film.title[1]);
    }
    if (englishAdventures.includes(film)) {
      assert(film.id>=100 && film.setting && film.props.length===3 && film.props.every(Boolean));
      assert.deepEqual(film.words,film.meanings.map(row=>row[1]));
    } else {
      for(const word of film.words) assert(readings[word],word);
    }
  }
  console.log("Checked 27 English and 30 Mandarin adventures with 171 distinct scene clues.");
  assert.equal(films.length, 30);
  assert.equal(new Set(films.map(f => f.id)).size, films.length);
  assert.deepEqual(films.slice(0,3).map(f => f.id), [0,1,2]);
  for (const {id,group,title,words,meanings} of films) {
    assert(collections[group] && title.every(Boolean));
    assert.equal(new Set(words).size,3);
    assert.equal(meanings.length,3);
    for (const word of words) assert(readings[word], word);
    for (let i=0; i<3; i++) {
      const clues = meanings.map(m=>m[i]);
      assert(clues.every(Boolean) && new Set(clues).size===3);
    }
    for (const ext of ["jpg","mp4"]) {
      assert(statSync("public/video/mandarin-"+id+"."+ext).size > 0);
    }
  }
  const { mandarinVoices, mandarinSettings, chooseSpeaker } = await vite.ssrLoadModule("/src/lib/mandarinVoice.ts");
  const available = [
    {lang:"en-US",name:"English"}, {lang:"zh-CN",name:"Natural"},
    {lang:"zh-Hant-HK",name:"Cantonese"}, {lang:"zh-TW",name:"Hanhan"},
    {lang:"zh_Hant_TW",name:"Yating"}, {lang:"cmn-TW",name:"Natural"},
  ];
  assert.deepEqual(mandarinVoices(available), [available[5],available[4],available[3],available[1]]);
  assert.deepEqual(mandarinVoices([]), []);
  const pair=[available[4],{lang:"zh-TW",name:"YunJhe Natural"}];
  const prefs={voice:"",tone:"warm",speaker:"both"};
  assert.deepEqual([0,1,2].map(turn=>chooseSpeaker(pair,prefs,turn)),[pair[1],pair[0],pair[1]]);
  assert.equal(chooseSpeaker(pair,{...prefs,speaker:"woman"},0),pair[0]);
  assert.equal(chooseSpeaker(pair,{...prefs,speaker:"man"},1),pair[1]);
  assert.equal(chooseSpeaker([pair[0]],prefs,0),pair[0]);
  assert.equal(chooseSpeaker([],prefs,0),undefined);
  const normal = mandarinSettings("你好",false,"warm");
  assert(normal.rate < 1 && normal.pitch > 1 && normal.pitch <= 1.1);
  assert(mandarinSettings("你好",true,"warm").rate < normal.rate);
  assert(mandarinSettings("你好",false,"calm").rate < normal.rate);
  assert.equal(new Set(blooms.map(b=>b.flower)).size,12);
  for(const b of blooms) {
    assert.equal(new Set(b.options).size,3);
    assert(b.options.includes(b.add) && b.sentence.includes(b.flower));
    for(const word of [b.seed,...b.options,b.flower,b.sentence]) assert(readings[word], word);
  }
  const keys = new Set([practiceKey("student"),practiceKey("student",9),bandASelectionKey("student"),practiceKey("other"),englishKey("student","toefl"),englishKey("student","ielts"),englishKey("other","ielts"),
    englishSelectionKey("student","toefl"),englishSelectionKey("student","ielts"),englishSelectionKey("other","toefl")]);
  globalThis.localStorage = {removeItem:key=>keys.delete(key)};
  resetPractice("student");
  assert.deepEqual([...keys],[practiceKey("other"),englishKey("other","ielts"),englishSelectionKey("other","toefl")]);
  delete globalThis.localStorage;
  const checkSlots = (part) => {
    for (let i=2;i<part.length;i++) {
      assert(!(part[i].answer===part[i-1].answer && part[i].answer===part[i-2].answer),"Three identical answer slots");
    }
    const counts = part[0].choices.map((_,i)=>part.filter(q=>q.answer===i).length);
    assert(Math.max(...counts)<=Math.ceil(part.length/counts.length),String(counts));
  };
  assert.equal(mini.length,10);
  for(const half of [mini.slice(0,5),mini.slice(5)]) checkSlots(half);
  for(const [i,q] of mini.entries()){
    assert(q.clue && q.choices[q.answer] && (i<5 ? q.audio : q.text));
    assert(![...listening,...reading].some(full=>(full.audio||full.text)===(q.audio||q.text)));
  }
  for(const [name,items] of Object.entries({listening,reading})) {
    for (const part of new Set(items.map(q=>q.part))) checkSlots(items.filter(q=>q.part===part));
    const answers = items.map(q => (q.answer+(q.shift??0))%q.choices.length);
    const old = {[name]:{answers,index:23,end:5000,submitted:false,assisted:true}};
    const migrated = readBook(old,1000);
    assert.equal(score(migrated[name],name),50);
    assert.equal(migrated[name].index,23);
    assert.equal(migrated[name].submitted,false);
    assert.deepEqual(readBook(migrated,1000),migrated);
    assert(readBook(old,5001)[name].submitted);
  }
  const day = n=>new Date(Date.UTC(2026,11,30+n)).toISOString().slice(0,10);
  const p = progresBaru();
  const record = (n,right)=>{p.review=answerHistory(p,"K1-001",right,day(n)); return p.review["K1-001"].stage;};
  assert.deepEqual([record(0,false),record(0,true),record(1,true),record(3,true),record(4,true),record(10,true),record(11,true),record(12,false)],[0,0,1,1,2,2,3,0]);
  for (let g=1;g<=6;g++){
    const pools = await Promise.all(RUMPUN.map(async group=>selangSeling(await Promise.all(mapelRumpun(group).map(async subject=>{
      const units = susunJalur(g,await muatSoal(g,subject));
      assert.deepEqual(unlocked(units,progresBaru()),units[0].soal);
      return unlocked(units,progresBaru(),1);
    })))));
    // Every subject has a card each day, and two of the four have a second one.
    const fair = cards => assert.deepEqual(pools.map(pool=>cards.filter(q=>pool.includes(q)).length).sort(),[1,1,2,2]);
    const fresh = pickReview(progresBaru(),day(0),pools);
    fair(fresh);
    // The old three-subject mix still gives two cards each.
    for (const pool of pools.slice(0,3)) assert.equal(pickReview(progresBaru(),day(0),pools.slice(0,3)).filter(q=>pool.includes(q)).length,2);
    for (const right of [false,true]) {
      let student=progresBaru();
      for(const q of pools.flat().slice(0,7)) student.review=answerHistory(student,q.id,right,day(0));
      const cards = pickReview(student,day(1),pools);
      assert.deepEqual(cards,pickReview(student,day(1),pools));
      assert.equal(new Set(cards).size,6);
      // Mistakes come back the next day; correct answers rest while there is something new.
      if(!right) assert(cards.filter(q=>student.review[q.id]).length>=3);
      else fair(cards);
      for(const [i,q] of cards.entries()) student=water(student,g,day(1),cards,i,q.kunci);
      assert.equal(student.daily[g].blooms,1);
      assert.equal(water(student,g,day(1),cards,5,"A"),student);
      assert.equal(student.totalDijawab,0);
    }
    // Two weeks of perfect answers: all four subjects every day, mostly new questions.
    let learner=progresBaru(), repeats=0;
    const shown=pools.map(()=>0), sciences=new Set();
    for(let n=0;n<14;n++) {
      const cards=pickReview(learner,day(n),pools);
      assert.equal(new Set(cards).size,6);
      fair(cards);
      pools.forEach((pool,i)=>shown[i]+=cards.filter(q=>pool.includes(q)).length);
      for(const q of cards) if(isSains(q.mapel)) sciences.add(q.mapel);
      if(n<3) repeats+=cards.filter(q=>learner.review?.[q.id]).length;
      for(const [i,q] of cards.entries()) learner=jawabKebun(learner,g,day(n),cards,i,q.kunci);
      assert.equal(learner.totalDijawab,6*(n+1));
      assert.equal(learner.jalur.madu,10*(n+1));
    }
    // Repeats in the first three days only happen when a first topic has fewer than six questions.
    if(pools.every(pool=>pool.length>=6)) assert.equal(repeats,0,"grade "+g);
    assert(shown.every(n=>Math.abs(n-21)<=2),"grade "+g+" "+shown);
    assert.equal(sciences.size,3);
    // A wrong answer joins the mistake list, and answering twice counts once.
    const cards=pickReview(progresBaru(),day(0),pools);
    const other="ABCD".split("").find(h=>h!==cards[0].kunci);
    const slip=jawabKebun(progresBaru(),g,day(0),cards,0,other);
    assert.deepEqual(slip.salahIds,[cards[0].id]);
    assert.equal(jawabKebun(slip,g,day(0),cards,0,cards[0].kunci),slip);
    for (const [, , name, words] of vocabulary[g]) {
      const topic=mandarin(g).filter(q=>q.topik.zh===name);
      for (const [word,pinyin,,,gap] of words) {
        assert(topic.some(q=>q.teks.en.pilihan[q.kunci]===word));
        const i=gap.split("＿")[0].match(/\p{Script=Han}/gu)?.length??0;
        const syllables=readings[gap.replace("＿",word)].match(/\p{Script=Latin}+/gu);
        const actual=syllables.slice(i,i+word.length).join(" ");
        // 一 takes a different tone before some syllables.
        const normalizeTone=s=>s.replace(/y[ìíī](?= |$)/gu,"yī");
        assert.equal(normalizeTone(actual),normalizeTone(pinyin),word+" "+actual+" / "+pinyin);
      }
    }
  }
  {
    let kid=progresBaru();
    assert.equal(bukaHadiah(kid,"2026-12-25"),kid);
    for(const task of tugasUntuk("mtk")) { kid=catatMisi(kid,task,"2026-12-25"); assert.equal(catatMisi(kid,task,"2026-12-25"),kid); }
    kid=bukaHadiah(kid,"2026-12-25");
    assert.equal(sisaMadu(kid),15);
    assert.equal(bukaHadiah(kid,"2026-12-25"),kid);
    // Each explore mission has its own check mark; the shared one saved by earlier versions still counts.
    const only=catatMisi(progresBaru(),"jelajah:detektif","2026-12-25").misi;
    assert(misiSelesai(only,"jelajah:detektif") && !misiSelesai(only,"jelajah:cerita") && !misiSelesai(only,"jelajah:percobaan"));
    assert(misiSelesai({hari:"2026-12-25",selesai:["jelajah"]},"jelajah:cerita"));
    assert.deepEqual(misiHari(kid,"2026-12-26").selesai,[]);
    assert.equal(new Set(HIASAN.map(h=>h.id)).size,12);
    assert.equal(beli(kid,"jamur"),kid);
    kid={...kid,jalur:{...kid.jalur,madu:25}};
    const home=beli(kid,"jamur");
    assert.equal(sisaMadu(home),5);
    assert.equal(home.jalur.madu,25);
    assert.equal(beli(home,"jamur"),home);
    assert.deepEqual(rumahDari(taruh(home,"jamur",200,-5)).taruh.jamur,[94,6]);
    assert.equal(taruh(home,"roket",5,5),home);
    assert(!rumahDari(simpanHiasan(home,"jamur")).taruh.jamur && rumahDari(simpanHiasan(home,"jamur")).punya.includes("jamur"));
  }
  console.log("Checked the daily mission, its gift and Bibi's home.");
  console.log("Checked review intervals, daily progress, character recipes, mini questions and answer migration.");
  const { storyFrame, storyAudioCues, genres, series } = await vite.ssrLoadModule("/src/data/stories.ts");
  const { chineseStories } = await vite.ssrLoadModule("/src/data/chineseStories.ts");
  const { englishStories } = await vite.ssrLoadModule("/src/data/englishStories.ts");
  const { englishWords } = await vite.ssrLoadModule("/src/lib/englishLookup.ts");
  function checkEnglish(text) {
    const parts = englishWords(text);
    assert.equal(parts.map(part => part.text).join(""), text);
    for (const { text: word, meaning } of parts) {
      // Numerals such as 1st and 3rd are exercise labels, not English words.
      if (/\b[A-Za-z]/.test(word)) {
        assert(meaning?.[0] && /\p{Script=Han}/u.test(meaning[1]), word + " in " + text);
      } else assert(!meaning, word);
    }
  }
  const sample = englishWords("Little Cat put on his backpack.");
  assert.deepEqual(sample.find(p => p.text === "put on").meaning, ["mengenakan", "穿上、戴上"]);
  assert.deepEqual(sample.find(p => p.text === "backpack").meaning, ["ransel", "背包"]);
  assert(!englishWords("put ___ on").some(p => p.text === "put on"));
  assert.equal(englishWords("I’m")[0].meaning[0], englishWords("I'm")[0].meaning[0]);
  assert.notDeepEqual(englishWords("Rose")[0].meaning, englishWords("rose")[0].meaning);
  for (const book of englishStories) {
    for (const line of book.lines) checkEnglish(line[1]);
    for (const [prompt] of book.quiz) checkEnglish(prompt);
  }
  const { sentenceWords } = await vite.ssrLoadModule("/src/lib/wordLookup.ts");
  const sentences = chineseStories.flatMap(book => [
    ...book.lines.map(line => line[2]), ...book.quiz.map(([prompt]) => prompt),
  ]);
  for (const topics of Object.values(vocabulary)) {
    for (const [, , , words] of topics) {
      for (const [word, , , , gap] of words) sentences.push(gap, gap.replace("＿", word));
    }
  }
  const { latihan } = await vite.ssrLoadModule("/src/data/bank/kalimat.ts");
  for (const [grade, topics] of Object.entries(latihan)) {
    assert.equal(topics.length, vocabulary[grade].length);
    topics.forEach((rows, i) => {
      assert.equal(rows.length, vocabulary[grade][i][3].length, vocabulary[grade][i][1]);
      const pictures = rows.map(row => row[4]).filter(Boolean);
      assert.equal(new Set(pictures).size, pictures.length, "One picture for two words in " + vocabulary[grade][i][1]);
      rows.forEach(([gap, tiles, indonesia, english], n) => {
        const word = vocabulary[grade][i][3][n][0];
        assert(gap.split("＿").length === 2 && !gap.includes(word), gap);
        assert(tiles.replaceAll(" ", "").includes(word) && /[。？！]$/.test(tiles), tiles);
        const pieces = tiles.slice(0, -1).split(" ");
        assert(pieces.length >= 4 && new Set(pieces).size === pieces.length, tiles);
        assert(indonesia && english && !/\p{Script=Han}/u.test(indonesia + english), tiles);
        sentences.push(gap, gap.replace("＿", word), tiles.replaceAll(" ", ""));
      });
    });
  }
  sentences.push(...blooms.map(b => b.sentence));
  // The story at the end of each topic leaves out each of its five words once.
  const { ceritaKata } = await vite.ssrLoadModule("/src/data/ceritaKata.ts");
  const storyReadings = { ...readings, ...(await vite.ssrLoadModule("/src/data/ceritaPinyin.json")).default };
  for (const [grade, topics] of Object.entries(vocabulary)) {
    assert.equal(ceritaKata[grade].length, topics.length);
    topics.forEach(([, name, , words], i) => {
      const { judul, baris, gambar } = ceritaKata[grade][i];
      const gaps = baris.flatMap(([zh]) => [...zh.matchAll(/\{(.+?)\}/g)].map(m => m[1]));
      assert.deepEqual([...gaps].sort(), words.map(([w]) => w).sort(), "Story words in " + name);
      assert(gambar && judul.every(Boolean), name);
      const rest = baris.map(([zh]) => zh.replace(/\{.+?\}/g, "＿")).join("");
      for (const [w] of words) assert(w.length === 1 || !rest.includes(w), w + " is given away in " + name);
      for (const line of baris) {
        assert.equal(line.length, 3);
        const marks = line.map(x => x.split("{").length - 1);
        assert(marks[0] <= 1 && new Set(marks).size === 1, line[0]);
        assert(!/\p{Script=Han}/u.test(line[1] + line[2]), line[0]);
      }
      for (const text of [judul[0], ...baris.map(line => line[0].replace(/[{}]/g, ""))]) {
        assert.equal(storyReadings[text]?.match(/\p{Script=Latin}+/gu).length, text.match(/\p{Script=Han}/gu).length, text);
      }
    });
  }
  // Every character of every word can be written, and a second round of writing brings new words.
  const { kataTulis, KATA_TULIS } = await vite.ssrLoadModule("/src/lib/jalur.ts");
  for (const [grade, topics] of Object.entries(vocabulary)) {
    const strokes = (await vite.ssrLoadModule(`/src/data/goresan/${grade}.json`)).default;
    for (const [, name, , words] of topics) {
      for (const char of words.flatMap(([w]) => [...w])) {
        assert(strokes[char]?.strokes.length && strokes[char].strokes.length === strokes[char].medians.length, "Strokes of " + char);
      }
      const rounds = [0, 1].map(n => kataTulis(words, n).map(([w]) => w));
      assert(rounds.every(r => new Set(r).size === KATA_TULIS), name);
      assert.equal(new Set(rounds.flat()).size, words.length, "Two rounds cover the words of " + name);
    }
  }
  for (const text of sentences) {
    const parts = sentenceWords(text);
    assert.equal(parts.map(p => p.text).join(""), text);
    for (const part of parts) {
      if (!/\p{Script=Han}/u.test(part.text)) {
        assert(!part.meaning && !part.reading, text);
        continue;
      }
      assert(part.meaning?.length === 2 && part.meaning.every(Boolean), part.text + " in " + text);
      assert(part.reading && part.reading.split(" ").length === part.text.length, part.text + " in " + text);
    }
  }
  const alarm = sentenceWords("鬧鐘響了，我立刻＿，離開溫暖的被窩。");
  assert.deepEqual(alarm[0], {text:"鬧鐘", reading:"nào zhōng", meaning:["jam weker", "alarm clock"]});
  assert.deepEqual(alarm.filter(p => p.meaning).map(p => p.text), ["鬧鐘","響","了","我","立刻","離開","溫暖","的","被窩"]);
  console.log("Checked word translations and pinyin in", sentences.length, "Chinese prompts and examples.");
  const bandAReadings=(await vite.ssrLoadModule("/src/data/bandAPinyin.json")).default;
  const { zhuyin } = await vite.ssrLoadModule("/src/lib/zhuyin.ts");
  // Correspondences checked against ICU Latin-Bopomofo and the Taiwan MOE spelling table.
  // Taiwan horizontal notation puts the neutral-tone dot before the syllable.
  const readingExamples = {
    "zhī":"ㄓ", "zhí":"ㄓˊ", "shǐ":"ㄕˇ", "rì":"ㄖˋ", "ma":"˙ㄇㄚ", "mā":"ㄇㄚ",
    "yuán":"ㄩㄢˊ", "yǔn":"ㄩㄣˇ", "jué":"ㄐㄩㄝˊ", "jūn":"ㄐㄩㄣ", "qióng":"ㄑㄩㄥˊ",
    "shuǐ":"ㄕㄨㄟˇ", "liú":"ㄌㄧㄡˊ", "lǜ":"ㄌㄩˋ", "nüè":"ㄋㄩㄝˋ", "ér":"ㄦˊ", "wěng":"ㄨㄥˇ",
  };
  for (const [spelling, expected] of Object.entries(readingExamples)) assert.equal(zhuyin(spelling), expected);
  for (const dictionary of [readings, bandAReadings]) {
    for (const [text, reading] of Object.entries(dictionary)) {
      const syllables = reading.match(/\p{Script=Latin}+/gu) ?? [];
      assert.equal(syllables.length, text.match(/\p{Script=Han}/gu)?.length ?? 0, text);
      for (const syllable of syllables) {
        assert.match(zhuyin(syllable), /^(?:˙[ㄅ-ㄩ]+|[ㄅ-ㄩ]+[ˊˇˋ]?)$/u, syllable);
      }
    }
  }
  assert.equal(tocflTests.length,15);
  const allSheets = new Set();
  for (const [index,form] of tocflTests.entries()) for(const [key,section] of Object.entries(form)) {
    assert.equal(section.length,key==="mini"?10:50);
    const signature=section.map(q=>q.text||q.audio||q.image).join("|");
    assert(!allSheets.has(signature));
    allSheets.add(signature);
    const attempt={answers:section.map(q=>q.answer),layout:2,index:4,end:5000,remaining:50,submitted:false,assisted:true};
    const saved=readBook({[key]:attempt},1000,index);
    assert.equal(score(saved[key],key,index),section.length);
    assert.equal(readBook(saved,5001,index)[key].submitted,key!=="mini");
    if(key==="mini") {
      for(const item of section) assert(![...form.listening,...form.reading].some(q=>(q.text||q.audio)===(item.text||item.audio)));
    }
    for (const part of new Set(section.map(q=>q.part))) checkSlots(section.filter(q=>q.part===part));
    for (const q of section) {
      assert(q.choices[q.answer] && q.clue);
      assert.equal(q.choices.length,q.part===8 ? 6 : [4,9].includes(q.part) ? 4 : 3);
      assert.equal(new Set(q.choices).size, q.choices.length);
      for(const text of [q.text,q.audio,...q.choices,q.clue]) {
        if(text && /\p{Script=Han}/u.test(text)) assert(bandAReadings[text] || readings[text],text);
      }
      if (key==="listening" || (key==="mini" && section.indexOf(q)<5)) assert(q.audio);
      else assert(q.text || q.image);
      if (q.spokenOptions) assert(q.choices.every((choice)=>q.audio.includes(choice)));
    }
  }
  const { englishTopics } = await vite.ssrLoadModule("/src/data/englishSets.ts");
  const { bandATopics } = await vite.ssrLoadModule("/src/data/bandASets.ts");
  let smallSets = 0;
  for(const [exam,topics] of Object.entries({...englishTopics,tocfl:bandATopics})) {
    const used=new Set();
    assert(topics.length>=8);
    assert.equal(new Set(topics.map(t=>t.id)).size,topics.length);
    for(const topic of topics) {
      assert(topic.title.id && topic.title.en && topic.title.zh && topic.sets.length>=3,exam+" "+topic.id+" "+topic.sets.length);
      for(const set of topic.sets) {
        smallSets++;
        assert(set.items.length>=3 && set.items.length<=10,exam+" "+topic.id+" "+set.title+" "+set.items.length);
        for(const item of set.items) {assert(!used.has(item)); used.add(item);}
      }
    }
    // Everything except long writing tasks can be practised in a small set.
    if(exam!=="tocfl") for(const q of englishTests[exam].flatMap(t=>t.flatMap(s=>s.items)))
      assert(used.has(q) || (!q.answers && !q.seconds),exam+" "+q.group);
    console.log(exam,topics.map(t=>t.id+" "+t.sets.length).join(", "));
  }
  console.log("Checked",smallSets,"small topic sets.");
  {
    const { readVolume, setVolume, voiceGain, effectGain, followVolume, VOLUME_AWAL } = await vite.ssrLoadModule("/src/lib/volume.ts");
    assert.deepEqual(readVolume(null), VOLUME_AWAL);
    assert(VOLUME_AWAL.voice < 94 && VOLUME_AWAL.effects < 46);
    assert.equal(readVolume(null, "off").effects, 0);
    assert.deepEqual(readVolume('{"voice":250,"effects":-4,"muted":true}'), {voice:100, effects:0, muted:true});
    for (const broken of ["", "null", "[]", "{", '{"voice":"loud"}']) assert.deepEqual(readVolume(broken), VOLUME_AWAL, broken);
    const video = {volume:1, muted:false}, stop = followVolume(video);
    assert.equal(video.volume, .55);
    setVolume({voice:20});
    assert.equal(video.volume, .2);
    setVolume({muted:true});
    assert(video.muted && voiceGain() === 0 && effectGain() === 0);
    setVolume({muted:false});
    assert(!video.muted && voiceGain() === .2 && effectGain() === .3);
    stop(); setVolume({voice:90});
    assert.equal(video.volume, .2);
  }
  for (const sound of ["tap", "retry", "correct"]) assert(statSync("public/sounds/"+sound+".mp3").size > 0);
  const books = [...englishStories, ...chineseStories];
  const frames = new Set();
  assert.equal(englishStories.length, 25);
  assert.equal(chineseStories.length, 25);
  assert.equal(new Set(books.map(book => book.id)).size, books.length);
  for (const language of [0, 1, 2]) {
    assert.equal(new Set(books.map(book => book.title[language])).size, books.length);
    assert.equal(new Set(books.map(book => book.lines.map(line => line[language]).join(""))).size, books.length);
  }
  assert.equal(new Set(englishStories.map(book => book.englishAudio?.file)).size, 25);
  assert.equal(series.length, 2);
  for (const library of [englishStories, chineseStories]) {
    const inLibrary = id => library.some(book => book.id === id);
    const trilogy = series.find(collection => collection.books.every(inLibrary));
    assert(trilogy?.title.every(Boolean));
    assert.equal(new Set(trilogy.books).size, 3);
  }
  let details = 0, bookQuestions = 0;
  for (const story of books) {
    const english = englishStories.includes(story);
    assert(genres[story.genre] && story.title.every(Boolean));
    assert(story.lines.length >= 6 && story.lines.every(line => line.length === 3 && line.every(Boolean)));
    assert.deepEqual(story.quiz.map(q => q[3].skill), ["recall","recall","sequence","inference"], story.id);
    for (const [index, [question, options, answer, clue]] of story.quiz.entries()) {
      bookQuestions++;
      assert(Number.isInteger(clue.page) && clue.page > 0 && clue.page <= story.lines.length, question);
      assert(Number.isInteger(clue.look) && clue.look >= 0 && clue.look <= story.lines.length, question);
      assert.notEqual(clue.look, clue.page, "Do not show the answer page before an attempt: " + question);
      const previewFrame = storyFrame(story, english, story.lines.length + index);
      const clueFrame = storyFrame(story, english, clue.page - 1);
      assert(previewFrame.tile !== clueFrame.tile || previewFrame.sheet !== clueFrame.sheet, question);
      if (clue.icons) assert(clue.icons.length === 3 && clue.icons.every(Boolean), question);
      if (clue.skill === "inference") assert(clue.why?.length === 3 && clue.why.every(Boolean), question);
      assert(question && options[answer] && options.every(Boolean));
      assert.equal(new Set(options).size, 3);
      for (const text of [question, ...options]) assert.equal(/\p{Script=Han}/u.test(text), !english, text);
    }
    for (let page = 0; page <= story.lines.length + story.quiz.length; page++) {
      const {sheet, tile, size, detail} = storyFrame(story, english, page);
      assert(statSync("src/assets/stories/" + sheet + ".webp").size > 0);
      const preview = statSync("src/assets/story-previews/" + sheet + ".webp");
      assert(preview.size > 0 && preview.size < 65536, sheet);
      assert(Number.isInteger(tile) && tile >= 0 && tile < size * size, story.id);
      if (page < story.lines.length) {
        const frame = sheet + "/" + tile;
        if ("row" in story.art && (page === 1 || page === 4)) {
          const previous = storyFrame(story, english, page - 1);
          assert(detail && previous.sheet === sheet && previous.tile === tile, story.id);
          details++;
        } else {
          assert(!detail && !frames.has(frame), frame);
          frames.add(frame);
        }
      }
    }
    assert.equal(!!story.englishAudio, english, story.id);
    if (!english) continue;
    const { file, pages } = story.englishAudio;
    assert(statSync("public/sounds/stories/"+file+".mp3").size > 0);
    const cues = storyAudioCues(story);
    assert.equal(cues.file, file);
    assert.equal(cues.pages.length, story.lines.length, file);
    assert.deepEqual(cues.pages.filter(at => at !== null), pages, file);
    assert.deepEqual(cues.pages.flatMap((at,i) => at === null ? [i] : []), "row" in story.art ? [1,4] : [], file);
    assert.equal(pages[0], 0);
    assert(pages.every((time,i)=>Number.isFinite(time) && (!i || time > pages[i-1])),file);
  }
  const { recordingId, hasRecording } = await vite.ssrLoadModule("/src/lib/mandarinAudio.ts");
  assert.equal(recordingId("你好"), "86938da3");
  const clips = JSON.parse(readFileSync("src/data/mandarinAudio.json", "utf8"));
  assert.deepEqual(readdirSync("public/sounds/zh").sort(), clips.map(id => id + ".mp3").sort(), "Listed recordings and files differ");
  for (const id of clips) assert(statSync("public/sounds/zh/" + id + ".mp3").size > 1000, id);
  const spoken = [1,2,3,4,5,6].flatMap(grade => mandarin(grade)).filter(q => !q.pola || !q.suaraAkhir).map(q => q.suara);
  assert(spoken.filter(hasRecording).length > spoken.length * .95, "Too few Chinese words and sentences have a recording");
  assert.equal(frames.size, 213);
  assert.equal(details, 92);
  assert.equal(bookQuestions, 200);
  console.log("Checked 1,500 Band A questions and 150 mini questions, sound effects, 50 stories,", frames.size + details, "illustrated pages,", bookQuestions, "reading questions, 25 narration tracks and", clips.length, "Mandarin recordings.");
  const ids = new Set();
  const nodes = new Set(), rightLetters = { A: 0, B: 0, C: 0, D: 0 };
  const { mathModels } = await vite.ssrLoadModule("/src/data/theoryMath.ts");
  const { englishLabs, chineseIdeas } = await vite.ssrLoadModule("/src/data/theoryLanguage.ts");
  const { filmPlan, cutCount } = await vite.ssrLoadModule("/src/lib/theoryFilm.ts");
  const { filmScript, spoken: videoSpeech } = await vite.ssrLoadModule("/src/lib/filmScript.ts");
  const { recordingId: lineId, bibiHello } = await vite.ssrLoadModule("/src/lib/mandarinAudio.ts");
  const videoLines = { id: new Map([[lineId(bibiHello.id), bibiHello.id]]), en: new Map([[lineId(bibiHello.en), bibiHello.en]]) };
  const theoryTopics = new Set();
  let examples = 0;
  for (let grade = 1; grade <= 6; grade++) {
    let path = jalurBaru();
    let progress = progresBaru();
    for (const subject of ["mtk", "zh", "eng"]) {
      const bank = await muatSoal(grade, subject);
      if (subject === "zh") {
        assert.deepEqual(bank, mandarin(grade));
        assert.equal(bank.filter(q => !q.pola).length, 110);
        for (const kind of ["dialog", "baca", "dengar", "susun"]) assert.equal(bank.filter(q => q.pola === kind).length, 55, kind);
        for (const h of labels) assert(bank.filter(q => q.kunci === h).length >= bank.length / 6, h + grade);
      }
      for (const question of bank) {
        assert.equal(question.kelas, grade);
        assert.equal(mapelDariId(question.id), subject);
        if(question.extension) for(const locale of ["id","en","zh"]) {
          const { pertanyaan,pilihan,pembahasan }=question.teks[locale];
          assert(pertanyaan && pembahasan.length && pilihan[question.kunci],question.id);
          assert.equal(new Set(Object.values(pilihan)).size,4,question.id);
          if(subject==="mtk") assert(pembahasan[0].includes(pilihan[question.kunci]));
        }
        assert(!ids.has(question.id), question.id);
        ids.add(question.id);
        if (subject === "eng") {
          checkEnglish(question.teks.en.pertanyaan);
          checkEnglish(question.teks.en.pilihan[question.kunci]);
          if (question.suara) checkEnglish(question.suara);
          if (question.visual?.j === "bacaan") {
            if (question.visual.judul) checkEnglish(question.visual.judul);
            question.visual.baris.forEach(checkEnglish);
          }
        }
        if (subject !== "zh") continue;
        for (const locale of ["id", "en", "zh"]) {
          const { pertanyaan, pilihan, pembahasan } = question.teks[locale];
          const answer = pilihan[question.kunci];
          assert.equal(new Set(Object.values(pilihan)).size, 4);
          assert(answer && pertanyaan && pembahasan[0].startsWith(question.kata + " · "));
          assert(pembahasan[1].includes(question.kata));
          if (question.susunan) {
            assert.equal(answer, question.suara);
            assert(answer.startsWith(question.susunan.join("")));
            // The first word is given, so every choice begins with it.
            assert(Object.values(pilihan).every(x => x.startsWith(question.susunan[0])), question.id);
            continue;
          }
          if (question.pola === "baca") {
            assert(pertanyaan.endsWith("\n" + question.kata) && question.suara === question.kata);
            assert(locale === "zh" ? pembahasan[0].endsWith(answer) : pembahasan[0].endsWith(" · " + answer), question.id);
            continue;
          }
          assert.equal(answer, question.kata);
          if (question.pola === "gambar") {
            assert(!pertanyaan.includes(answer) && question.suara === answer && question.suaraAkhir);
          } else if (question.suaraAkhir) {
            assert.equal(pertanyaan.split("＿").length, 2);
            assert(pertanyaan.replace("＿", answer).endsWith(question.suara));
          } else {
            assert.equal(question.suara, answer);
          }
        }
      }
      progress = catatJawaban(progress, bank[0], true, "ulang", "");
      const units = susunJalur(grade, bank);
      const original=susunJalur(grade,bank.filter(q=>!q.extension));
      assert.deepEqual(units.slice(0,original.length),original);
      const added=subject==="mtk"?6:5;
      assert.equal(units.length,original.length+added);
      if (subject !== "mtk") assert(units.slice(-added).every(u=>u.soal.filter(q=>!q.pola).length===10 && u.simpul.length===4));
      else {
        const more = bank.filter(q => q.more);
        // Saved progress points at these ids, so the same id must always mean the same question.
        const print = createHash("sha256").update(JSON.stringify(more.map(q => [q.id, q.kunci, q.teks.id.pertanyaan, q.teks.id.pilihan[q.kunci]]))).digest("hex").slice(0, 12);
        assert.equal(print, morePrints[grade], "extra Math practice changed in grade " + grade);
        assert.equal(meta.kelas[grade].total, bank.length, "run node scripts/count-practice.mjs");
        for (const row of meta.kelas[grade].topik) assert.equal(row.jumlah, bank.filter(q => q.topik.id === row.nama.id).length, row.nama.id);
        const texts = new Set(bank.filter(q => !q.more).map(q => q.teks.id.pertanyaan));
        for (const q of more) {
          assert(!texts.has(q.teks.id.pertanyaan), q.id);
          texts.add(q.teks.id.pertanyaan);
          for (const lang of ["id", "en", "zh"]) {
            const { pertanyaan, pilihan, pembahasan } = q.teks[lang];
            assert.equal(new Set(Object.values(pilihan)).size, 4, q.id);
            for (const s of [pertanyaan, ...Object.values(pilihan), ...pembahasan]) {
              assert(s.trim(), q.id);
              assert.doesNotMatch(s, /NaN|undefined|Infinity|\[object/, q.id);
              const parts = s.split("$");
              assert(parts.length % 2, q.id);
              parts.forEach((x, i) => i % 2 && katex.renderToString(x, { throwOnError: true }));
            }
          }
        }
        // Topics keep their order and every old step id, so earlier progress still fits.
        const before = susunJalur(grade, bank.filter(q => !q.more));
        assert.deepEqual(units.map(u => u.id), before.map(u => u.id));
        for (const [i, u] of units.entries()) {
          const steps = new Set(u.simpul.map(s => s.id));
          assert(before[i].simpul.every(s => steps.has(s.id)), u.id);
          assert(u.soal.length >= 50 && u.simpul.length >= 7, u.id);
          for (const s of u.simpul.filter(s => s.jenis === "pelajaran")) {
            assert(s.soal.length >= 9 && s.soal.length <= 11, s.id);
            const kinds = s.soal.map((q, n) => bentukSoal(q, n, s.soal.length));
            assert.equal(kinds.filter(k => k === "tebak").length, 2, s.id);
            s.soal.forEach((q, n) => {
              assert(labels.includes(tebakanBibi(q)));
              if (kinds[n] === "ketik") for (const lang of ["id", "en", "zh"]) {
                assert(q.teks[lang].pilihan[q.kunci].startsWith(jawabanAngka(q, lang).angka), q.id);
              }
            });
          }
        }
        // A learner who finished the old, shorter topic is not sent back or locked out.
        const done = { ...jalurBaru(), selesai: Object.fromEntries(before[0].simpul.map(s => [s.id, 1])) };
        assert(lulus(units[0], done) && tumbuh(units[0], done) === units[0].simpul.length);
        const next = simpulKini(units, done);
        assert.equal(next, units[1].simpul[0].id);
        assert.equal(statusSimpul(units[0], units[0].simpul.find(s => !done.selesai[s.id]), done, next), "terbuka");
        assert.equal(statusSimpul(units[1], units[1].simpul[1], done, next), "terkunci");
        // The topic test opens early, after two lessons and the chest.
        const early = { ...jalurBaru(), selesai: Object.fromEntries(units[0].simpul.slice(0, 3).map(s => [s.id, 1])) };
        const test = units[0].simpul.at(-1);
        assert.equal(statusSimpul(units[0], test, early, simpulKini(units, early)), "terbuka");
        assert.equal(statusSimpul(units[0], test, jalurBaru(), simpulKini(units, jalurBaru())), "terkunci");
      }
      if (subject === "zh") assert.equal(units.length, vocabulary[grade].length);
      for (const unit of units) {
        const name = unit.topik[0].en;
        assert(!theoryTopics.has(unit.id), unit.id);
        theoryTopics.add(unit.id);
        assert(unit.simpul.length >= 4 && unit.simpul.length <= (subject === "mtk" ? 8 : 6), unit.id+" map size "+unit.simpul.length);
        assert(statSync(`public/theory/${unit.id}.mp4`).size > 10000, unit.id);
        const plan = filmPlan(unit, subject);
        if (plan.cards) assert(plan.cards.every(c=>c.picture && c.term && c.gap!==c.sentence), unit.id);
        for (const lang of ["en","id","zh"]) {
          const { cuts, answer, choices } = filmScript(plan, lang);
          assert.equal(cuts.length, cutCount, unit.id);
          assert(cuts.every(lines=>lines.length && lines.every(line=>line.text.trim() &&
            !/undefined|NaN/.test(line.text+(line.speech??"")))), unit.id);
          assert.equal(new Set(choices).size, 3, unit.id+" choices "+choices);
          assert(choices.includes(answer), unit.id);
          for (const { text, lang: voice } of cuts.flatMap(videoSpeech)) if (voice !== "zh") {
            const id = lineId(text);
            assert((videoLines[voice].get(id) ?? text) === text, "Two lines share a recording: " + text);
            videoLines[voice].set(id, text);
          }
        }
        const idea = subject === "mtk" ? mathModels[name]?.idea : subject === "eng" ? englishLabs[name]?.idea : chineseIdeas[name];
        for (const locale of ["en","id","zh"]) assert(idea?.[locale]?.trim(), unit.id+" "+locale);
        if (subject === "mtk") {
          const trials = [1,2,3,4,5].map(mathModels[name].example);
          assert.equal(new Set(trials.map(([,answer])=>String(answer))).size,5,name);
          for (const [expression,answer,drawing] of trials) {
            assert(expression && String(answer).length,name);
            assert.doesNotMatch(expression+" "+answer,/NaN|undefined|Infinity/,name);
            assert(drawing?.length,name);
            if (typeof drawing === "string") assert.doesNotMatch(drawing,/NaN|undefined|Infinity/,name);
            else assert(drawing.slice(1).every(Number.isFinite),name);
          }
          examples += trials.length;
        } else if (subject === "eng") {
          const lines = englishLabs[name].lines;
          assert(lines.length>=3,name);
          for (const line of lines) {
            const [, ...tiles] = line.split(" ");
            assert(tiles.length>=3 && tiles.every(Boolean),line);
            checkEnglish(tiles.join(" "));
          }
          examples += lines.length;
        } else {
          const words = vocabulary[grade].find(([,title])=>title===name)[3];
          assert.equal(new Set(words.map(w=>w[0])).size,5,name);
          for (const tip of Object.values(idea)) {
            for (const phrase of tip.match(/\p{Script=Han}+/gu) ?? []) {
              assert.equal(readings[phrase]?.match(/\p{Script=Latin}+/gu)?.length,phrase.length,phrase);
            }
          }
          examples += words.length;
        }
        if (subject !== "eng") {
          for (const locale of ["id", "en", "zh"]) {
            if (subject === "mtk") {
              assert(mathTip(unit.topik[0].en, locale), unit.id);
              for (const q of unit.soal) assert.doesNotMatch(problemTip(q, locale), /undefined|NaN/);
            }
            else for (const q of semuaSoal(unit)) assert(wordHint(q, locale), q.id);
          }
          for (const level of [0, 1, 2]) {
            const rounds = planRace(unit.soal, level);
            assert.equal(new Set(rounds.map(r => r.q.id)).size, 5);
            for (const r of rounds) {
              // The race shuffles its options, so the letters differ from the bank but the answer does not.
              const bank = unit.soal.find(q => q.id === r.q.id);
              assert(bank && r.ms > 0 && labels.includes(r.bot));
              for (const lang of ["id", "en", "zh"]) assert.equal(r.q.teks[lang].pilihan[r.q.kunci], bank.teks[lang].pilihan[bank.kunci]);
              assert.equal(r.asal[r.q.kunci], bank.kunci);
              rightLetters[r.q.kunci]++;
              const right = r.q.kunci;
              const wrong = labels.find(letter => letter !== right);
              const rival = { ...r, bot: right };
              assert.deepEqual(scoreRound(rival, right, 0), {pick:right, you:3, bibi:2});
              assert.deepEqual(scoreRound(rival, right, r.ms + 1), {pick:right, you:2, bibi:3});
              assert.deepEqual(scoreRound(rival, right, 0, true), {pick:right, you:2, bibi:2});
              assert.deepEqual(scoreRound(rival, wrong, 0), {pick:wrong, you:0, bibi:2});
              assert.deepEqual(scoreRound({...r, bot:wrong}, right, 0), {pick:right, you:2, bibi:0});
              assert.deepEqual(scoreRound({...r, bot:wrong}, wrong, 0), {pick:wrong, you:0, bibi:0});
            }
          }
        }
        const lessons = unit.simpul.filter((s) => s.jenis === "pelajaran");
        assert(lessons.length >= 2 && lessons.length <= (subject === "mtk" ? 6 : 4));
        if (subject === "zh") {
          const kind = q => q.pola ?? (q.suaraAkhir ? "kalimat" : "arti");
          assert.deepEqual(lessons.map((s) => s.soal.filter(q => !q.pola).length), [5, 5]);
          assert(lessons[0].soal.every(q => ["arti", "baca", "dengar", "gambar"].includes(kind(q))));
          assert(lessons[1].soal.every(q => ["kalimat", "dialog", "susun"].includes(kind(q))));
          // Games, the test and the Daily Garden only get questions whose answer is the word itself.
          assert(unit.soal.every(q => q.teks.en.pilihan[q.kunci] === q.kata));
          let learner = progresBaru();
          const spare = semuaSoal(unit).filter(q => q.pola !== "dengar");
          for (const lesson of lessons) {
            assert.equal(banyakSoal(lesson), SOAL_MANDARIN);
            // Also without a Mandarin voice, two rounds in a row are mostly different.
            const pool = lesson.soal.filter(q => q.pola !== "dengar");
            const rounds = [0, 1].map(() => {
              const round = pilihSoal(pool, learner);
              assert.equal(new Set(round.map(q => q.id)).size, SOAL_MANDARIN);
              assert.equal(new Set(round.map(q => q.kata)).size, 5, unit.id);
              assert(new Set(round.map(kind)).size >= 2, unit.id);
              round.forEach((q, i) => assert(!i || q.kata !== round[i - 1].kata, unit.id));
              const again = soalPengganti(round[0], spare, round, learner);
              assert(again.kata === round[0].kata && !round.includes(again), round[0].id);
              for (const q of round) { catatTampil(q); learner = catatJawaban(learner, q, true, "ulang", ""); }
              return round.map(q => q.id);
            });
            const fresh = Math.min(SOAL_MANDARIN, pool.length - SOAL_MANDARIN);
            assert(rounds[1].filter(id => !rounds[0].includes(id)).length >= Math.min(5, fresh), unit.id);
          }
          const exam = soalUjian(unit, learner);
          assert.equal(exam.length, 8);
          assert(new Set(exam.map(q => q.kata)).size === 5 && exam.every(q => unit.soal.includes(q)));
          const missed = unit.simpul[0].soal.find(q => q.pola === "dengar").id;
          assert.equal(soalLatihanHati([unit], jalurBaru(), [missed])[0].id, missed);
          assert(soalLatihanHati([unit], jalurBaru(), [missed], false).every(q => q.pola !== "dengar"));
        }
        for (const step of unit.simpul) {
          assert(!nodes.has(step.id), step.id);
          nodes.add(step.id);
          assert.equal(simpulKini(units, path), step.id);
          path = selesaikanSimpul(path, step.id, 10);
        }
      }
      assert.equal(simpulKini(units, path), null);
    }
    for (const prefix of ["", "C", "E"]) {
      assert.deepEqual(progress.perKelas[prefix + grade], { dijawab: 1, benar: 1 });
    }
  }
  const allLetters = Object.values(rightLetters).reduce((a, b) => a + b);
  for (const n of Object.values(rightLetters)) assert(Math.abs(n / allLetters - 0.25) < 0.05, "Race answers favour a letter");
  for (const [lang, lines] of Object.entries(videoLines)) {
    const files = new Set(readdirSync("public/sounds/" + lang)), wanted = new Set([...lines.keys()].map(id => id + ".mp3"));
    const missing = [...lines].filter(([id]) => !files.has(id + ".mp3")).map(([, text]) => text);
    assert.deepEqual(missing.slice(0, 5), [], missing.length + " video lines need a recording, see scripts/film-voices: " + lang);
    assert.deepEqual([...files].filter(file => !wanted.has(file)), [], "Recordings no video uses: " + lang);
    for (const file of files) assert(statSync("public/sounds/" + lang + "/" + file).size > 1000, file);
  }
  console.log(`Checked ${videoLines.id.size} Indonesian and ${videoLines.en.size} English recordings of Bibi.`);
  console.log(`Checked ${theoryTopics.size} topic films and activities, ${examples} examples and all three interface languages.`);
  // Science: three topics per branch and grade, each with five clues and five everyday questions.
  const { scienceTopics } = await vite.ssrLoadModule("/src/data/bank/science/index.ts");
  const { scienceIdeas } = await vite.ssrLoadModule("/src/data/bank/science/ideas.ts");
  const { experimentFor, labFor } = await vite.ssrLoadModule("/src/data/experiments.ts");
  const scienceNames = new Set(), leaks = [], labs = new Set();
  let scienceQuestions = 0;
  for (const subject of SAINS) for (let grade = 1; grade <= 6; grade++) {
    const bank = await muatSoal(grade, subject);
    const topics = scienceTopics(subject, grade);
    assert.equal(topics.length, 3);
    assert.equal(bank.length, 30);
    scienceQuestions += bank.length;
    for (const { name, concepts } of topics) {
      assert(!scienceNames.has(name.en), name.en);
      scienceNames.add(name.en);
      assert.equal(concepts.length, 5, name.en);
      for (const lang of ["id", "en", "zh"]) {
        assert(name[lang] && scienceIdeas[name.en][lang], name.en);
        for (const part of ["term", "clue", "ask"]) assert.equal(new Set(concepts.map(c => c[part][lang])).size, 5, name.en);
        for (const c of concepts) for (const part of ["clue", "ask"]) {
          const text = c[part][lang].toLowerCase(), term = c.term[lang].toLowerCase();
          if (lang === "zh" ? text.replace(/磁鐵|金屬/g, "").includes(term) : ` ${text.replace(/[^\p{L}\d]+/gu, " ")} `.includes(` ${term} `)) leaks.push([name.en, lang, part, term, text].join(" | "));
        }
        for (const c of concepts) assert(!/\p{Script=Han}/u.test(c.term.id + c.term.en + c.clue.id + c.clue.en + c.ask.id + c.ask.en));
      }
    }
    const letters = bank.map(q => q.kunci);
    for (const h of labels) assert(letters.filter(x => x === h).length >= 5, subject + grade + " " + letters.join(""));
    for (const q of bank) {
      assert(!ids.has(q.id), q.id);
      ids.add(q.id);
      assert.equal(mapelDariId(q.id), subject);
      const concept = topics.flatMap(t => t.concepts).filter(c => q.teks.en.pembahasan[0] === `${c.emoji} ${c.term.en}: ${c.clue.en}`);
      assert.equal(concept.length, 1, q.id);
      for (const lang of ["id", "en", "zh"]) {
        const { pertanyaan, pilihan, pembahasan } = q.teks[lang];
        assert(pilihan[q.kunci].endsWith(concept[0].term[lang]) && pertanyaan && pembahasan.every(Boolean));
        assert.equal(new Set(Object.values(pilihan)).size, 4, q.id);
        assert.equal(problemTip(q, lang), scienceIdeas[q.topik.en][lang]);
      }
    }
    const units = susunJalur(grade, bank);
    assert.deepEqual(units.map(u => u.topik[0].en), topics.map(t => t.name.en));
    let path = jalurBaru();
    for (const unit of units) {
      assert(unit.id.startsWith(AWALAN[subject] + grade + "-"));
      theoryTopics.add(unit.id);
      assert.deepEqual(unit.simpul.map(s => s.soal.length), [5, 5, 0, 10]);
      for (const step of unit.simpul) {
        assert(!nodes.has(step.id));
        nodes.add(step.id);
        assert.equal(simpulKini(units, path), step.id);
        path = selesaikanSimpul(path, step.id, 10);
      }
    }
    const learner = catatJawaban(progresBaru(), bank[0], true, "jalur", "");
    assert.deepEqual(learner.perKelas[AWALAN[subject] + grade], { dijawab: 1, benar: 1 });
    assert(learner.review[bank[0].id]);
    const lab = experimentFor(subject, grade);
    labs.add(lab);
    for (const r of [0, 1]) assert(lab.items.filter(x => x.result === r).length >= 5, lab.id);
    // Every topic has its own experiment, and the thing tested never names its result.
    for (const x of [lab, ...topics.map(t => labFor(subject, grade, t.name.en))]) {
      assert(x.items.length >= 6 && new Set(x.items.map(i => i.result)).size >= 2, x.id);
      assert(x.items.every(i => x.results[i.result]), x.id);
      assert.equal(new Set(x.items.map(i => i.name.en)).size, x.items.length, x.id);
      for (const row of [x.question, ...x.results.flatMap(r => [r.label, r.why]), ...x.items.flatMap(i => [i.name, ...(i.note ? [i.note] : [])])]) {
        assert(row.id && row.en && row.zh, x.id);
        assert(!/\p{Script=Han}/u.test(row.id + row.en) && /\p{Script=Han}/u.test(row.zh), x.id + " " + row.en);
      }
      if (x.scene === "search") for (const i of x.items) for (const lang of ["id", "en", "zh"]) {
        const name = i.name[lang].toLowerCase(), term = x.results[i.result].label[lang].toLowerCase();
        if (lang === "zh" ? name.includes(term) : ` ${name.replace(/[^\p{L}\d]+/gu, " ")} `.includes(` ${term} `)) leaks.push(["lab", x.id, lang, name, term].join(" | "));
      }
    }
  }
  // Games: honey limits, records, shuffled options and cases for every Math topic.
  {
    const { selesaiGame, catatanGame, acakPilihan, angkaDari, catatLain } = await vite.ssrLoadModule("/src/lib/permainan.ts");
    const { MADU_GAME, BATAS_MADU_HARIAN, MADU_SATU_BINTANG } = await vite.ssrLoadModule("/src/config/games.ts");
    const { rencanaKasus, langkahKasus, hitungRumus, LANGKAH_MIN } = await vite.ssrLoadModule("/src/lib/detektif.ts");
    const play = (p, id, game, right, stars, day, extra = {}) => selesaiGame(p, { id, game, kunci: "K1-x", kelas: 1, mapel: "mtk", benar: right, dijawab: 5, bintang: stars, durasiDetik: 40, ...extra }, day);
    let kid = progresBaru(), day = "2026-12-25", n = 0;
    const first = play(kid, "g0", "race", 4, 2, day, { menang: true });
    assert.deepEqual([first.hasil.madu, first.hasil.sesudah, first.hasil.rekor, first.progres.riwayat.length], [5, 5, false, 1]);
    assert.equal(play(kid, "g0", "race", 1, 1, day).hasil.madu, MADU_SATU_BINTANG);
    for (const game of Object.keys(MADU_GAME)) {
      let earned = 0;
      for (let i = 0; i < 12; i++) { const r = play(kid, "g" + ++n, game, 5, 3, day); earned += r.hasil.madu; kid = r.progres; }
      assert(earned <= MADU_GAME[game].batas, game);
    }
    assert.equal(sisaMadu(kid), BATAS_MADU_HARIAN, "All games together stay under the daily limit");
    assert(play(kid, "again", "race", 5, 3, day).hasil.penuh);
    assert.equal(play(kid, "next", "race", 5, 3, "2026-12-26").hasil.madu, MADU_GAME.race.main);
    assert.equal(catatanGame(kid, "race", "K1-x").main, 12);
    assert.equal(catatLain({ ...progresBaru(), streak: 4 }, 1, "eng", "mudah", false).streak, 4, "A miss in a game never ends the streak");
    for (let grade = 1; grade <= 6; grade++) {
      const bank = await muatSoal(grade, "mtk");
      const same = acakPilihan(bank[0], angkaDari("x"));
      assert.deepEqual(same, acakPilihan(bank[0], angkaDari("x")), "The same seed gives the same order");
      for (const unit of susunJalur(grade, bank)) for (let i = 0; i < 4; i++) {
        const cases = rencanaKasus(unit.soal, grade, () => false);
        assert.equal(cases.length, 3, unit.id);
        for (const c of cases) {
          for (const own of [c.soal].flat()) assert(unit.soal.some(q => q.id === own.id), unit.id);
          if (c.jenis === "langkah") for (const lang of ["id", "en", "zh"]) assert(langkahKasus(c.soal, lang).length >= LANGKAH_MIN, unit.id);
        }
      }
    }
    assert.equal(hitungRumus("3 + 5"), 8);
    console.log("Checked honey limits, best results, shuffled options and detective cases in every Math topic.");
  }
  // Bibi Terbang: a clear way through every stretch, and honey spent on rides is counted once and never lost.
  {
    const f = await vite.ssrLoadModule("/src/lib/terbang.ts");
    const { rumahDari, HIASAN, jumlahHiasan } = await vite.ssrLoadModule("/src/lib/rumah.ts");
    const { gabungProgres } = await vite.ssrLoadModule("/src/lib/gabung.ts");
    const { angkaDari } = await vite.ssrLoadModule("/src/lib/permainan.ts");
    assert.equal(f.DUNIA.length, f.SOAL_TERBANG + 1);
    for (let part = 0; part <= f.SOAL_TERBANG; part++) for (let seed = 0; seed < 300; seed++) {
      const plan = f.rencanaTerbang(part, angkaDari(part + "-" + seed));
      const flowers = plan.filter(b => b.jenis === "nektar"), storms = plan.filter(b => b.jenis === "badai");
      assert(flowers.length >= 20 && plan.every(b => b.t > 1.5 && b.t < f.lamaTerbang(part) && b.y >= 4 && b.y <= 94), "Flight " + part);
      for (const s of storms) for (const n of flowers.filter(b => Math.abs(b.t - s.t) < 0.45))
        assert(Math.abs(n.y - s.y) - (s.ayun ?? 0) >= f.JARAK_AMAN - 1, "A storm blocks the nectar in flight " + part);
    }
    for (const x of [...f.DUNIA, ...f.KENDARAAN.map(k => k.nama)]) assert(x.id && x.en && /\p{Script=Han}/u.test(x.zh));
    assert(f.KENDARAAN.every(k => !HIASAN.some(h => h.id === k.id)));
    let kid = progresBaru();
    assert.equal(f.kendaraanDipakai(kid), "naik-kertas");
    assert.equal(f.beliKendaraan(kid, "naik-awan"), kid, "No ride without honey");
    kid = f.beliKendaraan({ ...kid, jalur: { ...kid.jalur, madu: 40 } }, "naik-awan");
    assert.deepEqual([sisaMadu(kid), f.kendaraanDipakai(kid), jumlahHiasan(kid)], [15, "naik-awan", 1]);
    assert.equal(f.beliKendaraan(kid, "naik-awan"), kid);
    assert.equal(f.pakaiKendaraan(kid, "naik-roket"), kid);
    assert.equal(f.kendaraanDipakai(f.pakaiKendaraan(kid, "naik-kertas")), "naik-kertas");
    const joined = gabungProgres(kid, { ...progresBaru(), rumah: { dipakai: 0, punya: ["matahari"], taruh: { matahari: [50, 50] } } });
    assert(f.punyaKendaraan(joined, "naik-awan") && f.kendaraanDipakai(joined) === "naik-awan" && rumahDari(joined).dipakai === 25);
    console.log("Checked every stretch of Bibi Terbang and the honey spent on rides.");
  }
  // English word games: enough distinct words for each level and complete second levels.
  {
    const { kataMisi, TAHAP, ceritaMisi } = await vite.ssrLoadModule("/src/data/englishJuniorGames.ts");
    const { sentencesFor, editsFor, evidenceFor } = await vite.ssrLoadModule("/src/data/englishSeniorGames.ts");
    const { missions } = await vite.ssrLoadModule("/src/components/EnglishGames.tsx");
    for (const grade of [1, 2, 3]) for (const id of missions[grade]) {
      const words = kataMisi(id);
      assert(words.length >= Math.max(...TAHAP[grade].map(t => t.kata)), id);
      for (const part of [w => w.en, w => w.arti.id, w => w.arti.zh, w => w.gambar + (w.warna ?? "")]) assert.equal(new Set(words.map(part)).size, words.length, String(id));
      assert(ceritaMisi[id].id && ceritaMisi[id].en && ceritaMisi[id].zh);
    }
    for (const level of [1, 2]) {
      for (const id of missions[4]) for (const tiles of sentencesFor(id, level)) assert.equal(new Set(tiles).size, tiles.length);
      for (const id of missions[5]) for (const e of editsFor(id, level)) {
        assert.equal(e.draft.split(" ").filter(w => w === e.mistaken).length, 1, e.draft);
        assert.equal(new Set([e.mistaken, e.correct, ...e.alternatives]).size, 4, e.draft);
      }
      for (const id of missions[6]) for (const e of evidenceFor(id, level)) {
        assert.equal(new Set([...e.evidence, ...e.otherNotes]).size, 4);
        assert.equal(new Set([e.answer, ...e.alternatives]).size, 3);
      }
    }
    console.log("Checked the levels of all 27 English games.");
  }
  // Two devices on one account: neither device's lessons may disappear, and nothing counts twice.
  {
    const { gabungProgres, adaYangBelumTerkirim } = await vite.ssrLoadModule("/src/lib/gabung.ts");
    const { simpanSesi } = await vite.ssrLoadModule("/src/lib/progres.ts");
    const { ubahJalur } = await vite.ssrLoadModule("/src/lib/jalur.ts");
    const lesson = (p, id, node, right, wrong, day) => simpanSesi(
      { ...ubahJalur(p, j => selesaikanSimpul(j, node, 10)), totalDijawab: p.totalDijawab + right + wrong, totalBenar: p.totalBenar + right, totalSalah: p.totalSalah + wrong },
      { id, tanggal: day + "T03:00:00.000Z", kelas: 1, tingkat: "campuran", mode: "jalur", mapel: "mtk", dijawab: right + wrong, benar: right, salah: wrong, dilewati: 0, skor: 10, durasiDetik: 60 });
    const shared = lesson(progresBaru("A"), "s1", "K1-a-p1", 8, 2, "2026-12-01");
    const account = { ...lesson(lesson(shared, "s2", "K1-a-p2", 10, 0, "2026-12-02"), "s3", "K1-b-p1", 9, 1, "2026-12-03"),
      salahIds: ["K1-002"], review: { "K1-001": { day: "2026-12-03", stage: 1 }, "K1-002": { day: "2026-12-03", stage: 0 } } };
    const device = { ...lesson(shared, "s4", "K1-c-p1", 7, 3, "2026-12-04"),
      salahIds: ["K1-001", "K1-003"], review: { "K1-001": { day: "2026-12-01", stage: 0 }, "K1-003": { day: "2026-12-04", stage: 0 } } };
    const both = gabungProgres(device, account);
    assert(adaYangBelumTerkirim(device, account) && !adaYangBelumTerkirim(shared, account));
    assert.deepEqual(Object.keys(both.jalur.selesai).sort(), ["K1-a-p1", "K1-a-p2", "K1-b-p1", "K1-c-p1"]);
    assert.deepEqual([both.totalDijawab, both.totalBenar, both.totalSalah, both.jalur.madu], [40, 34, 6, 40]);
    assert.deepEqual(both.riwayat.map(r => r.id), ["s4", "s3", "s2", "s1"]);
    assert.deepEqual([...both.salahIds].sort(), ["K1-002", "K1-003"], "A question already fixed on the other device stays fixed");
    assert.deepEqual(gabungProgres(both, account), both, "Merging again changes nothing");
    assert.deepEqual(gabungProgres(both, both), both);
    const game = (terbaik, bintang) => ({ main: 2, bintang, terbaik });
    const played = gabungProgres({ ...device, permainan: { "race:K1-a": game(5, 2), "find:K1-a": game(3, 3) } }, { ...account, permainan: { "race:K1-a": game(9, 1) } });
    assert.deepEqual([played.permainan["race:K1-a"].terbaik, played.permainan["race:K1-a"].bintang, played.permainan["find:K1-a"].bintang], [9, 2, 3], "The best result of both devices is kept");
    const read = { ...shared, jalur: { ...shared.jalur, madu: shared.jalur.madu + 10, selesai: { ...shared.jalur.selesai, "C1-a-cerita": 1 } } };
    assert.equal(gabungProgres(read, account).jalur.madu, account.jalur.madu + 10, "Honey for a story is kept");
    const wrote = { ...shared, jalur: { ...shared.jalur, madu: shared.jalur.madu + 10, selesai: { ...shared.jalur.selesai, "C1-a-tulis": 1 } } };
    assert.equal(gabungProgres(wrote, account).jalur.madu, account.jalur.madu + 10, "Honey for writing is kept");
    const stale = gabungProgres(shared, account);
    assert.deepEqual([stale.totalDijawab, stale.jalur.madu, stale.riwayat.length], [30, 30, 3]);
    // Unfinished lessons, daily counts and the choice after a reset.
    const draft = (updatedAt) => ({ ids: ["K1-001"], pending: ["K1-001"], first: [], turn: 0, streak: 0, elapsedMs: 0, updatedAt });
    const phone = { ...device, lessonDrafts: { "K1-d-p1": draft(5), "K1-a-p2": draft(9), "K1-e-p1": draft(1) }, practiceDays: { "2026-12-03": 4, "2026-12-04": 10 } };
    const tablet = { ...account, lessonDrafts: { "K1-d-p1": draft(7) }, practiceDays: { "2026-12-02": 10, "2026-12-03": 10 } };
    const halves = gabungProgres(phone, tablet);
    assert.deepEqual(Object.keys(halves.lessonDrafts).sort(), ["K1-d-p1", "K1-e-p1"], "A lesson finished elsewhere is not reopened");
    assert.equal(halves.lessonDrafts["K1-d-p1"].updatedAt, 7);
    assert.deepEqual(halves.practiceDays, { "2026-12-02": 10, "2026-12-03": 10, "2026-12-04": 10 });
    assert.deepEqual(gabungProgres(halves, tablet), halves);
    const { chooseSave } = await vite.ssrLoadModule("/src/lib/accountProgress.ts");
    const saved = (progres, revision) => ({ progres, revision });
    const local = (progress) => ({ progress, sync: { base: "r1", dirty: true } });
    const auto = chooseSave(local(device), saved(account, "r2"), "A");
    assert(!auto.conflict && auto.sync.dirty && auto.sync.base === "r2" && auto.progress.totalDijawab === 40);
    assert(chooseSave(local(device), saved({ ...progresBaru("A"), replacedAt: 5 }, "r2"), "A").conflict, "A reset is never undone without asking");
    assert(chooseSave(local({ ...progresBaru("A"), replacedAt: 5 }), saved(account, "r2"), "A").conflict);
    const { siteOrigin } = await vite.ssrLoadModule("/src/config/business.ts");
    assert(!/codex|claude|preview/.test(siteOrigin), "Shared links must open the live site, not a preview");
    console.log("Checked progress merging between two devices and the public address.");
  }
  assert.deepEqual(leaks, [], "Questions that contain their own answer");
  assert.equal(scienceNames.size, 54);
  assert.equal(Object.keys(scienceIdeas).length, 54);
  assert.equal(labs.size, 9);
  examples += scienceNames.size * 5;
  console.log("Checked", scienceQuestions, "science questions in", scienceNames.size, "topics and", labs.size, "experiments.");
  console.log(`Checked ${theoryTopics.size} topics including science, ${examples} examples and all three interface languages.`);
  console.log(`Checked ${ids.size} unique questions and ${nodes.size} steps across six grades, including English.`);
} finally {
  await vite.close();
}

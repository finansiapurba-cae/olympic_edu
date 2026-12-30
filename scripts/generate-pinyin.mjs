import { writeFileSync, readFileSync } from "node:fs";
import { Converter } from "opencc-js";
import { customPinyin, pinyin } from "pinyin-pro";
import { createServer } from "vite";

// Convert a copy only for dictionary lookup. All learner-facing text stays Traditional.
const convert = Converter({ from: "tw", to: "cn" });
// Conversion merges 只 (only) and 隻 (classifier). Preserve the adverb in these phrases.
customPinyin({ "只做":"zhǐ zuò", "只看":"zhǐ kàn", "只剩":"zhǐ shèng", "只喝":"zhǐ hē" });
// Story readings after conversion for lookup (種子 vs. 種在, 隻 vs. 只).
customPinyin({
  "妳":"nǐ", "位子":"wèi zi", "重写":"chóng xiě", "球还给":"qiú huán gěi",
  "第一更重要":"dì yī gèng zhòng yào", "闻一闻":"wén yi wén", "一会儿":"yí huì ér",
  "种子种在":"zhǒng zi zhòng zài", "背着绿色":"bēi zhe lǜ sè", "只戴":"zhǐ dài",
  "长出粉红色":"zhǎng chū fěn hóng sè", "看得更远":"kàn de gèng yuǎn",
  "跑得快":"pǎo de kuài", "开心地坐":"kāi xīn de zuò", "一口一口":"yì kǒu yì kǒu",
  "包子":"bāo zi", "锅子":"guō zi", "鞋子":"xié zi", "梯子":"tī zi", "别吃喔":"bié chī o",
  "风筝":"fēng zhēng", "裙子":"qún zi", "月亮":"yuè liang", "星星":"xīng xing",
  "晚上":"wǎn shang", "帐篷":"zhàng peng", "湖泊":"hú pō", "古迹":"gǔ jī",
});
const table = new Map();
const add = (text) => {
  if (!text || !/\p{Script=Han}/u.test(text) || table.has(text)) return;
  // Phrase-specific readings for polyphonic characters in these lessons.
  const value = pinyin(convert(text), { nonZh: "consecutive" })
    .replaceAll("hái shū","huán shū").replaceAll("yào hái de","yào huán de")
    .replaceAll("yuè yí rì","yuè yī rì")
    .replaceAll("yǐ qián hái","yǐ qián huán").replaceAll("qù hái ","qù huán ")
    .replaceAll("kuài yuè gē","kuài lè gē").replaceAll("dài zhuó yǎn","dài zhe yǎn")
    .replaceAll("dǎo lā jī","dào lè sè").replaceAll("jiá qǐ","jiā qǐ")
    .replace(/dé (xiào le|duǒ le|zhí duò|zuì kuài|néng chī)/g,"de $1")
    .replaceAll("zhǒng zhí","zhòng zhí")
    .replaceAll("xiè xiè","xiè xie")
    .replace(/\bshuí/g, "shéi").replace(/ +([，。？！：、「」])/g, "$1").replace(/「 +/g, "「");
  if (/\p{Script=Han}/u.test(value)) throw Error("Missing reading for " + text);
  table.set(text, value);
};

// The library reads some characters by their most common sound. These patterns name the character
// and its neighbours, and give the reading that fits.
const corrections = [
  [/(?<![兩])得(?![到出])|(?<=做)得(?=到)/gu, "de"], [/(?<=[心靜慢訝」])地(?=[哭傾散叫搖張])/gu, "de"],
  [/(?<=[下村板棒稻箱粽肚蚊鏟餃])子/gu, "zi"], [/(?<=[戴圍])著/gu, "zhe"],
  [/(?<=地上|得)長(?=出|得)|(?<=[物胎])長(?=得)/gu, "zhǎng"], [/(?<=太陽|姐姐)轉(?!頭)/gu, "zhuàn"],
  [/數(?=綿羊|小星)/gu, "shǔ"], [/只(?=等了|會說|寫事)/gu, "zhǐ"], [/彈(?=珠)/gu, "dàn"],
  [/背(?=書包)/gu, "bēi"], [/咳/gu, "ké"], [/垃(?=圾)/gu, "lè"], [/(?<=垃)圾/gu, "sè"],
];
const storyCorrections = [
  [/(?<=睡不)著/gu, "zháo"], [/(?<=[背睜寫])著/gu, "zhe"], [/背(?=著)/gu, "bēi"], [/只(?=吃)/gu, "zhǐ"], [/隻(?=當中|怕水)/gu, "zhī"],
  [/(?<=爺)爺/gu, "ye"], [/(?<=弟)弟/gu, "di"], [/夾/gu, "jiā"], [/(?<=[帶爐哨錘])子/gu, "zi"],
  [/(?<=生氣|安靜|誠實|謙虛|大方)地/gu, "de"], [/得(?=意)/gu, "dé"], [/^長(?=高)|(?<=蛋糕)長(?=得)/gu, "zhǎng"],
  [/(?<=沒)種(?=出)/gu, "zhòng"], [/(?<=知道)了/gu, "le"], [/更/gu, "gèng"], [/(?<=一直)轉/gu, "zhuàn"],
];
function correct(text, patterns = corrections) {
  const sounds = new Map();
  for (const [pattern, sound] of patterns) for (const { index } of text.matchAll(pattern)) sounds.set(index, sound);
  const han = [...text.matchAll(/\p{Script=Han}/gu)].map(m => m.index);
  let i = 0;
  table.set(text, table.get(text).replace(/\p{Script=Latin}+/gu, old => sounds.get(han[i++]) ?? old));
}

const server = await createServer({
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true, include: [] },
  appType: "custom",
});
try {
  const { vocabulary } = await server.ssrLoadModule("/src/data/bank/kosakata.ts");
  const { blooms } = await server.ssrLoadModule("/src/data/characters.ts");
  for (const b of blooms) {
    [b.seed,...b.options,b.flower,b.sentence].forEach(add);
  }
  table.set("嗎", "ma");
  const { chineseStories } = await server.ssrLoadModule("/src/data/chineseStories.ts");
  const { listening, reading, mini } = await server.ssrLoadModule("/src/data/tocfl.ts");
  for (const grade of Object.values(vocabulary)) {
    for (const [, , name, words] of grade) {
      add(name);
      for (const [word, pronunciation, , , sentence] of words) {
        table.set(word, pronunciation);
        add(sentence);
        add(sentence.replace("＿", word));
      }
    }
  }
  const { chineseIdeas } = await server.ssrLoadModule("/src/data/theoryLanguage.ts");
  // The grass radical in the fruit lesson is spoken as 草.
  table.set("艹","cǎo");
  customPinyin({ "数数一":"shǔ shu yī", "参加":"cān jiā", "短短地":"duǎn duǎn de" });
  for (const idea of Object.values(chineseIdeas)) {
    for (const tip of Object.values(idea)) {
      for (const phrase of tip.match(/\p{Script=Han}+/gu) ?? []) add(phrase);
    }
  }
  for (const story of chineseStories) {
    add(story.title[2]);
    for (const line of story.lines) add(line[2]);
    for (const [question, options] of story.quiz) {
      add(question);
      options.forEach(add);
    }
  }
  for (const q of [...listening, ...reading, ...mini]) {
    [q.audio, q.text, q.clue, ...q.choices].forEach(add);
  }
  const { films } = await server.ssrLoadModule("/src/data/films.ts");
  for (const film of films) film.words.forEach(add);
  table.set("鞋子", "xié zi");
  function writeReadings(file, skip = new Set()) {
    const entries = [...table].filter(([text]) => !skip.has(text));
    for (const [text, reading] of entries) {
      const characters = text.match(/\p{Script=Han}/gu);
      const syllables = reading.match(/\p{Script=Latin}+/gu);
      if (!characters?.length || characters.length !== syllables?.length) {
        throw Error("Unaligned reading for " + text);
      }
    }
    const json = JSON.stringify(Object.fromEntries(entries), null, 2) + "\n";
    if (process.argv.includes("--check")) {
      if (readFileSync(file, "utf8").replaceAll("\r\n", "\n") !== json) throw Error("Run npm run pinyin to refresh " + file);
    } else writeFileSync(file, json);
    console.log(entries.length, "pinyin entries in", file);
  }
  writeReadings("src/data/pinyin.json");
  // The extra practice sentences load with the Chinese lessons, not with the main bundle.
  const base=new Set(table.keys());
  const { latihan } = await server.ssrLoadModule("/src/data/bank/kalimat.ts");
  for (const [grade, topics] of Object.entries(latihan)) {
    topics.forEach((rows, i) => rows.forEach(([gap, tiles], n) => {
      for (const text of [gap, gap.replace("＿", vocabulary[grade][i][3][n][0]), tiles.replaceAll(" ", "")]) {
        add(text);
        if (!base.has(text)) correct(text);
      }
    }));
  }
  writeReadings("src/data/bank/kalimatPinyin.json", base);
  for (const key of [...table.keys()]) if (!base.has(key)) table.delete(key);
  // The fill-in stories at the end of the Chinese topics load when a story is opened.
  const { ceritaKata } = await server.ssrLoadModule("/src/data/ceritaKata.ts");
  for (const [grade, topics] of Object.entries(ceritaKata)) {
    topics.forEach(({ judul, baris }, i) => {
      for (const line of [judul[0], ...baris.map(b => b[0])]) {
        const text = line.replace(/[{}]/g, "");
        if (base.has(text)) continue;
        add(text);
        correct(text, [...corrections, ...storyCorrections]);
        // The missing word is read the way the topic teaches it.
        const word = /\{(.+)\}/.exec(line)?.[1];
        if (!word) continue;
        const before = line.split("{")[0].match(/\p{Script=Han}/gu)?.length ?? 0;
        const taught = vocabulary[grade][i][3].find(([w]) => w === word)[1].split(" ");
        let n = 0;
        table.set(text, table.get(text).replace(/\p{Script=Latin}+/gu, old => taught[n++ - before] ?? old));
      }
    });
  }
  writeReadings("src/data/ceritaPinyin.json", base);
  for (const key of [...table.keys()]) if (!base.has(key)) table.delete(key);
  // Keep exam-only readings out of the main lesson bundle.
  customPinyin({ "明天还我":"míng tiān huán wǒ", "他得":"tā děi", "我得":"wǒ děi", "只留":"zhǐ liú", "只看到":"zhǐ kàn dào", "只有":"zhǐ yǒu", "只要":"zhǐ yào", "只卖":"zhǐ mài", "只送":"zhǐ sòng" });
  customPinyin({ "猜得最":"cāi de zuì", "高兴得":"gāo xìng de", "晚还":"wǎn huán", "还给同学":"huán gěi tóng xué", "有多重":"yǒu duō zhòng",
    "一盆一盆地":"yì pén yì pén de", "数一数":"shǔ yi shǔ", "只有白色":"zhǐ yǒu bái sè" });
  const { bandAForms } = await server.ssrLoadModule("/src/data/bandAForms.ts");
  for (const form of bandAForms) {
    for (const q of [...form.listening,...form.reading,...form.mini]) {
      [q.audio,q.text,q.clue,...q.choices].forEach(add);
    }
  }
  writeReadings("src/data/bandAPinyin.json", base);
} finally {
  await server.close();
}

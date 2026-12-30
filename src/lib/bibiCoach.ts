import type { Bahasa, Soal } from "../types";
import { translate, wordHint } from "./bibi";
import { zhuyin } from "./zhuyin";
import { problemTip } from "./bibiTips";
import { isSains } from "./mapel";

function englishClue(q: Soal, lang: Bahasa) {
  const tr = translate(lang);
  const text = q.teks.en.pertanyaan;
  const topic = q.topik.en;
  if (/letters backwards/.test(text)) return tr("Mulai dari huruf paling kanan. Baca ke kiri, lalu cocokkan dengan suara.", "Start with the rightmost letter. Read towards the left and match the sound.", "從最右邊的字母往左讀，再核對聽到的發音。");
  if (/\bNOT\b/.test(text)) return tr("Cari tiga pilihan yang sekelompok. Mana yang tersisa?", "Find three choices that belong together. Which one is left?", "找出同一類的三個選項，剩下哪一個？");
  if (/spelling/i.test(text)) return tr("Ucapkan pelan. Bandingkan letak huruf yang berbeda, termasuk huruf ganda.", "Say it slowly. Compare the letters that change places or appear twice.", "慢慢念，比較位置不同或重複出現的字母。");
  if (/^Listen/.test(text)) return tr("Putar sekali lagi. Dengarkan bunyi pertama dan terakhir sebelum memilih.", "Play it again. Listen for the first and last sounds before choosing.", "再聽一次，先聽開頭和結尾的音再選。");
  if (/^Reading:/.test(topic)) return tr("Cari kata tanya. Tandai nama atau tindakan yang sama di bacaan, lalu baca kalimat itu sampai selesai.", "Find the question word. Locate the matching name or action in the passage and read that whole sentence.", "先看疑問詞，再到文章中找出相同的人名或動作，讀完整句。");
  if (/am \/ is|have \/ has|Simple present|Present continuous/.test(topic)) {
    const subject = text.match(/:\s*(.+?)\s+___/)?.[1];
    return subject
      ? tr(`Ganti “${subject}” dengan kata ganti yang cocok. Kata kerja mana yang mengikuti kata ganti itu?`, `Think of a pronoun for “${subject}”. Which verb form goes with that pronoun?`, `想想「${subject}」可以用哪個代名詞。哪個動詞形式可以搭配它？`)
      : tr("Cari pelakunya. Satu orang atau lebih?", "Who is doing it? Check if the subject is singular or plural.", "先找主詞，看看是單數還是複數。");
  }
  if (/past/i.test(topic)) return /irregular/.test(topic)
    ? tr("Ucapkan dengan “yesterday”. Bentuk lampau kata kerja ini bisa berubah bunyi.", "Say it with “yesterday”. Listen for a change in the verb itself.", "加上 yesterday 試念，留意動詞本身的變化。")
    : tr("Cari penanda waktunya. Apakah kalimat menyebut tindakan atau keadaan?", "Find the time clue. Is the sentence describing an action or a state?", "找出時間線索。句子說的是動作還是狀態？");
  if (/^(Which picture|What is this|Find the English word)/.test(text)) return tr("Sebutkan benda itu dulu. Cocokkan bunyi awal kata Inggrisnya.", "Name what the picture shows. Match the first sound of its English name.", "先說出圖中的東西，再比對英文名稱開頭的音。");
  switch (topic) {
    case "Greetings": return /accident/.test(text)
      ? tr("Kamu tidak sengaja menyenggol teman. Kalimat mana yang menunjukkan penyesalan?", "It was an accident. Which phrase shows you feel bad about it?", "你不是故意的，哪句話能表示歉意？")
      : tr("Perhatikan waktunya dan apa yang baru terjadi. Kamu menyapa, berpamitan, atau membalas ucapan?", "Notice the time and what just happened. Are you meeting, leaving or replying?", "看看時間和剛發生的事。你在打招呼、道別還是回應別人？");
    case "Opposites": case "Synonyms and antonyms": return tr("Tentukan apakah kamu mencari arti yang mirip atau berlawanan.", "Check whether you need a similar meaning or an opposite.", "先判斷要找近義詞還是反義詞。");
    case "Plurals": return tr("Bandingkan satu dan dua. Apakah bentuk jamaknya beraturan?", "Say it with one, then with two. Does the plural follow the usual rule?", "先說一個，再說兩個。這個字的複數有沒有特殊變化？");
    case "Prepositions": case "Directions and places": return tr("Temukan kedua benda. Dari benda kedua, di mana letak benda pertama?", "Find both objects. Where is the first one in relation to the second?", "先找到兩個物件，再看第一個在第二個的哪個位置。");
    case "a / an": return tr("Ucapkan kata setelah bagian kosong. Apakah dimulai dengan bunyi vokal?", "Say the word after the gap aloud. Does it start with a vowel sound?", "把空格後面的字念出來，開頭是母音嗎？");
    case "much / many": return tr("Coba hitung bendanya satu per satu tanpa menambahkan satuan. Bisa?", "Could you count the noun one by one without adding a unit?", "這個名詞能直接一個一個數嗎？");
    case "Comparatives": case "Superlatives": return tr("Periksa berapa hal yang dibandingkan. Perhatikan panjang dan akhiran kata sifatnya.", "Check how many things are compared. Look at the length and ending of the adjective.", "先看比較的對象有幾個，再看形容詞的長度和字尾。");
    case "Question words": return tr("Baca jawabannya dulu. Apakah menyebut orang, waktu, tempat, alasan, atau cara?", "Read the reply first. Does it give a person, time, place, reason or method?", "先讀回答，看看它說明人物、時間、地點、原因還是方式。");
    case "Telling the time": return tr("Periksa jarum panjang. Sudah lewat dari jam itu atau mendekati jam berikutnya?", "Check the minute hand. Are you counting past the hour or towards the next one?", "看分針，現在是幾點過幾分，還是差幾分到下一點？");
    case "Ordinal numbers": return tr("Temukan titik awal barisan. Hitung urutan dari sana.", "Find the start of the line and count positions from there.", "找到隊伍開頭，從那裡開始數位置。");
    case "Body parts": case "Jobs": case "Rooms in a house": case "Places in town": case "Transportation":
      return tr("Cari tindakan dalam kalimat. Pilihan mana yang cocok untuk kegiatan itu?", "Find the action in the sentence. Which choice fits that job?", "找出句子中的動作，哪個選項符合這項用途？");
    case "Days of the week": case "Months of the year": return tr("Tandai titik awal pada kalender. Lihat apakah kamu harus maju atau mundur.", "Mark the starting point on a calendar. Do you need to move forward or back?", "在日曆上標出起點，再看應該往前還是往後找。");
  }
  if (/^Numbers/.test(topic)) return tr("Tuliskan angkanya dulu, lalu ucapkan dalam bahasa Inggris.", "Write the number in digits first. Then say it in English.", "先寫出數字，再用英文念出來。");
  if (text.includes("___")) {
    const [left,right] = text.split("___");
    const cue = [left.replace(/^Complete.*?: /, "").trim().split(/\s+/).slice(-2).join(" "), "___", right.trim().split(/\s+/).slice(0,3).join(" ")].join(" ").trim();
    return tr(`Fokus pada “${cue}”. Coba tiap kata dan baca lagi seluruh kalimatnya.`, `Focus on “${cue}”. Try each word there and read the full sentence again.`, `留意「${cue}」。把選項逐一放入，再讀完整句。`);
  }
  return tr(`Pikirkan topik “${q.topik.id}”. Cocokkan gambar atau situasi dengan makna setiap kata.`, `Think about ${topic.toLowerCase()}. Match what you see or read to the meaning of each word.`, `想想「${q.topik.zh}」。把圖或情境和每個詞的意思配對。`);
}

function scienceClue(q: Soal, lang: Bahasa) {
  const tr = translate(lang);
  const text = q.teks[lang];
  const topic = q.topik.en;
  if (q.tingkat === "sedang") {
    // The second lesson uses a new situation. Retrieve the defining property without the term.
    const property = text.pembahasan[0].replace(/^[^:：]+[:：]\s*/, "");
    const term = text.pilihan[q.kunci].replace(/^\P{L}+/u, "").toLowerCase();
    if (property && !property.toLowerCase().includes(term)) return tr(`Cari yang cocok dengan ciri ini. ${property}`, `Match the situation to this clue. ${property}`, `用這個特徵來判斷。 ${property}`);
  }
  if (topic === "My senses") return tr("Bayangkan melakukan hal itu. Bagian tubuh mana yang menerima informasi lebih dulu?", "Imagine doing this. Which part of your body notices it first?", "想像自己在做這件事。身體哪個部位最先感受到？");
  if (/circuits|electromagnets/.test(topic)) return tr("Telusuri jalur dari baterai hingga kembali lagi. Apakah petunjuknya tentang bagian rangkaian atau besaran yang diukur?", "Trace a path from the battery and back. Is the clue about a part of the circuit or something being measured?", "從電池沿著電路繞回來。線索指的是零件還是能測量的量？");
  if (/Tastes|lab|Acids/.test(topic)) return tr("Gunakan petunjuk tertulis saja. Jangan mencicipi atau menyentuh bahan yang tidak dikenal.", "Use the written clues only. Never taste or touch unknown substances.", "只用題目提供的線索，不要品嘗或觸摸不明物質。");
  // Give the topic's memory cue if it doesn't name one of the choices.
  const memory = problemTip(q,lang);
  const names = Object.values(text.pilihan).map(choice => choice.replace(/^\P{L}+/u, "").toLowerCase());
  if (!names.some(name => memory.toLowerCase().includes(name))) return memory;
  if (q.mapel === "bio") return tr("Temukan kata yang menunjukkan fungsi atau kebutuhan makhluk hidup itu. Cocokkan dengan pilihan.", "Look for a clue about what the living thing does or needs. Which choice has that feature?", "找出生物的功能或需求，哪個選項有這個特徵？");
  if (q.mapel === "kim") return tr("Perhatikan sifat bahan atau perubahan yang disebut. Singkirkan satu pilihan yang tidak cocok.", "Find the property or change being described. Rule out one choice that lacks it.", "找出題目描述的性質或變化，先排除一個不符合的選項。");
  return tr("Bayangkan peristiwa itu. Apa yang bisa kamu lihat, dengar, atau ukur?", "Picture what happens. What could you see, hear or measure?", "想像這個現象，有什麼能看見、聽到或測量？");
}

export function coachTip(q: Soal, lang: Bahasa, notation: "pinyin" | "zhuyin" = "pinyin"): string {
  if (q.mapel === "eng") return englishClue(q,lang);
  if (q.mapel === "zh") {
    const tr = translate(lang);
    if (q.susunan) {
      const start = q.susunan[0];
      return tr(`Mulai dari “${start}”. Coba baca tiap pasangan kata. Mana yang terdengar pas?`,
        `Start with “${start}”. Try saying the next two tiles together. Which pair makes sense?`,
        `從「${start}」開始，把接下來的兩張詞卡連起來念念看，哪一組最通順？`);
    }
    if (q.pola === "baca") {
      if (lang !== "zh") return wordHint(q,lang);
      return "每個字對應一個音節。先慢慢念，再比較選項中的聲調。";
    }
    let sound = wordHint(q,lang);
    if (notation === "zhuyin") {
      const reading = q.teks.en.pembahasan[0].split(" · ")[1];
      const initial = zhuyin(reading.split(" ")[0]).replace(/^˙/, "")[0];
      sound = sound.replace(/([“「])[a-zü]([”」])/iu, `$1${initial}$2`);
    }
    if (q.pola === "dengar") return tr("Putar lagi dan tepuk sekali tiap suku kata.", "Listen again and tap once per syllable.", "再聽一次，每個音節拍一下手。") + " " + sound;
    if (q.pola === "gambar") return tr("Sebutkan dulu apa yang ada di gambar.", "Name what you see in the picture.", "先說出圖中畫的是什麼。") + " " + sound;
    return q.teks.en.pertanyaan.includes("＿")
      ? tr("Baca bagian sebelum dan setelah ＿. Kata mana yang pas di kalimat itu?", "Read both sides of ＿. Test the meaning of each choice in that sentence.", "讀一讀空格前後的詞，把選項代入句子試試看。") + " " + sound
      : sound;
  }
  if (isSains(q.mapel)) return scienceClue(q,lang);
  return problemTip(q, lang);
}

/** A student should see a reason and then the calculation, even when a generated
 * item originally contained just a bare equation. Never replace the checked key. */
export function coachSteps(q: Soal, lang: Bahasa) {
  const text = q.teks[lang];
  if (q.visual?.j === "hitung" && q.visual.grup.length === 1 && !q.visual.grup[0].coret) {
    const n = q.visual.grup[0].n;
    const tr = translate(lang);
    return [tr("Hitung satu per satu, lalu kelompokkan tiap lima benda.", "Count once, then check by grouping the objects in fives.", "先數一遍，再每五個分成一組來檢查。"),
      Array(Math.floor(n/5)).fill(5).concat(n%5 ? [n%5] : []).join(" + ") + " = " + n];
  }
  if (q.mapel === "zh" || isSains(q.mapel)) return text.pembahasan;
  if (text.pembahasan.length < 2 || (q.mapel === "eng" && q.extension)) return [coachTip(q, lang), ...text.pembahasan];
  return text.pembahasan;
}

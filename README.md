# Olympic Edu

Olympic Edu is a learning app for grades 1–6. Students choose **Math**, **English**, **Traditional Chinese**, or **Science** (Biology, Chemistry and Physics), follow a map of short lessons, and grow a flower for each topic they complete. The interface is available in Indonesian, English, and Traditional Chinese.

[Open Olympic Edu](https://olympic-edu.pucciedu21.workers.dev/) · [Run locally](#run-locally) · [Add learning content](#add-learning-content)

| Math meadow | English skyline | Traditional Chinese garden |
| --- | --- | --- |
| ![Math lesson path through a sunny meadow](docs/bibi-map.jpg) | ![Earlier English lesson map with the book library](docs/english-tabs.jpg) | ![Traditional Chinese lesson path through a garden with cherry blossoms](docs/garden.jpg) |

## Try a lesson

1. Choose **ID** (Bahasa Indonesia), **EN** (English), or **中文** (Traditional Chinese) by the globe, then select **Try free without an account**. Switch languages at the top of the screen at any time, even during a lesson. Your device remembers this setting separately from your subject and grade. The first topic of each subject is free in every grade. The trial also opens level 1 of every English game and the first Mandarin game in each grade, one English story, three Mandarin stories from different genres, and mini tests for TOCFL, TOEFL and IELTS. Subscribers can open the other games, stories and full test sections.
2. Pick a subject and grade. Tap the lesson number with the play symbol to open its questions immediately. The honey beside the question count is the reward for finishing. Tap a completed lesson to practise again, or select a flowerpot to see another topic.
3. For Chinese, open **Word cards** to hear each word. Flip a card for an example sentence. In lessons, pronunciation guides start on. Choose Pinyin or Zhuyin beside **Readings**. After checking an answer, use the switch on the [pink answer card](docs/pinyin-idiom.png) to show or hide readings above the word and its example sentence. On pronunciation questions, the choices reveal their readings only after you answer.
4. Finish lessons to collect honey, open a chest, and unlock the topic test. Passing the test makes the flower bloom. You can replay a lesson without losing completed steps.

There are 12,066 map questions across six grades. In Math, English and Chinese, each grade ends with six extra math topics, five English topics and five Chinese topics. Existing lesson identifiers and completion records stay in place.

Each Math topic has 50 to 60 questions in five or six lessons, from easy to hard. A lesson has about ten questions: choose an answer, type a number, or decide whether Bibi is right. The topic test opens after two lessons and the honey chest. Passing it opens the next topic, and the remaining lessons stay open for more practice.

- In **Learn → Math**, use **Map** for guided lessons or **Question sets** for the eight sets with 139 questions. **Mixed practice**, below the map, has [random questions](docs/math-practice.jpg), timed simulations, retries and OSN challenges. The math bank contains 8,498 questions. Select a grade at the top of Learn.
- **English** has 875 questions. The added topics pair listening and spelling with sentence completion.
- **Science** has 540 questions in 54 topics: three topics per grade in each of Biology, Chemistry and Physics. The first lesson of a topic matches five ideas to clues. The second uses them in everyday situations.
- **Traditional Chinese** has 330 vocabulary cards and 2,153 exercises across 66 topics. A lesson picks seven questions each time, so replaying it asks about the same words in new ways: match a picture, read a word, listen for it, complete a mini dialogue, build a sentence from word tiles, or decide whether Bibi is right. Questions a learner has not seen come first. A missed word returns in a different question. Course words and most lesson sentences have recorded Mandarin audio. Stories, videos and the newest sentences use the voices available on the device. Pinyin and transcripts are available for practice.

Tap the [speaker button](docs/sound-panel.jpg) on the map, in a lesson or in Exams to set how loud the app is. **Voice** covers words, stories and videos. **Sound effects** covers button taps and answer sounds. Each has its own slider, and one switch mutes everything. The app starts at 55% voice and 30% effects and remembers your choice on the device. On iPhones and iPads the app mixes audio for stories and videos. The device's speech settings also affect Bibi’s narration. Exam answers stay hidden until submission.

## Add it to a phone

Tap **Install the app** on the welcome page, in **Profile**, or at the bottom of the free trial. The app then opens full screen from its own icon. Android browsers ask for confirmation. On iPhone and iPad the button shows the Share menu steps, because Safari has no install prompt. Home screen apps there keep their data apart from the browser: sign in once more to bring account progress. Trial progress and language test attempts stay in the browser. The button disappears once the app is installed. Lessons still need an internet connection.

## Follow one path with Bibi

Choose a grade and subject under **Learn → Map**. The first topic of each grade and subject is free. In Math, English and Traditional Chinese, each topic begins with three optional stops.

1. **Video** opens one of 286 animated explanations. Bibi demonstrates an example, then pauses for a prediction. Pick an answer, try again, or reveal the solution. Use the six chapter buttons to revisit a step, slow down the action or mute the voice. Captions stay on. Chinese examples include optional pinyin.
2. **Theory** lets you change the example. Tap **Your turn** when you are ready to solve a puzzle.
3. **Try it** goes straight to the puzzle. Solve it to earn a star, then choose **Practice** to open an available lesson.

Tap **1** to go straight to the first set of questions. Check marks show which introductory stops you visited or finished. The numbered lessons, honey chests and topic tests still control the garden's progress.

| [Watch Bibi subtract honey drops](docs/bibi-subtraction.jpg) | [Hear an English greeting](docs/bibi-greeting.jpg) | [Follow a sentence with pinyin](docs/bibi-mandarin.jpg) |
| --- | --- | --- |

Each animation has six four-second scenes. The app waits for Bibi's voice and for the learner's answer. The MP4 files contain the animation. The app supplies narration, captions and interactions during playback. Bibi's Indonesian and English lines are recordings in `public/sounds/id` and `public/sounds/en`, and Chinese course words and sentences use their own recordings. The device voice reads anything without a recording. After changing a video line, run the two commands at the top of [list.mjs](scripts/film-voices/list.mjs). `npm test` names lines without a recording.

| [Honey Lab](docs/theory-math.jpg) | [Sky Studio](docs/theory-english.jpg) | [Lantern Garden](docs/theory-chinese.jpg) |
| --- | --- | --- |
| **142 Math topics** | **78 English topics** | **66 Traditional Chinese topics** |
| Tap the board or move the slider. Watch the diagram or calculation change, then predict a missing result. | Pick a picture, listen to the sentence and tap words for translations. Put the words back in order. | Choose a word and hear it in a sentence. Switch pinyin on or off and solve the missing-word puzzle. |

[Science](docs/theory-science.jpg) has 54 topics with five picture cards each. Tap a picture to read about it, then name the idea that fits a clue.

**Hint** shows a worked example in Math or the complete sentence in a language activity. Each topic awards one star. Replays and retries leave hearts, map progress and lesson scores unchanged. The language activities use the voices installed on the device.

## English stories, games and exam practice

Tap an underlined English word in a lesson, reading passage or story to hear it and see its meaning. With the interface set to **EN**, tapping [**backpack**](docs/english-word.jpg) shows both *ransel* and *背包*. Choose **ID** or **中文** to see just that language. Phrases such as *put on* stay together. Answer choices and timed exams do not open word cards.

In both language subjects, tap the word again or use **Listen** to replay it. Choose **Slow** to practise at a gentler pace. Opening a word card pauses story narration. Chinese course words play a recording. Other words use the device’s English or Mandarin voices. The translation remains available when speech is unavailable or while you record your own voice.

Choose **English** in Learn, then open **Stories**. Browse 25 books by genre, from comedy to mystery. Each page has an illustration. Some zoom in to highlight a detail. On [page six of The Fish Lunchbox](docs/fish-lunchbox.jpg), for example, you can see the sheet of paper inside the open box. Answer four questions at the end to earn a check mark. Use the page clue to check the order of events or explain what a character did. **Back** returns you to the same book and genre.

All 25 English books have prerecorded AI narration. **Listen to story** turns pages with the narrator and stops at the questions. Pause and resume at any time. The new close-up pages use your device’s voice between recorded passages. If that voice is unavailable, read the page and tap Next to continue. If a recording cannot load, the book uses your device's voice for individual sentences. Use the speaker to replay a sentence or the turtle to hear it more slowly. Recording your own voice stops the narrator.

Under **Learn → English → Games**, choose a grade to see its games. There are 27 games across the six grades. Each has levels: three in grades 1–3, where every level adds words and the last one is listening first, and two in grades 4–6. In grades 1–3 one tap answers, and the next round starts by itself. Without a subscription, level 1 of every game and all levels of the first one are free. Existing English adventure completion records remain in saved progress.

### English exams

Open [**Exams**](docs/english-exams.jpg) in the main menu. On a phone, use the [**TOEFL iBT**](docs/toefl.jpg) and [**IELTS Academic**](docs/ielts-sections.jpg) tabs to switch exams. On larger screens, both appear side by side. No grade selection is needed.

**Topic sets** opens first with 3–10 questions per set and no timer. Scored sets award up to three stars. Speaking sets show how many prompts were recorded, marked as spoken aloud or skipped. Students can select **I spoke aloud** without a microphone. Speaking earns no stars. The most recent set for each exam appears under **Statistics → For parents and teachers**. Old speaking stars cannot establish whether a student practised, so they are ignored. They reuse the questions of the full tests. TOCFL has them too. Without a subscription the first set of every topic is free.

Select **Full tests**, then use the numbered buttons to choose **Test 1–15** for either exam. Each paper has its own passages, listening scripts, writing tasks and speaking prompts. Try a free ten-minute mini test with ten tasks drawn from that paper. Subscribers can take the four full sections in order or practise one at a time.

Each section has a countdown, an answer sheet and flags for review. Time keeps running when you leave. Tap **Exams** again, select the paper and choose **Resume** or **Review**. The app saves each learner's attempts on this device, separately for each paper and section. Attempts from the original three papers keep their test numbers. Retaking a section replaces only that attempt.

| Practice paper | Reading | Listening | Writing | Speaking |
| --- | --- | --- | --- | --- |
| TOEFL iBT | 50 items, 30 min | 47 items, 29 min | 12 tasks, 23 min | 11 tasks, 8 min |
| IELTS Academic | 3 passages, 40 questions, 60 min | 4 parts, 40 questions, 30 min | Table report and essay, 60 min | 3 parts, 13 min |

The additional papers use recurring task formats and some shared study themes. Students practise with different answers and examples. These original, unofficial papers use the [ETS task types and base times](https://www.eu.ets.org/toefl/test-takers/ibt/about/content.html?version=after-jan-2026) and [IELTS Academic format](https://ielts.org/take-a-test/test-types/ielts-academic-test/). TOEFL practice uses fixed questions. The official test adapts to the learner. Audio uses browser voices. Replaying a prompt or showing a transcript marks the attempt as assisted.

Only questions with an answer key contribute to the raw score. Written and spoken work includes self-review guidance. Recordings disappear when you leave a prompt. The app does not estimate an official score. Resetting progress clears the current learner’s exam attempts in this browser.

## Take a short challenge

Every subject has a **Games** tab. It lists its games with stars and the best result, and shortcuts stay below the map. Games follow the topic you are learning and shuffle their answers.

A finished game pays honey, keeps your best result and can earn a badge. One star pays 1 honey, so guessing is not worth it. All games together pay at most 20 a day; the Daily Garden pays 10 once a day on top. Lessons pay 10–15 each. Every amount is in [src/config/games.ts](src/config/games.ts).

- **Bibi Flies to the Moon** is the first game in every subject. Steer Bibi with a finger, the mouse or the ↑ and ↓ keys to collect nectar and dodge storms, then answer a question from the current topic between flights. Every right answer lifts Bibi one world higher, from the garden to the moon, and gives a power for the next flight. Storms only cost nectar, so nobody is out early. Honey buys rides for Bibi; they change the look, not the score. The worlds, prices and flight plans are in [src/lib/terbang.ts](src/lib/terbang.ts).
- **Daily Garden** mixes six questions from the subjects you have started. Subjects with waiting mistakes come first, and the others take turns. The garden then mixes earlier mistakes, older successes, and previews. Missed items return after one day. Successful recalls move them to three days, then seven. Finish the set to water a flower. Each grade has its own collection, and taking a day off keeps your flowers intact.
- **Find Bibi’s Mistake** in Math builds three new cases from the current topic each time. Tap the step or answer that is wrong, choose a repair, and read why it works.
- [**Bibi’s Lab**](docs/bibi-lab.jpg) in Science has an experiment for each of the 54 topics, plus nine classics with water, magnets and batteries. Predict, tap **Test it!**, then watch the result. Wrong guesses cost nothing.
- **Character Garden** on the Chinese map has 12 Traditional characters. Pick a component, see the character bloom, and hear it in a sentence. These are visual building blocks for practice.

| Daily review | Fix a step | Grow a character |
| --- | --- | --- |
| ![Six-question warm-up](docs/daily.jpg) | ![Bibi’s incorrect step and three possible repairs](docs/mistake.jpg) | ![Two trees grow into 林](docs/bloom.jpg) |

## Learn and race with Bibi

Open an unlocked topic on any map. Tap the bee or **Ask Bibi** for a hint, a worked example, or a short quiz. During regular lessons Bibi gives clues before you answer and can explain the solution after you check. Topic tests and TOCFL sessions have no bot.

- In Math, try `87 - 29`, `17 ÷ 5`, or `What are fractions?`. The calculator accepts one operation on two whole numbers up to 9,999. Division shows the remainder.
- In English, enter a phrase from the current topic, try a quiz, or play back a model answer.
- In Traditional Chinese, try `早安`, `zao an`, or `good morning` in the Greetings topic. Bibi looks up words from unlocked topics in the selected grade. Toggle pinyin, tap the speaker, or choose **Let’s chat** for a short greeting exchange.
- Choose **Race Bibi** for five questions from that topic. Pick Easy, Steady, or Fast. Bibi chooses its answer and time in advance. Each correct answer moves you two steps. When both answers are correct, the faster player moves one more. A helping picture is there if you ask for it, but you give up that extra step. You can keep thinking after Bibi finishes. Review any round or start a rematch.

Bibi uses local rules and course material. It handles the activities above and has no general AI service or API key. The app keeps the conversation in memory only while the chat is open. Bot practice leaves hearts, scores, teacher reports, and lesson progress unchanged. Races count your answers and never take hearts.

| Ask Bibi | Race Bibi |
| --- | --- |
| ![Word lookup with optional pinyin](docs/bibi-chat.jpg) | ![Five-round Math race](docs/bibi-race.jpg) |

## Explore Traditional Chinese

In **Race Bibi** and Mandarin practice, turn on **English translation** under a Chinese sentence to read its meaning. A missing word stays blank in both languages until you answer. The full English sentence then highlights the missing word or phrase. For listening, picture and single-word questions, the translation appears with the example after you answer. This switch starts off and remembers your choice in this browser independently of Pinyin or Zhuyin.

Select **Chinese** in Learn. See [the same passage with pinyin on](docs/pinyin.jpg) and [with pinyin off](docs/characters.jpg). The map and games follow your selected grade. The story shelf and practice exams are shared across grades.

- **Write** is a stop on every Chinese map, before the trophy. It opens after lesson 1. Children trace three of the topic's five words stroke by stroke, and the next round brings different words. **Show me** plays the stroke order. The strokes in `src/data/goresan` come from [hanzi-writer-data](https://github.com/chanind/hanzi-writer-data) under the [Arphic Public License](public/licenses/ARPHICPL.txt). After changing the Chinese words, run `npm run strokes` as described in `scripts/generate-strokes.mjs`.
- **Stories** has 25 illustrated books with different plots from the English collection. Start with **一把藍傘 (Under One Umbrella)** at a rainy market. Each book has six pages and four questions in Traditional Chinese. Toggle pinyin above the characters on the shelf, in the reader and in the questions. Choose **Translation** for Indonesian or English help. Replay each line at two speeds using the device voice.
- **Word meanings** are available in Chinese lesson sentences, flashcard examples, stories and study activities. Tap an underlined word, or focus it and press Enter. Either character in 鬧鐘 opens the whole word. The card shows “alarm clock” in the English and Chinese interfaces or “jam weker” in Indonesian. Turn off pinyin to hide it in the card too. Tap outside or press Escape to close. The glossary works offline and stays off during scored races and exams.
- **Speaking practice** is available on each story line. Listen at normal or slow speed, record up to 15 seconds, then play it back to compare tones. The app does not upload or grade your voice. Recordings stay in memory until you delete them, change lines, hide the tab, or leave the story. Recording requires microphone permission and a compatible browser on HTTPS or localhost. Reading still works without a microphone.
- Open **Learn → Chinese → Games** for five Mandarin games per grade. The first is free. Grades 1–3 deliver word-stamp postcards, turn over word and picture pairs, and guide a rabbit to landmarks. Grades 4–6 build sentences, practise replies and connect clues. Choose Pinyin or Zhuyin under **Readings**. Finishing a game marks it complete. Adventures watched before the update keep their **Watched before** label.
- **Voice** opens beside the Chinese tabs or in the games library. Choose **Man**, **Woman** or **Both** and try the **Warm** and **Calm** styles. **Both** alternates speakers for new lines. The app prefers Taiwan Mandarin. If the browser does not identify a male or female voice, use the device list to preview available voices. A single voice works on its own. This device remembers your choice for Chinese lessons, stories, games, Bibi and listening practice.
- Each **Mini TOCFL** has five listening and five reading questions that are separate from its full paper. Its eight-minute timer pauses when you leave. Review the answers, earn up to three stars, or try again.
- In **Learn → Chinese → TOCFL**, practise small topic sets, or select **Full tests** and choose from 15 original, unofficial Band A practice papers. Existing work is under Test 1. Complete listening and reading separately. An attempt stays in this browser under the current account or guest profile. The clock continues while you are away. Retaking a section replaces that section’s last result. Pinyin or transcript help marks an attempt as assisted.

| Speaking practice | Mini TOCFL |
| --- | --- |
| ![Record and compare a story line](docs/speaking.jpg) | ![Mini TOCFL and full sections](docs/mini.jpg) |

The practice papers use the [published Band A listening sample](https://tocfl.edu.tw/tocfl/assets/files/mock/ls_mock3_test_BandA_en_t.pdf) and [reading sample](https://tocfl.edu.tw/tocfl/assets/files/mock/rd_mock3_test_BandA_en_t.pdf) for section timing and length. Listening has 50 questions in 50 minutes. Reading has 50 questions in 60 minutes. The question types follow the [listening guide](https://tocfl.edu.tw/tocfl/index.php/test/listening/list/4) and [reading guide](https://tocfl.edu.tw/tocfl/index.php/test/reading/list/4).

Olympic Edu uses pictograms, device speech, manual navigation, and optional replays. Scores count correct answers. There is no official certification, scaled score, or adaptive testing. Visit the [official TOCFL practice site](https://tocfl.edu.tw/tocfl/index.php/exam/test/page/1) for exam materials.

## Run locally

Use Node.js 20 or later and npm. The app uses React, TypeScript, Vite, Tailwind CSS, and KaTeX.

```sh
git clone https://github.com/finansiapurba-cae/olympic_edu.git
cd olympic_edu
npm ci
```

The repository includes a default Supabase project. Teacher worksheet reporting is opt-in through the build environment. For a local session that keeps practice data on the device, create an untracked `.env.local` file with these values before starting Vite.

```dotenv
VITE_SUPABASE_URL=
VITE_SUPABASE_KEY=
VITE_SHEET_URL=
```

Run `npm run dev` and open the URL printed by Vite, usually [localhost:5173](http://localhost:5173). Local mode skips the account screen and opens the full learning path. To see the welcome screen with the default account setup, omit the two Supabase overrides. Keep the Sheets override empty to disable session reporting.

| Command | What it does |
| --- | --- |
| `npm run pinyin` | Rebuilds the offline tone-marked reading table after Chinese content changes |
| `npm test` | Checks course IDs, answer choices, lesson order, tests, and progress across grades |
| `npm run build` | Type-checks the app and builds the static site in `dist/` |
| `npm run test:reliability` | After building, checks isolated account sync, question reports, lesson recovery, speaking, sound checks, story quizzes, English translations during Race Bibi and Grade 1 games. Set `PLAYWRIGHT_PATH` to an external playwright-core installation and `CHROME_PATH` to Chromium |
| `npm run verify:production` | Checks the six public pages on olympic-edu.pucciedu21.workers.dev, compares their entry scripts and styles with the tested build, and checks that videos and sounds can play on iPhone and iPad |
| `npm run preview` | Serves the latest production build locally |
| `npm run build:single` | Bundles app code and course data into `dist-single/index.html`. Keep the `theory/`, `video/` and `sounds/` folders beside it for media playback |
| `npm run gen` | Regenerates and validates the math, question set, and English JSON files |

Publish improvements from `main` to [Olympic Edu](https://olympic-edu.pucciedu21.workers.dev/). Cloudflare Workers uses `npm run build` and publishes `dist/`, with [a small script](worker/index.js) that lets iPhone and iPad play the videos and sounds and runs the Threads bot and its private [scheduling page](worker/threads/PANDUAN.md). The earlier address, olympic-edu.netlify.app, stays online for older links. To stay within the free Netlify credits, it is published only when the last commit message contains `[netlify]`, and it loads videos and sounds from Cloudflare. After deployment run `npm run verify:production` and try the changed activity on the public site. Set environment variables before building. Use only a browser-safe publishable key for `VITE_SUPABASE_KEY`.

Use **Readings** on flashcards, stories, games, lessons and practice tests to show Pinyin or Zhuyin. Each syllable sits above its own character, even when a line wraps on a phone. On pronunciation questions and in scored races, answer readings become available after you submit an answer. The build uses authored vocabulary readings and an offline table generated with OpenCC and pinyin-pro. Review generated story readings in context, especially when a character has several pronunciations. The table only stores pronunciation. The app displays Traditional Chinese throughout.

## Question visuals, Bibi and stories

- [QuestionVisual.tsx](src/components/QuestionVisual.tsx) renders the same clue in map lessons, practice, Daily Garden and Bibi challenges. Put new Mandarin and science scenes in [pictureClues.ts](src/data/pictureClues.ts) in concept order. Each row has five space-separated scenes. Use `>` between stages in a scene. Check the matching icons in the built site.
- [scene-art.ts](scripts/scene-art.ts) builds a local SVG sprite when Vite starts. Restart Vite after adding pictograms. The illustrations use [Twemoji](https://github.com/jdecked/twemoji) graphics by Twitter and other contributors under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), distributed via `@twemoji/svg` and adapted into SVG symbols. The standalone HTML export uses device emoji.
- The Grade 1 number warm-up can be skipped. Optional challenges do not change a learner’s marks. Bibi’s independent examples and hints are in [bibiPractice.ts](src/lib/bibiPractice.ts) and [bibiCoach.ts](src/lib/bibiCoach.ts).
- The reader has 25 stories per language. Each question links back to a page. Keep the 25 English recordings and their matching page cues in sync when editing. Reading mode in listening exams records an assisted attempt. The timer starts after the sound check.
- Run `npm test` for content checks plus the three-language rendering suite, or `npm run test:phase2` for just coaching and rendering. After a production build, run `npm run test:reliability`, `node scripts/check-english-games.mjs` and `node scripts/check-story-read-along.mjs` with a local browser.

## Accounts and progress

- Guest work stays in this browser. At sign-in, a learner with an empty account can choose to copy their own guest practice or keep it separate. Exam attempts remain local to the original learner.
- **Continue** resumes unfinished map lessons and topic tests by grade and subject. A checked answer advances the saved queue, including mistakes to retry. Statistics count first attempts by day separately from completed lessons. Practice time includes finished sessions.
- Signed-in progress syncs to Supabase. Each edit keeps the last known server revision with the local save. Updates match both `user_id` and `diperbarui`. Initial inserts never overwrite an existing row. If another device also changed progress, the learner chooses which copy to use. No schema migration is needed.
- **Statistics → Manage progress** offers **Restore other save** for the last conflict. This copy stays separate from the last pre-reset backup. Both are local to this learner and browser. A browser storage warning means changes may be lost if you close or refresh the page.
- Teachers can review answers, inspect common mistakes, read feedback, and export Excel reports. See the [account setup guide](supabase/PANDUAN.md) and [database schema](supabase/setup.sql).
- If `VITE_SHEET_URL` is configured, completed sessions from signed-in accounts can also send summaries to a teacher's Google Sheet. See the [Google Sheets setup guide](google-sheet/PANDUAN.md).
- **Reset account progress** starts over across devices after sync. It also clears exam attempts and weekly summaries in this browser. **Restore backup** can undo this here. Teacher answer logs and other learners’ records stay intact. Guest resets affect only the local guest.
- **Clear this device** signs out and removes this learner’s local data and backups after sync. The account copy stays on the server. Local exam attempts and backups are lost when clearing this browser.

## Add learning content

For a new map topic, use its English topic name to add the matching explanation and examples in [theoryMath.ts](src/data/theoryMath.ts) or [theoryLanguage.ts](src/data/theoryLanguage.ts). Each Math model needs five distinct results. English activities split the example into a picture cue and word tiles. Traditional Chinese activities use the grade's vocabulary entries and sentence gaps. Run `npm run pinyin` and `npm test` to check coverage and readings.

### Science

Edit [biology.ts](src/data/bank/science/biology.ts), [chemistry.ts](src/data/bank/science/chemistry.ts) or [physics.ts](src/data/bank/science/physics.ts). A line starting with `#` names a topic. The five lines below it hold a picture, a term, a clue and an everyday question, each in Indonesian, English and Traditional Chinese. Add a tip under the same English name in [ideas.ts](src/data/bank/science/ideas.ts). Questions, Theory cards and Bibi’s hints are built from these files. Add topics at the end of a grade so saved progress keeps matching. Experiments are in [experiments.ts](src/data/experiments.ts).

### Render a Bibi video

The app loads the selected video from [public/theory](public/theory) when a child opens it. For Math, English and Chinese, add the topic's examples or picture cues to [theoryFilm.ts](src/lib/theoryFilm.ts) and any new coaching lines to [filmScript.ts](src/lib/filmScript.ts). To render locally, install `@napi-rs/canvas` with `npm install --no-save --package-lock=false @napi-rs/canvas` and put FFmpeg with libx264 on your path. The renderer uses Arial Rounded MT Bold, Microsoft JhengHei and Segoe UI Emoji on Windows.

- `node scripts/theory-films/render.cjs --missing` renders only missing clips.
- `node scripts/theory-films/render.cjs K1-pengurangan` replaces the Grade 1 subtraction clip. Pass additional unit IDs separated by spaces to render more.
- `node scripts/theory-films/render.cjs` regenerates the entire collection.

Run `npm test` after rendering. It checks the file for each topic, all six chapters in every interface language, picture cues and the three possible answers.

### Make question set videos

After answering, a question with its own video shows a **Watch the explanation video** button. Files are `public/video/<question id>-<id|en|zh>.mp4` with a `.jpg` cover, and [video.ts](src/data/video.ts) lists the questions that have one. Bibi reads the question, counts down, then explains each step with the question's own picture.

- `python scripts/question-films/record.py osn-latihan-1 voices --model <Supertonic 3> --ears <faster-whisper>` records Indonesian and English, listens to each take and keeps the clearest. Wording for the ear goes in `spoken.json`. The Chinese lines, in `spoken-zh.json`, were made with [VoxCPM2](https://huggingface.co/openbmb/VoxCPM2) (Apache-2.0).
- `npx vite`, then `python scripts/question-films/make.py osn-latihan-1-01 voices films --music <wav> --url http://localhost:5173/scripts/question-films/index.html --langs id` makes one film. `--langs id,en` makes one with both languages, for YouTube.
- `sh scripts/question-films/web.sh films/*.mp4` shrinks them into `public/video`. Chinese text needs Noto Sans CJK installed.

### Traditional Chinese

Edit [kosakata.ts](src/data/bank/kosakata.ts). Each grade contains topic names in Indonesian, English, and Traditional Chinese, followed by five words per topic. Each word has Traditional Chinese characters, pinyin, two meanings, and a sentence with one full-width blank.

```ts
["謝謝", "xiè xie", "terima kasih", "thank you", "收到禮物，我說：「＿你！」"]
```

[mandarin.ts](src/data/bank/mandarin.ts) builds the questions for each word when the grade loads: a recognition question and a sentence question from [kosakata.ts](src/data/bank/kosakata.ts), and the other kinds from the second sentence, word tiles and picture in [kalimat.ts](src/data/bank/kalimat.ts). The sentence audio plays after the answer is checked. Tapping an option says its word. Recordings are in `public/sounds/zh`, named by a hash of the text and listed in [mandarinAudio.json](src/data/mandarinAudio.json). Text without a recording falls back to a device voice, so new words work without one if the device has a Mandarin voice. Append new topics at the end of a grade to keep existing question IDs stable. Run `npm run pinyin` and `npm test` after editing content and update the expected counts if you expand the course.

### Math and competition sets

Edit grade templates in [scripts/soal](scripts/soal/) or add questions to [scripts/paket](scripts/paket/). For a new set module, import it in [generate-bank.mjs](scripts/generate-bank.mjs) and register it in `DAFTAR_PAKET`. Use the existing `q` helper in [paket-2025.mjs](scripts/paket/paket-2025.mjs) as a model. The second argument sets difficulty and the fourth is the correct option.

```js
q(2, "mudah", ["Penjumlahan", "Addition", "加法"], "B",
  ["Ada 7 apel dan 5 pir. Berapa jumlah buah?", ["10", "12", "14", "16"], ["Jumlahkan $7 + 5 = 12$."]],
  ["There are 7 apples and 5 pears. How many fruits are there?", ["10", "12", "14", "16"], ["Add $7 + 5 = 12$."]],
  ["有 7 顆蘋果和 5 顆梨，共有幾顆水果？", ["10", "12", "14", "16"], ["相加得 $7 + 5 = 12$。"]])
```

Wrap math in dollar signs for KaTeX. An optional final argument holds a correction note in all three languages. Run `npm run gen`, review the regenerated files in `src/data/bank/`, then run `npm test` and `npm run build`.

The map's extra Math questions are not stored in a file. [more.ts](src/data/bank/more.ts) works them out on the device from the same templates, plus [latihan.mjs](scripts/soal/latihan.mjs) and [mathTrails.ts](src/data/bank/mathTrails.ts). Learners' progress refers to these questions by ID, so changing a template also changes questions they have already answered. `npm test` stops when that happens. If the change is intended, run `node scripts/count-practice.mjs` and update `morePrints` in [check-courses.mjs](scripts/check-courses.mjs).

## Project guide

| File | Responsibility |
| --- | --- |
| [App.tsx](src/App.tsx) | Account access, navigation, local storage, and synchronization |
| [i18n.tsx](src/i18n.tsx) | Interface translations and language preference |
| [Jalur.tsx](src/pages/Jalur.tsx) and [Peta.tsx](src/components/Peta.tsx) | Subject selection, lesson map, and garden |
| [Pelajaran.tsx](src/pages/Pelajaran.tsx) and [KartuKata.tsx](src/components/KartuKata.tsx) | Guided lessons, tests, feedback, and Chinese flashcards |
| [Activities.tsx](src/components/Activities.tsx) and [garden.ts](src/lib/garden.ts) | Daily practice and spaced review |
| [Discover.tsx](src/components/Discover.tsx), [Detektif.tsx](src/components/Detektif.tsx), [detektif.ts](src/lib/detektif.ts) and [characters.ts](src/data/characters.ts) | Math puzzles and character recipes |
| [Speaking.tsx](src/components/Speaking.tsx) | Local recording and playback |
| [KelasMandarin.tsx](src/components/KelasMandarin.tsx), [MandarinGames.tsx](src/components/MandarinGames.tsx) and [adventures.ts](src/data/adventures.ts) | Illustrated readers and 30 grade-based Mandarin games. Original adventure IDs 0–29 are shared with the game artwork. Historical views and new game completions have separate keys. |
| [English books](src/data/englishStories.ts) and [Traditional Chinese books](src/data/chineseStories.ts) | Titles and lines are ordered by Indonesian, English and Traditional Chinese. Keep book IDs stable for completion records. Run `npm run pinyin` after changing Chinese text. |
| [BibiChat.tsx](src/components/BibiChat.tsx), [BibiRace.tsx](src/components/BibiRace.tsx) and [bibi.ts](src/lib/bibi.ts) | Tutor prompts, vocabulary lookup, arithmetic, and opponent scoring |
| [Tocfl.tsx](src/components/Tocfl.tsx) and [bandAForms.ts](src/data/bandAForms.ts) | Timed practice, original questions, and answer review |
| [jalur.ts](src/lib/jalur.ts) and [progres.ts](src/lib/progres.ts) | Unlocks, hearts, streaks, rewards, and answer history |
| [Beranda.tsx](src/pages/Beranda.tsx) and [Latihan.tsx](src/pages/Latihan.tsx) | Math practice, timed challenges, and question sets |
| [Statistik.tsx](src/pages/Statistik.tsx) and [Guru.tsx](src/pages/Guru.tsx) | Student statistics and teacher reports |

## Parent pages and subscriptions

Edit [the business configuration](src/config/business.ts) and rebuild to update the admin’s international WhatsApp number, package names and prices with billing periods, operator introduction, and canonical domain. Each package uses `name` and `price` objects with `id`, `en`, and `zh` strings. An empty number keeps WhatsApp links unavailable. Empty prices display a short availability message.

The normal build publishes Indonesian at `/`, English at `/en/`, and Traditional Chinese at `/zh-hant/`. Each has an HTML privacy page under `privacy/`. The same configuration supplies the canonical and social links, `sitemap.xml`, `robots.txt`, and achievement-card address.

When a custom domain is ready, attach it to the Cloudflare Worker, set `customDomain` to its HTTPS origin, rebuild, and deploy. Keep the current origin available for returning families. Browser storage belongs to each origin, so guest progress saved on the Workers address remains accessible there. Signed-in learners can retrieve their synchronized progress on the new domain.

## Contributors

- [finansiapurba-cae](https://github.com/finansiapurba-cae) owns and maintains Olympic Edu.
- Claude reviewed the app, contributed fixes for English access, trial restrictions, pinyin and mobile navigation, and helped design the five activities.
- Bibi's Indonesian and English video lines are AI-generated with [Supertonic 3](https://huggingface.co/Supertone/supertonic-3) (OpenRAIL-M). The sound panel tells learners the voice is made with AI.
- Mandarin word and sentence recordings were generated with [MeloTTS](https://github.com/myshell-ai/MeloTTS) (MIT) and, for a few clips, [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M-v1.1-zh) (Apache 2.0).
- OpenAI Codex assisted with the illustrated learning maps, Traditional Chinese course, Bibi tutor and races, the five activities, browser testing, and English documentation. See the [illustration notes](docs/illustrations.md) for asset details.

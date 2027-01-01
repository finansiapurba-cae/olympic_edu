import assert from "node:assert/strict";

const catalog = [
  [0, 3, 10, 15, 21], [1, 4, 11, 16, 20], [2, 5, 8, 22, 24],
  [7, 6, 9, 13, 17], [25, 12, 18, 23, 26], [29, 14, 19, 27, 28],
];
export const firstMandarinGames = catalog.map(ids => ids[0]);

const tabs = {
  en: ["Map", "Games", "Stories", "TOCFL"],
  id: ["Peta", "Permainan", "Cerita", "TOCFL"],
  "zh-Hant": ["地圖", "遊戲", "故事", "TOCFL"],
};
const sentences = [["這是", "一顆", "種子"], ["種子", "開始", "發芽", "了"], ["這棵樹", "春天", "會", "開花"]];
const replies = ["我要搭公車。", "請幫我叫計程車。", "請給我一張火車票。"];
const festivals = [
  ["門口需要光。", "燈籠可以照亮小路。", "燈籠"],
  ["妹妹收到的是壓歲錢。", "壓歲錢放在紅包裡。", "紅包"],
  ["節目在夜空中。", "煙火在天上開出彩色的花。", "煙火"],
];

export async function checkMandarinGames({ page, account, width, grade, activate, tap, choose, locale, visible, textIs, validateLayout }) {
  const card = id => page.locator("#mandarin-game-" + id);
  const field = (group, attr, value) => tap(group + ' [data-' + attr + '="' + value + '"]');
  const heading = name => visible(page.getByRole("heading", { name, exact: true }));
  const junior = page.locator(".mandarin-junior");

  async function checkReadings() {
    const toggle = page.locator(".mg-hub .reading-switch");
    const notation = page.locator(".mg-hub .reading-tools select");
    if (await toggle.getAttribute("aria-pressed") !== "true") await activate(toggle);
    await notation.selectOption("pinyin");
    await visible(junior.locator('rt[lang="zh-Latn"]').first());
    await notation.selectOption("zhuyin");
    const bopomofo = junior.locator('rt[lang="zh-Bopo"]').first();
    await visible(bopomofo);
    assert.match(await bopomofo.innerText(), /[ㄅ-ㄩ]/u);
    await activate(toggle);
    assert.equal(await junior.locator("rt").count(), 0);
    await activate(toggle);
    await visible(bopomofo);
    await notation.selectOption("pinyin");
  }

  async function deliverRound(n, round) {
    if (n === 1) {
      await field(".mj-stamps", "word", round);
      await field(".mj-boxes", "destination", round);
    } else if (n === 2) {
      if (round === 0) {
        await field(".mj-deck", "picture", 0);
        await field(".mj-deck", "word", 2);
        await tap(".mj-retry");
        assert.equal(await junior.locator(".mj-next").count(), 0);
      }
      await field(".mj-deck", "picture", round);
      await field(".mj-deck", "word", round);
    } else if (n === 3) {
      let cell = 7;
      for (const stop of [[3, 4], [5, 3], [4, 5, 3]][round]) {
        while (cell !== stop) {
          const rowOffset = Math.floor(stop / 3) - Math.floor(cell / 3);
          cell += rowOffset ? 3 * Math.sign(rowOffset) : Math.sign(stop - cell);
          await field(".mj-board", "cell", cell);
        }
        await tap(".mj-visit");
      }
    } else if (n === 4) {
      if (round === 0) {
        await choose(".ms-actions","Word-order hint");
        await choose(".ms-actions","Place one tile");
        for (const tile of sentences[round].slice(1)) await field(".ms-bank","zh",tile);
        await tap(".ms-check");
        await tap(".ms-transfer-start");
        const trial = page.locator(".ms-transfer");
        assert.equal(await trial.locator(".ms-voice,.ms-assist").count(),0);
        for (const tile of ["一顆","星星","這是"]) await field(".ms-transfer .ms-bank","zh",tile);
        await tap(".ms-transfer .ms-check");
        assert.equal(await trial.locator(".ms-line button").count(),3,"An independent retry must not place tiles for the learner");
        for (const tile of ["一顆","星星","這是"]) await field(".ms-transfer .ms-line","zh",tile);
        for (const tile of ["這是","一顆","星星"]) await field(".ms-transfer .ms-bank","zh",tile);
        await tap(".ms-transfer .ms-check");
        await visible(page.getByText("You built the new sentence on your own.",{exact:true}));
      } else if (round === 1) {
        await choose(".ms-actions","Word-order hint");
        for (const tile of sentences[round]) await field(".ms-bank","zh",tile);
        await tap(".ms-check");
        await visible(page.locator(".ms-transfer-start"));
      } else {
        for (const tile of ["春天","這棵樹","會","開花"]) await field(".ms-bank", "zh", tile);
        await tap(".ms-check");
        assert.equal(await page.locator(".ms-transfer-start").count(),0);
      }
    } else if (n === 5) {
      await field(".ms-replies", "zh", replies[round]);
    } else {
      const [clue, supportingClue, answer] = festivals[round];
      await field(".ms-notes", "zh", clue);
      await field(".ms-notes", "zh", supportingClue);
      await tap(".ms-check");
      await field(".ms-answers", "zh", answer);
    }
    await tap(n <= 3 ? ".mj-next" : ".ms-next");
  }

  await choose(".map-toolbar", "Chinese");
  await grade(1);
  await choose(".chinese-tools", "Stories");
  await heading("Story library");
  await choose(".chinese-tools", "TOCFL");
  await activate(page.getByRole("button", { name: "Full tests", exact: true }));
  await heading("TOCFL · Band A");
  await heading("Mini TOCFL");
  await choose(".chinese-tools", "Games");
  await heading("Mandarin games");
  await visible(page.locator(".ruang-main .mg-hub"));
  await visible(page.locator(".ruang-main .kartu-game").first());
  await textIs("#mandarin-game-0", "Watched before");
  assert.match(await page.locator(".mg-count").innerText(), /^0\/5 /);
  for (const lang of ["id", "zh-Hant", "en"]) {
    await locale(lang);
    assert.deepEqual(await page.locator(".chinese-tools .chinese-tabs button").allTextContents(), tabs[lang]);
  }
  for (const [index, ids] of catalog.entries()) {
    const n = index + 1;
    await grade(n);
    await visible(card(ids[0]));
    assert.deepEqual(await page.locator(".mg-card").evaluateAll(cards => cards.map(el => el.id)), ids.map(id => "mandarin-game-" + id));
    const locks = page.locator(".mg-card").filter({ hasText: "Subscribe" });
    assert.equal(await locks.count(), account ? 0 : 4);
    if (account) {
      for (const id of ids) {
        await activate(card(id));
        await visible(page.locator(n <= 3 ? ".mandarin-junior" : ".mand-senior"));
        await validateLayout();
        await tap(".mg-back");
      }
      continue;
    }
    await activate(card(ids[1]));
    await visible(page.getByRole("dialog").getByRole("heading", { name: "Packages and prices · Grade " + n }));
    await page.keyboard.press("Escape");
    await activate(card(ids[0]));
    await validateLayout();
    if (n === 1) await checkReadings();
    for (let round = 0; round < 3; round++) {
      if (n === 1 && round === 1) {
        await locale("zh-Hant");
        await textIs(".mj-progress", "回合 2 / 3");
        await locale("en");
      }
      await deliverRound(n, round);
    }
    await heading("Mission complete!");
    if(n===4){
      for (const text of ["New sentence built independently","Built with help","Built independently"])
        await visible(page.locator(".mg-win").getByText(text,{exact:true}));
      await tap(".mg-replay");
      await choose(".ms-actions","Word-order hint");
      for(const tile of sentences[0]) await field(".ms-bank","zh",tile);
      await tap(".ms-check"); await tap(".ms-transfer-start");
      await visible(page.locator('.ms-transfer .ms-bank [data-zh="蘋果"]'));
    }
    await tap(".mg-back");
    await textIs("#mandarin-game-" + ids[0], "✓ Completed");
    console.log("Passed Mandarin grade", n, "at", width);
  }
}

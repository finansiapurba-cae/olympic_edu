// No real accounts. Every auth, REST and non-site request is intercepted in isolated contexts.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { preview } from "vite";

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH || "playwright-core");
const db = new Map(), writes = [], errors = [], devices = [];
const progress = id => "kms-progres-v1:" + id;
const backup = id => "oe-recovery-v1:" + id;
const other = id => "oe-conflict-v1:" + id;
const week = id => "oe-local-week-v1:" + id;
const exams = id => "oe-topic-sets-v1:" + id;
const get = (p, key) => p.evaluate(k => JSON.parse(localStorage.getItem(k)), key);
const put = (p, key, value) => p.evaluate(([k, v]) => localStorage.setItem(k, JSON.stringify(v)), [key, value]);
const click = (p, name) => p.getByRole("button", { name, exact: true }).click();
const login = async (p, name) => {
  await p.goto(new URL("/en/?fixture=" + name + "#login", base).href);
  await p.locator('[name="username"]').fill(name);
  await p.locator('[name="password"]').fill("fixture-only");
  await p.locator('form').filter({ has: p.locator('[name="username"]') }).locator('button[type="submit"]').click();
};
const ready = p => p.locator(".map-toolbar select").waitFor();
const grade = (p, n) => p.locator(".map-toolbar select").selectOption(String(n));
const reconnect = p => p.evaluate(() => window.dispatchEvent(new Event("online")));
const synced = async (p, id) => {
  await reconnect(p);
  await p.waitForFunction(k => JSON.parse(localStorage.getItem(k))?._sync?.dirty === false, progress(id));
};
const confirm = async (p, action) => {
  await click(p, action);
  await click(p.getByRole("dialog"), action);
};

let browser, server, base;
async function device(width = 1280) {
  const context = await browser.newContext({ viewport: { width, height: 844 }, reducedMotion: "reduce", serviceWorkers: "block" });
  const d = { page: await context.newPage(), offline: false, lost: false };
  devices.push(d);
  d.page.setDefaultTimeout(18000);
  d.page.setDefaultNavigationTimeout(45000);
  d.page.on("pageerror", error => errors.push(error.message));
  await context.route("**/*", async route => {
    const req = route.request(), url = new URL(req.url());
    if (url.origin === base.origin && req.method() === "GET") return route.continue();
    if (!/^\/(auth|rest)\/v1\//.test(url.pathname) || d.offline) return route.abort();
    const headers = { "Access-Control-Allow-Origin": base.origin, "Access-Control-Allow-Methods": "GET, POST, PATCH, OPTIONS",
      "Access-Control-Allow-Headers": req.headers()["access-control-request-headers"] || "*" };
    const send = (json, status = 200) => route.fulfill({ json, status, headers });
    if (req.method() === "OPTIONS") return route.fulfill({ status: 204, headers });
    if (url.pathname === "/auth/v1/token") {
      const id = req.postDataJSON().email.split("@")[0];
      return send({ user: { id, user_metadata: { username: id, nama: id, kelas: 1 } },
        access_token: "test-" + id, refresh_token: "fixture", expires_in: 3600 });
    }
    if (url.pathname === "/auth/v1/logout" || url.pathname === "/rest/v1/jawaban") return send({});
    if (url.pathname === "/rest/v1/rpc/is_guru") return send(false);
    assert.equal(url.pathname, "/rest/v1/progres");
    const id = req.headers().authorization.replace("Bearer test-", "");
    const row = db.get(id);
    assert.equal(url.searchParams.get("select"), req.method() === "GET" ? "data,diperbarui" : "diperbarui");
    if (req.method() !== "POST") assert.equal(url.searchParams.get("user_id"), "eq." + id);
    if (req.method() === "GET") return send(row ? [row] : []);
    if (req.method() === "POST") {
      assert.doesNotMatch(req.headers().prefer, /merge-duplicates/);
      if (row) return send({}, 409);
    } else {
      assert.equal(req.method(), "PATCH");
      if (url.searchParams.get("diperbarui") !== "eq." + row?.diperbarui) return send([]);
    }
    const body = req.postDataJSON();
    assert.equal(body.user_id, id);
    assert(!("_sync" in body.data));
    assert.notEqual(body.diperbarui, row?.diperbarui);
    const revision = body.diperbarui.replace("Z", "+00:00");
    db.set(id, { data: body.data, diperbarui: revision });
    writes.push(id);
    if (d.lost) { d.lost = false; return route.abort(); }
    return send([{ diperbarui: revision }]);
  });
  return d;
}

try {
  if (!process.env.BASE_URL) server = await preview({ configFile: false, preview: { host: "127.0.0.1", port: 0 }, build: { outDir: process.env.BUILD_DIR || "dist" } });
  base = new URL(process.env.BASE_URL || "http://127.0.0.1:" + server.httpServer.address().port);
  browser = await chromium.launch({ ...(process.env.CHROME_PATH ? {executablePath:process.env.CHROME_PATH} : {channel:"chrome"}), args:["--mute-audio"] });
  const a = await device(), p = a.page;
  await p.goto(new URL("/en/", base).href);
  const trial = { versi: 1, totalDijawab: 4, totalBenar: 3, skor: 30, englishMedia: { game104: 1 } };
  await put(p, progress("coba"), trial);
  await put(p, exams("coba"), { "toefl:campus:1": 3 });
  await login(p, "sibling");
  await click(p, "Keep guest work separate");
  await ready(p);
  assert.equal((await get(p, progress("sibling"))).totalDijawab, 0);
  assert.equal(db.size, 0);
  await click(p, "Sign out");
  await login(p, "learner");
  await p.getByText("Is this your practice?").waitFor();
  assert.equal(db.size, 0);
  await click(p, "Yes, copy my practice");
  await ready(p);
  await synced(p, "learner");
  assert.equal(db.get("learner").data.totalDijawab, 4);
  assert.equal(await get(p, exams("learner")), null);
  assert.deepEqual(await get(p, progress("coba")), trial);
  console.log("Passed sibling separation and consent before copying guest work.");

  const second = await device(390), q = second.page;
  await login(q, "learner");
  await ready(q);
  // Both clients see revision A. One completes a game while offline, the other writes B.
  second.offline = true;
  await click(q.locator(".map-toolbar"), "English");
  await click(q.locator(".english-tabs"), "Games");
  await q.locator("#english-game-101").click();
  const game=q.locator(".english-dialog");
  await game.locator(".eg-go").click();
  const rounds=6, afterGame=trial.totalDijawab+rounds;
  for(let i=1;i<=rounds;i++){
    await game.locator(".ej-dots i.current:nth-child("+i+")").waitFor();
    const word=await game.locator(".ej-taskline h3 b").textContent();
    // There may be two balloons of the same colour. Either is valid.
    await game.locator(".ej-finds").getByRole("button",{name:word,exact:true}).first().click();
  }
  await game.locator(".hasil-game").waitFor();
  await game.locator(".bibi-close").click();
  await game.waitFor({state:"hidden"});
  const local=await get(q,progress("learner"));
  assert.equal(local.totalDijawab,afterGame);
  assert.equal(local.permainan["english:101-1"].main,1);
  assert.equal(local.permainan["english:101-1"].bintang,3);
  assert.ok(local.jalur.madu>0);
  await reconnect(q);
  await q.getByText(/Account sync is paused/).waitFor();
  await grade(p, 2);
  await synced(p, "learner");
  await q.reload();
  await ready(q);
  assert.equal((await get(q, progress("learner"))).englishMedia.game101, 1);
  second.offline = false;
  await reconnect(q);
  await synced(q, "learner");
  assert.equal(await q.getByText("Two different saves").count(), 0);
  assert.equal(db.get("learner").data.englishMedia.game101, 1);
  assert.equal(db.get("learner").data.totalDijawab, afterGame);
  assert.equal(db.get("learner").data.permainan["english:101-1"].main, 1);
  // The other device also joins. It keeps its own grade and receives the game.
  await grade(p, 3);
  await synced(p, "learner");
  assert.equal(await p.getByText("Two different saves").count(), 0);
  for (const save of [await get(p, progress("learner")), db.get("learner").data]) {
    assert.equal(save.jalur.kelas, 3);
    assert.equal(save.englishMedia.game101, 1);
    assert.equal(save.totalDijawab, afterGame);
  }
  const settled = writes.length;
  await synced(p, "learner");
  assert.equal(writes.length, settled, "A joined save is sent once");
  console.log("Passed offline play, reload, reconnect and joining two devices without a choice.");

  a.lost = true;
  await grade(p, 4);
  await reconnect(p);
  await p.getByText(/Account sync is paused/).waitFor();
  const count = writes.length;
  await synced(p, "learner");
  assert.equal(writes.length, count);
  assert.equal(db.get("learner").data.jalur.kelas, 4);

  await put(p, exams("learner"), { "toefl:campus:1": 2 });
  await put(p, week("learner"), { topics:{}, misses:{}, monday:"2026-12-28" });
  await click(p, "Statistics");
  await click(p, "Reset account progress");
  await p.getByText(/every device using this account/).waitFor();
  await click(p, "Cancel");
  assert.equal(writes.length, count);
  await confirm(p, "Reset account progress");
  await synced(p, "learner");
  assert.equal(db.get("learner").data.totalDijawab, 0);
  assert.equal(await get(p, exams("learner")), null);
  await q.reload();
  await ready(q);
  assert.equal((await get(q, progress("learner"))).totalDijawab, 0);
  await p.reload();
  await ready(p);
  await click(p, "Statistics");
  await confirm(p, "Restore backup");
  await synced(p, "learner");
  assert.equal(db.get("learner").data.totalDijawab, afterGame);
  assert.equal((await get(p, exams("learner")))["toefl:campus:1"], 2);
  assert.equal((await get(p, week("learner"))).monday, "2026-12-28");
  // A concurrent edit during a reset needs its own recovery slot, including the exam records.
  await q.reload();
  await ready(q);
  await grade(q, 5);
  await synced(q, "learner");
  await confirm(p, "Reset account progress");
  await reconnect(p);
  await p.getByText("Two different saves").waitFor();
  await click(p, "Use account save");
  await ready(p);
  assert.equal((await get(p, other("learner"))).progress.totalDijawab, 0);
  assert.equal((await get(p, backup("learner"))).progress.totalDijawab, afterGame);
  await click(p, "Statistics");
  await confirm(p, "Restore backup");
  await synced(p, "learner");
  assert.equal((await get(p, exams("learner")))["toefl:campus:1"], 2);
  const before = writes.length;
  await confirm(p, "Clear this device");
  await p.locator(".parent-actions .trial").waitFor();
  assert.equal(await get(p, progress("learner")), null);
  assert.equal(await get(p, backup("learner")), null);
  assert.equal(await get(p, other("learner")), null);
  assert.equal(await get(p, exams("learner")), null);
  assert.equal(await get(p, "kms-sesi"), null);
  assert.equal(writes.length, before);
  assert.equal(db.get("learner").data.totalDijawab, afterGame);
  assert.deepEqual(await get(p, progress("coba")), trial);
  assert.equal((await get(p, progress("sibling"))).totalDijawab, 0);
  console.log("Passed lost acknowledgement, account reset and restore, clearing one device, and sibling isolation.");

  await p.locator(".parent-actions .trial").click();
  await click(p, "Statistics");
  await confirm(p, "Reset practice on this device");
  assert.equal((await get(p, progress("coba"))).totalDijawab, 0);
  await confirm(p, "Restore backup");
  assert.equal((await get(p, exams("coba")))["toefl:campus:1"], 3);
  assert.equal(writes.length, before);
  await p.evaluate(() => {
    const write = Storage.prototype.setItem;
    Storage.prototype.setItem = function(k, v) {
      if (k.startsWith("oe-recovery") || k.startsWith("kms-progres")) throw new DOMException("Quota", "QuotaExceededError");
      return write.call(this,k,v);
    };
  });
  await confirm(p, "Reset practice on this device");
  await p.getByText(/Check browser storage/).waitFor();
  await p.getByText(/Keep this page open/).waitFor();
  assert.equal((await get(p, progress("coba"))).totalDijawab, 4);
  const d = (await device()).page, e = (await device()).page;
  await Promise.all([login(d, "first"), login(e, "first")]);
  await Promise.all([ready(d), ready(e)]);
  await grade(d, 3);
  await synced(d, "first");
  await grade(e, 6);
  await reconnect(e);
  await synced(e, "first");
  assert.equal(await e.getByText("Two different saves").count(), 0);
  assert.equal(db.get("first").data.jalur.kelas, 6);

  // Another device's lesson arrives while a question is open. The question and its chosen answer stay.
  const mid = (await device(360)).page;
  await login(mid, "first");
  await ready(mid);
  await mid.locator(".continue-lesson").click();
  await mid.locator(".lesson [role=radio]").first().click();
  const open = await mid.locator(".lesson [data-question-visual]").first().getAttribute("data-question-visual");
  const row = db.get("first");
  db.set("first", { ...row, diperbarui: new Date(Date.parse(row.diperbarui) + 5000).toISOString(),
    data: { ...row.data, englishMedia: { ...row.data.englishMedia, game102: 1 } } });
  await synced(mid, "first");
  assert.equal(await mid.locator(".lesson [data-question-visual]").first().getAttribute("data-question-visual"), open);
  assert.equal(await mid.locator('.lesson [role=radio][aria-checked="true"]').count(), 1);
  assert.equal((await get(mid, progress("first"))).englishMedia.game102, 1);
  assert.equal(db.get("first").data.englishMedia.game102, 1);
  assert.equal(Object.keys(db.get("first").data.lessonDrafts).length > 0, true);
  console.log("Passed simultaneous first saves, a reset against newer work, and joining during a lesson.");
  // Open the signed-in form without ever sending a report.
  await d.locator(".continue-lesson").click();
  const report = d.getByRole("button", {name:/^Report question/});
  await report.click();
  const id = await d.locator(".lesson [data-question-visual]").first().getAttribute("data-question-visual");
  assert.ok(id);
  await d.getByRole("dialog").getByText("Question reported: "+id,{exact:true}).waitFor();
  await d.keyboard.press("Escape");
  await d.getByRole("dialog").waitFor({state:"hidden"});
  console.log("Passed question report with automatic ID.");
  assert.deepEqual(errors, []);
  console.log("Passed local-only reset, restore, blocked storage and cancellation on backup failure.");
} catch (err) {
  for (const {page} of devices) console.error((await page.locator("body").innerText()).slice(0, 600));
  console.error(errors);
  throw err;
} finally {
  await browser?.close();
  if (server) await new Promise(resolve => server.httpServer.close(resolve));
}

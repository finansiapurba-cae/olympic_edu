# Olympic Edu Threads bot

What it does (runs on Netlify, free):
- **07.00 WIB every day**: replies to yesterday's question post with the answer and explanation, then posts today's "Soal Hari Ini".
- **Every 15 minutes**: reads comments on the last two question posts and replies "Benar! 🎉" or "Hampir 😊 + a hint"
  to comments that contain an answer (A–D, or the answer value). Comments without an answer are ignored.
- **Your own posts**: write and schedule them at https://olympic-edu.netlify.app/threads-jadwal. They go out with the same
  15-minute job, so a post can appear up to 15 minutes after its time. Text only, up to 500 characters.
  They are published whenever an account is connected, even when `THREADS_AKTIF` is `tidak`.
- Questions come from the website's bank (grades 3–6 and the practice sets), 289 suitable ones, in a fixed shuffled order.

Code: `netlify/functions/threads-*.mjs` (schedules) and `netlify/lib/*.mjs` (logic). Memory (posts made, comments answered,
scheduled posts,
renewed token) is kept in Netlify Blobs, store `threads-bot`.

## Setup
1. Create the Olympic Edu **Instagram** account, then open **Threads** with it.
2. On developers.facebook.com: create an app with the use case **"Access the Threads API"**, and add the permissions
   `threads_basic`, `threads_content_publish`, `threads_read_replies`, `threads_manage_replies`.
3. App roles → add the Olympic Edu Threads account as a **Threads Tester**; accept the invite in Threads
   (Settings → Account → Website permissions → Invites).
4. Generate a **long-lived access token** for that account (60 days; the bot renews it itself about every 25 days).
5. Netlify → Site configuration → Environment variables:
   - `THREADS_BOT_KEY` = any long random text (password for the schedule page and the test page)
   - `THREADS_AKTIF` = `tidak` (daily question and automatic replies; turn on later)
   Then Deploys → Trigger deploy. Open https://olympic-edu.netlify.app/threads-jadwal, enter the password, and paste the
   token under **Threads account**. A new token or another account needs no deploy. `THREADS_ACCESS_TOKEN` in Netlify
   still works, but an account connected or disconnected on the page takes precedence.
6. Test: `https://olympic-edu.netlify.app/.netlify/functions/threads-uji?kunci=THREADS_BOT_KEY&aksi=contoh` shows today's posts
   without posting; `aksi=status` checks the token and account; `aksi=kuota` shows posting limits;
   `aksi=harian` posts now; `aksi=balas` replies to comments now.
7. Turn on: set `THREADS_AKTIF` = `ya` and redeploy. Turn off the same way with `tidak`.

## When a scheduled post does not appear
The page shows the reason. A failure before publishing is tried up to three times. If publishing itself failed or was
interrupted, the post is not sent again automatically, because it may already be on Threads: check there, then choose
**Reschedule**. A post more than a day late is not published. Test the code with `npm run test:threads`.

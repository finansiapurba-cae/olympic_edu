# Olympic Edu Threads bot

What it does (runs on Cloudflare, free, every 15 minutes):
- **Your own posts**: write and schedule them at https://olympic-edu.pucciedu21.workers.dev/threads-jadwal. A post can
  appear up to 15 minutes after its time. Text only, up to 500 characters. They are published whenever an account is
  connected, even when `THREADS_AKTIF` is not `ya`.
- **Content calendar**: the button **Load … posts** on that page adds the evening posts (19.00 WIB) from `kalender.mjs` to the
  schedule. It skips dates that have passed and posts already loaded, so pressing it again is safe. A calendar post that
  you delete can be loaded again.
- **07.00 WIB every day** (only when `THREADS_AKTIF` is `ya`): replies to yesterday's question post with the answer and
  explanation, then posts today's "Soal Hari Ini".
- **The rest of the day** (only when `THREADS_AKTIF` is `ya`): reads comments on the last two question posts and replies
  "Benar! 🎉" or "Hampir 😊 + a hint" to comments that contain an answer (A–D, or the answer value). Comments without an
  answer are ignored.
- Questions come from the website's bank (grades 3–6 and the practice sets), in a fixed shuffled order.

`worker/index.js` starts the code in this folder. Memory (scheduled posts, posts made, comments answered, token) is kept in
the Durable Object `ThreadsStore`. Every branch preview has its own empty memory.

## Setup
1. Create the Olympic Edu **Instagram** account, then open **Threads** with it.
2. On developers.facebook.com: create an app with the use case **"Access the Threads API"**, and add the permissions
   `threads_basic`, `threads_content_publish`, `threads_read_replies`, `threads_manage_replies`.
3. App roles → add the Olympic Edu Threads account as a **Threads Tester**; accept the invite in Threads
   (Settings → Account → Website permissions → Invites).
4. Cloudflare dashboard → Workers & Pages → **olympic-edu** → Settings → **Variables and Secrets** → add `THREADS_BOT_KEY`
   with type **Secret**: a long random password for the schedule page and the test page. Choose **Deploy**.
5. In the Meta app, generate a **long-lived access token** for the account. Open the schedule page, enter the password and
   paste the token under **Threads account**. It lasts 60 days and the bot renews it about every 25 days.
6. Test: `https://olympic-edu.pucciedu21.workers.dev/threads-uji?kunci=THREADS_BOT_KEY&aksi=contoh` shows today's question
   posts without posting; `aksi=status` shows what the bot remembers; `aksi=kuota` shows posting limits; `aksi=harian` posts
   the question now; `aksi=balas` replies to comments now.
7. Turn on the daily question and automatic replies: add `THREADS_AKTIF` = `ya` in the same Cloudflare settings. Turn them
   off with `tidak`.

The bot ran on Netlify until 2 January 2027. Keep `THREADS_AKTIF` = `tidak` there, or remove the variable, because the old
copy stays on Netlify until that site is next published.

## When a scheduled post does not appear
The page shows the reason. A failure before publishing is tried up to three times. If publishing itself failed or was
interrupted, the post is not sent again automatically, because it may already be on Threads: check there, then choose
**Reschedule**. A post more than a day late is not published. Test the code with `npm run test:threads`.

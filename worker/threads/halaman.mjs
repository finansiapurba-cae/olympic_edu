// Halaman /threads-jadwal. Semua isi dari server ditampilkan lewat textContent, bukan HTML.
import { panjangThreads } from "./jadwal.mjs";

export const HALAMAN = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Threads schedule · Olympic Edu</title>
<style>
  :root { color-scheme: light; --tinta:#2b2440; --redup:#665f7a; --garis:#ddd6ea; --utama:#5b3fc4; --salah:#b3261e; }
  * { box-sizing: border-box; }
  [hidden] { display: none !important; }
  body { margin:0; background:#f7f4fc; color:var(--tinta); font:16px/1.5 system-ui, sans-serif; }
  main { max-width:640px; margin:0 auto; padding:24px 16px 64px; }
  h1 { font-size:1.6rem; margin:0 0 16px; } h2 { font-size:1.1rem; margin:0 0 12px; }
  section { background:#fff; border:1px solid var(--garis); border-radius:14px; padding:16px; margin-bottom:16px; }
  label { display:block; font-weight:600; margin:12px 0 4px; }
  input, textarea { width:100%; font:inherit; color:inherit; background:#fff; padding:10px; border:1px solid #8b82a3; border-radius:8px; }
  textarea { min-height:150px; resize:vertical; }
  button { font:inherit; font-weight:600; min-height:44px; padding:8px 16px; border-radius:8px; border:1px solid var(--utama); background:#fff; color:var(--utama); cursor:pointer; }
  button.utama { background:var(--utama); color:#fff; } button:disabled { opacity:.55; cursor:default; }
  :focus-visible { outline:3px solid #f0a500; outline-offset:2px; }
  .baris { display:flex; flex-wrap:wrap; gap:8px; align-items:center; margin-top:12px; }
  .redup { color:var(--redup); font-size:.92rem; margin:4px 0; } .salah { color:var(--salah); }
  #pesan { min-height:1.5em; font-weight:600; margin:0 0 8px; }
  ul { list-style:none; margin:0; padding:0; } li { border-top:1px solid var(--garis); padding:12px 0; } li:first-child { border-top:0; padding-top:0; }
  .teks { white-space:pre-wrap; overflow-wrap:anywhere; margin:4px 0; }
</style>
</head>
<body>
<main>
  <h1>Threads schedule</h1>
  <p id="pesan" role="status"></p>

  <form id="masuk"><section>
    <label for="kunci">Password</label>
    <input id="kunci" type="password" autocomplete="current-password" required>
    <p class="redup">This is THREADS_BOT_KEY from the Cloudflare settings.</p>
    <div class="baris"><button class="utama">Open</button></div>
  </section></form>

  <div id="isi" hidden>
    <section>
      <h2>Threads account</h2>
      <p id="akun"></p>
      <form id="sambung">
        <label for="token">Access token</label>
        <input id="token" type="password" autocomplete="off" required>
        <p class="redup">Generate it in your Meta app, under the Threads API settings. It is renewed automatically.</p>
        <div class="baris"><button class="utama">Connect</button></div>
      </form>
      <button id="putus" type="button">Disconnect</button>
      <p class="redup" id="otomatis"></p>
    </section>

    <section>
      <h2 id="judul">New post</h2>
      <form id="tulis">
        <label for="teks">Text</label>
        <textarea id="teks" required aria-describedby="hitung"></textarea>
        <p class="redup" id="hitung"></p>
        <label for="waktu">Date and time</label>
        <input id="waktu" type="datetime-local" required>
        <p class="redup" id="zona"></p>
        <div class="baris"><button class="utama" id="kirim">Schedule</button><button type="button" id="batal" hidden>Cancel editing</button></div>
      </form>
    </section>

    <section id="kalender">
      <h2>Content calendar</h2>
      <p id="isiKalender"></p>
      <div class="baris"><button type="button" id="muatKalender"></button></div>
    </section>

    <section><h2>Scheduled</h2><ul id="menunggu"></ul></section>
    <section><h2>Published</h2><ul id="terbit"></ul></section>
  </div>
</main>
<script>
const panjangThreads = ${panjangThreads};
const $ = (id) => document.getElementById(id);
let kunci = sessionStorage.getItem("kunci-threads") || "";
let diedit = null;

function pesan(teks, salah) { $("pesan").textContent = teks; $("pesan").className = salah ? "salah" : ""; }

async function panggil(aksi, data) {
  const res = await fetch("/threads-jadwal", { method: "POST", headers: { "content-type": "application/json", authorization: "Bearer " + encodeURIComponent(kunci) }, body: JSON.stringify({ ...data, aksi }) });
  const isi = await res.json().catch(() => ({ galat: "The server did not answer. Please try again." }));
  if (res.status === 401) keluar();
  if (!res.ok) throw new Error(isi.galat);
  tampil(isi);
}

/** Menjalankan satu aksi dengan semua tombol terkunci, supaya klik ganda tidak menjadwalkan dua kali. */
async function jalankan(aksi, data, berhasil) {
  const tombol = [...document.querySelectorAll("button")].filter((b) => !b.disabled);
  tombol.forEach((b) => (b.disabled = true));
  pesan("Please wait…");
  try { await panggil(aksi, data); pesan(berhasil); return true; }
  catch (e) { pesan(e.message, true); return false; }
  finally { tombol.forEach((b) => (b.disabled = false)); }
}

function keluar() { kunci = ""; sessionStorage.removeItem("kunci-threads"); $("isi").hidden = true; $("masuk").hidden = false; }

const tanggal = (iso) => new Date(iso).toLocaleString([], { weekday: "short", day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
const lokal = (d) => new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
const el = (tag, teks, kelas) => { const e = document.createElement(tag); e.textContent = teks; if (kelas) e.className = kelas; return e; };

function tampil(d) {
  $("masuk").hidden = true; $("isi").hidden = false;
  $("akun").textContent = d.tersambung ? "Connected as @" + d.akun + "." : "Not connected. Scheduled posts wait until you connect, for up to a day after their time.";
  $("sambung").hidden = d.tersambung; $("putus").hidden = !d.tersambung;
  $("otomatis").textContent = "Daily question and automatic replies: " + (d.otomatis ? "on." : "off. Your scheduled posts still go out.");
  const k = d.kalender, banyak = k.banyak + (k.banyak === 1 ? " post" : " posts");
  $("kalender").hidden = !k.banyak;
  if (k.banyak) {
    $("isiKalender").textContent = banyak + " not in your schedule yet, from " + tanggal(k.dari) + " to " + tanggal(k.sampai) + ". You can edit or delete each one after loading.";
    $("muatKalender").textContent = "Load " + banyak;
  }
  const nanti = d.daftar.filter((p) => p.status !== "terbit").sort((a, b) => a.waktu.localeCompare(b.waktu));
  const sudah = d.daftar.filter((p) => p.status === "terbit").sort((a, b) => b.terbit.localeCompare(a.terbit));
  $("menunggu").replaceChildren(...(nanti.length ? nanti.map(barisPost) : [el("li", "Nothing scheduled yet.", "redup")]));
  $("terbit").replaceChildren(...(sudah.length ? sudah.map(barisPost) : [el("li", "Nothing published yet.", "redup")]));
}

function barisPost(p) {
  const li = document.createElement("li");
  const label = { menunggu: "", mengirim: " · Publishing now", gagal: " · Not published", terbit: "" }[p.status];
  li.append(el("strong", tanggal(p.terbit || p.waktu) + label), el("p", p.teks, "teks"));
  if (p.galat) li.append(el("p", (p.status === "menunggu" ? "Will try again. " : "") + p.galat, "redup salah"));
  if (p.status === "menunggu" || p.status === "gagal") {
    const edit = el("button", p.status === "gagal" ? "Reschedule" : "Edit");
    edit.onclick = () => mulaiEdit(p);
    const hapus = el("button", "Delete");
    hapus.onclick = async () => { if (confirm("Delete this post from the schedule?") && await jalankan("hapus", { id: p.id }, "Deleted.") && diedit === p.id) selesaiEdit(); };
    const baris = el("div", "", "baris"); baris.append(edit, hapus); li.append(baris);
  }
  return li;
}

function hitung() {
  const n = panjangThreads($("teks").value.trim());
  $("hitung").textContent = n + " of 500 characters. Emoji count as several.";
  $("hitung").className = n > 500 ? "redup salah" : "redup";
}
function waktuAwal() { const d = new Date(Math.ceil((Date.now() + 15 * 60000) / 900000) * 900000); $("waktu").value = lokal(d); }
function mulaiEdit(p) {
  diedit = p.id; $("teks").value = p.teks; hitung();
  if (new Date(p.waktu) > new Date()) $("waktu").value = lokal(new Date(p.waktu)); else waktuAwal();
  $("judul").textContent = "Edit post"; $("kirim").textContent = "Save"; $("batal").hidden = false; $("teks").focus();
}
function selesaiEdit() {
  diedit = null; $("teks").value = ""; hitung(); waktuAwal();
  $("judul").textContent = "New post"; $("kirim").textContent = "Schedule"; $("batal").hidden = true;
}

$("masuk").onsubmit = async (e) => {
  e.preventDefault(); kunci = $("kunci").value.trim();
  if (await jalankan("muat", {}, "")) { sessionStorage.setItem("kunci-threads", kunci); $("kunci").value = ""; }
};
$("sambung").onsubmit = async (e) => { e.preventDefault(); if (await jalankan("sambungkan", { token: $("token").value }, "Connected.")) $("token").value = ""; };
$("putus").onclick = () => { if (confirm("Disconnect this account? Nothing will be posted until you connect again.")) jalankan("putuskan", {}, "Disconnected."); };
$("tulis").onsubmit = async (e) => {
  e.preventDefault();
  const data = { id: diedit, teks: $("teks").value, waktu: new Date($("waktu").value).toISOString() };
  if (await jalankan(diedit ? "edit" : "tambah", data, diedit ? "Saved." : "Scheduled.")) selesaiEdit();
};
$("muatKalender").onclick = () => { if (confirm("Add these posts to the schedule? Each one is published at its time once an account is connected.")) jalankan("muatKalender", {}, "The calendar is in your schedule."); };
$("batal").onclick = selesaiEdit; $("teks").oninput = hitung;
$("zona").textContent = "Your time zone: " + Intl.DateTimeFormat().resolvedOptions().timeZone + ". Posts go out every 15 minutes, so a post can appear up to 15 minutes later.";
hitung(); waktuAwal();
if (kunci) jalankan("muat", {}, "");
</script>
</body>
</html>`;

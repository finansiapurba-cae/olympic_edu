// Memeriksa jadwal dan sambungan Threads dengan penyimpanan dan Threads API tiruan (tidak memposting apa pun).
import assert from "node:assert/strict";
import { buatBot } from "../worker/threads/bot.mjs";
import { berkala } from "../worker/threads/berkala.mjs";
import { buatJadwal, panjangThreads } from "../worker/threads/jadwal.mjs";
import { KALENDER } from "../worker/threads/kalender.mjs";
import { buatKoneksi } from "../worker/threads/koneksi.mjs";
import { buatPenyimpanan } from "../worker/threads/penyimpanan.mjs";
import { polos } from "../worker/threads/teks.mjs";
import { tangani, uji } from "../worker/threads/api.mjs";

function lingkungan({ env = {} } = {}) {
  const isi = new Map();
  const l = { kini: new Date("2027-01-10T00:00:00Z"), terbit: [], panggilan: [], gagal: null };
  // Tiruan ThreadsStore di worker/index.js.
  l.store = buatPenyimpanan({
    baca: async (k) => isi.get(k),
    tulis: async (k, teks, versi) => {
      const kini = isi.get(k)?.versi ?? 0;
      if (versi !== undefined && versi !== kini) return false;
      isi.set(k, { teks, versi: kini + 1 });
      return true;
    },
  });
  l.fetchFn = async (url, { method }) => {
    const q = url.searchParams;
    const jalur = url.pathname;
    l.panggilan.push(jalur);
    await new Promise((r) => setTimeout(r, 1));
    if (q.get("access_token") === "salah") return Response.json({ error: { message: "Invalid token" } }, { status: 400 });
    if (l.gagal && jalur.endsWith(l.gagal)) return Response.json({ error: { message: "Gangguan" } }, { status: 500 });
    if (jalur === "/v1.0/me") return Response.json({ id: "7", username: "olympicedu" });
    if (jalur === "/refresh_access_token") return Response.json({ access_token: "token-baru" });
    if (jalur.endsWith("/replies")) return Response.json({ data: [] });
    if (jalur.endsWith("/threads_publish")) return l.terbit.push(q.get("creation_id")), Response.json({ id: `m${l.terbit.length}` });
    if (jalur.endsWith("/threads") && method === "POST") return Response.json({ id: q.get("text") });
    throw new Error("Panggilan tak terduga: " + jalur);
  };
  const deps = { store: l.store, env, fetchFn: l.fetchFn, sekarang: () => l.kini, tunggu: async () => {} };
  l.deps = deps;
  l.koneksi = buatKoneksi(deps);
  l.jadwal = buatJadwal({ ...deps, koneksi: l.koneksi });
  l.maju = (menit) => (l.kini = new Date(+l.kini + menit * 60_000));
  return l;
}
const nanti = "2027-01-10T01:00:00Z";

// Panjang: emoji dihitung per byte, huruf lain satu.
assert.equal(panjangThreads("halo é"), 6);
assert.equal(panjangThreads("😀"), 4);
assert.equal(panjangThreads("👨‍👩‍👧‍👦"), 25);

{ // Terbit tepat sekali, tidak sebelum waktunya, juga saat dua proses berjalan bersamaan.
  const l = lingkungan();
  await l.koneksi.sambungkan("t");
  await l.jadwal.tambah({ teks: " Halo ", waktu: nanti });
  await l.jadwal.terbitkan();
  assert.equal(l.terbit.length, 0);
  l.maju(60);
  await Promise.all([l.jadwal.terbitkan(), l.jadwal.terbitkan()]);
  await l.jadwal.terbitkan();
  assert.deepEqual(l.terbit, ["Halo"]);
  const [p] = await l.jadwal.daftar();
  assert.equal(p.status, "terbit");
  await assert.rejects(l.jadwal.edit(p.id, { teks: "x", waktu: "2027-01-11T00:00:00Z" }), /already been published/);
}
{ // Penambahan bersamaan tidak saling menimpa.
  const l = lingkungan();
  await Promise.all(["a", "b", "c"].map((teks) => l.jadwal.tambah({ teks, waktu: nanti })));
  assert.equal((await l.jadwal.daftar()).length, 3);
}
{ // Isian yang salah ditolak.
  const l = lingkungan();
  await assert.rejects(l.jadwal.tambah({ teks: "  ", waktu: nanti }), /Write something/);
  await assert.rejects(l.jadwal.tambah({ teks: "😀".repeat(126), waktu: nanti }), /504 characters/);
  await assert.rejects(l.jadwal.tambah({ teks: "a", waktu: "2027-01-09T00:00:00Z" }), /already passed/);
  await assert.rejects(l.jadwal.tambah({ teks: "a", waktu: "besok" }), /Choose a date/);
}
{ // Gangguan sebelum terbit dicoba lagi; setelah tiga kali menjadi gagal dan bisa dijadwalkan ulang.
  const l = lingkungan();
  await l.koneksi.sambungkan("t");
  const { id } = await l.jadwal.tambah({ teks: "a", waktu: nanti });
  l.maju(60);
  l.gagal = "/threads";
  await l.jadwal.terbitkan();
  assert.equal((await l.jadwal.daftar())[0].status, "menunggu");
  await l.jadwal.terbitkan();
  await l.jadwal.terbitkan();
  assert.equal((await l.jadwal.daftar())[0].status, "gagal");
  l.gagal = null;
  await l.jadwal.edit(id, { teks: "a", waktu: l.kini.toISOString() });
  await l.jadwal.terbitkan();
  assert.deepEqual(l.terbit, ["a"]);
}
{ // Gangguan saat terbit tidak diulang sendiri, karena post mungkin sudah tampil.
  const l = lingkungan();
  await l.koneksi.sambungkan("t");
  await l.jadwal.tambah({ teks: "a", waktu: nanti });
  l.maju(60);
  l.gagal = "/threads_publish";
  await l.jadwal.terbitkan();
  const [p] = await l.jadwal.daftar();
  assert.equal(p.status, "gagal");
  assert.match(p.galat, /Check Threads/);
}
{ // Terputus di tengah pengiriman: tidak dikirim ulang.
  const l = lingkungan();
  await l.koneksi.sambungkan("t");
  await l.store.setJSON("jadwal", { daftar: [{ id: "x", teks: "a", waktu: nanti, status: "mengirim", mulaiKirim: nanti, coba: 1 }] });
  l.maju(75);
  await l.jadwal.terbitkan();
  assert.equal((await l.jadwal.daftar())[0].status, "gagal");
  assert.equal(l.terbit.length, 0);
}
{ // Tanpa akun post menunggu; lewat sehari tidak diterbitkan.
  const l = lingkungan();
  await l.jadwal.tambah({ teks: "a", waktu: nanti });
  l.maju(60);
  await l.jadwal.terbitkan();
  assert.equal((await l.jadwal.daftar())[0].status, "menunggu");
  l.maju(25 * 60);
  await l.koneksi.sambungkan("t");
  await l.jadwal.terbitkan();
  assert.equal((await l.jadwal.daftar())[0].status, "gagal");
  assert.equal(l.terbit.length, 0);
}
{ // Token diperpanjang setelah 25 hari, dan berhenti dipakai setelah diputus.
  const l = lingkungan();
  await l.koneksi.sambungkan("t");
  await l.koneksi.siapkan();
  assert.equal((await l.koneksi.muat()).token, "t");
  l.maju(26 * 24 * 60);
  await l.koneksi.siapkan();
  assert.equal((await l.koneksi.muat()).token, "token-baru");
  await l.koneksi.putuskan();
  assert.equal(await l.koneksi.muat(), null);
}
{ // Tiap 15 menit: soal harian hanya pukul 07.00 WIB dan hanya bila bot aktif; post terjadwal selalu terbit.
  const l = lingkungan();
  const jalan = (THREADS_AKTIF) => berkala({ ...l.deps, env: { THREADS_AKTIF }, jadwalJalan: l.kini });
  assert.equal((await jalan("ya")).akun, "belum disambungkan");
  await l.koneksi.sambungkan("t");
  await l.jadwal.tambah({ teks: "a", waktu: l.kini.toISOString() });
  await jalan("tidak");
  assert.deepEqual(l.terbit, ["a"]);
  assert.ok((await jalan("ya")).harian.mediaId);
  assert.equal(l.terbit.length, 2);
  l.maju(15);
  assert.deepEqual((await jalan("ya")).balas, { dibalas: 0 });
  assert.equal(l.terbit.length, 2);
}
{ // Bot harian tetap berjalan dengan sambungan yang sama.
  const l = lingkungan();
  await l.koneksi.sambungkan("t");
  assert.ok((await buatBot(l.deps).harian()).mediaId);
  assert.ok((await buatBot(l.deps).harian()).lewati);
  assert.equal(l.terbit.length, 1);
}
{ // Halaman dan kata sandi.
  const env = { THREADS_BOT_KEY: "rahasia é" };
  const l = lingkungan({ env });
  const kirim = (isi, kunci = env.THREADS_BOT_KEY) =>
    tangani(new Request("https://x/threads-jadwal", { method: "POST", headers: { authorization: `Bearer ${encodeURIComponent(kunci)}` }, body: JSON.stringify(isi) }), l.deps);
  assert.equal((await kirim({ aksi: "muat" }, "lain")).status, 401);
  assert.equal((await kirim({ aksi: "sambungkan", token: "salah" })).status, 400);
  const res = await (await kirim({ aksi: "sambungkan", token: "token-rahasia" })).text();
  assert.match(res, /olympicedu/);
  assert.doesNotMatch(res, /token-rahasia/);
  assert.equal((await (await kirim({ aksi: "tambah", teks: "a", waktu: nanti })).json()).daftar.length, 1);
  assert.equal((await tangani(new Request("https://x/"), { ...l.deps, env: {} })).status, 200);
  assert.equal((await tangani(new Request("https://x/", { method: "POST" }), { ...l.deps, env: {} })).status, 503);
}
{ // Kalender: tiap post muat di Threads, pukul 19.00 WIB, dan hanya dimuat sekali serta bila belum lewat.
  assert.equal(new Set(KALENDER.map((k) => k.id)).size, 28);
  for (const k of KALENDER) assert.ok(panjangThreads(k.teks) <= 500 && new Date(k.waktu).toISOString() === k.waktu, k.id);
  const l = lingkungan();
  assert.equal(await l.jadwal.muatKalender(KALENDER), 28);
  assert.equal(await l.jadwal.muatKalender(KALENDER), 0);
  await l.jadwal.hapus("kalender-2027-01-12");
  await l.koneksi.sambungkan("t");
  l.kini = new Date("2027-01-11T12:00:00Z");
  await l.jadwal.terbitkan();
  assert.deepEqual(l.terbit, [KALENDER[0].teks]);
  assert.equal(await l.jadwal.muatKalender(KALENDER), 1);
  const telat = lingkungan();
  telat.kini = new Date("2027-02-06T13:00:00Z");
  assert.equal(await telat.jadwal.muatKalender(KALENDER), 1);
}
{ // Pecahan berisi hitungan tetap benar sebagai teks biasa.
  assert.equal(polos("$\\frac{10 \\times 5}{20 \\times 5} = \\frac{50}{100}$"), "(10 × 5)/(20 × 5) = 50/100");
  assert.equal(polos("$2\\frac{1}{3}$ dan $\\frac{-1}{2}$"), "2 1/3 dan -1/2");
}
{ // Halaman uji.
  const l = lingkungan();
  const buka = (q) => uji(new Request("https://x/threads-uji?" + q), { ...l.deps, env: { THREADS_BOT_KEY: "k" } });
  assert.equal((await buka("kunci=x")).status, 401);
  assert.match(await (await buka("kunci=k&tanggal=2027-01-10")).text(), /Soal Hari Ini/);
  assert.equal((await buka("kunci=k&aksi=status")).status, 200);
  assert.equal((await uji(new Request("https://x/threads-uji?kunci="), { ...l.deps, env: {} })).status, 401);
}
console.log("Threads: jadwal, sambungan, dan halaman pemilik sesuai.");

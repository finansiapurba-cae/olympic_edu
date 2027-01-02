// Tiap 15 menit: menerbitkan post terjadwal, lalu membalas komentar jawaban (A–D) pada post soal.
// Post terjadwal ditulis sendiri oleh pemilik, jadi tetap terbit walaupun bot otomatis (THREADS_AKTIF) mati.
import { getStore } from "@netlify/blobs";
import { buatBot } from "../lib/bot.mjs";
import { buatJadwal } from "../lib/jadwal.mjs";
import { buatKoneksi } from "../lib/koneksi.mjs";

export default async () => {
  const mulai = Date.now();
  const store = getStore({ name: "threads-bot", consistency: "strong" });
  const hasil = {};
  const galat = [];
  try {
    const koneksi = buatKoneksi({ store });
    hasil.jadwal = await buatJadwal({ store, koneksi }).terbitkan();
    // Menjaga token tetap berlaku, juga saat lama tidak ada post.
    if (await koneksi.muat()) await koneksi.siapkan();
  } catch (e) {
    galat.push(`jadwal: ${e.message}`);
  }
  if (process.env.THREADS_AKTIF === "ya") {
    try {
      hasil.balas = await buatBot({ store }).balas({ batasWaktu: 20_000 - (Date.now() - mulai) });
    } catch (e) {
      galat.push(`balas: ${e.message}`);
    }
  }
  if (galat.length) {
    console.error("threads-balas gagal:", galat.join("; "));
    return new Response(galat.join("; "), { status: 500 });
  }
  console.log("threads-balas", JSON.stringify(hasil));
  return Response.json(hasil);
};

export const config = { schedule: "*/15 * * * *" };

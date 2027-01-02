// Dijalankan Cloudflare tiap 15 menit. Post terjadwal ditulis sendiri oleh pemilik, jadi tetap terbit
// walaupun bot otomatis (THREADS_AKTIF) mati. Pukul 07.00 WIB (00.00 UTC) bot memposting soal harian,
// dan pada waktu lain membalas komentar; keduanya tidak pernah berjalan bersamaan.
import { buatBot } from "./bot.mjs";
import { buatJadwal } from "./jadwal.mjs";
import { buatKoneksi } from "./koneksi.mjs";

export async function berkala({ store, env, jadwalJalan, ...lain }) {
  const hasil = {};
  const jalankan = async (nama, fn) => {
    try {
      hasil[nama] = await fn();
    } catch (e) {
      console.error(`threads ${nama} gagal:`, e.message);
      hasil[nama] = { galat: e.message };
    }
  };
  const koneksi = buatKoneksi({ store, ...lain });
  await jalankan("jadwal", () => buatJadwal({ store, koneksi, ...lain }).terbitkan());
  if (!(await koneksi.muat())) return { ...hasil, akun: "belum disambungkan" };
  if (env.THREADS_AKTIF !== "ya") {
    await jalankan("token", async () => void (await koneksi.siapkan())); // Menjaga token tetap berlaku.
    return hasil;
  }
  const bot = buatBot({ store, ...lain });
  const pagi = jadwalJalan.getUTCHours() === 0 && jadwalJalan.getUTCMinutes() === 0;
  // Paket gratis Cloudflare membatasi 50 permintaan keluar tiap kali jalan, jadi balasannya bertahap.
  if (pagi) await jalankan("harian", () => bot.harian());
  else await jalankan("balas", () => bot.balas({ maks: 8 }));
  return hasil;
}

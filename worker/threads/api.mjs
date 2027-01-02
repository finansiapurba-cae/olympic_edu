// Halaman pemilik untuk menyambungkan akun Threads dan menjadwalkan post: /threads-jadwal
// GET menampilkan halaman; POST (dengan THREADS_BOT_KEY) menjalankan satu aksi.
import { buatBot, tanggalWIB, teksSoal, teksJawaban } from "./bot.mjs";
import { HALAMAN } from "./halaman.mjs";
import { belumDimuat, buatJadwal, SalahIsi } from "./jadwal.mjs";
import { KALENDER } from "./kalender.mjs";
import { buatKoneksi } from "./koneksi.mjs";
import { soalUntuk } from "./soal.mjs";

/** Membandingkan kata sandi lewat sidik SHA-256, supaya lamanya tidak membocorkan isinya. */
async function sama(a, b) {
  const [x, y] = await Promise.all([a, b].map(async (s) => new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))));
  return x.reduce((beda, n, i) => beda | (n ^ y[i]), 0) === 0;
}
const json = (isi, status = 200) => Response.json(isi, { status, headers: { "cache-control": "no-store" } });

export async function tangani(req, { store, env, ...lain }) {
  if (req.method === "GET") {
    return new Response(HALAMAN, {
      headers: {
        "content-type": "text/html; charset=utf-8",
        "cache-control": "no-store",
        "x-robots-tag": "noindex",
        "referrer-policy": "no-referrer",
        "content-security-policy": "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
      },
    });
  }
  if (req.method !== "POST") return json({ galat: "Method not allowed." }, 405);
  if (!env.THREADS_BOT_KEY) return json({ galat: "THREADS_BOT_KEY is not set in Cloudflare yet." }, 503);
  // Halaman mengirim kunci dengan encodeURIComponent, karena header hanya menerima ASCII.
  const kunci = (req.headers.get("authorization") ?? "").replace(/^Bearer /, "");
  if (!(await sama(kunci, encodeURIComponent(env.THREADS_BOT_KEY.trim())))) return json({ galat: "Wrong password." }, 401);

  const koneksi = buatKoneksi({ store, ...lain });
  const jadwal = buatJadwal({ store, koneksi, ...lain });
  try {
    const isi = await req.json().catch(() => null);
    if (isi?.aksi === "sambungkan") {
      const token = typeof isi.token === "string" ? isi.token.trim() : "";
      if (!token) throw new SalahIsi("Paste the access token.");
      await koneksi.sambungkan(token).catch((e) => {
        throw new SalahIsi(`Threads did not accept this token. ${e.message}`);
      });
    } else if (isi?.aksi === "putuskan") await koneksi.putuskan();
    else if (isi?.aksi === "tambah") await jadwal.tambah(isi);
    else if (isi?.aksi === "muatKalender") await jadwal.muatKalender(KALENDER);
    else if (isi?.aksi === "edit") await jadwal.edit(isi.id, isi);
    else if (isi?.aksi === "hapus") await jadwal.hapus(isi.id);
    else if (isi?.aksi !== "muat") throw new SalahIsi("Unknown action.");
    // Token sengaja tidak pernah dikirim ke halaman.
    const akun = await koneksi.muat();
    const daftar = await jadwal.daftar();
    const kalender = belumDimuat(KALENDER, daftar, lain.sekarang?.() ?? new Date());
    return json({ tersambung: !!akun, akun: akun?.username ?? null, otomatis: env.THREADS_AKTIF === "ya", kalender: { banyak: kalender.length, dari: kalender[0]?.waktu, sampai: kalender.at(-1)?.waktu }, daftar });
  } catch (e) {
    if (e instanceof SalahIsi) return json({ galat: e.message }, 400);
    console.error("threads-jadwal gagal:", e.message);
    return json({ galat: "Something went wrong. Please try again." }, 500);
  }
}

/**
 * Halaman uji untuk pemilik: /threads-uji?kunci=...&aksi=contoh|status|kuota|harian|balas
 * "contoh" hanya menampilkan teks (tidak memposting); "harian" dan "balas" menjalankan bot sekarang juga.
 */
export async function uji(req, { store, env, ...lain }) {
  const url = new URL(req.url);
  if (!env.THREADS_BOT_KEY || !(await sama(url.searchParams.get("kunci") ?? "", env.THREADS_BOT_KEY.trim()))) return json({ galat: "Tidak diizinkan." }, 401);
  const aksi = url.searchParams.get("aksi") ?? "contoh";
  try {
    if (aksi === "contoh") {
      const hari = url.searchParams.get("tanggal") ?? tanggalWIB();
      const s = soalUntuk(hari);
      return new Response(`Tanggal ${hari} · soal ${s.id}\n\n--- POST SOAL ---\n${teksSoal(s)}\n\n--- BALASAN JAWABAN (besoknya) ---\n${teksJawaban(s)}`, { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" } });
    }
    const bot = buatBot({ store, ...lain });
    if (!["status", "kuota", "harian", "balas"].includes(aksi)) return json({ galat: "aksi tidak dikenal" }, 400);
    return json(await bot[aksi](aksi === "balas" ? { maks: 8 } : undefined));
  } catch (e) {
    return json({ galat: e.message }, 500);
  }
}

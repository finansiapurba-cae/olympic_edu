// Halaman pemilik untuk menyambungkan akun Threads dan menjadwalkan post: /threads-jadwal
// GET menampilkan halaman; POST (dengan THREADS_BOT_KEY) menjalankan satu aksi.
import { createHash, timingSafeEqual } from "node:crypto";
import { getStore } from "@netlify/blobs";
import { buatJadwal, SalahIsi } from "../lib/jadwal.mjs";
import { buatKoneksi } from "../lib/koneksi.mjs";
import { HALAMAN } from "../lib/halaman-jadwal.mjs";

const sidik = (s) => createHash("sha256").update(s).digest();
const json = (isi, status = 200) => Response.json(isi, { status, headers: { "cache-control": "no-store" } });

export async function tangani(req, { store, env = process.env, ...lain }) {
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
  if (!env.THREADS_BOT_KEY) return json({ galat: "THREADS_BOT_KEY is not set in Netlify yet." }, 503);
  // Halaman mengirim kunci dengan encodeURIComponent, karena header hanya menerima ASCII.
  const kunci = (req.headers.get("authorization") ?? "").replace(/^Bearer /, "");
  if (!timingSafeEqual(sidik(kunci), sidik(encodeURIComponent(env.THREADS_BOT_KEY.trim())))) return json({ galat: "Wrong password." }, 401);

  const koneksi = buatKoneksi({ store, env, ...lain });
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
    else if (isi?.aksi === "edit") await jadwal.edit(isi.id, isi);
    else if (isi?.aksi === "hapus") await jadwal.hapus(isi.id);
    else if (isi?.aksi !== "muat") throw new SalahIsi("Unknown action.");
    // Token sengaja tidak pernah dikirim ke halaman.
    const akun = await koneksi.muat();
    return json({ tersambung: !!akun, akun: akun?.username ?? null, otomatis: env.THREADS_AKTIF === "ya", daftar: await jadwal.daftar() });
  } catch (e) {
    if (e instanceof SalahIsi) return json({ galat: e.message }, 400);
    console.error("threads-jadwal gagal:", e.message);
    return json({ galat: "Something went wrong. Please try again." }, 500);
  }
}

export default (req) => tangani(req, { store: getStore({ name: "threads-bot", consistency: "strong" }) });

export const config = { path: "/threads-jadwal" };

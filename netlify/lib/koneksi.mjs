// Sambungan ke akun Threads: token, kapan terakhir diperpanjang, dan pemilik token.
// Disimpan terpisah dari status bot supaya menyambungkan akun tidak tertimpa oleh bot yang sedang berjalan.
import { buatThreads } from "./threads.mjs";

const KUNCI = "koneksi";

export function buatKoneksi({ store, env = process.env, fetchFn = fetch, sekarang = () => new Date(), tunggu }) {
  const baca = () => store.getWithMetadata(KUNCI, { type: "json" });

  /** Sambungan yang dipakai sekarang, atau null. Tanpa sambungan dari halaman jadwal, dipakai token lama atau token Netlify. */
  async function muat() {
    const isi = await baca();
    if (isi) return isi.data.token ? { ...isi.data, etag: isi.etag } : null;
    const lama = (await store.get("status", { type: "json" })) ?? {};
    const token = lama.token ?? env.THREADS_ACCESS_TOKEN;
    return token ? { token, tokenDiperbarui: lama.tokenDiperbarui ?? null, userId: lama.userId ?? null, username: lama.username ?? null } : null;
  }

  const apiUntuk = (token) => buatThreads(async () => token, { fetchFn, tunggu });
  const simpan = (data, syarat) => store.setJSON(KUNCI, data, syarat);

  return {
    muat,

    /** Memeriksa token ke Threads, lalu menyimpannya. */
    async sambungkan(token) {
      const saya = await apiUntuk(token).saya();
      await simpan({ token, tokenDiperbarui: sekarang().toISOString(), userId: saya.id, username: saya.username });
      return saya.username;
    },

    /** Menyimpan tanda "putus", supaya token lama di Netlify juga tidak dipakai lagi. */
    putuskan: () => simpan({ token: null }),

    /** Sambungan siap pakai { api, userId, username }; token (berlaku 60 hari) diperpanjang kira-kira tiap 25 hari. */
    async siapkan() {
      const k = await muat();
      if (!k) throw new Error("Akun Threads belum disambungkan");
      const { etag, ...data } = k;
      let berubah = false;
      if (!data.userId) {
        const saya = await apiUntuk(data.token).saya();
        Object.assign(data, { userId: saya.id, username: saya.username });
        berubah = true;
      }
      const umur = data.tokenDiperbarui ? sekarang() - new Date(data.tokenDiperbarui) : Infinity;
      if (umur > 25 * 86_400_000) {
        try {
          const baru = await apiUntuk(data.token).perpanjangToken();
          Object.assign(data, { token: baru.access_token, tokenDiperbarui: sekarang().toISOString() });
          berubah = true;
        } catch (e) {
          console.warn("Token belum bisa diperpanjang:", e.message);
        }
      }
      // Bersyarat: bila pemilik baru saja menyambungkan atau memutuskan akun, pilihannya yang berlaku.
      if (berubah) await simpan(data, etag ? { onlyIfMatch: etag } : { onlyIfNew: true });
      return { api: apiUntuk(data.token), userId: data.userId, username: data.username };
    },
  };
}

// Sambungan ke akun Threads: token, kapan terakhir diperpanjang, dan pemilik token.
// Disimpan terpisah dari status bot supaya menyambungkan akun tidak tertimpa oleh bot yang sedang berjalan.
import { buatThreads } from "./threads.mjs";

const KUNCI = "koneksi";

export function buatKoneksi({ store, fetchFn, sekarang = () => new Date(), tunggu }) {
  const baca = () => store.getWithMetadata(KUNCI);

  /** Sambungan yang dipakai sekarang, atau null. */
  async function muat() {
    const isi = await baca();
    return isi?.data.token ? { ...isi.data, etag: isi.etag } : null;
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

    putuskan: () => simpan({ token: null }),

    /** Sambungan siap pakai { api, userId, username }; token (berlaku 60 hari) diperpanjang kira-kira tiap 25 hari. */
    async siapkan() {
      const k = await muat();
      if (!k) throw new Error("Akun Threads belum disambungkan");
      const { etag, ...data } = k;
      const umur = sekarang() - new Date(data.tokenDiperbarui);
      if (umur > 25 * 86_400_000) {
        try {
          const baru = await apiUntuk(data.token).perpanjangToken();
          Object.assign(data, { token: baru.access_token, tokenDiperbarui: sekarang().toISOString() });
          // Bersyarat: bila pemilik baru saja menyambungkan atau memutuskan akun, pilihannya yang berlaku.
          await simpan(data, { onlyIfMatch: etag });
        } catch (e) {
          console.warn("Token belum bisa diperpanjang:", e.message);
        }
      }
      return { api: apiUntuk(data.token), userId: data.userId, username: data.username };
    },
  };
}

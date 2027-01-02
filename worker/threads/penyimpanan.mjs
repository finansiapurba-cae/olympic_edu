// Membungkus Durable Object ThreadsStore menjadi penyimpanan JSON kecil dengan penulisan bersyarat.
export function buatPenyimpanan(objek) {
  return {
    async get(kunci) {
      const isi = await objek.baca(kunci);
      return isi ? JSON.parse(isi.teks) : null;
    },
    async getWithMetadata(kunci) {
      const isi = await objek.baca(kunci);
      return isi ? { data: JSON.parse(isi.teks), etag: isi.versi } : null;
    },
    async setJSON(kunci, data, { onlyIfMatch, onlyIfNew } = {}) {
      return { modified: await objek.tulis(kunci, JSON.stringify(data), onlyIfNew ? 0 : onlyIfMatch) };
    },
  };
}

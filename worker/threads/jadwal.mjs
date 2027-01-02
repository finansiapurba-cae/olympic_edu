// Post Threads yang ditulis dan dijadwalkan pemilik lewat halaman /threads-jadwal.
// status: menunggu → mengirim → terbit, atau gagal (pemilik memutuskan untuk mencoba lagi).
const KUNCI = "jadwal";
const MAKS_TEKS = 500;
const MAKS_MENUNGGU = 200;
const MAKS_RIWAYAT = 50;
const MAKS_COBA = 3;
const MENIT = 60_000;

/** Kesalahan karena isian pemilik (bukan gangguan), aman ditampilkan di halaman. */
export class SalahIsi extends Error {}

/** Panjang teks menurut Threads: emoji dihitung sebanyak byte UTF-8-nya. Aturan yang sama dipakai di halaman. */
export function panjangThreads(teks) {
  let n = 0;
  for (const c of teks) n += /[\p{Extended_Pictographic}\p{Emoji_Modifier}\p{Regional_Indicator}\u200d\ufe0f\u20e3]/u.test(c) ? new TextEncoder().encode(c).length : 1;
  return n;
}

/** Post kalender yang waktunya belum lewat dan belum pernah masuk ke daftar. */
export const belumDimuat = (kalender, daftar, kini) => kalender.filter((k) => new Date(k.waktu) > kini && !daftar.some((p) => p.id === k.id));

export function buatJadwal({ store, koneksi, sekarang = () => new Date(), idBaru = () => crypto.randomUUID() }) {
  const baca = async () => {
    const isi = await store.getWithMetadata(KUNCI);
    return { daftar: isi?.data.daftar ?? [], etag: isi?.etag };
  };

  /** Mengubah daftar tanpa menimpa perubahan lain yang terjadi bersamaan. */
  async function ubah(fn) {
    for (let coba = 0; coba < 6; coba++) {
      const { daftar, etag } = await baca();
      const hasil = fn(daftar);
      const menunggu = daftar.filter((p) => p.status !== "terbit");
      const riwayat = daftar.filter((p) => p.status === "terbit").sort((a, b) => b.terbit.localeCompare(a.terbit)).slice(0, MAKS_RIWAYAT);
      const { modified } = await store.setJSON(KUNCI, { daftar: [...menunggu, ...riwayat] }, etag ? { onlyIfMatch: etag } : { onlyIfNew: true });
      if (modified) return hasil;
    }
    throw new Error("Jadwal sedang dipakai, coba lagi");
  }

  function periksa({ teks, waktu }) {
    const isi = typeof teks === "string" ? teks.trim() : "";
    if (!isi) throw new SalahIsi("Write something to post.");
    const panjang = panjangThreads(isi);
    if (panjang > MAKS_TEKS) throw new SalahIsi(`This post is ${panjang} characters long. Threads allows ${MAKS_TEKS}.`);
    const saat = new Date(typeof waktu === "string" ? waktu : NaN);
    if (Number.isNaN(saat.getTime())) throw new SalahIsi("Choose a date and time.");
    if (saat < sekarang() - 5 * MENIT) throw new SalahIsi("That time has already passed.");
    return { teks: isi, waktu: saat.toISOString() };
  }

  const cari = (daftar, id) => {
    const p = daftar.find((x) => x.id === id);
    if (!p) throw new SalahIsi("This post is no longer in the schedule.");
    if (p.status === "mengirim") throw new SalahIsi("This post is being published right now.");
    return p;
  };

  return {
    daftar: async () => (await baca()).daftar,

    async tambah(isian) {
      const post = { id: idBaru(), ...periksa(isian), status: "menunggu", coba: 0 };
      return ubah((daftar) => {
        if (daftar.filter((p) => p.status !== "terbit").length >= MAKS_MENUNGGU) throw new SalahIsi(`The schedule is full (${MAKS_MENUNGGU} posts).`);
        daftar.push(post);
        return post;
      });
    },

    /** Memasukkan post kalender yang belum lewat dan belum ada di jadwal. Mengembalikan banyaknya. */
    muatKalender: (kalender) =>
      ubah((daftar) => {
        const baru = belumDimuat(kalender, daftar, sekarang());
        if (daftar.filter((p) => p.status !== "terbit").length + baru.length > MAKS_MENUNGGU) throw new SalahIsi(`The schedule is full (${MAKS_MENUNGGU} posts).`);
        daftar.push(...baru.map(({ id, ...isi }) => ({ id, ...periksa(isi), status: "menunggu", coba: 0 })));
        return baru.length;
      }),

    async edit(id, isian) {
      const isi = periksa(isian);
      return ubah((daftar) => {
        const p = cari(daftar, id);
        if (p.status === "terbit") throw new SalahIsi("This post has already been published.");
        return Object.assign(p, isi, { status: "menunggu", coba: 0, galat: undefined });
      });
    },

    hapus: (id) => ubah((daftar) => void daftar.splice(daftar.indexOf(cari(daftar, id)), 1)),

    /** Dijalankan tiap 15 menit: menerbitkan post yang waktunya sudah tiba. */
    async terbitkan({ maks = 5, batasWaktu = 10_000 } = {}) {
      const mulai = Date.now();
      const kini = sekarang();
      const perlu = (p) => (p.status === "menunggu" && new Date(p.waktu) <= kini) || (p.status === "mengirim" && kini - new Date(p.mulaiKirim) > 5 * MENIT);
      const awal = (await baca()).daftar;
      if (!awal.some(perlu)) return { terbit: 0, gagal: 0 };

      await ubah((daftar) => {
        for (const p of daftar.filter(perlu)) {
          // Terputus di tengah pengiriman: bisa jadi sudah terbit, jadi jangan dikirim ulang sendiri.
          if (p.status === "mengirim") Object.assign(p, { status: "gagal", galat: "Publishing was interrupted. Check Threads before trying again, because the post may already be there." });
          // Post lama (misalnya selama akun terputus) tidak tiba-tiba terbit berhari-hari kemudian.
          else if (kini - new Date(p.waktu) > 24 * 60 * MENIT) Object.assign(p, { status: "gagal", galat: "Its time passed more than a day ago, so it was not published." });
        }
      });

      const hasil = { terbit: 0, gagal: 0 };
      let akun;
      try {
        akun = await koneksi.siapkan();
      } catch (e) {
        return { ...hasil, galat: e.message }; // Tetap menunggu sampai akun tersambung lagi.
      }
      const antrean = awal.filter((p) => p.status === "menunggu" && perlu(p)).sort((a, b) => a.waktu.localeCompare(b.waktu));
      for (const { id } of antrean.slice(0, maks)) {
        if (Date.now() - mulai > batasWaktu) break;
        // Tandai dulu sebelum mengirim, supaya satu post tidak pernah terbit dua kali.
        const post = await ubah((daftar) => {
          const p = daftar.find((x) => x.id === id);
          if (!p || !(p.status === "menunggu" && new Date(p.waktu) <= kini)) return null;
          return { ...Object.assign(p, { status: "mengirim", mulaiKirim: kini.toISOString(), coba: p.coba + 1 }) };
        });
        if (!post) continue;
        let akhir;
        try {
          const mediaId = await akun.api.posting(akun.userId, post.teks);
          akhir = { status: "terbit", terbit: sekarang().toISOString(), mediaId, galat: undefined };
          hasil.terbit++;
        } catch (e) {
          console.error("Post terjadwal gagal:", e.message);
          // Gagal sebelum tahap terbit berarti pasti belum tampil, jadi aman dicoba lagi 15 menit kemudian.
          const ulang = e.tahap === "wadah" && post.coba < MAKS_COBA;
          akhir = {
            status: ulang ? "menunggu" : "gagal",
            galat: e.tahap === "wadah" ? e.message : `${e.message}. Check Threads before trying again, because the post may already be there.`,
          };
          hasil.gagal++;
        }
        await ubah((daftar) => void Object.assign(daftar.find((x) => x.id === id) ?? {}, akhir));
      }
      return hasil;
    },
  };
}

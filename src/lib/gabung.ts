import type { CatatanGame, Hitungan, LessonDraft, Progres, RiwayatSesi } from "../types";
import { jalurDari, MADU } from "./jalur";
import { AWALAN } from "./mapel";
import { HADIAH_MISI, MADU_KEBUN } from "./misi";
import { MAKS_RIWAYAT, POIN, practiceDays } from "./progres";

/** Sesi di perangkat ini yang belum ada di akun. Sesi lama yang sudah terpotong dari daftar akun tidak dihitung lagi. */
function sesiBaru(lokal: Progres, akun: Progres): RiwayatSesi[] {
  const ada = new Set(akun.riwayat.map((r) => r.id));
  const tertua = akun.riwayat.length >= MAKS_RIWAYAT ? akun.riwayat.reduce((a, r) => (r.tanggal < a ? r.tanggal : a), akun.riwayat[0].tanggal) : "";
  return lokal.riwayat.filter((r) => !ada.has(r.id) && r.tanggal > tertua);
}

type Catatan<T> = Record<string, T> | undefined;
function gabungCatatan<T>(a: Catatan<T>, b: Catatan<T>, pilih: (x: T, y: T) => T): Record<string, T> {
  const n = { ...a } as Record<string, T>;
  for (const [k, v] of Object.entries(b ?? {})) n[k] = k in n ? pilih(n[k], v) : v;
  return n;
}
/** Sesi peta dan permainan mencatat madu di kolom skor. */
const isMadu = (r: RiwayatSesi) => r.mode === "jalur" || r.mode === "main";
const terbesar = (x: number, y: number) => Math.max(x, y);
const pertama = <T>(x: T) => x;
const unik = <T>(...daftar: (T[] | undefined)[]) => [...new Set(daftar.flatMap((d) => d ?? []))];
const terbanyak = <T extends Hitungan>(x: T, y: T) => (y.dijawab > x.dijawab ? y : x);

/** Rekor permainan tidak pernah turun saat dua perangkat disatukan. */
const rekor = (x: CatatanGame, y: CatatanGame): CatatanGame => ({
  main: terbesar(x.main, y.main),
  bintang: terbesar(x.bintang, y.bintang),
  terbaik: terbesar(x.terbaik, y.terbaik),
  ...(["benar", "menang", "level"] as const).reduce<Partial<CatatanGame>>((n, k) =>
    x[k] === undefined && y[k] === undefined ? n : { ...n, [k]: terbesar(x[k] ?? 0, y[k] ?? 0) }, {}),
  ...(x.terakhir || y.terakhir ? { terakhir: x.terakhir ?? y.terakhir } : {}),
});
type HariMain = Progres["permainanHari"];
const hariMain = (x: HariMain, y: HariMain): HariMain =>
  !x || !y || x.hari !== y.hari ? (!x || (y && y.hari > x.hari) ? y : x)
    : { hari: x.hari, madu: gabungCatatan(x.madu as Record<string, number>, y.madu as Record<string, number>, terbesar) };

/** Pelajaran yang belum selesai. Yang sudah ditamatkan di perangkat lain tidak dibuka lagi. */
function gabungDraf(lokal: Progres, akun: Progres) {
  const sisa = (p: Progres, lain: Progres) => Object.fromEntries(Object.entries(p.lessonDrafts ?? {}).filter(([id]) =>
    lain.lessonDrafts?.[id] || (jalurDari(lain).selesai[id] ?? 0) <= (jalurDari(p).selesai[id] ?? 0)));
  return gabungCatatan<LessonDraft>(sisa(akun, lokal), sisa(lokal, akun), (x, y) => (y.updatedAt > x.updatedAt ? y : x));
}
/** Jawaban per hari, tujuh hari terakhir. Hari yang sama memakai angka terbesar supaya tidak terhitung dua kali. */
const gabungHari = (lokal: Progres, akun: Progres) =>
  Object.fromEntries(Object.entries(gabungCatatan(practiceDays(akun), practiceDays(lokal), terbesar)).sort(([x], [y]) => (x < y ? -1 : 1)).slice(-7));

/** Benar bila perangkat ini menyimpan pelajaran yang belum sampai ke akun. */
export function adaYangBelumTerkirim(lokal: Progres, akun: Progres) {
  const punya = jalurDari(akun).selesai;
  return sesiBaru(lokal, akun).length > 0 || Object.keys(jalurDari(lokal).selesai).some((id) => !punya[id]);
}

/**
 * Menyatukan progres dari dua perangkat dengan akun yang sama, tanpa membuang salah satunya.
 * Sesi dikenali dari id-nya, jadi menggabungkan dua kali tidak menghitung sesi yang sama dua kali.
 */
export function gabungProgres(lokal: Progres, akun: Progres): Progres {
  const baru = sesiBaru(lokal, akun);
  const jumlah = (f: (r: RiwayatSesi) => number) => baru.reduce((n, r) => n + f(r), 0);
  const total = terbanyak(
    { dijawab: akun.totalDijawab + jumlah((r) => r.dijawab), benar: akun.totalBenar + jumlah((r) => r.benar), salah: akun.totalSalah + jumlah((r) => r.salah) },
    { dijawab: lokal.totalDijawab, benar: lokal.totalBenar, salah: lokal.totalSalah },
  );
  const perKelas = structuredClone(akun.perKelas);
  for (const r of baru) {
    const k = AWALAN[r.mapel ?? "mtk"] + r.kelas;
    const h = perKelas[k] ?? { dijawab: 0, benar: 0 };
    perKelas[k] = { dijawab: h.dijawab + r.dijawab, benar: h.benar + r.benar };
  }

  // Soal salah: catatan jawaban yang lebih baru menentukan apakah soal itu masih perlu dilatih.
  const lebihBaru = (id: string) => {
    const l = lokal.review?.[id], a = akun.review?.[id];
    return !!l && (l.day > (a?.day ?? "") || (l.day === a?.day && l.stage > a.stage));
  };
  const salahLokal = new Set(lokal.salahIds);
  const salahIds = unik(
    akun.salahIds.filter((id) => salahLokal.has(id) || !lebihBaru(id)),
    lokal.salahIds.filter((id) => lebihBaru(id) || !akun.review?.[id]),
  );

  const jl = jalurDari(lokal);
  const ja = jalurDari(akun);
  const peti = Object.keys(jl.selesai).filter((id) => id.endsWith("-peti") && !ja.selesai[id]).length;
  const cerita = Object.keys(jl.selesai).filter((id) => id.endsWith("-cerita") && !ja.selesai[id]).length;
  const tulis = Object.keys(jl.selesai).filter((id) => id.endsWith("-tulis") && !ja.selesai[id]).length;
  const ml = lokal.misi;
  const ma = akun.misi;
  const misiSama = !!ml && ml.hari === ma?.hari;
  const misiLokalBaru = !!ml && ml.hari > (ma?.hari ?? "");
  const maduMisi = misiSama || misiLokalBaru
    ? (ml.selesai.includes("kebun") && !(misiSama && ma!.selesai.includes("kebun")) ? MADU_KEBUN : 0) + (ml.hadiah && !(misiSama && ma!.hadiah) ? HADIAH_MISI : 0)
    : 0;
  const hariIni = jl.hariTerakhir > ja.hariTerakhir || (jl.hariTerakhir === ja.hariTerakhir && jl.hari > ja.hari) ? jl : ja;
  const rl = lokal.rumah;
  const ra = akun.rumah;

  return {
    ...lokal,
    ...akun,
    totalDijawab: total.dijawab,
    totalBenar: total.benar,
    totalSalah: total.salah,
    totalDilewati: terbesar(lokal.totalDilewati, akun.totalDilewati + jumlah((r) => r.dilewati)),
    // Sesi peta mencatat madu, bukan poin; poinnya dihitung paling sedikit dari jawaban benar.
    skor: terbesar(lokal.skor, akun.skor + jumlah((r) => (isMadu(r) ? r.benar * POIN.mudah : r.skor))),
    waktuDetik: terbesar(lokal.waktuDetik, akun.waktuDetik + jumlah((r) => r.durasiDetik)),
    streak: baru.length ? lokal.streak : akun.streak,
    streakTerbaik: terbesar(lokal.streakTerbaik, akun.streakTerbaik),
    benarSulit: terbesar(lokal.benarSulit, akun.benarSulit),
    diperbaiki: terbesar(lokal.diperbaiki, akun.diperbaiki),
    simulasiSelesai: terbesar(lokal.simulasiSelesai, akun.simulasiSelesai),
    sesiSempurna: terbesar(lokal.sesiSempurna, akun.sesiSempurna),
    poolTuntas: terbesar(lokal.poolTuntas, akun.poolTuntas),
    activities: terbesar(lokal.activities ?? 0, akun.activities ?? 0),
    kelasDicoba: unik(akun.kelasDicoba, lokal.kelasDicoba),
    sudahDikerjakan: gabungCatatan(akun.sudahDikerjakan, lokal.sudahDikerjakan, (x, y) => unik(x, y)),
    salahIds,
    riwayat: [...baru, ...akun.riwayat].sort((x, y) => (x.tanggal < y.tanggal ? 1 : x.tanggal > y.tanggal ? -1 : 0)).slice(0, MAKS_RIWAYAT),
    badge: gabungCatatan(akun.badge, lokal.badge, pertama),
    perKelas: gabungCatatan(perKelas, lokal.perKelas, terbanyak),
    perTingkat: gabungCatatan(akun.perTingkat, lokal.perTingkat, terbanyak) as Progres["perTingkat"],
    theoryStars: gabungCatatan(akun.theoryStars, lokal.theoryStars, pertama),
    theoryRead: gabungCatatan(akun.theoryRead, lokal.theoryRead, pertama),
    filmsWatched: gabungCatatan(akun.filmsWatched, lokal.filmsWatched, pertama),
    discoveries: gabungCatatan(akun.discoveries, lokal.discoveries, pertama),
    mandarin: gabungCatatan(akun.mandarin, lokal.mandarin, terbesar),
    mandarinSentenceSessions: gabungCatatan(akun.mandarinSentenceSessions, lokal.mandarinSentenceSessions,
      (x,y)=>x.finishedAt >= y.finishedAt ? x : y),
    englishMedia: gabungCatatan(akun.englishMedia, lokal.englishMedia, terbesar),
    review: gabungCatatan(akun.review, lokal.review, (x, y) => (y.day > x.day || (y.day === x.day && y.stage > x.stage) ? y : x)),
    lessonDrafts: gabungDraf(lokal, akun),
    practiceDays: gabungHari(lokal, akun),
    daily: gabungCatatan(akun.daily, lokal.daily, (x, y) => (y.day > x.day || (y.day === x.day && y.picks.length > x.picks.length) ? y : x)),
    misi: misiSama ? { hari: ml.hari, selesai: unik(ma!.selesai, ml.selesai), hadiah: !!(ma!.hadiah || ml.hadiah) } : misiLokalBaru ? ml : ma,
    permainan: gabungCatatan(akun.permainan, lokal.permainan, rekor),
    permainanHari: hariMain(akun.permainanHari, lokal.permainanHari),
    rumah: rl && ra
      ? { ...ra, dipakai: terbesar(rl.dipakai, ra.dipakai), punya: unik(ra.punya, rl.punya), taruh: { ...rl.taruh, ...ra.taruh }, ...(ra.naik ?? rl.naik ? { naik: ra.naik ?? rl.naik } : {}) }
      : ra ?? rl,
    jalur: {
      ...ja,
      selesai: gabungCatatan(ja.selesai, jl.selesai, terbesar),
      madu: terbesar(jl.madu, ja.madu + jumlah((r) => (isMadu(r) ? r.skor : 0)) + peti * MADU.peti + cerita * MADU.cerita + tulis * MADU.tulis + maduMisi),
      // Hati mengikuti perangkat yang sedang dipakai, supaya pelajaran yang berjalan tidak berubah di tengah.
      hati: jl.hati,
      hatiSejak: jl.hatiSejak,
      hari: hariIni.hari,
      hariTerakhir: hariIni.hariTerakhir,
      hariTerbaik: terbesar(jl.hariTerbaik, ja.hariTerbaik),
      kelas: jl.kelas ?? ja.kelas,
      mapel: jl.mapel ?? ja.mapel,
    },
  };
}

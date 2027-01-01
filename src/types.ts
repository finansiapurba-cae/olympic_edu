export type Kelas = 1 | 2 | 3 | 4 | 5 | 6;
export type Tingkat = "mudah" | "sedang" | "sulit";
export type PilihanTingkat = Tingkat | "campuran";
export type Huruf = "A" | "B" | "C" | "D";
export type ModeSesi = "latihan" | "simulasi" | "ulang" | "osn" | "paket" | "jalur" | "main";

export type Bahasa = "id" | "en" | "zh";
/** English remains readable for historical reports. */
export type Mapel = "mtk" | "zh" | "eng" | Sains;
/** Biology, chemistry and physics share the Science tab. */
export type Sains = "bio" | "kim" | "fis";
export type Teks3 = Record<Bahasa, string>;

export interface TeksSoal {
  pertanyaan: string;
  pilihan: Record<Huruf, string>;
  pembahasan: string[];
  petunjuk?: string;
  /** gambar bantu khusus bahasa ini (bila labelnya berbeda) */
  visual?: SpesVisual;
}

/** Spesifikasi gambar bantu: { j: jenis, ...data }. Lihat components/Visualisasi.tsx */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type SpesVisual = { j: string; [k: string]: any };

/** Satu soal di bank soal. Teks boleh memuat rumus KaTeX di antara tanda $...$ */
export interface Soal {
  id: string;
  kelas: Kelas;
  kategori: string;
  topik: Teks3;
  tingkat: Tingkat;
  kunci: Huruf;
  teks: Record<Bahasa, TeksSoal>;
  /** id paket olimpiade, jika soal berasal dari paket */
  paket?: string;
  /** catatan bila pilihan di dokumen asli diperbaiki */
  koreksi?: Teks3;
  /** gambar bantu soal */
  visual?: SpesVisual;
  mapel?: Exclude<Mapel, "mtk">;
  /** Further topics are appended after the original map for returning learners. */
  extension?: boolean;
  /** Extra practice for the map, worked out on the device (src/data/bank/more.ts). */
  more?: boolean;
  suara?: string;
  /** suara baru boleh diputar setelah jawaban diperiksa (agar tidak membocorkan jawaban) */
  suaraAkhir?: boolean;
  /** kata Mandarin yang dilatih soal ini */
  kata?: string;
  /** English version of the Mandarin example. Braces mark the part hidden in a gap question. */
  englishSentence?: string;
  /** jenis soal Mandarin tambahan; soal asli (arti dan kalimat) tidak memakainya */
  pola?: PolaMandarin;
  /** potongan kalimat untuk disusun, dalam urutan yang benar */
  susunan?: string[];
}

/** dialog: isi kalimat baru. gambar: cocokkan dengan gambar. baca: tulisan ke arti. dengar: suara ke tulisan. susun: urutkan kata. */
export type PolaMandarin = "dialog" | "gambar" | "baca" | "dengar" | "susun";

export type KategoriPaket = "indonesia" | "internasional" | "standar";

export interface MetaPaket {
  id: string;
  kategori: KategoriPaket;
  judul: Teks3;
  deskripsi: Teks3;
  total: number;
  kelas: Kelas[];
}

export interface Paket {
  id: string;
  judul: Teks3;
  deskripsi: Teks3;
  soal: Soal[];
}

export interface MetaKelas {
  total: number;
  tingkat: Partial<Record<Tingkat, number>>;
  kategori: Record<string, number>;
  topik: { nama: Teks3; jumlah: number }[];
}
export interface MetaBank {
  dibuat: string;
  kelas: Record<string, MetaKelas>;
  /** bank soal bahasa Inggris per kelas */
  inggris: Record<string, MetaKelas>;
  paket: MetaPaket[];
}

export interface PengaturanSesi {
  kelas: Kelas;
  tingkat: PilihanTingkat;
  mode: ModeSesi;
  durasiMenit: number;
  paket?: string;
  /** Optional filters shared by the practice picker, session and mistake review. */
  focus?: "osn" | "bank";
  topic?: string;
  roundSize?: number;
  fromSets?: boolean;
}

export interface RiwayatSesi {
  mapel?: Mapel;
  id: string;
  tanggal: string;
  kelas: Kelas;
  tingkat: PilihanTingkat;
  mode: ModeSesi;
  paket?: string;
  dijawab: number;
  benar: number;
  salah: number;
  dilewati: number;
  skor: number;
  durasiDetik: number;
}

export interface Hitungan {
  dijawab: number;
  benar: number;
}

export interface CatatanGame {
  /** berapa kali selesai dimainkan */
  main: number;
  bintang: number;
  terbaik: number;
  /** jawaban benar dari semua permainan */
  benar?: number;
  menang?: number;
  level?: number;
  /** soal yang baru saja dipakai, supaya tidak langsung berulang */
  terakhir?: string[];
}

export type LessonPick = string | boolean | number[]; // choice, typed number, yes/no or sentence tile indices

export interface CountCoachState {
  id: string;
  phase: "hint" | "model" | "fresh" | "solved";
  marks: number[];
  guess?: number;
}

/** A map lesson resumes from bank IDs. Never copy the question text into account saves. */
export interface LessonDraft {
  countCoach?: CountCoachState;
  /** Mandarin replacements by original ID. The score and progress still belong to the original. */
  alternates?: Record<string, string[]>;
  tileSeed?: number;
  warmUp?: number;
  ids: string[];
  pending: string[];
  first: { id: string; pick: LessonPick; correct: boolean }[];
  turn: number;
  streak: number;
  pick?: LessonPick;
  finish?: { id: string; result: "selesai" | "gagal" | "hatiHabis" };
  elapsedMs: number;
  updatedAt: number;
}

export type SentenceOutcome = "independent" | "assisted" | "transferred";
export interface SentenceSession { plays: number; finishedAt: number; last: SentenceOutcome[] }

export interface Progres {
  /** When the learner last reset or restored this progress. Saves from before and after are never joined. */
  replacedAt?: number;
  lessonDrafts?: Record<string, LessonDraft>;
  practiceDays?: Record<string, number>;
  gradeOneMathOrder?: "original" | "foundations";
  theoryStars?: Record<string, true>;
  filmsWatched?: Record<string, true>;
  theoryRead?: Record<string, true>;
  activities?: number;
  review?: Record<string, { day: string; stage: number }>;
  daily?: Partial<Record<Kelas, { day: string; ids: string[]; picks: Huruf[]; blooms: number }>>;
  discoveries?: Record<string, true>;
  /** misi hari ini: langkah yang sudah selesai dan hadiah yang sudah dibuka */
  misi?: { hari: string; selesai: string[]; hadiah?: boolean };
  /** catatan terbaik tiap permainan, misalnya "race:K1-bilangan" atau "english:101" */
  permainan?: Record<string, CatatanGame>;
  /** madu dari permainan hari ini, untuk batas harian */
  permainanHari?: { hari: string; madu: Partial<Record<"race" | "find" | "try" | "english" | "grow" | "lab" | "fly", number>> };
  /** Rumah Bibi: madu yang sudah dipakai, hiasan milik murid, dan letaknya (persen) */
  rumah?: { dipakai: number; punya: string[]; taruh: Record<string, [number, number]>; malam?: boolean; /** kendaraan yang dipakai di Bibi Terbang */ naik?: string };
  mandarin?: Record<string, number>;
  /** Latest result from each Grade 4 sentence workshop. */
  mandarinSentenceSessions?: Record<string, SentenceSession>;
  englishMedia?: Record<string, number>;
  versi: 1;
  nama: string;
  totalDijawab: number;
  totalBenar: number;
  totalSalah: number;
  totalDilewati: number;
  skor: number;
  waktuDetik: number;
  streak: number;
  streakTerbaik: number;
  benarSulit: number;
  diperbaiki: number;
  simulasiSelesai: number;
  sesiSempurna: number;
  poolTuntas: number;
  kelasDicoba: Kelas[];
  /** id soal yang sudah dikerjakan pada putaran berjalan, per kelompok soal */
  sudahDikerjakan: Record<string, string[]>;
  salahIds: string[];
  riwayat: RiwayatSesi[];
  badge: Record<string, string>;
  perKelas: Record<string, Hitungan>;
  perTingkat: Record<Tingkat, Hitungan>;
  /** jalur belajar ala Duolingo (tidak ada di progres lama) */
  jalur?: StatusJalur;
}

export interface StatusJalur {
  /** id simpul jalur -> berapa kali diselesaikan */
  selesai: Record<string, number>;
  madu: number;
  hati: number;
  /** waktu (ms) hati terakhir dihitung, untuk mengisi hati seiring waktu */
  hatiSejak: number;
  /** hari belajar beruntun */
  hari: number;
  hariTerbaik: number;
  /** tanggal terakhir belajar, YYYY-MM-DD waktu setempat */
  hariTerakhir: string;
  kelas?: Kelas;
  /** mata pelajaran yang terakhir dibuka di jalur */
  mapel?: Mapel;
}

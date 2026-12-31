// All honey paid by games lives here. Lessons (MADU in src/lib/jalur.ts) stay the main source:
// one lesson pays 10 to 15, while every game together pays at most BATAS_MADU_HARIAN a day.

export type NamaGame = "race" | "find" | "try" | "english" | "grow" | "lab" | "fly";

interface HadiahGame {
  /** honey for a finished game with two stars or more (Kebun Hanzi: for each new character) */
  main: number;
  /** extra honey for winning a race */
  menang?: number;
  /** the most this game pays in one day */
  batas: number;
}

export const MADU_GAME: Record<NamaGame, HadiahGame> = {
  /** Lomba vs Bibi */
  race: { main: 3, menang: 2, batas: 10 },
  /** Cari kesalahan Bibi, three cases */
  find: { main: 4, batas: 8 },
  /** Bibi Terbang, one trip of six questions */
  fly: { main: 5, batas: 10 },
  /** Tantangan singkat, three questions */
  try: { main: 3, batas: 6 },
  /** Permainan bahasa Inggris, one level */
  english: { main: 4, batas: 8 },
  /** Kebun Hanzi, one new character */
  grow: { main: 2, batas: 8 },
  /** Lab Bibi, one experiment */
  lab: { main: 4, batas: 8 },
};

/** One star still pays, but too little for guessing to be worth it. */
export const MADU_SATU_BINTANG = 1;

/** The most all games above pay together in one day. */
export const BATAS_MADU_HARIAN = 20;

/** Kebun Harian pays once a day, on top of the daily limit. */
export const MADU_KEBUN = 10;
/** The gift for finishing the three missions of the day. */
export const HADIAH_MISI = 15;

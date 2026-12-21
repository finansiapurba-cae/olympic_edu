import type { Huruf, Kelas, Progres, Soal } from "../types";
import { tanggalLokal, type Unit } from "./jalur";

const gaps = [1, 3, 7];
// Compare local calendar dates, including across daylight saving changes.
const dayNumber = (date: string) => Date.parse(date + "T00:00:00Z") / 86400000;
const elapsed = (then: string, now: string) => dayNumber(now) - dayNumber(then);

export function answerHistory(p: Progres, id: string, right: boolean, day = tanggalLokal()) {
  const previous = p.review?.[id];
  let stage = gaps.length;
  if (!right) stage = 0;
  else if (previous && previous.stage < gaps.length) {
    // An immediate lesson retry doesn't count as a later recall.
    if (elapsed(previous.day, day) < gaps[previous.stage]) return p.review;
    stage = previous.stage + 1;
  } else if (!previous && p.salahIds.includes(id)) stage = 1;
  return {...p.review, [id]: {day, stage}};
}

export function unlocked(units: Unit[], p: Progres, limit?: number) {
  const pool: Soal[] = [];
  for (const unit of units.slice(0, limit)) {
    pool.push(...unit.soal);
    if (!unit.simpul.every(s => p.jalur?.selesai[s.id])) break;
  }
  return pool;
}

// Prefer three due mistakes, two older successes and one preview. Rotate fresh
// cards across all unlocked subjects so a first visit has two of each.
export function pickReview(p: Progres, today: string, pools: Soal[][]) {
  const all = pools.flat();
  const seen = (q: Soal) => p.review?.[q.id];
  const older = (a: Soal,b: Soal) => (seen(a)?.day ?? "").localeCompare(seen(b)?.day ?? "");
  const due = all.filter(q => {
    const record = seen(q);
    return record ? record.stage < gaps.length && elapsed(record.day, today) >= gaps[record.stage]
      : p.salahIds.includes(q.id);
  }).sort(older);
  const known = all.filter(q => seen(q)?.stage === gaps.length).sort(older);
  const decks = pools.map(pool => {
    const fresh = pool.filter(q => !seen(q) && !p.salahIds.includes(q.id));
    const start = dayNumber(today) % Math.max(1, fresh.length);
    return fresh.slice(start).concat(fresh.slice(0, start));
  });
  const previews = Array.from({length:6}, (_,i) => decks.flatMap(deck => deck.slice(i,i+1))).flat();
  const selected = new Set<Soal>();
  for (const q of [...due.slice(0,3), ...known.slice(0,2), ...previews.slice(0,1), ...known, ...previews, ...due, ...all]) {
    selected.add(q);
    if (selected.size === 6) break;
  }
  const mixed: Soal[] = [];
  while (selected.size) {
    const options = Array.from(selected);
    const previous = mixed[mixed.length - 1];
    const q = options.find(q => !previous || (q.mapel ?? "mtk") !== (previous.mapel ?? "mtk")) ?? options[0];
    selected.delete(q);
    mixed.push(q);
  }
  return mixed;
}

export function water(p: Progres, grade: Kelas, day: string, cards: Soal[], i: number, pick: Huruf): Progres {
  const old = p.daily?.[grade];
  const picks = old?.day === day ? old.picks : [];
  if (picks.length !== i || !cards[i]) return p;
  const blooms = (old?.blooms ?? 0) + Number(i === cards.length-1);
  const session = {day, ids: cards.map(q=>q.id), picks:[...picks,pick], blooms};
  return {...p, activities: (p.activities ?? 0) + 1,
    daily: {...p.daily,[grade]:session},
    review: answerHistory(p, cards[i].id, cards[i].kunci===pick, day)};
}

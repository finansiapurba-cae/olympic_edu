import type { Huruf, Kelas, Mapel, Progres, Soal } from "../types";
import { AWALAN } from "./mapel";
import { jalurBaru, lulus, tanggalLokal, type Unit } from "./jalur";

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
    if (!lulus(unit, p.jalur ?? jalurBaru())) break;
  }
  return pool;
}

/** Subjects this child has worked on in this grade. Prefixes are in src/lib/mapel.ts, "K" for Mathematics. */
export function started(p: Progres, grade: Kelas, subject: Mapel) {
  const start = `${AWALAN[subject] || "K"}${grade}-`;
  return [p.jalur?.selesai, p.theoryStars, p.theoryRead, p.filmsWatched].some(items => Object.keys(items ?? {}).some(id => id.startsWith(start)))
    || Object.keys(p.permainan ?? {}).some(key => key.split(":")[1].startsWith(start))
    || p.riwayat.some(r => r.kelas === grade && (r.mapel ?? "mtk") === subject);
}

// Six cards a day, shared between the subjects. With four subjects each gets one card and
// two get a second: subjects with waiting mistakes first, then a different pair every day.
// Within a subject: due mistakes first, then
// one answer that has rested for a week, then something new. Yesterday's correct
// answers only return when a small pool has nothing else. A subject with a third
// due mistake may borrow one place from a subject that has none.
const rested = 7;
export function pickReview(p: Progres, today: string, pools: Soal[][]) {
  const seen = (q: Soal) => p.review?.[q.id];
  const older = (a: Soal,b: Soal) => (seen(a)?.day ?? "").localeCompare(seen(b)?.day ?? "");
  const isDue = (q: Soal) => {
    const record = seen(q);
    return record ? record.stage < gaps.length && elapsed(record.day, today) >= gaps[record.stage]
      : p.salahIds.includes(q.id);
  };
  const base = Math.floor(6 / Math.max(1, pools.length));
  const waiting = pools.map(pool => pool.filter(isDue).sort(older));
  const turn = (i: number) => (i + dayNumber(today)) % pools.length;
  const bonus = pools.map((_,i) => i)
    .sort((a,b) => Number(waiting[b].length > base) - Number(waiting[a].length > base) || turn(a) - turn(b))
    .slice(0, 6 - base * pools.length);
  const decks = pools.map((pool,i) => {
    const share = base + Number(bonus.includes(i));
    const due = waiting[i];
    const known = pool.filter(q => seen(q) && !isDue(q)).sort(older);
    const ready = known.filter(q => seen(q)!.stage === gaps.length && elapsed(seen(q)!.day, today) >= rested);
    const unseen = pool.filter(q => !seen(q) && !isDue(q));
    const start = dayNumber(today) % Math.max(1, unseen.length);
    const fresh = unseen.slice(start).concat(unseen.slice(0, start));
    const order = [...due.slice(0, share), ...ready.slice(0, 1), ...fresh, ...ready, ...known, ...due];
    return {due, share, order: Array.from(new Set(order))};
  });
  const hands = decks.map(deck => deck.order.slice(0, deck.share));
  const giver = hands.findIndex((hand,i) => !decks[i].due.length && hand.length === decks[i].share && hand.length > 1);
  const taker = decks.findIndex(deck => deck.due.length > deck.share);
  if (giver >= 0 && taker >= 0) {
    hands[giver].pop();
    hands[taker].push(decks[taker].due[decks[taker].share]);
  }
  // A short pool is topped up from the others so there are always six cards.
  const selected = new Set(hands.flat());
  for (const q of decks.flatMap(deck => deck.order)) {
    if (selected.size >= 6) break;
    selected.add(q);
  }
  const mixed: Soal[] = [];
  while (selected.size && mixed.length < 6) {
    const options = Array.from(selected);
    const previous = mixed[mixed.length - 1];
    const left = (q: Soal) => options.filter(o => (o.mapel ?? "mtk") === (q.mapel ?? "mtk")).length;
    const next = options.filter(q => !previous || (q.mapel ?? "mtk") !== (previous.mapel ?? "mtk"));
    // Always continue with the subject that has most cards left, so none pile up at the end.
    const q = (next.length ? next : options).reduce((best, item) => left(item) > left(best) ? item : best);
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

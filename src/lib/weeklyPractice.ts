import { mapelDariId, meta, muatPaket, muatSoal } from "../data/bank";
import type { Kelas, Soal } from "../types";

// Resolve current questions by their stable IDs. This also supports week records
// written before the report offered practice, which store only translated excerpts.
export async function weeklyFocus(ids: string[]) {
  const banks = new Map<string, Promise<Soal[]>>();
  for (const id of ids) {
    const grade = /^[KCEBHP]([1-6])-/.exec(id);
    if (grade) {
      const key = id.slice(0, 2);
      if (!banks.has(key)) banks.set(key, muatSoal(Number(grade[1]) as Kelas, mapelDariId(id)));
    } else {
      const pack = meta.paket.find(p => id.startsWith(p.id + "-"));
      if (pack && !banks.has(pack.id)) banks.set(pack.id, muatPaket(pack.id).then(p => p?.soal ?? []));
    }
  }

  const wanted = new Set(ids);
  const questions = new Map<string, Soal>();
  for (const bank of await Promise.all(banks.values())) {
    for (const question of bank) if (wanted.has(question.id)) questions.set(question.id, question);
  }
  const groups = new Map<string, Soal[]>();
  for (const id of wanted) {
    const question = questions.get(id);
    if (!question) continue;
    const key = JSON.stringify([question.kelas, question.mapel ?? "mtk", question.topik.id]);
    const group = groups.get(key);
    if (group) group.push(question);
    else groups.set(key, [question]);
  }
  // With equal numbers of distinct missed questions, keep the first recorded skill.
  const largest = [...groups.values()].sort((a, b) => b.length - a.length)[0] ?? [];
  return largest.slice(0, 5);
}

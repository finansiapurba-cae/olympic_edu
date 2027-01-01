import type { Progres } from "../types";
import type { RemoteSave } from "./akun";
import { gabungProgres } from "./gabung";
import { gradeOneMathOrder } from "./jalur";
import { kunciUntuk, progresBaru, type LocalSave } from "./progres";
import { practiceKeys, resetPractice } from "./practice";
import { weekKey, resetWeek } from "./weeklyReport";
import { reportStorageFailure } from "./storageHealth";

export const hasLearning = (p: Progres | null) => !!p && (
  !!p.totalDijawab || !!p.totalDilewati || !!p.activities || !!p.riwayat?.length || !!p.salahIds?.length ||
  !!p.skor || !!p.jalur?.madu || !!p.rumah?.punya?.length || [p.jalur?.selesai, p.englishMedia, p.mandarin, p.badge,
    p.daily, p.permainan, p.lessonDrafts, p.theoryRead, p.theoryStars, p.filmsWatched, p.discoveries, p.review]
    .some(items => Object.keys(items ?? {}).length > 0));

export type AccountStart = LocalSave & { conflict?: RemoteSave; offline?: boolean };
export function accountProgress(p: Progres | null, nama: string): Progres {
  const full = { ...progresBaru(), ...p, nama };
  return { ...full, gradeOneMathOrder: gradeOneMathOrder(full) };
}

// JSONB may reorder object keys. A lost acknowledgement must not create a false conflict.
function canonical(p: Progres) {
  return JSON.stringify(p, (_, v) => v && typeof v === "object" && !Array.isArray(v)
    ? Object.fromEntries(Object.keys(v).sort().map(key => [key, v[key]])) : v);
}

export function chooseSave(local: LocalSave, remote: RemoteSave, name: string): AccountStart {
  const progress = accountProgress(local.progress, name);
  const cloud = accountProgress(remote.progres, name);
  const base = remote.revision;
  const pending = local.sync?.dirty ?? hasLearning(progress);
  if (local.sync?.base && !base && hasLearning(progress)) {
    // A genuine reset writes an empty row. A vanished row is not consent to erase cached work.
    return { progress, sync: { ...local.sync, dirty: true }, conflict: remote };
  }
  if (!pending || canonical(progress) === canonical(cloud)) {
    return { progress: cloud, sync: { base, dirty: false } };
  }
  if (local.sync?.base === base || (local.sync?.base === undefined && !remote.progres)) {
    return { progress, sync: { base, dirty: true } };
  }
  // A reset or a restored backup is a decision. Joining would quietly undo it, so the learner chooses.
  const replaced = (progress.replacedAt ?? 0) !== (cloud.replacedAt ?? 0);
  if (replaced || (local.sync?.base && !hasLearning(cloud))) return { progress, sync: local.sync, conflict: remote };
  // Lessons from both devices count. Neither save replaces the other.
  const joined = accountProgress(gabungProgres(progress, cloud), name);
  return { progress: joined, sync: { base, dirty: canonical(joined) !== canonical(cloud) } };
}

// A conflict during a reset must never overwrite the pre-reset backup and local exams.
const recoveryKey = (learner: string, conflict: boolean) =>
  (conflict ? "oe-conflict-v1:" : "oe-recovery-v1:") + learner;
const extras = (learner: string) => [...practiceKeys(learner), weekKey(learner)];
type Backup = { progress: Progres; savedAt: number; records?: Record<string, string> };

export function readBackup(learner: string, conflict = false): Backup | null {
  try {
    const item = JSON.parse(localStorage.getItem(recoveryKey(learner, conflict)) || "null");
    return item?.progress?.versi === 1 ? item : null;
  } catch {
    reportStorageFailure();
    return null;
  }
}

export function backupProgress(learner: string, progress: Progres, withPractice: boolean) {
  try {
    const records: Record<string, string> = {};
    if (withPractice) for (const key of extras(learner)) {
      const value = localStorage.getItem(key);
      if (value !== null) records[key] = value;
    }
    const backup: Backup = { progress, savedAt: Date.now(), records: withPractice ? records : undefined };
    localStorage.setItem(recoveryKey(learner, !withPractice), JSON.stringify(backup));
    return true;
  } catch {
    reportStorageFailure();
    return false;
  }
}

export function replacePractice(learner: string, records: Record<string, string> = {}) {
  try {
    resetWeek(learner);
    if (!resetPractice(learner)) return false;
    // Only restore keys belonging to this learner, even if a backup was modified.
    for (const key of extras(learner)) {
      if (typeof records[key] === "string") localStorage.setItem(key, records[key]);
    }
    return true;
  } catch {
    reportStorageFailure();
    return false;
  }
}

export function forgetDevice(learner: string) {
  try {
    if (!replacePractice(learner)) return false;
    localStorage.removeItem(recoveryKey(learner, true));
    localStorage.removeItem(recoveryKey(learner, false));
    localStorage.removeItem(kunciUntuk(learner));
    return true;
  } catch {
    reportStorageFailure();
    return false;
  }
}

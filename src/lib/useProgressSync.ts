import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Progres } from "../types";
import { ambilProgresAkun, flushAnswers, ProgressConflict, simpanProgresAkun, type RemoteSave, type Sesi } from "./akun";
import { accountProgress, backupProgress, chooseSave, type AccountStart } from "./accountProgress";
import { gabungProgres } from "./gabung";
import { simpanProgres } from "./progres";

export function useProgressSync(
  progress: Progres, key: string | undefined, account: Sesi | undefined, start: AccountStart | undefined,
  onSession: ((s: Sesi) => void) | undefined, replaceProgress: (p: Progres) => void,
  updateProgress: (change: (p: Progres) => Progres) => void,
) {
  const [conflict, setConflict] = useState(start?.conflict);
  const [unsaved, setUnsaved] = useState(!!start?.offline);
  const session = useRef(account);
  session.current = account;
  const current = useRef({
    progress, base: start?.sync?.base, dirty: start?.sync?.dirty ?? !!start?.conflict,
    checking: !!start?.offline, blocked: !!start?.conflict, busy: false, active: true,
  });
  const accept = useCallback((remote: RemoteSave, keepLocal: boolean) => {
    const c = current.current;
    const s = session.current!;
    const cloud = accountProgress(remote.progres, s.nama);
    if (!backupProgress(s.id, keepLocal ? cloud : c.progress, false)) return false;
    if (!simpanProgres(keepLocal ? c.progress : cloud, s.id, { base: remote.revision, dirty: keepLocal })) return false;
    c.base = remote.revision;
    c.dirty = keepLocal;
    c.blocked = c.checking = false;
    if (!keepLocal) c.progress = cloud;
    replaceProgress(c.progress);
    setConflict(undefined);
    setUnsaved(false);
    return true;
  }, [replaceProgress]);

  const syncNow = useCallback(async () => {
    const c = current.current;
    const s = session.current;
    if (!s || c.busy || c.blocked || !c.active) return;
    void flushAnswers(s);
    if (!c.dirty && !c.checking) return;
    c.busy = true;
    const reconcile = async () => {
      const remote = await ambilProgresAkun(s);
      if (!c.active) return;
      if (remote.sesi !== s) onSession?.(remote.sesi);
      const choice = chooseSave({ progress: c.progress, sync: { base: c.base, dirty: c.dirty } }, remote, s.nama);
      c.checking = false;
      if (choice.conflict) {
        c.dirty = true;
        c.blocked = true;
        setConflict(choice.conflict);
      } else {
        const joined = c.dirty && c.base !== remote.revision && choice.progress !== c.progress;
        c.base = remote.revision;
        if (joined) {
          // Add the other device's lessons without leaving the question on the screen.
          const before = c.progress;
          const cloud = accountProgress(remote.progres, s.nama);
          c.progress = choice.progress;
          c.dirty = !!choice.sync?.dirty;
          updateProgress(p => p === before ? choice.progress : gabungProgres(p, cloud));
          simpanProgres(c.progress, s.id, { base: c.base, dirty: c.dirty });
        } else if (!choice.sync?.dirty) {
          const wasDirty = c.dirty;
          c.dirty = false;
          if (!wasDirty) {
            c.progress = choice.progress;
            replaceProgress(choice.progress);
          }
          simpanProgres(c.progress, s.id, { base: c.base, dirty: false });
        }
      }
    };
    try {
      if (c.checking || c.base === undefined) await reconcile();
      if (c.active && !c.blocked && c.dirty && c.base !== undefined) {
        const sent = c.progress;
        try {
          const saved = await simpanProgresAkun(s, sent, c.base);
          if (!c.active) return;
          if (saved.sesi !== s) onSession?.(saved.sesi);
          c.base = saved.revision;
          c.dirty = sent !== c.progress;
          simpanProgres(c.progress, s.id, { base: c.base, dirty: c.dirty });
        } catch (error) {
          if (!(error instanceof ProgressConflict)) throw error;
          const tried = c.base;
          await reconcile();
          // Joined work is sent by the next round. Without a new revision, stop retrying.
          if (c.dirty && !c.blocked && c.base === tried) throw error;
        }
      }
      if (c.active) setUnsaved(false);
    } catch {
      // A dropped response might follow a successful write. Read again before retrying.
      c.checking = true;
      if (c.active) setUnsaved(true);
    } finally {
      c.busy = false;
      if (c.active && c.dirty && !c.checking && !c.blocked) void syncNow();
    }
  }, [onSession, replaceProgress, updateProgress]);

  useLayoutEffect(() => {
    const c = current.current;
    if (c.progress !== progress) {
      c.progress = progress;
      c.dirty = true;
    }
    simpanProgres(progress, key, account ? { base: c.base, dirty: c.dirty } : undefined);
  }, [progress, key, account?.id]);

  useEffect(() => {
    const c = current.current;
    if (!account || !c.dirty || c.blocked) return;
    const timer = window.setTimeout(syncNow, 1500);
    return () => window.clearTimeout(timer);
  }, [account?.id, progress, conflict, syncNow]);

  useEffect(() => {
    if (!account) return;
    const c = current.current;
    c.active = true;
    void flushAnswers(account);
    const hide = () => { if (document.visibilityState === "hidden") void syncNow(); };
    document.addEventListener("visibilitychange", hide);
    window.addEventListener("online", syncNow);
    window.addEventListener("pagehide", syncNow);
    return () => {
      c.active = false;
      document.removeEventListener("visibilitychange", hide);
      window.removeEventListener("online", syncNow);
      window.removeEventListener("pagehide", syncNow);
    };
  }, [account?.id, syncNow]);

  const pending = () => {
    const c = current.current;
    return c.dirty || c.busy || c.blocked || c.checking;
  };
  return { conflict, accept, unsaved, syncNow, pending };
}

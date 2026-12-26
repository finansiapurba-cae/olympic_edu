import { useEffect, useState } from "react";

export const LOAD_TIMEOUT_MS = 12000;

export function withDeadline<T>(work: Promise<T>, ms = LOAD_TIMEOUT_MS): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = window.setTimeout(() => reject(new Error("Load timed out")), ms);
    work.then(resolve, reject).finally(() => window.clearTimeout(timer));
  });
}

/** A late result from another subject, attempt or unmounted screen must stay invisible. */
export function useResource<T>(load: () => Promise<T>) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{ load: typeof load; attempt: number; value?: T; error?: boolean }>();
  useEffect(() => {
    let current = true;
    withDeadline(Promise.resolve().then(load)).then(
      value => { if (current) setResult({ load, attempt, value }); },
      () => { if (current) setResult({ load, attempt, error: true }); },
    );
    return () => { current = false; };
  }, [load, attempt]);
  const latest = result?.load === load && result.attempt === attempt ? result : undefined;
  return { value: latest?.value, error: !!latest?.error, retry: () => setAttempt(n => n + 1) };
}

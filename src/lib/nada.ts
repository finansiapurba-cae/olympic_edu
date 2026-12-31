import { effectGain, mixer } from "./volume";

/** A short made-up note, for things that happen too often for a recorded sound. Follows the effects volume. */
export function nada(frekuensi: number, lama = 0.12, bentuk: OscillatorType = "sine", ke = frekuensi) {
  const keras = effectGain();
  if (!keras) return;
  try {
    const ctx = mixer();
    if (!ctx || ctx.state !== "running") return;
    const suara = ctx.createOscillator(), gain = ctx.createGain(), t = ctx.currentTime;
    suara.type = bentuk;
    suara.frequency.setValueAtTime(frekuensi, t);
    suara.frequency.exponentialRampToValueAtTime(ke, t + lama);
    gain.gain.setValueAtTime(keras * 0.35, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + lama);
    suara.connect(gain).connect(ctx.destination);
    suara.start(t);
    suara.stop(t + lama);
  } catch { /* The game works without sound. */ }
}
const TANGGA = [523, 587, 659, 784, 880, 1047, 1175, 1319];
/** Climbs a scale while the child keeps collecting. */
export const nadaNektar = (beruntun: number) => nada(TANGGA[Math.min(beruntun, TANGGA.length - 1)]);
export const nadaEmas = () => nada(784, 0.32, "triangle", 1568);
export const nadaTabrak = () => nada(190, 0.28, "triangle", 70);

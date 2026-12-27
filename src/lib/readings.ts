import base from "../data/pinyin.json";

/** Pinyin by exact text. Courses that load later add their own sentences. */
export const readings: Record<string, string> = { ...base };
export const addReadings = (more: Record<string, string>) => { Object.assign(readings, more); };

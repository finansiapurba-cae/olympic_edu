// Re-spell the course's existing, syllable-aligned readings. Never guess a
// character's pronunciation; context and tone come from the source reading.
const initials: Record<string, string> = {
  b:"ㄅ", p:"ㄆ", m:"ㄇ", f:"ㄈ", d:"ㄉ", t:"ㄊ", n:"ㄋ", l:"ㄌ",
  g:"ㄍ", k:"ㄎ", h:"ㄏ", j:"ㄐ", q:"ㄑ", x:"ㄒ", zh:"ㄓ", ch:"ㄔ",
  sh:"ㄕ", r:"ㄖ", z:"ㄗ", c:"ㄘ", s:"ㄙ",
};
const finals: Record<string, string> = {
  "":"", a:"ㄚ", o:"ㄛ", e:"ㄜ", ê:"ㄝ", ai:"ㄞ", ei:"ㄟ", ao:"ㄠ", ou:"ㄡ",
  an:"ㄢ", en:"ㄣ", ang:"ㄤ", eng:"ㄥ", er:"ㄦ",
  i:"ㄧ", ia:"ㄧㄚ", ie:"ㄧㄝ", iao:"ㄧㄠ", iu:"ㄧㄡ", iou:"ㄧㄡ",
  ian:"ㄧㄢ", in:"ㄧㄣ", iang:"ㄧㄤ", ing:"ㄧㄥ", iong:"ㄩㄥ", io:"ㄧㄛ",
  u:"ㄨ", ua:"ㄨㄚ", uo:"ㄨㄛ", uai:"ㄨㄞ", ui:"ㄨㄟ", uei:"ㄨㄟ",
  uan:"ㄨㄢ", un:"ㄨㄣ", uen:"ㄨㄣ", uang:"ㄨㄤ", ong:"ㄨㄥ", ueng:"ㄨㄥ",
  ü:"ㄩ", üe:"ㄩㄝ", üan:"ㄩㄢ", ün:"ㄩㄣ",
};
const zeroInitial: Record<string, string> = {
  yi:"i", ya:"ia", yo:"io", ye:"ie", yao:"iao", you:"iu", yan:"ian", yin:"in",
  yang:"iang", ying:"ing", yong:"iong", yu:"ü", yue:"üe", yuan:"üan", yun:"ün",
  wu:"u", wa:"ua", wo:"uo", wai:"uai", wei:"ui", wan:"uan", wen:"un", wang:"uang", weng:"ueng",
};
const tones: Record<string,string> = {"\u0304":"", "\u0301":"ˊ", "\u030c":"ˇ", "\u0300":"ˋ"};

export function zhuyin(syllable: string): string {
  const decomposed = syllable.toLowerCase().normalize("NFD");
  const mark = decomposed.match(/[\u0304\u0301\u030c\u0300]/)?.[0];
  const spelling = decomposed.replace(/[\u0304\u0301\u030c\u0300]/g, "").normalize("NFC");
  const initial = spelling.match(/^(zh|ch|sh|[bpmfdtnlgkhjqxrzcs])/)?.[0] ?? "";
  let final = zeroInitial[spelling] ?? spelling.slice(initial.length);
  if (/^(zh|ch|sh|r|z|c|s)$/.test(initial) && final === "i") final = "";
  if (/^[jqx]$/.test(initial)) final = final.replace(/^u/, "ü");
  if (!(final in finals)) return syllable;
  const symbols = (initials[initial] ?? "") + finals[final];
  return mark ? symbols + tones[mark] : "˙" + symbols;
}

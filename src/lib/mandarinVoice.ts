type Preference = { voice: string; tone: "warm" | "calm" };
const key = "olympic.mandarin.voice";
let current: Preference | undefined;

export function voicePreference(): Preference {
  if (!current) {
    current = { voice: "", tone: "warm" };
    try {
      const saved = JSON.parse(localStorage.getItem(key) || "{}");
      if (typeof saved.voice === "string") current.voice = saved.voice;
      if (saved.tone === "calm") current.tone = "calm";
    } catch { /* Private browsing may block storage. */ }
  }
  return current;
}

export function saveVoice(next: Preference) {
  current = next;
  try { localStorage.setItem(key, JSON.stringify(next)); } catch { /* Use this session only. */ }
}

export function voiceKey(v: SpeechSynthesisVoice) {
  return v.voiceURI || v.lang + "/" + v.name;
}

// Devices expose different BCP 47 tags and may populate their voice list late.
// Keep Taiwan Mandarin first, then use other Mandarin voices as fallbacks.
function priority(v: SpeechSynthesisVoice) {
  const tag = v.lang.replace(/_/g, "-").toLowerCase();
  if (!/^(zh|cmn)(-cmn)?(-(hant|hans))?(-(tw|cn|sg))?$/.test(tag) ||
      /cantonese|粵語|粤语|廣東話|广东话/i.test(v.name)) return -1;
  const region = tag.endsWith("-tw") ? 30 : tag.endsWith("-hant") ? 20 : 10;
  const quality = /natural|neural|premium|自然/i.test(v.name) ? 6 : /enhanced|增強/i.test(v.name) ? 4 : 0;
  const preferred = /hsiaochen|ya[ -]?ting|mei[ -]?jia|雅婷/i.test(v.name) ? 2 : 0;
  return region + quality + preferred;
}

export function mandarinVoices(voices: SpeechSynthesisVoice[]) {
  return voices.filter(v => priority(v) >= 0).sort((a,b) => priority(b) - priority(a));
}

export function mandarinSettings(text: string, slow: boolean, tone: Preference["tone"]) {
  const short = text.length <= 4;
  const calm = tone === "calm";
  // Keep pitch steady through the whole utterance so the synthesizer handles tones.
  return {
    pitch: calm ? 1 : 1.05,
    rate: slow ? (calm ? .62 : .68) : (calm ? .80 : .90) - (short ? .04 : 0),
    volume: .94,
  };
}

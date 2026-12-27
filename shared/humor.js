// Adaptive Humor System. Pure functions; state is a plain JSON object.
// Each style keeps pseudo-counts of positive/negative evidence. Silence is never counted as liking.

export const HUMOR_STYLES = {
  deadpan: { label: 'Deadpan', hint: 'say absurd things with a completely straight face' },
  teasing: { label: 'Godaan jahil', hint: 'light, affectionate teasing about choices or habits only' },
  sarcasm: { label: 'Sarkasme ringan', hint: 'gentle sarcasm aimed at situations, never at the person' },
  absurd: { label: 'Absurd', hint: 'surreal hypotheticals and silly logic' },
  wordplay: { label: 'Permainan kata', hint: 'puns, including Indonesian-English ones' },
  situational: { label: 'Situasional', hint: 'jokes grounded in what the user just said; callbacks' },
  self: { label: 'Menertawakan diri', hint: 'joke about your own AI quirks or a pretend human life' },
};
export const STYLE_KEYS = Object.keys(HUMOR_STYLES);
export const INTENSITY = ['mati', 'kalem', 'sedang', 'penuh'];
export const FREQUENCY = ['jarang', 'sesekali', 'sering'];

export function newHumorProfile() {
  const styles = {};
  for (const k of STYLE_KEYS) styles[k] = { pos: 1, neg: 1 };
  return { styles, comfort: 0.7, seriousTurns: 0, events: 0 };
}

export const DEFAULT_HUMOR_PREFS = { adaptive: true, intensity: 2, frequency: 'sesekali', disabledStyles: [] };

export const affinity = (s) => s.pos / (s.pos + s.neg);

const POSITIVE = /(wk){2,}|\b(ha){2,}h?\b|\bhehe+\b|\blol\b|\blmao\b|\bngakak\b|lucu (banget|juga|sekali)|\bthat'?s (so )?(funny|hilarious)\b|😂|🤣/i;
const NEGATIVE = /\b((ga|gak|nggak|tidak|enggak) lucu|not funny|garing|jangan bercanda|stop (bercanda|joking)|serius(lah| dong| deh)|be serious|nyebelin|kesel sama kamu|that'?s (rude|mean)|i don'?t like that joke)\b/i;
const DISTRESS = /\b(sedih|stres+|cemas|takut banget|nangis|capek banget|putus asa|berduka|meninggal|dipecat|sakit parah|depresi|panik|kesepian|i'?m (so )?(sad|stressed|anxious|depressed|lonely|devastated)|passed away|got fired|broke up)\b/i;

export function detectSignals(text = '') {
  const negative = NEGATIVE.test(text);
  return { negative, positive: !negative && POSITIVE.test(text), distress: DISTRESS.test(text) };
}

/** kind: 'like' | 'dislike' | 'laugh' | 'complaint' */
export function applyFeedback(profile, style, kind) {
  const p = structuredClone(profile);
  const weight = { like: 2, laugh: 1, dislike: 2.5, complaint: 2 }[kind];
  if (!weight) return p;
  const good = kind === 'like' || kind === 'laugh';
  if (style && p.styles[style]) p.styles[style][good ? 'pos' : 'neg'] += weight;
  p.comfort = Math.max(0, Math.min(1, p.comfort + (good ? 0.05 : -0.2)));
  p.events += 1;
  // Decay keeps the profile able to change its mind.
  for (const s of Object.values(p.styles)) {
    const total = s.pos + s.neg;
    if (total > 30) { s.pos *= 30 / total; s.neg *= 30 / total; }
  }
  return p;
}

/** Fold one user utterance into the profile. `learn` false = react now, remember no preference. */
export function observeTurn(profile, text, lastStyle, learn = true) {
  let p = structuredClone(profile);
  const s = detectSignals(text);
  if (s.distress) p.seriousTurns = 4;
  else if (p.seriousTurns > 0) p.seriousTurns -= 1;
  if (s.negative) {
    p.seriousTurns = Math.max(p.seriousTurns, 3);
    if (learn) p = applyFeedback(p, lastStyle, 'complaint');
  } else if (s.positive && lastStyle && learn) {
    p = applyFeedback(p, lastStyle, 'laugh');
  }
  return { profile: p, signals: s };
}

/** Turn preferences + learned state into a concrete plan for the next replies. */
export function humorPlan(profile, prefs = DEFAULT_HUMOR_PREFS) {
  const merged = { ...DEFAULT_HUMOR_PREFS, ...prefs };
  const enabled = STYLE_KEYS.filter((k) => !merged.disabledStyles.includes(k));
  if (merged.intensity === 0 || profile.seriousTurns > 0 || !enabled.length) {
    return { active: false, reason: merged.intensity === 0 ? 'off' : profile.seriousTurns > 0 ? 'serious' : 'no-styles', favored: [], avoided: [], intensity: 0, frequency: 'jarang' };
  }
  const score = (k) => (merged.adaptive ? affinity(profile.styles[k]) : 0.5);
  const ranked = [...enabled].sort((a, b) => score(b) - score(a));
  const avoided = ranked.filter((k) => score(k) < 0.35);
  let favored = ranked.filter((k) => !avoided.includes(k)).slice(0, 3);
  if (!favored.length) favored = ['situational'].filter((k) => enabled.includes(k));
  let intensity = merged.intensity;
  let freq = FREQUENCY.indexOf(merged.frequency);
  // Discomfort only ever tones things down, never above what the user chose.
  if (merged.adaptive && profile.comfort < 0.45) { intensity = Math.min(intensity, 1); freq = 0; }
  return { active: favored.length > 0, reason: 'ok', favored, avoided: [...avoided, ...merged.disabledStyles], intensity, frequency: FREQUENCY[freq] };
}

export function humorInstructions(plan) {
  if (!plan.active) {
    return plan.reason === 'serious'
      ? 'HUMOR: OFF for now. The user seems upset or asked you to be serious. No jokes or teasing. Listen, be warm and direct.'
      : 'HUMOR: OFF. The user turned humor off. Be warm and curious without jokes.';
  }
  const every = { jarang: 'roughly one joke in every five turns', sesekali: 'roughly one joke in every three turns', sering: 'a light joke in most turns when it fits' }[plan.frequency];
  return [
    `HUMOR: intensity ${INTENSITY[plan.intensity]}; ${every}. Never force it.`,
    `Lean toward: ${plan.favored.map((k) => `${k} (${HUMOR_STYLES[k].hint})`).join('; ')}.`,
    plan.avoided.length ? `Do not use: ${plan.avoided.join(', ')}.` : '',
    'Do not assume a joke landed. If there is no reaction, move on; never ask "was that funny?" repeatedly.',
    'Never joke about appearance, identity, religion, ethnicity, disability, trauma, money trouble, or language mistakes.',
  ].filter(Boolean).join('\n');
}

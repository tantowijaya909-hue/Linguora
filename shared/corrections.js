// Correction modes plus a small rule-based checker (used for demo mode and error tracking).
export const CORRECTION_MODES = {
  natural: {
    label: 'Natural',
    description: 'Ngobrol dulu. Kesalahan dibetulkan halus lewat cara LINGUORA mengulang kalimatmu.',
    instruction: 'Do not point out mistakes. If the learner makes one, naturally reuse the correct form in your reply (a recast). Only explain if asked.',
  },
  balanced: {
    label: 'Balanced',
    description: 'Recast, plus penjelasan singkat untuk kesalahan yang paling penting.',
    instruction: 'Recast mistakes naturally. At most once every few turns, briefly point out the single most important mistake (one sentence, in Indonesian if the learner is a beginner), then return to the topic.',
  },
  intensive: {
    label: 'Intensive',
    description: 'Setiap kesalahan penting dibetulkan, dijelaskan, lalu kamu coba lagi.',
    instruction: 'Correct every meaningful mistake: say the corrected sentence, explain why in one short sentence, and invite the learner to try it again before moving on. Stay encouraging; never mock a mistake.',
  },
};

const RULES = [
  { id: 'agree', label: '"agree" adalah kata kerja, tanpa "am"', re: /\b(i)(?: am|'m) agree\b/i, fix: '$1 agree' },
  { id: 'third-person', label: 'He/she/it + kata kerja berakhiran -s', re: /\b(he|she|it) (go|like|want|have|do|need|work|play)\b(?!\s*\?)/i,
    fix: (m, s, v) => `${s} ${({ have: 'has', go: 'goes', do: 'does' })[v.toLowerCase()] ?? `${v}s`}`,
    skipBefore: /\b(does|did|can|will|would|could|should|may|might|must|let|make|to)\b[^.?!]{0,6}$/i },
  { id: 'past-yesterday', label: 'Gunakan bentuk lampau untuk "yesterday"', re: /\byesterday,? (i|we|they|he|she) (go|eat|see|buy|come|take|make)\b/i,
    fix: (m, s, v) => `yesterday ${s} ${({ go: 'went', eat: 'ate', see: 'saw', buy: 'bought', come: 'came', take: 'took', make: 'made' })[v.toLowerCase()]}` },
  { id: 'did-past', label: 'Setelah "did/didn\'t" pakai bentuk dasar', re: /\b(did|didn'?t) (went|ate|saw|bought|came|took|made)\b/i,
    fix: (m, d, v) => `${d} ${({ went: 'go', ate: 'eat', saw: 'see', bought: 'buy', came: 'come', took: 'take', made: 'make' })[v.toLowerCase()]}` },
  { id: 'double-comparative', label: 'Jangan dobel: "more better"', re: /\bmore (better|bigger|easier|faster|smaller)\b/i, fix: '$1' },
  { id: 'boring-bored', label: '"bored" = merasa bosan; "boring" = membosankan', re: /\b(i am|i'm) (boring|interesting|exciting) (with|in|about)\b/i,
    fix: (m, s, a, p) => `${s} ${({ boring: 'bored', interesting: 'interested', exciting: 'excited' })[a.toLowerCase()]} ${p}` },
];

export function detectErrors(text = '') {
  const found = [];
  for (const rule of RULES) {
    const m = rule.re.exec(text);
    if (!m) continue;
    if (rule.skipBefore?.test(text.slice(0, m.index))) continue;
    found.push({ id: rule.id, label: rule.label, original: m[0], suggestion: m[0].replace(rule.re, rule.fix) });
  }
  return found;
}

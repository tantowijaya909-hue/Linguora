// Adaptive language learning. Heuristic estimates, not a proficiency test.
import { LANGUAGES, tokenize } from './languages.js';

export const LEVELS = ['Baru mulai', 'Pemula', 'Dasar', 'Menengah', 'Menengah atas', 'Lancar'];
const RATIO_BY_LEVEL = [0.1, 0.2, 0.35, 0.55, 0.7, 0.85];

export function newLearningProfile(target = 'en') {
  return { target, score: 0.6, targetRatio: 0.1, turns: 0, targetWords: 0, totalWords: 0,
    vocabulary: {}, errorPatterns: {}, history: [], startingHint: null };
}

export function levelOf(profile) {
  return Math.max(0, Math.min(5, Math.floor(profile.score)));
}

export function analyzeUtterance(text, target = 'en') {
  const words = tokenize(text);
  const pack = LANGUAGES[target];
  let targetCount = 0;
  let baseCount = 0;
  const targetTokens = [];
  if (pack?.script) {
    targetCount = [...String(text)].filter((c) => pack.script.test(c)).length;
    baseCount = words.filter((w) => LANGUAGES.id.markers.includes(w)).length;
  } else {
    const baseSet = new Set(LANGUAGES.id.markers);
    const targetSet = new Set(pack?.markers ?? []);
    for (const w of words) {
      if (baseSet.has(w)) baseCount += 1;
      else if (targetSet.has(w)) { targetCount += 1; targetTokens.push(w); }
    }
  }
  const known = targetCount + baseCount;
  const ratio = known ? targetCount / known : 0;
  const confused = /\b(maksud(nya)?( apa)?|gak? (ngerti|paham)|nggak (ngerti|paham)|tidak (mengerti|paham)|artinya apa|pakai bahasa indonesia|i don'?t understand|what does .* mean|too (hard|difficult))\b/i.test(text);
  return {
    words: words.length, targetCount, baseCount, ratio, confused,
    codeSwitching: targetCount > 0 && baseCount > 0,
    // Content words only, and only from mostly-target utterances, to keep the list honest.
    newVocabulary: ratio >= 0.6 ? words.filter((w) => w.length > 3 && !LANGUAGES.id.markers.includes(w)) : targetTokens.filter((w) => w.length > 3),
  };
}

const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

export function updateLearning(profile, text, errors = [], now = new Date()) {
  const p = structuredClone(profile);
  const a = analyzeUtterance(text, p.target);
  if (!a.words) return { profile: p, analysis: a };
  p.turns += 1;
  p.totalWords += a.words;
  p.targetWords += a.targetCount;

  if (a.confused) p.score -= 0.25;
  else if (a.ratio > 0.5 && a.words >= 4) p.score += errors.length ? 0.04 : 0.1;
  else if (a.ratio > 0) p.score += 0.03;
  p.score = clamp(p.score, 0, 5.99);

  // Move gently toward the level's ratio, pulled up by what the user actually produces.
  const goal = clamp(Math.max(RATIO_BY_LEVEL[levelOf(p)], a.ratio * 0.8), 0.05, 0.9);
  const step = a.confused ? -0.15 : clamp(goal - p.targetRatio, -0.03, 0.05);
  p.targetRatio = Number(clamp(p.targetRatio + step, 0.05, 0.9).toFixed(3));

  for (const w of a.newVocabulary) {
    if (Object.keys(p.vocabulary).length >= 500 && !p.vocabulary[w]) continue;
    p.vocabulary[w] = (p.vocabulary[w] ?? 0) + 1;
  }
  for (const e of errors) {
    const prev = p.errorPatterns[e.id] ?? { count: 0, label: e.label, example: '' };
    p.errorPatterns[e.id] = { count: prev.count + 1, label: e.label, example: e.suggestion };
  }
  const day = now.toISOString().slice(0, 10);
  const last = p.history.at(-1);
  if (last?.date === day) Object.assign(last, { turns: last.turns + 1, ratio: p.targetRatio, score: p.score });
  else p.history.push({ date: day, turns: 1, ratio: p.targetRatio, score: p.score });
  p.history = p.history.slice(-60);
  return { profile: p, analysis: a };
}

export function publicProgress(p) {
  return {
    target: p.target, level: levelOf(p), levelName: LEVELS[levelOf(p)], targetRatio: p.targetRatio,
    turns: p.turns,
    vocabulary: Object.entries(p.vocabulary).sort((a, b) => b[1] - a[1]).slice(0, 60).map(([word, count]) => ({ word, count })),
    vocabularySize: Object.keys(p.vocabulary).length,
    errorPatterns: Object.values(p.errorPatterns).sort((a, b) => b.count - a.count).slice(0, 8),
    history: p.history,
  };
}

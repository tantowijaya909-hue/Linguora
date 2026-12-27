import { z } from 'zod';
import { TARGET_CODES, AVAILABLE_TARGETS } from '../shared/languages.js';
import { STYLE_KEYS, DEFAULT_HUMOR_PREFS } from '../shared/humor.js';

export const VOICES = ['marin', 'cedar', 'alloy', 'ash', 'ballad', 'coral', 'echo', 'sage', 'shimmer', 'verse'];
export const MEMORY_CATEGORIES = ['fact', 'preference', 'goal', 'interest'];

const humorPrefs = z.strictObject({
  adaptive: z.boolean(),
  intensity: z.int().min(0).max(3),
  frequency: z.enum(['jarang', 'sesekali', 'sering']),
  disabledStyles: z.array(z.enum(STYLE_KEYS)).max(STYLE_KEYS.length),
});

export const settingsPatch = z.strictObject({
  nickname: z.string().trim().max(40),
  targetLanguage: z.enum(TARGET_CODES).refine((c) => AVAILABLE_TARGETS.includes(c), 'Language not available yet'),
  voice: z.enum(VOICES),
  speed: z.number().min(0.7).max(1.3),
  correctionMode: z.enum(['natural', 'balanced', 'intensive']),
  humor: humorPrefs,
  memoryEnabled: z.boolean(),
  learningEnabled: z.boolean(),
  showTranscript: z.boolean(),
  onboarded: z.boolean(),
}).partial();

export const DEFAULT_SETTINGS = Object.freeze({
  nickname: '', targetLanguage: 'en', voice: 'marin', speed: 1, correctionMode: 'natural',
  humor: DEFAULT_HUMOR_PREFS, memoryEnabled: false, learningEnabled: true, showTranscript: true, onboarded: false,
});

export const memoryCreate = z.strictObject({
  content: z.string().trim().min(2).max(300),
  category: z.enum(MEMORY_CATEGORIES).default('fact'),
});
export const memoryUpdate = z.strictObject({ content: z.string().trim().min(2).max(300), category: z.enum(MEMORY_CATEGORIES) }).partial()
  .refine((v) => Object.keys(v).length > 0, 'Nothing to update');

const turn = z.strictObject({ role: z.enum(['user', 'assistant']), text: z.string().max(2000) });
export const sessionId = z.uuid();
export const turnBody = z.strictObject({
  sessionId,
  text: z.string().trim().min(1).max(2000),
  lastHumorStyle: z.enum(STYLE_KEYS).nullish(),
});
export const feedbackBody = z.strictObject({ sessionId: sessionId.optional(), style: z.enum(STYLE_KEYS), kind: z.enum(['like', 'dislike']) });
export const endBody = z.strictObject({ sessionId, turns: z.array(turn).max(200) });
export const startingHint = z.enum(['baru', 'sedikit', 'lumayan']);
export const onboardingBody = z.strictObject({ nickname: z.string().trim().max(40).default(''), startingHint: startingHint.optional() });

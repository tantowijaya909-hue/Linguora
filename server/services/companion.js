// Orchestrates settings, humor, learning and memory for one user.
import { DEFAULT_SETTINGS, settingsPatch } from '../schemas.js';
import { newHumorProfile, observeTurn, applyFeedback, humorPlan } from '../../shared/humor.js';
import { newLearningProfile, updateLearning, publicProgress } from '../../shared/learning.js';
import { detectErrors } from '../../shared/corrections.js';
import { buildInstructions } from '../../shared/character.js';

const TTL_MS = 2 * 60 * 60 * 1000;

export function createCompanion() {
  // Ephemeral per-conversation state, kept in RAM only.
  const sessions = new Map();

  function session(userId, id) {
    const now = Date.now();
    for (const [k, v] of sessions) if (now - v.at > TTL_MS || sessions.size > 1000) sessions.delete(k);
    const key = `${userId}:${id}`;
    if (!sessions.has(key)) sessions.set(key, { at: now, recent: [], turn: 0, humor: null, learning: null });
    const s = sessions.get(key);
    s.at = now;
    return s;
  }

  async function settingsOf(store) {
    // Stored JSON is validated again: users can write their own rows through the Supabase Data API.
    const parsed = settingsPatch.safeParse((await store.getDoc('settings')) ?? {});
    const saved = parsed.success ? parsed.data : {};
    return { ...DEFAULT_SETTINGS, ...saved, humor: { ...DEFAULT_SETTINGS.humor, ...saved.humor } };
  }
  const humorEnabled = (s) => s.memoryEnabled && s.humor.adaptive;
  const learningEnabled = (s) => s.memoryEnabled && s.learningEnabled;

  async function state(store, settings, s) {
    const humor = (humorEnabled(settings) ? await store.getDoc('humor') : null) ?? s?.humor ?? newHumorProfile();
    // Short-term "be serious" state belongs to the live conversation even when nothing is stored.
    if (s?.humor) { humor.seriousTurns = s.humor.seriousTurns; humor.comfort = Math.min(humor.comfort, s.humor.comfort); }
    const learning = (learningEnabled(settings) ? await store.getDoc('learning', settings.targetLanguage) : null)
      ?? s?.learning ?? newLearningProfile(settings.targetLanguage);
    return { humor, learning };
  }

  async function instructionsFor(store, { settings, humor, learning, recent, tools, greet = false }) {
    const memories = settings.memoryEnabled ? await store.listMemories() : [];
    const summaries = settings.memoryEnabled ? await store.listSummaries(3) : [];
    return buildInstructions({ settings, humor, learning, memories: memories.slice(-30), summaries, recent, tools, isNew: greet && !settings.nickname && !summaries.length && !recent.length });
  }

  return {
    settingsOf,
    session,

    async updateSettings(store, patch) {
      const next = { ...(await settingsOf(store)), ...patch };
      await store.putDoc('settings', next);
      return next;
    },

    async startSession(store, userId, sessionId) {
      const s = session(userId, sessionId);
      const settings = await settingsOf(store);
      const { humor, learning } = await state(store, settings, s);
      const instructions = await instructionsFor(store, { settings, humor, learning, recent: s.recent.slice(-12), tools: true, greet: true });
      return { settings, instructions };
    },

    async observe(store, userId, { sessionId, text, lastHumorStyle }) {
      const s = session(userId, sessionId);
      const settings = await settingsOf(store);
      let { humor, learning } = await state(store, settings, s);

      const seen = observeTurn(humor, text, lastHumorStyle, humorEnabled(settings));
      humor = seen.profile;
      const errors = detectErrors(text);
      learning = updateLearning(learning, text, errors).profile;
      s.humor = humor;
      s.learning = learning;
      s.turn += 1;
      s.recent = [...s.recent, { role: 'user', text: text.slice(0, 300) }].slice(-12);
      if (humorEnabled(settings)) await store.putDoc('humor', humor);
      if (learningEnabled(settings)) await store.putDoc('learning', learning, settings.targetLanguage);

      return { settings, humor, learning, errors, turn: s.turn, session: s };
    },

    addAssistantTurn(userId, sessionId, text) {
      const s = session(userId, sessionId);
      s.recent = [...s.recent, { role: 'assistant', text: text.slice(0, 300) }].slice(-12);
    },

    instructionsFor,

    async feedback(store, userId, { sessionId, style, kind }) {
      const settings = await settingsOf(store);
      const s = sessionId ? session(userId, sessionId) : null;
      let { humor } = await state(store, settings, s);
      humor = applyFeedback(humor, style, kind);
      if (s) s.humor = humor;
      if (humorEnabled(settings)) await store.putDoc('humor', humor);
      return humorPlan(humor, settings.humor);
    },

    async progress(store) {
      const settings = await settingsOf(store);
      const learning = (await store.getDoc('learning', settings.targetLanguage)) ?? newLearningProfile(settings.targetLanguage);
      return { ...publicProgress(learning), tracking: learningEnabled(settings), summaries: await store.listSummaries(20) };
    },

    async humorView(store) {
      const settings = await settingsOf(store);
      const humor = (await store.getDoc('humor')) ?? newHumorProfile();
      return { profile: humor, plan: humorPlan({ ...humor, seriousTurns: 0 }, settings.humor), learning: humorEnabled(settings) };
    },

    forget(userId) {
      for (const k of sessions.keys()) if (k.startsWith(`${userId}:`)) sessions.delete(k);
    },
  };
}

import { Router, text as textBody } from 'express';
import { rateLimit } from 'express-rate-limit';
import * as schema from '../schemas.js';
import { buildSessionConfig, ProviderError } from '../services/openai.js';
import { demoReply, demoGreeting } from '../../shared/demo-brain.js';
import { looksSensitiveSecret } from '../../shared/safety.js';
import { newLearningProfile } from '../../shared/learning.js';
import { newHumorProfile } from '../../shared/humor.js';

const parse = (zod, value) => {
  const r = zod.safeParse(value);
  if (!r.success) throw Object.assign(new Error('Input tidak valid'), { status: 400, expose: true, details: r.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`) });
  return r.data;
};
const refuseSecrets = (content) => {
  if (looksSensitiveSecret(content)) throw Object.assign(new Error('Nomor identitas, kartu, atau kata sandi tidak boleh disimpan'), { status: 422, expose: true });
};
const perUser = (limit, windowMs) => rateLimit({ windowMs, limit, keyGenerator: (req) => req.userId, standardHeaders: 'draft-8', legacyHeaders: false, message: { error: 'Terlalu banyak permintaan, tunggu sebentar' } });

export function apiRouter({ config, companion, openai }) {
  const r = Router();
  const needId = (req) => parse(schema.sessionId, req.params.id);

  r.get('/settings', async (req, res) => res.json(await companion.settingsOf(req.store)));
  r.put('/settings', async (req, res) => res.json(await companion.updateSettings(req.store, parse(schema.settingsPatch, req.body))));

  r.post('/onboarding', async (req, res) => {
    const { nickname, startingHint } = parse(schema.onboardingBody, req.body);
    const settings = await companion.updateSettings(req.store, { nickname, onboarded: true });
    if (startingHint && settings.memoryEnabled && settings.learningEnabled) {
      const p = newLearningProfile(settings.targetLanguage);
      Object.assign(p, { startingHint, score: { baru: 0.3, sedikit: 1.2, lumayan: 2.5 }[startingHint], targetRatio: { baru: 0.07, sedikit: 0.18, lumayan: 0.4 }[startingHint] });
      await req.store.putDoc('learning', p, settings.targetLanguage);
    }
    res.json(settings);
  });

  // WebRTC: browser posts its SDP offer; the server attaches the session config and API key.
  // Second limit per IP, because anonymous sign-in makes new user ids cheap.
  const perIp = rateLimit({ windowMs: 60 * 60 * 1000, limit: config.sessionsPerHour * 3, standardHeaders: false, legacyHeaders: false, message: { error: 'Terlalu banyak sesi dari jaringan ini' } });
  r.post('/realtime/session', perIp, perUser(config.sessionsPerHour, 60 * 60 * 1000), textBody({ type: 'application/sdp', limit: '64kb' }), async (req, res) => {
    if (config.demoVoice) throw new ProviderError('Demo mode: API suara belum dikonfigurasi', 503);
    const sessionId = parse(schema.sessionId, req.query.sessionId);
    if (typeof req.body !== 'string' || !req.body.startsWith('v=0')) throw Object.assign(new Error('SDP tidak valid'), { status: 400, expose: true });
    const { settings, instructions } = await companion.startSession(req.store, req.userId, sessionId);
    const transcribe = settings.showTranscript || (settings.memoryEnabled && (settings.learningEnabled || settings.humor.adaptive));
    const answer = await openai.createRealtimeCall({ sdp: req.body, userId: req.userId, session: buildSessionConfig(config, { instructions, settings, transcribe }) });
    res.type('application/sdp').send(answer);
  });

  // One finished user utterance. Updates adaptation; in demo voice mode also produces the reply.
  r.post('/turn', perUser(60, 60 * 1000), async (req, res) => {
    const body = parse(schema.turnBody, req.body);
    const o = await companion.observe(req.store, req.userId, body);
    const out = { errors: o.errors };
    if (config.demoVoice) {
      out.reply = demoReply({ text: body.text, settings: o.settings, learning: o.learning, humor: o.humor, turn: o.turn });
      companion.addAssistantTurn(req.userId, body.sessionId, out.reply.text);
    } else {
      out.instructions = await companion.instructionsFor(req.store, { ...o, recent: [], tools: true });
    }
    res.json(out);
  });

  r.get('/demo/greeting', async (req, res) => res.json({ text: demoGreeting(await companion.settingsOf(req.store)) }));

  r.post('/conversations/end', perUser(30, 60 * 60 * 1000), async (req, res) => {
    const { sessionId, turns } = parse(schema.endBody, req.body);
    const settings = await companion.settingsOf(req.store);
    const userTurns = turns.filter((t) => t.role === 'user' && t.text.trim());
    companion.forget(req.userId);
    if (!settings.memoryEnabled || !userTurns.length) return res.json({ saved: false, memoryCandidates: [] });
    let summary = `Obrolan ${userTurns.length} giliran.`;
    let candidates = [];
    if (!config.demoVoice) {
      try {
        const ai = await openai.summarize({ turns: turns.slice(-60), target: settings.targetLanguage });
        summary = String(ai.summary).slice(0, 600);
        candidates = ai.memoryCandidates.slice(0, 3);
      } catch (err) { console.error('summary failed:', err.message); }
    }
    if (looksSensitiveSecret(summary)) summary = `Obrolan ${userTurns.length} giliran.`;
    await req.store.addSummary({ summary, target: settings.targetLanguage, stats: { userTurns: userTurns.length, sessionId } });
    res.json({ saved: true, summary, memoryCandidates: candidates.filter((c) => !looksSensitiveSecret(c.content)) });
  });

  r.get('/progress', async (req, res) => res.json(await companion.progress(req.store)));
  r.delete('/progress', async (req, res) => {
    const settings = await companion.settingsOf(req.store);
    await req.store.putDoc('learning', newLearningProfile(settings.targetLanguage), settings.targetLanguage);
    companion.forget(req.userId);
    res.status(204).end();
  });
  r.delete('/summaries/:id', async (req, res) => res.status((await req.store.deleteSummary(needId(req))) ? 204 : 404).end());

  r.get('/humor', async (req, res) => res.json(await companion.humorView(req.store)));
  r.post('/humor/feedback', perUser(60, 60 * 1000), async (req, res) => res.json({ plan: await companion.feedback(req.store, req.userId, parse(schema.feedbackBody, req.body)) }));
  r.delete('/humor', async (req, res) => {
    await req.store.putDoc('humor', newHumorProfile());
    companion.forget(req.userId);
    res.status(204).end();
  });

  r.get('/memories', async (req, res) => res.json(await req.store.listMemories()));
  r.post('/memories', async (req, res) => {
    const body = parse(schema.memoryCreate, req.body);
    if (!(await companion.settingsOf(req.store)).memoryEnabled) throw Object.assign(new Error('Memori sedang nonaktif'), { status: 409, expose: true });
    refuseSecrets(body.content);
    res.status(201).json(await req.store.addMemory(body));
  });
  r.patch('/memories/:id', async (req, res) => {
    const patch = parse(schema.memoryUpdate, req.body);
    if (patch.content) refuseSecrets(patch.content);
    const m = await req.store.updateMemory(needId(req), patch);
    if (!m) return res.status(404).json({ error: 'Tidak ditemukan' });
    res.json(m);
  });
  r.delete('/memories/:id', async (req, res) => res.status((await req.store.deleteMemory(needId(req))) ? 204 : 404).end());
  r.delete('/memories', async (req, res) => { await req.store.deleteAllMemories(); res.status(204).end(); });

  r.get('/export', async (req, res) => {
    const settings = await companion.settingsOf(req.store);
    res.attachment('linguora-data.json').json({
      exportedAt: new Date().toISOString(), settings,
      memories: await req.store.listMemories(),
      summaries: await req.store.listSummaries(100),
      learning: await req.store.getDoc('learning', settings.targetLanguage),
      humor: await req.store.getDoc('humor'),
    });
  });
  r.delete('/account/data', async (req, res) => { await req.store.deleteEverything(); companion.forget(req.userId); res.status(204).end(); });

  return r;
}

import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { createApp } from '../server/app.js';
import { loadConfig } from '../server/config.js';

const demo = () => {
  const app = createApp(loadConfig({}));
  const as = (user = randomUUID()) => {
    const call = (method) => (path) => request(app)[method](`/api${path}`).set('X-Demo-User', user);
    return { get: call('get'), post: call('post'), put: call('put'), patch: call('patch'), del: call('delete') };
  };
  return { app, as };
};

test('public config exposes no secrets and security headers are set', async () => {
  const { app } = demo();
  const res = await request(app).get('/api/config').expect(200);
  assert.equal(res.body.demoVoice, true);
  assert.ok(!JSON.stringify(res.body).includes('sk-'));
  assert.match(res.headers['content-security-policy'], /script-src 'self'/);
});

test('static app and vendored client are served', async () => {
  const { app } = demo();
  await request(app).get('/').expect(200).expect(/LINGUORA/);
  await request(app).get('/vendor/supabase.js').expect(200);
  await request(app).get('/server/config.js').expect(404);
  await request(app).get('/.env').expect(404);
});

test('API requires identity and validates input', async () => {
  const { app, as } = demo();
  await request(app).get('/api/settings').expect(401);
  const u = as();
  await u.put('/settings').send({ admin: true }).expect(400);
  await u.put('/settings').send({ targetLanguage: 'ja' }).expect(400);
  await u.put('/settings').send({ voice: 'cedar' }).expect(200);
  await u.del('/memories/not-a-uuid').expect(400);
});

test('memory: off by default, full CRUD, secrets refused, users isolated', async () => {
  const { as } = demo();
  const a = as(), b = as();
  await a.post('/memories').send({ content: 'suka kopi' }).expect(409);
  await a.put('/settings').send({ memoryEnabled: true }).expect(200);
  const { body: m } = await a.post('/memories').send({ content: 'suka kopi' }).expect(201);
  await a.post('/memories').send({ content: 'password: abc123' }).expect(422);
  await a.patch(`/memories/${m.id}`).send({ content: 'suka teh' }).expect(200);
  assert.equal((await b.get('/memories')).body.length, 0);
  await b.del(`/memories/${m.id}`).expect(404);
  await a.del(`/memories/${m.id}`).expect(204);
});

test('conversation: turns adapt and are persisted only with memory on', async () => {
  const { as } = demo();
  for (const memoryEnabled of [false, true]) {
    const u = as(), sessionId = randomUUID();
    await u.put('/settings').send({ memoryEnabled }).expect(200);
    const res = await u.post('/turn').send({ sessionId, text: 'I am agree, the food is very good' }).expect(200);
    assert.equal(res.body.errors[0].id, 'agree');
    assert.ok(res.body.reply.text);
    const end = await u.post('/conversations/end').send({ sessionId, turns: [{ role: 'user', text: 'halo' }] }).expect(200);
    assert.equal(end.body.saved, memoryEnabled);
    const progress = (await u.get('/progress')).body;
    assert.equal(progress.turns, memoryEnabled ? 1 : 0);
    assert.equal(progress.summaries.length, memoryEnabled ? 1 : 0);
  }
});

test('"stop joking" works even with memory off', async () => {
  const u = demo().as(), sessionId = randomUUID();
  await u.post('/turn').send({ sessionId, text: 'jangan bercanda, serius dong' }).expect(200);
  for (let i = 0; i < 2; i += 1) {
    const res = await u.post('/turn').send({ sessionId, text: 'aku habis kerja' }).expect(200);
    assert.equal(res.body.reply.style, null);
  }
});

test('humor feedback, export and delete everything', async () => {
  const u = demo().as();
  await u.put('/settings').send({ memoryEnabled: true }).expect(200);
  await u.post('/humor/feedback').send({ style: 'absurd', kind: 'dislike' }).expect(200);
  const data = (await u.get('/export').expect(200)).body;
  assert.ok(data.humor.styles.absurd.neg > 1);
  await u.del('/account/data').expect(204);
  assert.equal((await u.get('/settings')).body.memoryEnabled, false);
});

test('demo mode refuses realtime sessions', async () => {
  await demo().as().post(`/realtime/session?sessionId=${randomUUID()}`).set('Content-Type', 'application/sdp').send('v=0\r\n').expect(503);
});

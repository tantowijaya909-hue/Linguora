// Supabase auth and OpenAI are replaced by fakes: this checks OUR requests, not the providers.
import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { createApp } from '../server/app.js';
import { loadConfig } from '../server/config.js';

const env = { SUPABASE_URL: 'https://demo.supabase.co', SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_test', OPENAI_API_KEY: 'sk-test-secret', REALTIME_SESSIONS_PER_HOUR: '3' };

function fakeSupabase() {
  const calls = [];
  const makeClient = (url, key, options) => {
    calls.push({ url, key, authorization: options.global.headers.Authorization });
    const builder = () => {
      const chain = new Proxy({}, { get: (_, name) => {
        if (name === 'then') return (ok) => ok({ data: chain.list ? [] : null, error: null });
        return () => { if (name === 'limit') chain.list = true; return chain; };
      }, set: (target, k, v) => { target[k] = v; return true; } });
      return chain;
    };
    return { from: builder, auth: { getUser: async (t) => (t === 'good' ? { data: { user: { id: randomUUID() } } } : { data: null, error: new Error('bad') }) } };
  };
  return { calls, makeClient };
}

test('rejects missing or invalid tokens; forwards the user JWT to Supabase', async () => {
  const sb = fakeSupabase();
  const app = createApp(loadConfig(env), { makeClient: sb.makeClient });
  await request(app).get('/api/settings').expect(401);
  await request(app).get('/api/settings').set('Authorization', 'Bearer bad').expect(401);
  await request(app).get('/api/settings').set('Authorization', 'Bearer good').expect(200);
  assert.equal(sb.calls.at(-1).authorization, 'Bearer good');
  assert.equal(sb.calls.at(-1).key, 'sb_publishable_test');
});

test('realtime session: server builds the config, hides the key and rate limits', async () => {
  const sent = [];
  const fetchFake = async (url, options) => { sent.push({ url, options }); return new Response('v=0\r\nanswer', { status: 201 }); };
  const app = createApp(loadConfig(env), { makeClient: fakeSupabase().makeClient, fetch: fetchFake });
  // One authenticated user for the whole test, so the per-user limit applies.
  const userId = randomUUID();
  const sb = fakeSupabase();
  const fixed = createApp(loadConfig(env), { fetch: fetchFake, makeClient: (...a) => ({ ...sb.makeClient(...a), auth: { getUser: async () => ({ data: { user: { id: userId } } }) } }) });
  const post = (target) => request(target).post(`/api/realtime/session?sessionId=${randomUUID()}`).set('Authorization', 'Bearer good').set('Content-Type', 'application/sdp');

  const res = await post(app).send('v=0\r\noffer').expect(200);
  assert.ok(res.text.startsWith('v=0'));
  assert.equal(sent[0].url, 'https://api.openai.com/v1/realtime/calls');
  assert.equal(sent[0].options.headers.Authorization, 'Bearer sk-test-secret');
  const session = JSON.parse(sent[0].options.body.get('session'));
  assert.equal(session.type, 'realtime');
  assert.equal(session.audio.input.turn_detection.interrupt_response, true);
  assert.match(session.instructions, /You are LINGUORA/);
  assert.deepEqual(session.tools.map((t) => t.name), ['tag_humor']); // memory off: no memory tool
  assert.ok(!res.text.includes('sk-test'));

  await post(fixed).send('not sdp').expect(400);
  await post(fixed).send('v=0\r\n').expect(200);
  await post(fixed).send('v=0\r\n').expect(200);
  await post(fixed).send('v=0\r\n').expect(429);
});

test('provider failures become safe errors', async () => {
  const app = createApp(loadConfig(env), { makeClient: fakeSupabase().makeClient,
    fetch: async () => new Response(JSON.stringify({ error: { message: 'key sk-test-secret invalid' } }), { status: 401 }) });
  const res = await request(app).post(`/api/realtime/session?sessionId=${randomUUID()}`).set('Authorization', 'Bearer good').set('Content-Type', 'application/sdp').send('v=0\r\n').expect(502);
  assert.ok(!JSON.stringify(res.body).includes('sk-'));
});

test('corrupted stored settings fall back to defaults', async () => {
  const { createCompanion } = await import('../server/services/companion.js');
  const settings = await createCompanion().settingsOf({ getDoc: async () => ({ correctionMode: 'evil', voice: 'x' }) });
  assert.equal(settings.correctionMode, 'natural');
});

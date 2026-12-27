import { createClient } from '@supabase/supabase-js';
import { createMemoryDatabase } from './store/memory-store.js';
import { createSupabaseStore } from './store/supabase-store.js';

const DEMO_ID = /^[0-9a-f-]{36}$/i;

/** Sets req.userId and req.store. */
export function createAuth(config, { makeClient = createClient } = {}) {
  if (config.demoAuth) {
    const forUser = createMemoryDatabase();
    return (req, res, next) => {
      const id = req.get('x-demo-user') ?? '';
      if (!DEMO_ID.test(id)) return res.status(401).json({ error: 'Demo user id missing' });
      req.userId = id;
      req.store = forUser(id);
      next();
    };
  }
  return async (req, res, next) => {
    const token = /^Bearer (.+)$/.exec(req.get('authorization') ?? '')?.[1];
    if (!token) return res.status(401).json({ error: 'Silakan masuk dulu' });
    try {
      const client = makeClient(config.supabaseUrl, config.supabaseKey, {
        auth: { persistSession: false, autoRefreshToken: false },
        global: { headers: { Authorization: `Bearer ${token}` } },
      });
      // getUser asks the Auth server, so revoked or forged tokens are rejected.
      const { data, error } = await client.auth.getUser(token);
      if (error || !data?.user) return res.status(401).json({ error: 'Sesi tidak valid, silakan masuk lagi' });
      req.userId = data.user.id;
      req.store = createSupabaseStore(client, data.user.id);
      next();
    } catch (err) { next(err); }
  };
}

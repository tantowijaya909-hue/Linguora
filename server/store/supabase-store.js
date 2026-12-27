// Every query runs with the signed-in user's JWT, so Row Level Security applies.
// No service-role / secret key is used anywhere.
const TABLES = { settings: 'user_settings', humor: 'humor_profiles', learning: 'learning_profiles' };

const check = ({ data, error }) => {
  if (error) throw Object.assign(new Error('Database error'), { cause: error, status: error.code === '23514' ? 400 : 500 });
  return data;
};
const toMemory = (r) => ({ id: r.id, content: r.content, category: r.category, createdAt: r.created_at, updatedAt: r.updated_at });

export function createSupabaseStore(client, userId) {
  const keyed = (kind) => kind === 'learning';
  return {
    async getDoc(kind, key = '') {
      let q = client.from(TABLES[kind]).select('data').eq('user_id', userId);
      if (keyed(kind)) q = q.eq('target_lang', key);
      return check(await q.maybeSingle())?.data ?? null;
    },
    async putDoc(kind, data, key = '') {
      const row = { user_id: userId, data, ...(keyed(kind) ? { target_lang: key } : {}) };
      check(await client.from(TABLES[kind]).upsert(row, { onConflict: keyed(kind) ? 'user_id,target_lang' : 'user_id' }));
    },
    async listMemories() {
      return check(await client.from('memories').select('*').eq('user_id', userId).order('created_at').limit(200)).map(toMemory);
    },
    async addMemory({ content, category }) {
      return toMemory(check(await client.from('memories').insert({ user_id: userId, content, category }).select().single()));
    },
    async updateMemory(id, patch) {
      const row = check(await client.from('memories').update(patch).eq('id', id).eq('user_id', userId).select().maybeSingle());
      return row ? toMemory(row) : null;
    },
    async deleteMemory(id) {
      return check(await client.from('memories').delete().eq('id', id).eq('user_id', userId).select('id')).length > 0;
    },
    async deleteAllMemories() { check(await client.from('memories').delete().eq('user_id', userId)); },
    async listSummaries(limit = 20) {
      const rows = check(await client.from('conversation_summaries').select('*').eq('user_id', userId).order('created_at', { ascending: false }).limit(limit));
      return rows.map((r) => ({ id: r.id, summary: r.summary, target: r.target_lang, stats: r.stats, createdAt: r.created_at }));
    },
    async addSummary({ summary, target, stats }) {
      check(await client.from('conversation_summaries').insert({ user_id: userId, summary, target_lang: target, stats }));
    },
    async deleteSummary(id) {
      return check(await client.from('conversation_summaries').delete().eq('id', id).eq('user_id', userId).select('id')).length > 0;
    },
    async deleteEverything() {
      for (const table of ['memories', 'conversation_summaries', 'learning_profiles', 'humor_profiles', 'user_settings']) {
        check(await client.from(table).delete().eq('user_id', userId));
      }
    },
  };
}

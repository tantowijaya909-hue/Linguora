// In-process store for DEMO MODE and tests. Data is lost on restart.
import { randomUUID } from 'node:crypto';

export function createMemoryDatabase() {
  const users = new Map();
  const bucket = (id) => {
    if (!users.has(id)) {
      if (users.size >= 500) users.delete(users.keys().next().value);
      users.set(id, { docs: new Map(), memories: [], summaries: [] });
    }
    return users.get(id);
  };
  return function forUser(userId) {
    const u = () => bucket(userId);
    const now = () => new Date().toISOString();
    return {
      async getDoc(kind, key = '') { return structuredClone(u().docs.get(`${kind}:${key}`) ?? null); },
      async putDoc(kind, data, key = '') { u().docs.set(`${kind}:${key}`, structuredClone(data)); },
      async listMemories() { return structuredClone(u().memories); },
      async addMemory({ content, category }) {
        if (u().memories.length >= 200) throw Object.assign(new Error('Batas 200 memori tercapai'), { status: 409 });
        const m = { id: randomUUID(), content, category, createdAt: now(), updatedAt: now() };
        u().memories.push(m);
        return { ...m };
      },
      async updateMemory(id, patch) {
        const m = u().memories.find((x) => x.id === id);
        if (!m) return null;
        Object.assign(m, patch, { updatedAt: now() });
        return { ...m };
      },
      async deleteMemory(id) {
        const i = u().memories.findIndex((x) => x.id === id);
        if (i < 0) return false;
        u().memories.splice(i, 1);
        return true;
      },
      async deleteAllMemories() { u().memories = []; },
      async listSummaries(limit = 20) { return structuredClone(u().summaries.slice(-limit).reverse()); },
      async addSummary(s) { u().summaries.push({ id: randomUUID(), createdAt: now(), ...s }); u().summaries = u().summaries.slice(-100); },
      async deleteSummary(id) {
        const before = u().summaries.length;
        u().summaries = u().summaries.filter((s) => s.id !== id);
        return u().summaries.length < before;
      },
      async deleteEverything() { users.delete(userId); },
    };
  };
}

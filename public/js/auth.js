import { el, guard, toast } from './dom.js';
import { setAuthHeaders } from './api.js';

export function uuid() {
  if (crypto.randomUUID) return crypto.randomUUID();
  return '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, (c) => (+c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (+c / 4)))).toString(16));
}

let client = null;

function loadScript(src) {
  return new Promise((resolve, reject) => document.head.append(el('script', { src, onload: resolve, onerror: () => reject(new Error('Gagal memuat pustaka login')) })));
}

/** Resolves once a user (demo or Supabase) is available. */
export async function initAuth(config, root) {
  if (config.demoAuth) {
    let id;
    try { id = localStorage.getItem('linguora.demo'); } catch { /* storage blocked */ }
    if (!id) {
      id = uuid();
      try { localStorage.setItem('linguora.demo', id); } catch { /* keep in memory */ }
    }
    setAuthHeaders(async () => ({ 'X-Demo-User': id }));
    return;
  }
  await loadScript('/vendor/supabase.js');
  client = window.supabase.createClient(config.supabaseUrl, config.supabaseKey);
  setAuthHeaders(async () => {
    const { data } = await client.auth.getSession();
    return data.session ? { Authorization: `Bearer ${data.session.access_token}` } : {};
  });
  if ((await client.auth.getSession()).data.session) return;

  await new Promise((resolve) => {
    client.auth.onAuthStateChange((event, session) => { if (session) resolve(); });
    const email = el('input', { type: 'email', placeholder: 'email@kamu.com', autocomplete: 'email', 'aria-label': 'Email' });
    root.replaceChildren(el('section', { class: 'card center' },
      el('h1', {}, 'Halo.'),
      el('p', { class: 'muted' }, 'Kenalan dulu boleh tanpa daftar. Pakai email kalau mau lanjut di perangkat lain.'),
      el('button', { class: 'primary', onclick: guard(async () => {
        const { error } = await client.auth.signInAnonymously();
        if (error) throw error;
      }) }, 'Kenalan tanpa daftar'),
      el('form', { class: 'row', onsubmit: guard(async (e) => {
        e.preventDefault();
        const { error } = await client.auth.signInWithOtp({ email: email.value.trim(), options: { emailRedirectTo: location.origin } });
        if (error) throw error;
        toast('Cek emailmu untuk tautan masuk.');
      }) }, el('span', { class: 'grow' }, email), el('button', { type: 'submit' }, 'Kirim tautan masuk')),
    ));
  });
}

export const canSignOut = () => Boolean(client);
export async function signOut() {
  await client.auth.signOut();
  location.reload();
}

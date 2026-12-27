import { api } from './api.js';
import { initAuth } from './auth.js';
import { el, toast } from './dom.js';
import { onboarding } from './onboarding.js';
import { conversationView } from './views/conversation.js';
import { languageView } from './views/language.js';
import { settingsView } from './views/settings.js';

const root = document.getElementById('app');
const nav = document.getElementById('nav');
const VIEWS = { conversation: conversationView, language: languageView, settings: settingsView };

async function main() {
  const config = await (await fetch('/api/config')).json();
  if (config.demoAuth || config.demoVoice) {
    const banner = document.getElementById('banner');
    banner.textContent = `DEMO MODE — ${config.demoVoice ? 'balasan berasal dari skrip, bukan AI' : 'suara AI aktif'}${config.demoAuth ? '; data hilang saat server dimulai ulang' : ''}.`;
    banner.hidden = false;
  }
  await initAuth(config, root);
  if (!(await api('/settings')).onboarded) await onboarding(root);
  nav.hidden = false;

  let cleanup, navigation = 0;
  async function route() {
    const name = VIEWS[location.hash.slice(1)] ? location.hash.slice(1) : 'conversation';
    const mine = ++navigation;
    cleanup?.();
    cleanup = undefined;
    for (const a of nav.querySelectorAll('a')) a.toggleAttribute('aria-current', false);
    nav.querySelector(`a[href="#${name}"]`).setAttribute('aria-current', 'page');
    const host = el('div', {});
    root.replaceChildren(host);
    try {
      const result = await VIEWS[name](host, config);
      if (mine !== navigation) result?.();
      else cleanup = result;
    } catch (err) { toast(err.message); }
  }
  addEventListener('hashchange', route);
  await route();
}

main().catch((err) => {
  root.replaceChildren(el('p', { class: 'center' }, `Gagal memuat: ${err.message}`), el('p', { class: 'center' }, el('button', { onclick: () => location.reload() }, 'Coba lagi')));
});

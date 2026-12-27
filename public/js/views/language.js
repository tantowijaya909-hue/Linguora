import { api } from '../api.js';
import { el, guard } from '../dom.js';

function chart(history) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 300 80');
  svg.setAttribute('class', 'chart');
  svg.setAttribute('preserveAspectRatio', 'none');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', 'Porsi bahasa target per hari latihan');
  history.slice(-30).forEach((h, i) => {
    const bar = document.createElementNS(ns, 'rect');
    const height = Math.max(3, h.ratio * 80);
    for (const [k, v] of Object.entries({ x: i * 10 + 1, y: 80 - height, width: 8, height, rx: 2 })) bar.setAttribute(k, v);
    const title = document.createElementNS(ns, 'title');
    title.textContent = `${h.date}: ${Math.round(h.ratio * 100)}%`;
    bar.append(title);
    svg.append(bar);
  });
  return svg;
}

export async function languageView(root, config) {
  const [p, settings] = await Promise.all([api('/progress'), api('/settings')]);
  const langName = config.languages.find((l) => l.code === p.target)?.name ?? p.target;
  const stat = (value, label) => el('div', { class: 'stat' }, el('b', {}, value), el('span', { class: 'small muted' }, label));
  const section = (title, ...body) => el('section', { class: 'card' }, el('h2', {}, title), ...body);
  const empty = (text) => el('p', { class: 'muted' }, text);
  const refresh = () => languageView(root, config);

  root.replaceChildren(
    el('h1', {}, 'My Language'),
    el('p', { class: 'muted' }, `${langName}. Ini perkiraan dari obrolanmu, bukan nilai tes.`),
    !p.tracking ? el('section', { class: 'card' }, 'Pencatatan perkembangan sedang nonaktif. Aktifkan memori di ', el('a', { href: '#settings' }, 'Settings'), '.') : null,
    el('div', { class: 'stats' },
      stat(p.levelName, 'perkiraan level'),
      stat(`${Math.round(p.targetRatio * 100)}%`, `porsi ${langName} dari LINGUORA`),
      stat(String(p.turns), 'giliran bicara'),
      stat(String(p.vocabularySize), 'kata yang kamu pakai')),
    section('Perjalanan', p.history.length ? chart(p.history) : empty('Belum ada data. Satu obrolan sudah cukup untuk mulai.')),
    section('Pola yang sering muncul', p.errorPatterns.length
      ? el('ul', { class: 'list' }, p.errorPatterns.map((e) => el('li', {}, el('span', {}, `${e.label}. Contoh benar: “${e.example}”`), el('b', {}, `${e.count}×`))))
      : empty('Belum ada pola. Pemeriksa sederhana ini hanya mengenali beberapa kesalahan umum.')),
    section('Kosakatamu', p.vocabulary.length
      ? el('div', { class: 'chips' }, p.vocabulary.map((v) => el('span', { class: 'chip' }, `${v.word} · ${v.count}`)))
      : empty('Kata bahasa targetmu akan muncul di sini.')),
    section('Ringkasan obrolan', p.summaries.length
      ? el('ul', { class: 'list' }, p.summaries.map((s) => el('li', {},
          el('span', {}, el('span', { class: 'small muted' }, `${new Date(s.createdAt).toLocaleDateString('id-ID')} · `), s.summary),
          el('button', { class: 'danger', onclick: guard(async () => { await api(`/summaries/${s.id}`, { method: 'DELETE' }); await refresh(); }) }, 'Hapus'))))
      : empty(settings.memoryEnabled ? 'Belum ada ringkasan.' : 'Memori nonaktif, jadi tidak ada ringkasan baru.')),
    el('button', { class: 'danger', onclick: guard(async () => {
      if (!confirm('Hapus seluruh data perkembangan bahasa ini?')) return;
      await api('/progress', { method: 'DELETE' });
      await refresh();
    }) }, 'Reset perkembangan'),
  );
}

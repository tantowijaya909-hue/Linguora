import { api } from '../api.js';
import { el, guard, toast } from '../dom.js';
import { canSignOut, signOut } from '../auth.js';

const CATEGORY = { fact: 'Fakta', preference: 'Preferensi', goal: 'Tujuan', interest: 'Minat' };

export async function settingsView(root, config) {
  const [initial, memories, humor] = await Promise.all([api('/settings'), api('/memories'), api('/humor')]);
  let settings = initial;
  const redraw = () => settingsView(root, config);
  const save = async (patch) => {
    settings = await api('/settings', { method: 'PUT', body: patch });
    toast('Tersimpan');
  };
  const saveHumor = (patch) => save({ humor: { ...settings.humor, ...patch } });
  const section = (title, ...body) => el('section', { class: 'card' }, el('h2', {}, title), ...body);
  const field = (label, control) => el('label', { class: 'field' }, label, control);
  const toggle = (label, checked, onchange) => {
    const box = el('input', { type: 'checkbox', checked });
    box.addEventListener('change', guard(async () => onchange(box.checked)));
    return el('label', { class: 'check' }, box, el('span', {}, label));
  };
  const select = (options, value, onchange) => {
    const s = el('select', {}, options.map(([v, text, disabled]) => el('option', { value: v, selected: v === value, disabled }, text)));
    s.addEventListener('change', guard(async () => onchange(s.value)));
    return s;
  };

  const nickname = el('input', { type: 'text', value: settings.nickname, maxLength: 40 });
  nickname.addEventListener('change', guard(() => save({ nickname: nickname.value.trim() })));

  const speed = el('input', { type: 'range', min: 0.7, max: 1.3, step: 0.1, value: settings.speed });
  speed.addEventListener('change', guard(() => save({ speed: Number(speed.value) })));

  const intensity = el('input', { type: 'range', min: 0, max: 3, step: 1, value: settings.humor.intensity });
  intensity.addEventListener('change', guard(() => saveHumor({ intensity: Number(intensity.value) })));

  const styleRows = config.humorStyles.map(({ key, label }) => {
    const s = humor.profile.styles[key];
    const score = Math.round((s.pos / (s.pos + s.neg)) * 100);
    return toggle(`${label} (perkiraan kecocokan ${score}%)`, !settings.humor.disabledStyles.includes(key), (on) => {
      const disabled = new Set(settings.humor.disabledStyles);
      if (on) disabled.delete(key); else disabled.add(key);
      return saveHumor({ disabledStyles: [...disabled] });
    });
  });

  const newMemory = el('input', { type: 'text', maxLength: 300, placeholder: 'Misal: aku sedang menyiapkan wawancara kerja', 'aria-label': 'Memori baru' });

  const memoryRow = (m) => el('li', {},
    el('span', {}, el('span', { class: 'chip' }, CATEGORY[m.category]), ' ', m.content),
    el('button', { onclick: guard(async () => {
      const content = prompt('Ubah memori:', m.content)?.trim();
      if (!content) return;
      await api(`/memories/${m.id}`, { method: 'PATCH', body: { content } });
      await redraw();
    }) }, 'Ubah'),
    el('button', { class: 'danger', onclick: guard(async () => { await api(`/memories/${m.id}`, { method: 'DELETE' }); await redraw(); }) }, 'Hapus'));

  root.replaceChildren(
    el('h1', {}, 'Settings'),
    section('Bahasa',
      field('Nama panggilan', nickname),
      field('Bahasa target', select(config.languages.filter((l) => l.role === 'target').map((l) => [l.code, l.status === 'available' ? l.name : `${l.name} (segera)`, l.status !== 'available']), settings.targetLanguage, (v) => save({ targetLanguage: v }))),
      el('p', { class: 'muted small' }, 'Bahasa awal: Bahasa Indonesia.')),
    section('Suara',
      field('Suara LINGUORA', select(config.voices.map((v) => [v, v === 'marin' ? 'marin (suara khas LINGUORA)' : v]), settings.voice, (v) => save({ voice: v }))),
      field('Kecepatan bicara', speed),
      el('p', { class: 'muted small' }, config.demoVoice ? 'Demo memakai suara bawaan browser; pilihan suara berlaku di mode AI.' : 'Perubahan berlaku pada obrolan berikutnya.')),
    section('Koreksi', config.correctionModes.map((m) => {
      const radio = el('input', { type: 'radio', name: 'correction', checked: settings.correctionMode === m.key });
      radio.addEventListener('change', guard(() => save({ correctionMode: m.key })));
      return el('label', { class: 'check' }, radio, el('span', {}, el('b', {}, m.label), el('br'), el('span', { class: 'muted small' }, m.description)));
    })),
    section('Humor',
      field('Intensitas (0 = mati, 3 = penuh)', intensity),
      field('Frekuensi', select([['jarang', 'Jarang'], ['sesekali', 'Sesekali'], ['sering', 'Sering']], settings.humor.frequency, (v) => saveHumor({ frequency: v }))),
      toggle('Pelajari selera humorku dari reaksiku (perlu memori aktif)', settings.humor.adaptive, (v) => saveHumor({ adaptive: v })),
      el('p', { class: 'muted small' }, 'Jenis yang boleh dipakai:'),
      styleRows,
      el('button', { onclick: guard(async () => { await api('/humor', { method: 'DELETE' }); await redraw(); }) }, 'Lupakan selera humorku')),
    section('Memori & privasi',
      toggle('Aktifkan memori jangka panjang (memori, ringkasan, perkembangan, selera humor)', settings.memoryEnabled, async (v) => { await save({ memoryEnabled: v }); await redraw(); }),
      toggle('Catat perkembangan bahasa', settings.learningEnabled, (v) => save({ learningEnabled: v })),
      toggle('Tampilkan transkrip', settings.showTranscript, (v) => save({ showTranscript: v })),
      el('p', { class: 'muted small' }, 'Audio dan transkrip lengkap tidak disimpan di database. Saat memori mati, data lama tidak dipakai dan tidak bertambah, tetapi tetap ada sampai kamu hapus.'),
      memories.length ? el('ul', { class: 'list' }, memories.map(memoryRow)) : el('p', { class: 'muted' }, 'Belum ada yang diingat.'),
      el('form', { class: 'row', onsubmit: guard(async (e) => {
        e.preventDefault();
        if (!newMemory.value.trim()) return;
        await api('/memories', { method: 'POST', body: { content: newMemory.value.trim() } });
        await redraw();
      }) }, el('span', { class: 'grow' }, newMemory), el('button', { type: 'submit', disabled: !settings.memoryEnabled }, 'Tambah')),
      el('p', { class: 'row' },
        el('button', { class: 'danger', onclick: guard(async () => {
          if (!confirm('Hapus semua memori?')) return;
          await api('/memories', { method: 'DELETE' });
          await redraw();
        }) }, 'Hapus semua memori'),
        el('button', { onclick: guard(async () => {
          const data = await api('/export');
          const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
          el('a', { href: url, download: 'linguora-data.json' }).click();
          setTimeout(() => URL.revokeObjectURL(url), 1000);
        }) }, 'Unduh dataku'),
        el('button', { class: 'danger', onclick: guard(async () => {
          if (!confirm('Hapus SEMUA data kamu (memori, ringkasan, perkembangan, humor, pengaturan)?')) return;
          await api('/account/data', { method: 'DELETE' });
          location.hash = '';
          location.reload();
        }) }, 'Hapus semua dataku'),
        canSignOut() ? el('button', { onclick: guard(signOut) }, 'Keluar') : null)),
  );
}

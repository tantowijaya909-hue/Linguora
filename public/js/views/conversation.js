import { api } from '../api.js';
import { el, guard, toast } from '../dom.js';
import { uuid } from '../auth.js';
import { createAvatar } from '../avatar.js';
import { createVisualizer } from '../voice/visualizer.js';
import { createRealtimeVoice } from '../voice/realtime.js';
import { createDemoVoice } from '../voice/demo.js';

const STATUS = { idle: 'Siap kalau kamu siap.', connecting: 'Menyambungkan…', reconnecting: 'Koneksi putus, menyambung ulang…', listening: 'Mendengarkan…', thinking: 'Berpikir dengan wajah datar…', speaking: 'Berbicara' };

export async function conversationView(root, config) {
  let settings = await api('/settings');
  let voice = null, sessionId = null, muted = false, lastStyle = null;
  const turns = [];
  const bubbles = new Map();

  const avatar = createAvatar();
  const canvas = el('canvas', { class: 'viz', 'aria-hidden': 'true' });
  const viz = createVisualizer(canvas);
  const status = el('div', { class: 'status', role: 'status' }, STATUS.idle);
  const log = el('div', { class: 'log', 'aria-live': 'polite' });
  const logCard = el('section', { class: 'card', hidden: true }, log);
  const feedback = el('div', { class: 'row center', hidden: true });
  const proposals = el('div', {});
  const input = el('input', { type: 'text', placeholder: 'Atau ketik di sini…', maxLength: 1000, 'aria-label': 'Ketik pesan' });

  const startBtn = el('button', { class: 'primary', onclick: guard(start) }, '🎙 Mulai ngobrol');
  const muteBtn = el('button', { disabled: true, 'aria-pressed': 'false', onclick: () => {
    muted = !muted;
    voice.setMuted(muted);
    muteBtn.setAttribute('aria-pressed', String(muted));
    muteBtn.textContent = muted ? 'Mikrofon mati' : 'Matikan mikrofon';
  } }, 'Matikan mikrofon');
  const cutBtn = el('button', { disabled: true, onclick: () => voice?.interrupt() }, 'Potong');
  const endBtn = el('button', { class: 'danger', disabled: true, onclick: guard(end) }, 'Akhiri');
  const sendBtn = el('button', { type: 'submit', disabled: true }, 'Kirim');

  const transcriptBtn = el('button', { 'aria-pressed': String(settings.showTranscript), onclick: guard(async () => {
    settings = await api('/settings', { method: 'PUT', body: { showTranscript: !settings.showTranscript } });
    transcriptBtn.setAttribute('aria-pressed', String(settings.showTranscript));
    logCard.hidden = !settings.showTranscript || !log.childElementCount;
  }) }, 'Transkrip');

  const humorSelect = el('select', { 'aria-label': 'Intensitas humor', onchange: guard(async () => {
    settings = await api('/settings', { method: 'PUT', body: { humor: { ...settings.humor, intensity: Number(humorSelect.value) } } });
    toast('Humor diperbarui. Berlaku mulai balasan berikutnya.');
  }) }, ['Humor mati', 'Humor kalem', 'Humor sedang', 'Humor penuh'].map((t, i) => el('option', { value: i, selected: i === settings.humor.intensity }, t)));

  const langSelect = config.demoVoice ? el('select', { 'aria-label': 'Bahasa mikrofon (demo)', onchange: () => voice?.setLanguage?.(langSelect.value) },
    el('option', { value: 'id' }, 'Mic: Indonesia'), el('option', { value: settings.targetLanguage }, 'Mic: English')) : null;

  function setState(state) {
    status.textContent = STATUS[state] ?? state;
    avatar.setState(state);
    viz.setState(state);
  }

  function bubble(role, id) {
    if (!bubbles.has(id)) {
      const node = el('div', { class: `msg ${role} pending` }, '…');
      bubbles.set(id, node);
      log.append(node);
    }
    logCard.hidden = !settings.showTranscript;
    return bubbles.get(id);
  }

  const on = {
    state: setState,
    ended: () => end().catch((e) => toast(e.message)),
    error: toast,
    stream: (name, stream) => viz.attach(name, stream),
    delta: (id, text) => {
      const node = bubble('assistant', id);
      if (node.classList.contains('pending')) { node.textContent = ''; node.classList.remove('pending'); }
      node.textContent += text;
      log.scrollTop = log.scrollHeight;
    },
    transcript: (role, text, id) => {
      const node = bubble(role, id);
      if (text === null) return;
      if (!text) { node.remove(); return; }
      node.textContent = text;
      node.classList.remove('pending');
      turns.push({ role, text: text.slice(0, 2000) });
      if (role === 'user') feedback.hidden = true;
      log.scrollTop = log.scrollHeight;
    },
    humor: (style) => {
      lastStyle = style;
      avatar.amuse();
      const rate = (kind) => guard(async () => {
        feedback.hidden = true;
        await api('/humor/feedback', { method: 'POST', body: { sessionId, style: lastStyle, kind } });
        toast(kind === 'like' ? 'Dicatat di buku penelitian.' : 'Oke, yang begitu dikurangi.');
      });
      feedback.replaceChildren(el('span', { class: 'muted small' }, 'Candaan barusan:'),
        el('button', { onclick: rate('like') }, '😄 Suka'), el('button', { onclick: rate('dislike') }, '😐 Kurang'));
      feedback.hidden = false;
    },
    memoryProposal: ({ content, category }) => {
      const card = el('section', { class: 'card' },
        el('p', {}, 'Boleh aku ingat ini? ', el('b', {}, content)),
        el('div', { class: 'row' },
          el('button', { class: 'primary', onclick: guard(async () => {
            await api('/memories', { method: 'POST', body: { content, category } });
            card.remove();
            toast('Tersimpan. Bisa dihapus kapan saja di Settings.');
          }) }, 'Boleh'),
          el('button', { onclick: () => card.remove() }, 'Jangan')));
      if (settings.memoryEnabled) proposals.append(card);
    },
  };

  function setActive(active) {
    startBtn.hidden = active;
    for (const b of [muteBtn, cutBtn, endBtn, sendBtn]) b.disabled = !active;
  }

  async function start() {
    startBtn.disabled = true;
    try {
      settings = await api('/settings');
      sessionId = uuid();
      turns.length = 0;
      bubbles.clear();
      log.replaceChildren();
      proposals.replaceChildren();
      muted = false;
      muteBtn.textContent = 'Matikan mikrofon';
      muteBtn.setAttribute('aria-pressed', 'false');
      const speechTags = Object.fromEntries(config.languages.map((l) => [l.code, l.speechTag]));
      voice = config.demoVoice ? createDemoVoice({ sessionId, settings, speechTags, on }) : createRealtimeVoice({ sessionId, on });
      viz.start();
      setActive(true);
      await voice.start();
    } catch (err) {
      voice?.stop();
      voice = null;
      viz.release();
      setActive(false);
      setState('idle');
      throw err.name === 'NotAllowedError' ? new Error('Izin mikrofon ditolak. Aktifkan di pengaturan browser.') : err;
    } finally { startBtn.disabled = false; }
  }

  function release() {
    voice?.stop();
    voice = null;
    viz.release();
    setActive(false);
    setState('idle');
    feedback.hidden = true;
  }

  async function end() {
    if (!voice) return;
    release();
    const result = await api('/conversations/end', { method: 'POST', body: { sessionId, turns: turns.slice(-200) } });
    if (result.saved) toast('Ringkasan obrolan disimpan.');
    for (const c of result.memoryCandidates) on.memoryProposal(c);
  }

  root.replaceChildren(
    el('div', { class: 'stage' }, avatar.node, status, canvas),
    el('div', { class: 'row center' }, startBtn, muteBtn, cutBtn, endBtn),
    feedback,
    proposals,
    logCard,
    el('form', { class: 'row', onsubmit: guard(async (e) => {
      e.preventDefault();
      const text = input.value.trim();
      if (!text || !voice) return;
      voice.sendText(text);
      input.value = '';
    }) }, el('span', { class: 'grow' }, input), sendBtn),
    el('div', { class: 'row center card' }, transcriptBtn, el('span', {}, humorSelect), langSelect && el('span', {}, langSelect)),
    config.demoVoice ? el('p', { class: 'muted small center' }, 'Demo: di Chrome/Edge, pengenalan suara bawaan browser dapat mengirim audio ke server pembuat browser.') : null,
  );
  viz.start();

  // Cleanup when the user navigates away: stop the mic and save the conversation.
  return () => { if (voice) end().catch(() => {}); else viz.release(); };
}

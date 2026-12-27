// Getting acquainted: three short, skippable chat steps. No test, no form.
import { api } from './api.js';
import { el, guard } from './dom.js';
import { createAvatar } from './avatar.js';

export function onboarding(root) {
  return new Promise((resolve) => {
    const avatar = createAvatar();
    const log = el('div', { class: 'log' });
    const controls = el('div', { class: 'row center' });
    const say = (text) => { log.append(el('div', { class: 'msg assistant' }, text)); avatar.amuse(); };
    const reply = (text) => log.append(el('div', { class: 'msg user' }, text));
    const choices = (list) => controls.replaceChildren(...list.map(([label, fn, cls]) => el('button', { class: cls ?? '', onclick: guard(async () => { reply(label); await fn(); }) }, label)));
    const data = { nickname: '' };

    function askName() {
      say('Halo. Aku LINGUORA, AI yang hobinya ngobrol. Wajahku memang begini, tenang saja, aku senang.');
      say('Enaknya aku panggil kamu apa?');
      const input = el('input', { type: 'text', maxLength: 40, placeholder: 'Nama panggilan', 'aria-label': 'Nama panggilan', autocomplete: 'nickname' });
      controls.replaceChildren(el('form', { class: 'row grow', onsubmit: (e) => {
        e.preventDefault();
        data.nickname = input.value.trim();
        reply(data.nickname || 'Rahasia dulu');
        askLevel();
      } }, el('span', { class: 'grow' }, input), el('button', { class: 'primary', type: 'submit' }, 'Kirim')));
    }

    function askLevel() {
      say(`${data.nickname ? `Salam kenal, ${data.nickname}.` : 'Misterius. Aku suka.'} Kalau Bahasa Inggris, hubungan kalian bagaimana?`);
      const pick = (startingHint) => () => { data.startingHint = startingHint; askMemory(); };
      choices([['Baru pendekatan', pick('baru')], ['Kenal sedikit', pick('sedikit')], ['Lumayan akrab', pick('lumayan')], ['Lewati', pick(undefined)]]);
    }

    function askMemory() {
      say('Satu lagi. Boleh aku mengingat ringkasan obrolan, perkembangan bahasamu, dan selera humormu? Hal pribadi tetap aku tanyakan dulu satu-satu. Semuanya bisa kamu lihat dan hapus.');
      const finish = (memoryEnabled) => async () => {
        await api('/settings', { method: 'PUT', body: { memoryEnabled } });
        await api('/onboarding', { method: 'POST', body: data });
        resolve();
      };
      choices([['Boleh, ingat ya', finish(true), 'primary'], ['Jangan dulu', finish(false)]]);
    }

    root.replaceChildren(el('div', { class: 'stage' }, avatar.node), el('section', { class: 'card' }, log), controls);
    askName();
  });
}

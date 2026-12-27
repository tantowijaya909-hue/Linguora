// DEMO MODE voice: browser speech recognition + speech synthesis + scripted server replies. Not AI.
import { api } from '../api.js';
import { uuid } from '../auth.js';

export function createDemoVoice({ sessionId, settings, speechTags, on }) {
  const Recognition = window.SpeechRecognition ?? window.webkitSpeechRecognition;
  let recognition, mic, active = false, muted = false, speaking = false, lastStyle = null, utterance, turn = 0;
  let lang = speechTags.id;

  function listen() {
    if (!active || muted || speaking || !recognition) return;
    try { recognition.start(); on.state('listening'); } catch { /* already running */ }
  }

  function speak(text) {
    on.transcript('assistant', text, uuid());
    if (!('speechSynthesis' in window)) { on.state('listening'); return; }
    speechSynthesis.cancel();
    recognition?.abort(); // avoid transcribing our own voice
    speaking = true;
    utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    utterance.rate = settings.speed;
    const current = utterance;
    const done = () => { if (current !== utterance) return; speaking = false; on.state(active ? 'listening' : 'idle'); listen(); };
    utterance.onend = done;
    utterance.onerror = done;
    on.state('speaking');
    speechSynthesis.speak(utterance);
  }

  async function userSaid(text) {
    on.transcript('user', text, uuid());
    on.state('thinking');
    const mine = ++turn;
    try {
      const out = await api('/turn', { method: 'POST', body: { sessionId, text: text.slice(0, 2000), lastHumorStyle: lastStyle } });
      if (!active || mine !== turn) return;
      lastStyle = out.reply.style;
      if (lastStyle) on.humor(lastStyle);
      speak(out.reply.text);
    } catch (err) { on.error(err.message); on.state('listening'); }
  }

  return {
    supportsSpeech: Boolean(Recognition),
    setLanguage(code) { lang = speechTags[code]; if (recognition) { recognition.lang = lang; recognition.abort(); } },
    async start() {
      active = true;
      try {
        mic = await navigator.mediaDevices.getUserMedia({ audio: true });
        on.stream('mic', mic);
      } catch { on.error('Mikrofon tidak tersedia. Kamu tetap bisa mengetik.'); }
      if (Recognition && mic) {
        recognition = new Recognition();
        recognition.lang = lang;
        recognition.onresult = (e) => userSaid(e.results[e.results.length - 1][0].transcript);
        recognition.onerror = (e) => {
          if (['not-allowed', 'service-not-allowed', 'network', 'audio-capture'].includes(e.error)) {
            recognition = null;
            on.error('Pengenalan suara browser tidak bisa dipakai. Ketik saja.');
          }
        };
        recognition.onend = () => setTimeout(listen, 300);
      } else if (!Recognition) on.error('Browser ini tidak punya pengenalan suara. Ketik saja.');
      const { text } = await api('/demo/greeting');
      if (active) speak(text);
    },
    stop() {
      active = false;
      utterance = null;
      speaking = false;
      window.speechSynthesis?.cancel();
      recognition?.abort();
      recognition = null;
      mic?.getTracks().forEach((t) => t.stop());
    },
    setMuted(value) {
      muted = value;
      mic?.getAudioTracks().forEach((t) => { t.enabled = !muted; });
      if (muted) recognition?.abort(); else listen();
    },
    interrupt() {
      turn += 1;
      utterance = null;
      speaking = false;
      window.speechSynthesis?.cancel();
      on.state('listening');
      listen();
    },
    sendText(text) { this.interrupt(); userSaid(text); },
  };
}

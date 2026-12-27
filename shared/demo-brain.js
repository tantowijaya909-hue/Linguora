// Scripted stand-in for the AI in DEMO MODE. Not a language model.
import { detectErrors } from './corrections.js';
import { humorPlan, detectSignals } from './humor.js';
import { isCrisis, isSeriousIdentityQuestion, CRISIS_REPLY, IDENTITY_REPLY } from './safety.js';
import { analyzeUtterance } from './learning.js';

const JOKES = {
  deadpan: 'Informasi ini kucatat dengan wajah paling serius yang kupunya. Yaitu wajah ini.',
  teasing: 'Menarik. Catatan penelitianku bilang kamu jelas tipe yang bilang "lima menit lagi" tiga kali.',
  sarcasm: 'Wah, hari yang sangat tenang dan tanpa drama sama sekali, tentu saja.',
  absurd: 'Kalau nasi goreng bisa bicara Inggris, menurutku aksennya Australia. Jangan tanya kenapa.',
  wordplay: 'Kamu lagi belajar "tenses"? Pantas agak "tense".',
  situational: 'Plot twist yang tidak diduga oleh siapa pun, terutama aku.',
  self: 'Aku juga begitu. Maksudku, aku akan begitu, kalau aku punya badan.',
};
const TOPICS = [
  { re: /\b(makan|food|eat|lapar|hungry|masak|cook)\b/i, id: 'Soal makanan, ini penting. Apa yang terakhir kamu makan?', en: 'This is important research. What did you eat last?' },
  { re: /\b(kerja|work|kantor|office|sekolah|school|kuliah|tugas)\b/i, id: 'Bagian mana yang paling menguras tenaga?', en: 'Which part takes the most energy?' },
  { re: /\b(film|movie|anime|music|musik|lagu|game)\b/i, id: 'Aku punya pendapat soal ini, tapi kamu duluan: favoritmu apa?', en: 'I have opinions, but you first: what is your favourite?' },
  { re: /\b(tidur|sleep|begadang|ngantuk|tired|capek)\b/i, id: 'Jam berapa kamu tidur tadi malam? Jawab jujur.', en: 'What time did you sleep last night? Be honest.' },
];
const DEFAULTS = [
  { id: 'Hmm, lanjut. Apa yang terjadi setelah itu?', en: 'Go on. What happened next?' },
  { id: 'Aku penasaran: kenapa menurutmu begitu?', en: 'I am curious: why do you think so?' },
  { id: 'Aku agak tidak setuju, tapi aku bisa diyakinkan. Coba.', en: 'I slightly disagree, but convince me.' },
];

export function demoGreeting(settings) {
  return settings.nickname
    ? `Halo lagi, ${settings.nickname}. Aku sudah menunggu dengan sangat sabar, kurang lebih nol detik. Lagi ngapain?`
    : 'Halo, aku LINGUORA. Aku AI yang suka ngobrol dan pura-pura serius. Enaknya aku panggil kamu apa?';
}

export function demoReply({ text, settings, learning, humor, turn = 0 }) {
  if (isCrisis(text)) return { text: CRISIS_REPLY, style: null };
  if (isSeriousIdentityQuestion(text)) return { text: IDENTITY_REPLY, style: null };
  const signals = detectSignals(text);
  if (signals.negative) return { text: 'Oke, aku rem dulu bercandanya. Maaf kalau tadi tidak pas. Mau lanjut cerita?', style: null };
  if (signals.distress) return { text: 'Kedengarannya berat. Aku dengerin. Mau cerita apa yang paling mengganjal?', style: null };

  const a = analyzeUtterance(text, settings.targetLanguage);
  const english = settings.targetLanguage === 'en' && !a.confused && (a.ratio > 0.5 || learning.targetRatio >= 0.5);
  const out = [];
  const [err] = detectErrors(text);
  if (err) {
    if (settings.correctionMode === 'natural') out.push(`Oh, "${err.suggestion}". Noted.`);
    else if (settings.correctionMode === 'balanced') out.push(`Kecil saja: lebih pas "${err.suggestion}".`);
    else out.push(`Koreksi: "${err.suggestion}", bukan "${err.original}". ${err.label}. Coba ucapkan sekali lagi.`);
  }
  const plan = humorPlan(humor, settings.humor);
  const gap = { jarang: 5, sesekali: 3, sering: 2 }[plan.frequency];
  let style = null;
  if (plan.active && turn % gap === 0 && !err) {
    style = plan.favored[Math.floor(turn / gap) % plan.favored.length];
    out.push(JOKES[style]);
  }
  if (!(err && settings.correctionMode === 'intensive')) {
    const topic = TOPICS.find((t) => t.re.test(text)) ?? DEFAULTS[turn % DEFAULTS.length];
    if (a.confused) out.push('Santai, kita pakai Bahasa Indonesia dulu.');
    out.push(english ? topic.en : topic.id);
    if (!english && learning.targetRatio >= 0.2) out.push(`Dalam bahasa Inggris: "${topic.en}"`);
  }
  return { text: out.join(' '), style };
}

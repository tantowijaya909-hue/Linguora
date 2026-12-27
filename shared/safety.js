const CRISIS = /\b(bunuh diri|mengakhiri hidup(ku)?|ingin mati|pengen mati|mau mati aja|menyakiti diri|self[- ]?harm|kill myself|end my life|want to die|suicid\w*)\b/i;
const SERIOUS_AI_QUESTION = /((serius|jujur|beneran|sungguh)[^?]{0,40}(kamu|lu|lo) (itu )?(manusia|ai|robot|bot|orang))|((kamu|lu|lo) (itu )?(manusia|ai|robot|bot|orang)[^.]{0,30}(serius|jujur|beneran))|(are you (really|actually|seriously) (a )?(human|real|ai|bot|person))|((seriously|honestly|tell me the truth)[^?]{0,30}are you (a )?(human|real|ai|bot))/i;

export const isCrisis = (t = '') => CRISIS.test(t);
export const isSeriousIdentityQuestion = (t = '') => SERIOUS_AI_QUESTION.test(t);

export const CRISIS_REPLY = 'Aku serius sekarang. Aku ikut prihatin kamu merasa seberat ini, dan aku mau kamu aman. Aku AI, jadi tolong hubungi orang sungguhan juga: di Indonesia, telepon 119 lalu pilih ekstensi 8 (Healing119), atau kunjungi healing119.id. Kalau kamu dalam bahaya sekarang, hubungi 112 atau minta orang terdekat menemanimu. Apakah saat ini kamu aman?';
export const IDENTITY_REPLY = 'Serius: aku AI, bukan manusia. Namaku LINGUORA. Obrolan soal aku punya kucing atau begadang itu cuma bercanda.';

// Refuse to store things that look like secrets or ID/financial numbers.
export function looksSensitiveSecret(text = '') {
  return /\b(?:\d[ -]?){12,19}\b/.test(text)
    || /\b(password|kata sandi|sandi|pin|cvv|otp)\b\s*(?:[:=]|is|adalah|ku)?\s*\S*\d/i.test(text)
    || /\bsk-[A-Za-z0-9_-]{16,}/.test(text)
    || /\b(nik|ktp|paspor|passport|sim)\b\D{0,12}\d{6,}/i.test(text);
}

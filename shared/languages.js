// Language packs. To add a language: add an entry, set status 'available',
// and provide `markers` (common words) or `script` (Unicode range) for detection.
export const LANGUAGES = {
  id: {
    code: 'id', name: 'Bahasa Indonesia', speechTag: 'id-ID', status: 'available', role: 'base',
    markers: ['aku','saya','kamu','yang','dan','di','ke','dari','itu','ini','tidak','nggak','gak','enggak','ga','sudah','udah','belum','lagi','banget','apa','gimana','bagaimana','kenapa','mau','bisa','juga','sama','kalau','kalo','tapi','dengan','untuk','pada','ada','jadi','aja','saja','sih','dong','deh','kok','terus','karena','soalnya','kemarin','besok','hari','suka','pengen','ingin','iya','ya','halo','makasih','capek','kerja','makan','pergi','sekolah','kuliah','tadi','nanti','sekarang','maksudnya','artinya','bahasa','serius','lucu'],
  },
  en: {
    code: 'en', name: 'English', speechTag: 'en-US', status: 'available', role: 'target',
    markers: ['i','you','the','a','an','and','is','are','am','was','were','to','of','in','on','my','your','it','that','this','do','does','did','not','have','has','had','will','would','can','could','what','how','why','when','where','because','but','with','for','so','like','go','went','want','just','really','think','know','today','yesterday','tomorrow','yes','no','hello','hi','thanks','good','bad','work','school','food','he','she','they','we','me','more','very','agree','there','been','some','any'],
  },
  tr: {
    code: 'tr', name: 'Türkçe', speechTag: 'tr-TR', status: 'planned', role: 'target',
    markers: ['ben','sen','bir','ve','bu','için','değil','çok','ne','nasıl','evet','hayır','merhaba','teşekkürler'],
  },
  ja: { code: 'ja', name: '日本語', speechTag: 'ja-JP', status: 'planned', role: 'target', script: /[\u3040-\u30ff]/ },
  zh: { code: 'zh', name: '中文 (普通话)', speechTag: 'zh-CN', status: 'planned', role: 'target', script: /[\u4e00-\u9fff]/ },
};

export const BASE_LANGUAGE = 'id';
export const TARGET_CODES = Object.values(LANGUAGES).filter((l) => l.role === 'target').map((l) => l.code);
export const AVAILABLE_TARGETS = TARGET_CODES.filter((c) => LANGUAGES[c].status === 'available');

export function tokenize(text = '') {
  return String(text).toLowerCase().match(/[\p{L}\p{N}']+/gu) ?? [];
}

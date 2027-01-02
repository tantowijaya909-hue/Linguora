import type { AnalysisResult, LanguageCode, LinguisticInput, LinguisticObservation } from "@/types/domain";

const MAX_SENTENCE_WORDS = 30;
const MIN_REPEATS = 4;

const stopwords: Record<LanguageCode, Set<string>> = {
  en: new Set("that this with have from they them their there then than were been being will would could should your what when where which while about because also very into just some more most other".split(" ")),
  id: new Set("yang dengan untuk dari pada dalam adalah akan sudah telah juga karena tetapi serta atau mereka kami kita saya kamu dia tidak bisa dapat para oleh agar maka saat seperti sangat lebih".split(" ")),
};

export function getWords(text: string): string[] {
  return text.match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu) ?? [];
}

export function getSentences(text: string): string[] {
  // Titik hanya mengakhiri kalimat jika diikuti spasi; i.e. dan e.g. dilewati.
  return text
    .split(/(?<=[.!?])(?<!\b(?:i\.e|e\.g)\.)\s+|\n+/iu)
    .map((s) => s.trim())
    .filter((s) => getWords(s).length > 0);
}

/** Baseline rule-based: hanya pola permukaan yang mudah dijelaskan. */
export async function analyzeLinguisticInput(input: LinguisticInput): Promise<AnalysisResult> {
  const text = input.text.trim();
  const observations: LinguisticObservation[] = [];
  const add = (dimension: LinguisticObservation["dimension"], label: string, explanation: string) =>
    observations.push({
      id: `obs-${observations.length + 1}`,
      dimension,
      label,
      explanation,
      method: "rule-based",
      confidence: 0.6,
    });

  for (const sentence of getSentences(text)) {
    const excerpt = sentence.length > 60 ? `${sentence.slice(0, 60)}...` : sentence;
    const length = getWords(sentence).length;
    if (length > MAX_SENTENCE_WORDS) {
      add("syntactic", "Kalimat panjang", `"${excerpt}" berisi ${length} kata. Coba pecah menjadi dua kalimat.`);
    }
    if (/^["'“(]?\p{Ll}/u.test(sentence)) {
      add("syntactic", "Huruf awal kalimat", `"${excerpt}" diawali huruf kecil.`);
    }
  }

  const doubled = text.match(/(?<![\p{L}-])(\p{L}+)[ \t]+\1(?![\p{L}-])/iu);
  if (doubled) add("lexical", "Kata ganda", `"${doubled[0]}" tertulis dua kali berturut-turut.`);

  if (input.language === "en" && /(?<![\p{L}.'’-])i(?![\p{L}.-])/u.test(text)) {
    add("morphological", "Kata ganti I", 'Dalam bahasa Inggris, kata ganti "I" selalu ditulis kapital.');
  }

  const counts = new Map<string, number>();
  for (const word of getWords(text.toLowerCase())) {
    if (word.length > 3 && !stopwords[input.language].has(word)) counts.set(word, (counts.get(word) ?? 0) + 1);
  }
  for (const [word, count] of counts) {
    if (count >= MIN_REPEATS) {
      add("lexical", "Kata sering diulang", `"${word}" muncul ${count} kali. Pertimbangkan sinonim atau kata ganti.`);
    }
  }

  return {
    input,
    observations,
    limitations: text
      ? [
          "Hanya pola sederhana yang diperiksa, belum tata bahasa atau makna.",
          "Hasil kosong bukan berarti teks bebas dari kesalahan.",
        ]
      : ["Tidak ada teks untuk dianalisis."],
    analyzedAt: new Date().toISOString(),
  };
}

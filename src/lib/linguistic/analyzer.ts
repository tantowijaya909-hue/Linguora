import type { AnalysisResult, LinguisticInput } from "@/types/domain";

/**
 * Minimal, explainable baseline. This is deliberately not presented as a
 * comprehensive linguistic parser. Add dimension-specific analyzers behind
 * this stable asynchronous contract.
 */
export async function analyzeLinguisticInput(
  input: LinguisticInput,
): Promise<AnalysisResult> {
  const normalized = input.text.trim();

  return {
    input,
    observations: [],
    limitations: normalized
      ? [
          "Analisis rule-based untuk dimensi linguistik belum diaktifkan.",
          "Hasil kosong bukan berarti teks bebas dari kesalahan.",
        ]
      : ["Tidak ada teks untuk dianalisis."],
    analyzedAt: new Date().toISOString(),
  };
}

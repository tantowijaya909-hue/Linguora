import { describe, expect, it } from "vitest";
import { grade } from "./grade";
import { passages } from "./passages";

describe("Reading Lab", () => {
  it("setiap soal punya kunci yang sah dan id teks unik", () => {
    expect(new Set(passages.map((p) => p.id)).size).toBe(passages.length);
    for (const q of passages.flatMap((p) => p.questions)) expect(q.options[q.answer]).toBeDefined();
  });

  it("menghitung skor", () => {
    const passage = passages[0];
    const keys = passage.questions.map((q) => q.answer);
    expect(grade(passage, keys).score).toBe(3);
    expect(grade(passage, [-1, -1, -1]).score).toBe(0);
  });
});

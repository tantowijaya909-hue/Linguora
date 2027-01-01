import { describe, expect, it } from "vitest";
import { analyzeLinguisticInput } from "./analyzer";

describe("analyzeLinguisticInput", () => {
  it("returns an explicit limitation for the baseline analyzer", async () => {
    const result = await analyzeLinguisticInput({
      text: "Language learning takes time.",
      language: "en",
    });

    expect(result.observations).toEqual([]);
    expect(result.limitations.length).toBeGreaterThan(0);
    expect(result.input.language).toBe("en");
  });
});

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

describe("aturan dasar", () => {
  const labels = async (text: string, language: "en" | "id" = "en") =>
    (await analyzeLinguisticInput({ text, language })).observations.map((o) => o.label);

  it("menandai huruf kecil, kata ganda, dan i", async () => {
    expect(await labels("yesterday i went to the the market.")).toEqual([
      "Huruf awal kalimat",
      "Kata ganda",
      "Kata ganti I",
    ]);
  });

  it("menandai kalimat panjang dan pengulangan", async () => {
    expect(await labels(`Saya ${"pergi ".repeat(1)}${"ke pasar lalu ".repeat(11)}pulang.`, "id")).toEqual([
      "Kalimat panjang",
      "Kata sering diulang",
      "Kata sering diulang",
    ]);
  });

  it("tidak menandai kata ulang bertanda hubung atau i.e.", async () => {
    expect(await labels("Anak-anak bermain.", "id")).toEqual([]);
    expect(await labels("Fruit, i.e. apples, is good.")).toEqual([]);
  });
});

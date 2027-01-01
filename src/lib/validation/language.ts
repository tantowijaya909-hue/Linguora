import { z } from "zod";

export const languageCodeSchema = z.enum(["en", "id"]);

export const languagePreferenceSchema = z.object({
  primaryLanguage: languageCodeSchema,
  secondaryLanguage: languageCodeSchema.optional(),
}).refine(
  (value) => value.primaryLanguage !== value.secondaryLanguage,
  { message: "Primary and secondary language must be different." },
);

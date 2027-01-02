import { describe, expect, it } from "vitest";
import { credentialsSchema } from "./schema";

describe("credentialsSchema", () => {
  it("menerima email dan kata sandi yang sah", () => {
    expect(credentialsSchema.safeParse({ email: " a@b.co ", password: "12345678" }).success).toBe(true);
  });

  it("menolak email salah dan kata sandi pendek", () => {
    expect(credentialsSchema.safeParse({ email: "abc", password: "12345678" }).success).toBe(false);
    expect(credentialsSchema.safeParse({ email: "a@b.co", password: "123" }).success).toBe(false);
  });
});

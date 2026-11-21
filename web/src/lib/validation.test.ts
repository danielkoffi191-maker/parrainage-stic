import { describe, it, expect } from "vitest";
import { signatureValide } from "./validation";

describe("signatureValide", () => {
  it("accepte 8 caractères avec lettres et chiffres", () => {
    expect(signatureValide("Signature1")).toBe(true);
  });
  it("refuse moins de 8 caractères", () => {
    expect(signatureValide("Sign1")).toBe(false);
  });
  it("refuse sans chiffre", () => {
    expect(signatureValide("abcdefgh")).toBe(false);
  });
  it("refuse sans lettre", () => {
    expect(signatureValide("12345678")).toBe(false);
  });
});
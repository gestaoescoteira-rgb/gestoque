import { describe, expect, it } from "vitest";
import { isOrdinaryProfile, ORDINARY_PROFILES } from "./ordinary-profiles";

describe("DEC-F1-004 ordinary profiles", () => {
  it("contains exactly the six approved profiles", () => {
    expect(Object.values(ORDINARY_PROFILES)).toEqual([
      "Solicitante",
      "Chefe de Seção",
      "Responsável pelo Estoque",
      "Responsável Financeiro",
      "Administração do Grupo",
      "Administrador do Tenant",
    ]);
    expect(Object.keys(ORDINARY_PROFILES).every(isOrdinaryProfile)).toBe(true);
  });

  it("rejects exceptional regimes, capabilities and unknown values", () => {
    for (const value of [
      "root",
      "break_glass",
      "responsavel_comercial",
      "auditor",
      "responsavel_associado",
      "__proto__",
      "constructor",
      "",
      null,
      1,
    ]) {
      expect(isOrdinaryProfile(value)).toBe(false);
    }
  });
});

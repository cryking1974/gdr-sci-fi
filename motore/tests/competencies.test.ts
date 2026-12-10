import { describe, expect, it } from "vitest";
import { COMPETENCY_CATALOG, getSuggestedCompetencies, type Attributes } from "../src/index.js";

const balanced: Attributes = {
  forza: 12, destrezza: 12, costituzione: 12,
  intelligenza: 12, saggezza: 12, carisma: 12
};

describe("suggerimenti competenze", () => {
  it("contiene le 22 voci della base v0.1", () => {
    expect(COMPETENCY_CATALOG).toHaveLength(22);
  });

  it("suggerisce i due attributi più alti nell'ordine corretto", () => {
    const result = getSuggestedCompetencies({ ...balanced, destrezza: 17, intelligenza: 16 });
    expect(new Set(result.map((entry) => entry.governingAttribute))).toEqual(new Set(["destrezza", "intelligenza"]));
    expect(result[0]?.governingAttribute).toBe("destrezza");
  });

  it("include tutti gli attributi in parità al secondo posto", () => {
    const result = getSuggestedCompetencies({ ...balanced, destrezza: 17, intelligenza: 16, saggezza: 16 });
    expect(new Set(result.map((entry) => entry.governingAttribute))).toEqual(new Set(["destrezza", "intelligenza", "saggezza"]));
  });

  it("con attributi tutti uguali propone l'intero catalogo", () => {
    expect(getSuggestedCompetencies(balanced)).toHaveLength(22);
  });
});

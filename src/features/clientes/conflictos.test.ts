import { describe, expect, it } from "vitest";
import { puedenSerLosMismos } from "./conflictos";

describe("conflicto de intereses", () => {
  it.each([
    ["Elena Prieto Sanz", "Elena Prieto"],
    ["PRIETO SANZ, Elena", "Elena Prieto Sanz"],
    ["Óscar Núñez", "oscar nunez peña"],
    ["Talleres Quimera SL", "Talleres Quimera, S.L."],
    ["Inventada SA", "inventada"],
  ])("«%s» y «%s» pueden ser los mismos", (uno, otro) => {
    expect(puedenSerLosMismos(uno, otro)).toBe(true);
    expect(puedenSerLosMismos(otro, uno)).toBe(true);
  });

  it.each([
    ["Elena Prieto Sanz", "Elena"],
    ["Elena Prieto Sanz", "Elena Prieto Gil"],
    ["Talleres Quimera SL", "Talleres Fantasía SL"],
    ["Elena Prieto", "SL"],
    ["Elena Prieto", ""],
    ["Ana Ruiz", "Mariana Ruiz"],
  ])("«%s» y «%s», no", (uno, otro) => {
    expect(puedenSerLosMismos(uno, otro)).toBe(false);
  });
});

import {
  extractExerciseDate,
  extractGrossProceeds,
  normalizeExerciseDate,
  parseRsuStatement
} from "../pdfStatementParser";

describe("pdfStatementParser", () => {
  const sampleText = `
    Some heading text
    Gross Proceeds Net Shares Net Cash $5,648.05
    More statement text
    Exercise Date Tax Treatment 01/20/25
  `;

  it("extracts gross proceeds and removes commas", () => {
    expect(extractGrossProceeds(sampleText)).toBe("5648.05");
  });

  it("extracts the exercise date token", () => {
    expect(extractExerciseDate(sampleText)).toBe("01/20/25");
  });

  it("normalizes a two-digit exercise date to ISO format", () => {
    expect(normalizeExerciseDate("01/20/25")).toBe("2025-01-20");
  });

  it("parses and adjusts a statement date that falls on a weekend or holiday", () => {
    const result = parseRsuStatement(`
      Gross Proceeds Net Shares Net Cash $5,648.05
      Exercise Date Tax Treatment 04/20/25
    `);

    expect(result.grossProceeds).toBe("5648.05");
    expect(result.exerciseDate).toBe("2025-04-20");
    expect(result.adjustedDate).toBe("2025-04-16");
    expect(result.dateWarning).toContain("Using previous valid date");
  });

  it("returns empty values when the statement text does not match", () => {
    const result = parseRsuStatement("No statement fields here");

    expect(result.grossProceeds).toBe("");
    expect(result.exerciseDate).toBe("");
    expect(result.adjustedDate).toBe("");
    expect(result.dateWarning).toBeNull();
  });
});

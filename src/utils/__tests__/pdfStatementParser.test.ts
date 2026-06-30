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

  const schwabMultiEventText = `
    Lapse Summary
    Exercise Date Transaction Share Amount Shares Sold Shares Withheld Total Share Cost Gross Proceeds Total Fees & Commissions Net Shares Net Cash Net Value Net Proceeds 06/20/26 312 0.0000 0.0000 $0.00 $6,324.24 -- 312.0000 $0.00 $6,324.24 $6,324.24

    Lapse Detail - RSU
    Gross Proceeds Net Shares Net Cash $1,520.25 75.0000 $0.00
    Award Date Award ID Award Price 04/09/25 200965617 $0.0000
    Transaction Share Amount Shares Sold Shares Withheld 75 0.0000 0.0000
    Net Value Net Proceeds $1,520.25 $1,520.25
    Exercise Date Tax Treatment 06/20/26 Withhold Total Share Cost Total Fees & Commissions $0.00 --

    Lapse Detail - RSU
    Gross Proceeds Net Shares Net Cash $4,803.99 237.0000 $0.00
    Award Date Award ID Award Price 04/07/26 200972360 $0.0000
    Transaction Share Amount Shares Sold Shares Withheld 237 0.0000 0.0000
    Net Value Net Proceeds $4,803.99 $4,803.99
    Exercise Date Tax Treatment 06/20/26 Withhold Total Share Cost Total Fees & Commissions $0.00 --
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
    expect(result.vestEvents).toHaveLength(1);
  });

  it("sums multiple vest events and uses the first event date", () => {
    const result = parseRsuStatement(schwabMultiEventText);

    expect(result.grossProceeds).toBe("6324.24");
    expect(result.exerciseDate).toBe("2026-06-20");
    expect(result.adjustedDate).toBe("2026-06-19");
    expect(result.dateWarning).toContain("Using previous valid date");
    expect(result.vestEvents).toHaveLength(2);
    expect(result.vestEvents[0].grossProceeds).toBe("1520.25");
    expect(result.vestEvents[1].grossProceeds).toBe("4803.99");
  });

  it("returns empty values when the statement text does not match", () => {
    const result = parseRsuStatement("No statement fields here");

    expect(result.grossProceeds).toBe("");
    expect(result.exerciseDate).toBe("");
    expect(result.adjustedDate).toBe("");
    expect(result.dateWarning).toBeNull();
    expect(result.vestEvents).toHaveLength(0);
  });
});

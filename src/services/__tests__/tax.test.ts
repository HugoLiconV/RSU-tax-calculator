import { calculateTax } from "../tax";

describe("Tax Calculation", () => {
  const testCases = [
    {
      amount: 109844,
      expectedTax: 27737.2,
      description: "Case 0: Amount 109,844 MXN"
    },
    {
      amount: 123006,
      expectedTax: 31949.0388,
      description: "Case 1: Amount 123,006 MXN"
    },
    {
      amount: 134972,
      expectedTax: 35971.0886,
      description: "Case 2: Amount 134,972 MXN"
    }
  ];

  test.each(testCases)("$description", ({ amount, expectedTax }) => {
    const result = calculateTax(amount);

    // Allow for small rounding differences at the cent level.
    const taxDifference = Math.abs(result.taxAmount - expectedTax);
    expect(taxDifference).toBeLessThanOrEqual(0.01);

    // Additional checks
    expect(result.taxAmount).toBeGreaterThan(0);
    expect(result.effectiveRate).toBeGreaterThan(0);
    expect(result.effectiveRate).toBeLessThan(100);

    // Bracket checks
    expect(amount).toBeGreaterThanOrEqual(result.bracket.lowerLimit);
    expect(amount).toBeLessThanOrEqual(result.bracket.upperLimit);
  });

  test("handles zero and negative amounts", () => {
    expect(() => calculateTax(0)).not.toThrow();
    expect(() => calculateTax(-1000)).not.toThrow();
  });

  test("calculates effective tax rate correctly", () => {
    const amount = 100000;
    const result = calculateTax(amount);
    const expectedEffectiveRate = (result.taxAmount / amount) * 100;
    expect(result.effectiveRate).toBeCloseTo(expectedEffectiveRate, 2);
  });
});

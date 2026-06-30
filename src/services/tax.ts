export interface TaxBracket {
  lowerLimit: number;
  upperLimit: number;
  fixedAmount: number;
  percentage: number;
}

// Anexo 8 RMF 2026 (DOF 28-dic-2025) - tarifa mensual, seccion B fraccion V
export const TAX_BRACKETS: TaxBracket[] = [
  { lowerLimit: 0.01, upperLimit: 844.59, fixedAmount: 0, percentage: 1.92 },
  {
    lowerLimit: 844.6,
    upperLimit: 7168.51,
    fixedAmount: 16.22,
    percentage: 6.4
  },
  {
    lowerLimit: 7168.52,
    upperLimit: 12598.02,
    fixedAmount: 420.95,
    percentage: 10.88
  },
  {
    lowerLimit: 12598.03,
    upperLimit: 14644.64,
    fixedAmount: 1011.68,
    percentage: 16.0
  },
  {
    lowerLimit: 14644.65,
    upperLimit: 17533.64,
    fixedAmount: 1339.14,
    percentage: 17.92
  },
  {
    lowerLimit: 17533.65,
    upperLimit: 35362.83,
    fixedAmount: 1856.84,
    percentage: 21.36
  },
  {
    lowerLimit: 35362.84,
    upperLimit: 55736.68,
    fixedAmount: 5665.16,
    percentage: 23.52
  },
  {
    lowerLimit: 55736.69,
    upperLimit: 106410.5,
    fixedAmount: 10457.09,
    percentage: 30.0
  },
  {
    lowerLimit: 106410.51,
    upperLimit: 141880.66,
    fixedAmount: 25659.23,
    percentage: 32.0
  },
  {
    lowerLimit: 141880.67,
    upperLimit: 425641.99,
    fixedAmount: 37009.69,
    percentage: 34.0
  },
  {
    lowerLimit: 425642,
    upperLimit: Infinity,
    fixedAmount: 133488.54,
    percentage: 35.0
  }
];

export interface TaxCalculationResult {
  taxAmount: number;
  effectiveRate: number;
  bracket: TaxBracket;
}

export function calculateTax(amount: number): TaxCalculationResult {
  // Find the applicable tax bracket
  const bracket =
    TAX_BRACKETS.find(b => amount >= b.lowerLimit && amount <= b.upperLimit) ||
    TAX_BRACKETS[TAX_BRACKETS.length - 1];

  // Calculate excess over lower limit
  const excessAmount = amount - bracket.lowerLimit;

  // Calculate tax on excess amount
  const taxOnExcess = (excessAmount * bracket.percentage) / 100;

  // Total tax is fixed amount plus tax on excess
  const totalTax = bracket.fixedAmount + taxOnExcess;

  // Calculate effective tax rate
  const effectiveRate = (totalTax / amount) * 100;

  return {
    taxAmount: totalTax,
    effectiveRate,
    bracket
  };
}

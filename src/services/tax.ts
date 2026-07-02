export interface TaxBracket {
  lowerLimit: number;
  upperLimit: number;
  fixedAmount: number;
  percentage: number;
}

// 2024 monthly ISR tariff used by SAT calculations in this app
export const TAX_BRACKETS: TaxBracket[] = [
  { lowerLimit: 0.01, upperLimit: 746.04, fixedAmount: 0, percentage: 1.92 },
  {
    lowerLimit: 746.05,
    upperLimit: 6332.05,
    fixedAmount: 14.32,
    percentage: 6.4
  },
  {
    lowerLimit: 6332.06,
    upperLimit: 11128.01,
    fixedAmount: 371.83,
    percentage: 10.88
  },
  {
    lowerLimit: 11128.02,
    upperLimit: 12935.82,
    fixedAmount: 893.63,
    percentage: 16.0
  },
  {
    lowerLimit: 12935.83,
    upperLimit: 15487.71,
    fixedAmount: 1182.88,
    percentage: 17.92
  },
  {
    lowerLimit: 15487.72,
    upperLimit: 31236.49,
    fixedAmount: 1640.18,
    percentage: 21.36
  },
  {
    lowerLimit: 31236.5,
    upperLimit: 49233.0,
    fixedAmount: 5004.12,
    percentage: 23.52
  },
  {
    lowerLimit: 49233.01,
    upperLimit: 93993.9,
    fixedAmount: 9236.89,
    percentage: 30.0
  },
  {
    lowerLimit: 93993.91,
    upperLimit: 125325.2,
    fixedAmount: 22665.17,
    percentage: 32.0
  },
  {
    lowerLimit: 125325.21,
    upperLimit: 375975.61,
    fixedAmount: 32691.18,
    percentage: 34.0
  },
  {
    lowerLimit: 375975.62,
    upperLimit: Infinity,
    fixedAmount: 117912.32,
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

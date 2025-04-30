interface TaxCalculationCardProps {
  tax: {
    taxAmount: number;
    effectiveRate: number;
    bracket: {
      lowerLimit: number;
      upperLimit: number;
      percentage: number;
    };
  } | null;
  roundedAmount: number | null;
}

const formatMXN = (amount: number | null): string => {
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount ?? 0);
};

export default function TaxCalculationCard({
  tax,
  roundedAmount
}: TaxCalculationCardProps) {
  return (
    <div className="bg-[#FFE4A0] rounded-2xl p-6">
      <h3 className="text-2xl font-bold text-black mb-6">
        Tax Calculation (ISR)
      </h3>

      <div className="space-y-6">
        {/* Main amounts section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Tax Amount */}
          <div className="bg-black rounded-xl p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-medium text-gray-400">Tax Amount</p>
              <span className="text-xs font-medium px-2 py-1 bg-yellow-400 text-black rounded-full">
                {tax?.effectiveRate.toFixed(2)}% Rate
              </span>
            </div>
            <p className="text-4xl font-black text-white mb-2">
              {formatMXN(tax?.taxAmount ?? 0)}
            </p>
            <p className="text-xs text-gray-400">
              Amount you need to pay in taxes
            </p>
          </div>

          {/* Net Amount */}
          <div className="bg-black rounded-xl p-6">
            <p className="text-sm font-medium text-gray-400 mb-2">Net Amount</p>
            <p className="text-4xl font-black text-white mb-2">
              {formatMXN((roundedAmount ?? 0) - (tax?.taxAmount ?? 0))}
            </p>
            <p className="text-xs text-gray-400">Amount after tax deduction</p>
          </div>
        </div>

        {/* Tax bracket details in collapsible section */}
        <div className="bg-white/90 rounded-xl p-4">
          <details className="group">
            <summary className="flex items-center justify-between cursor-pointer list-none">
              <span className="text-sm font-medium text-gray-600">
                Tax Bracket Details
              </span>
              <span className="text-gray-400 transition-transform duration-300 group-open:rotate-180">
                ▼
              </span>
            </summary>
            <div className="mt-4 space-y-3 text-sm">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <p className="text-gray-600">Lower Limit</p>
                  <p className="font-medium text-black">
                    {formatMXN(tax?.bracket.lowerLimit ?? 0)}
                  </p>
                </div>
                <div>
                  <p className="text-gray-600">Upper Limit</p>
                  <p className="font-medium text-black">
                    {formatMXN(tax?.bracket.upperLimit ?? 0)}
                  </p>
                </div>
              </div>
              <div>
                <p className="text-gray-600">Effective Tax Rate</p>
                <p className="font-medium text-black">
                  {tax?.effectiveRate.toFixed(2)}%
                </p>
              </div>
            </div>
          </details>
        </div>
      </div>
    </div>
  );
}

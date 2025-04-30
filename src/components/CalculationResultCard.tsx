interface CalculationResultCardProps {
  grossProceeds: string;
  rate: number;
  originalAmount: number;
}

const formatUSD = (amount: number): string => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount);
};

const formatMXN = (amount: number | null): string => {
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount ?? 0);
};

export default function CalculationResultCard({
  grossProceeds,
  rate,
  originalAmount
}: CalculationResultCardProps) {
  return (
    <div className="bg-[#A5B4FC] rounded-2xl p-6">
      <h3 className="text-2xl font-bold text-black mb-6">Conversion to MXN</h3>

      <div className="space-y-6">
        {/* Input amount section */}
        <div className="bg-white/90 rounded-xl p-4">
          <p className="text-sm font-medium text-gray-600 mb-1">
            RSU Gross Proceeds
          </p>
          <p className="text-2xl font-bold text-black">
            {formatUSD(parseFloat(grossProceeds))}
            <span className="text-sm font-medium text-gray-600 ml-2">USD</span>
          </p>
        </div>

        {/* Exchange rate section */}
        <div className="bg-white/90 rounded-xl p-4">
          <p className="text-sm font-medium text-gray-600 mb-1">
            Exchange Rate
          </p>
          <p className="text-2xl font-bold text-black">
            {rate.toFixed(4)}
            <span className="text-sm font-medium text-gray-600 ml-2">
              MXN/USD
            </span>
          </p>
        </div>

        <div className="bg-[#6366F1] rounded-xl p-6">
          <p className="text-sm font-medium text-indigo-200 mb-2">
            Total Amount in MXN
          </p>
          <p className="text-4xl font-black text-white">
            {formatMXN(originalAmount)}
          </p>
          <p className="text-xs text-indigo-200 mt-2">
            This is the amount that will be used to calculate your tax
            obligations
          </p>
        </div>
      </div>
    </div>
  );
}

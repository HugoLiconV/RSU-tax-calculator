interface CalculationResultCardProps {
  grossProceeds: string;
  rate: number;
  originalAmount: number;
  date: string;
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

const buildDofUrl = (date: string): string | null => {
  if (!date) return null;

  const [year, month, day] = date.split("-");
  if (!year || !month || !day) return null;

  const dofDate = `${day}/${month}/${year}`;

  return `https://www.dof.gob.mx/indicadores_detalle.php?cod_tipo_indicador=158&dfecha=${encodeURIComponent(dofDate)}&hfecha=${encodeURIComponent(dofDate)}#gsc.tab=0`;
};

export default function CalculationResultCard({
  grossProceeds,
  rate,
  originalAmount,
  date
}: CalculationResultCardProps) {
  const dofUrl = buildDofUrl(date);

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
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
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

            {dofUrl && (
              <a
                href={dofUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center rounded-full bg-black px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-slate-800"
              >
                Open DOF page
              </a>
            )}
          </div>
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

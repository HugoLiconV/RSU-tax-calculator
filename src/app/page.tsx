import ExchangeRateForm from "components/components/ExchangeRateForm";

export default function Home() {
  return (
    <main className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-semibold text-gray-900 mb-2">
          Exchange Rate Calculator
        </h1>
        <p className="text-gray-600 mb-8">
          Get the official USD to MXN exchange rate from Diario Oficial de la
          Federación
        </p>
        <ExchangeRateForm />
      </div>
    </main>
  );
}

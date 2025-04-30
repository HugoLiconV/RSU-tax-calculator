import ExchangeRateForm from "components/components/ExchangeRateForm";

export default function Home() {
  return (
    <main className="min-h-screen bg-black py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="mb-12">
          <h1 className="text-6xl font-black text-white mb-3 font-geist-sans">
            RSU Tax Calculator
          </h1>
          <p className="text-xl text-gray-400 font-medium">
            Calculate your RSU taxes in Mexico using the official exchange rate
          </p>
        </div>
        <ExchangeRateForm />
      </div>
    </main>
  );
}

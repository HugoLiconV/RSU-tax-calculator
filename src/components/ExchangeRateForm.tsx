"use client";

import { useState } from "react";
import { calculateTax, TaxCalculationResult } from "../services/tax";
import PDFReader from "./PDFReader";

export default function ExchangeRateForm() {
  const [date, setDate] = useState("");
  const [grossProceeds, setGrossProceeds] = useState<string>("");
  const [rate, setRate] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dateWarning, setDateWarning] = useState<string | null>(null);

  const adjustWeekendDate = (selectedDate: Date): Date => {
    const day = selectedDate.getDay();
    const newDate = new Date(selectedDate); // Create a new Date object to avoid mutating the original
    if (day === 0) {
      // Sunday
      newDate.setDate(newDate.getDate() - 2);
    } else if (day === 6) {
      // Saturday
      newDate.setDate(newDate.getDate() - 1);
    }
    return newDate;
  };

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newDate = e.target.value;
    setDate(newDate);
    setRate(null);
    setError(null);
  };

  const handleDateBlur = () => {
    if (date) {
      // Create date at noon to avoid timezone issues
      const [year, month, day] = date.split("-").map(Number);
      const selectedDate = new Date(year, month - 1, day, 12, 0, 0);
      const dayOfWeek = selectedDate.getDay();

      if (dayOfWeek === 0 || dayOfWeek === 6) {
        const adjustedDate = adjustWeekendDate(selectedDate);

        // Format date for the date picker (YYYY-MM-DD)
        const year = adjustedDate.getFullYear();
        const month = String(adjustedDate.getMonth() + 1).padStart(2, "0");
        const day = String(adjustedDate.getDate()).padStart(2, "0");
        const formattedDateForPicker = `${year}-${month}-${day}`;

        setDate(formattedDateForPicker);

        // Format date for display in the warning message
        const displayDate = adjustedDate.toLocaleDateString("en-US", {
          weekday: "long",
          year: "numeric",
          month: "long",
          day: "numeric"
        });

        setDateWarning(
          `Weekend selected. Using previous Friday (${displayDate}) for exchange rate.`
        );
      } else {
        setDateWarning(null);
      }
    }
  };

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

  const calculateMXN = (): {
    original: number | null;
    rounded: number | null;
    tax: TaxCalculationResult | null;
  } => {
    if (rate === null || !grossProceeds)
      return { original: null, rounded: null, tax: null };

    const originalAmount = parseFloat(grossProceeds) * rate;
    const roundedAmount = Math.round(originalAmount);
    const tax = calculateTax(roundedAmount);

    return {
      original: originalAmount,
      rounded: roundedAmount,
      tax
    };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setDateWarning(null);

    try {
      const response = await fetch(`/api/exchange-rate?date=${date}`);
      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || "Failed to get exchange rate");
      }

      setRate(data.rate);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const handleExtractedText = (extractedText: string) => {
    // Extract Gross Proceeds (format: "Gross Proceeds Net Shares Net Cash $5,648.05")
    const grossProceedsMatch = extractedText.match(
      /Gross Proceeds.*?\$(\d{1,3}(?:,\d{3})*(?:\.\d{2})?)/
    );
    const grossProceeds = grossProceedsMatch ? grossProceedsMatch[1] : "";
    setGrossProceeds(grossProceeds.replace(/,/g, ""));

    // Extract Exercise Date (format: "Exercise Date Tax Treatment 01/20/25")
    const exerciseDateMatch = extractedText.match(
      /Exercise Date.*?(\d{2}\/\d{2}\/\d{2})/
    );
    const exerciseDate = exerciseDateMatch ? exerciseDateMatch[1] : "";
    if (exerciseDate) {
      const [month, day, year] = exerciseDate.split("/");
      const formattedDate = `20${year}-${month.padStart(2, "0")}-${day.padStart(
        2,
        "0"
      )}`;
      setDate(formattedDate);
    }
  };

  const mxnAmount = calculateMXN();

  return (
    <div className="max-w-xl mx-auto bg-white rounded-xl shadow-sm border border-gray-100 p-8">
      <PDFReader onExtractedText={handleExtractedText} />
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-4">
          <div>
            <label
              htmlFor="date"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Select Date
            </label>
            <input
              type="date"
              id="date"
              value={date}
              onChange={handleDateChange}
              onBlur={handleDateBlur}
              className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-gray-700"
              required
            />
            {dateWarning && (
              <p className="mt-2 text-sm text-amber-600 bg-amber-50 p-2 rounded-md">
                ⚠️ {dateWarning}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="grossProceeds"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Gross Proceeds (USD)
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                $
              </span>
              <input
                type="number"
                id="grossProceeds"
                value={grossProceeds}
                onChange={e => setGrossProceeds(e.target.value)}
                placeholder="0.00"
                step="0.01"
                min="0"
                className="w-full pl-8 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-gray-700"
              />
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-500 text-white py-3 px-4 rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
        >
          {loading ? (
            <span className="flex items-center justify-center">
              <svg
                className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
              </svg>
              Loading...
            </span>
          ) : (
            "Get Exchange Rate"
          )}
        </button>
      </form>

      {error && (
        <div className="mt-6 p-4 bg-red-50 border border-red-100 rounded-lg">
          <p className="text-red-600 text-sm">{error}</p>
        </div>
      )}

      {rate !== null && (
        <div className="mt-6 p-6 bg-green-50 border border-green-100 rounded-lg space-y-4">
          <div>
            <p className="text-lg font-medium text-gray-900">
              Exchange Rate:{" "}
              <span className="text-green-600">{rate.toFixed(4)} MXN/USD</span>
            </p>
            <p className="text-sm text-gray-500 mt-1">
              Date: {new Date(date).toLocaleDateString()}
            </p>
          </div>

          {mxnAmount.original !== null && (
            <div className="pt-4 border-t border-green-100">
              <p className="text-sm text-gray-600 mb-1">Calculation Result:</p>
              <div className="flex flex-col space-y-4">
                <div className="flex justify-between items-center">
                  <p className="text-gray-600">
                    {formatUSD(parseFloat(grossProceeds))}
                  </p>
                  <p className="text-gray-600">×</p>
                  <p className="text-gray-600">{rate.toFixed(4)} MXN/USD</p>
                  <p className="text-gray-600">=</p>
                  <p className="text-lg font-semibold text-green-600">
                    {formatMXN(mxnAmount.original)}
                  </p>
                </div>

                <div className="bg-blue-50 p-4 rounded-lg">
                  <p className="text-sm text-gray-600 mb-2">Rounded Amount:</p>
                  <p className="text-xl font-bold text-blue-600 text-center">
                    {formatMXN(mxnAmount.rounded)}
                  </p>
                  {mxnAmount.original !== mxnAmount.rounded && (
                    <p className="text-xs text-gray-500 text-center mt-1">
                      Rounded{" "}
                      {mxnAmount.original > (mxnAmount.rounded ?? 0)
                        ? "down"
                        : "up"}{" "}
                      from {formatMXN(mxnAmount.original)}
                    </p>
                  )}
                </div>

                <div className="mt-6 bg-yellow-50 p-4 rounded-lg">
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">
                    Tax Calculation (ISR)
                  </h3>
                  <div className="space-y-2">
                    <p className="text-sm text-gray-600">
                      Tax Bracket:{" "}
                      {formatMXN(mxnAmount.tax?.bracket.lowerLimit)} -{" "}
                      {formatMXN(mxnAmount.tax?.bracket.upperLimit)}
                    </p>
                    <p className="text-sm text-gray-600">
                      Fixed Amount:{" "}
                      {formatMXN(mxnAmount.tax?.bracket.fixedAmount)}
                    </p>
                    <p className="text-sm text-gray-600">
                      Rate: {mxnAmount.tax?.bracket.percentage}%
                    </p>
                    <div className="pt-2 border-t border-yellow-100">
                      <p className="text-base font-medium text-gray-900">
                        Tax Amount:{" "}
                        <span className="text-red-600">
                          {formatMXN(mxnAmount.tax?.taxAmount)}
                        </span>
                      </p>
                      <p className="text-sm text-gray-600">
                        Effective Tax Rate:{" "}
                        {mxnAmount.tax?.effectiveRate.toFixed(2)}%
                      </p>
                      <p className="text-base font-medium text-gray-900 mt-2">
                        Net Amount:{" "}
                        <span className="text-green-600">
                          {formatMXN(
                            (mxnAmount.rounded ?? 0) -
                              (mxnAmount.tax?.taxAmount ?? 0)
                          )}
                        </span>
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

"use client";

import { useState } from "react";
import { calculateTax, TaxCalculationResult } from "../services/tax";
import PDFReader from "./PDFReader";
import CalculationResultCard from "./CalculationResultCard";
import TaxCalculationCard from "./TaxCalculationCard";

const adjustDateForWeekend = (
  date: string
): {
  adjustedDate: string;
  warning: string | null;
} => {
  const [year, month, day] = date.split("-").map(Number);
  const selectedDate = new Date(year, month - 1, day, 12, 0, 0);
  const dayOfWeek = selectedDate.getDay();

  if (dayOfWeek === 0 || dayOfWeek === 6) {
    const adjustedDate = new Date(selectedDate);
    if (dayOfWeek === 0) {
      // Sunday
      adjustedDate.setDate(adjustedDate.getDate() - 2);
    } else {
      // Saturday
      adjustedDate.setDate(adjustedDate.getDate() - 1);
    }

    // Format date for the date picker (YYYY-MM-DD)
    const adjustedYear = adjustedDate.getFullYear();
    const adjustedMonth = String(adjustedDate.getMonth() + 1).padStart(2, "0");
    const adjustedDay = String(adjustedDate.getDate()).padStart(2, "0");
    const formattedDate = `${adjustedYear}-${adjustedMonth}-${adjustedDay}`;

    // Format date for display in the warning message
    const displayDate = adjustedDate.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric"
    });

    return {
      adjustedDate: formattedDate,
      warning: `Weekend selected. Using previous Friday (${displayDate}) for exchange rate.`
    };
  }

  return {
    adjustedDate: date,
    warning: null
  };
};

export default function ExchangeRateForm() {
  const [date, setDate] = useState("");
  const [grossProceeds, setGrossProceeds] = useState<string>("");
  const [rate, setRate] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dateWarning, setDateWarning] = useState<string | null>(null);

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newDate = e.target.value;
    setDate(newDate);
    setRate(null);
    setError(null);
  };

  const handleDateBlur = () => {
    if (date) {
      const { adjustedDate, warning } = adjustDateForWeekend(date);
      setDate(adjustedDate);
      setDateWarning(warning);
    }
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

      // Apply weekend validation to extracted date
      const { adjustedDate, warning } = adjustDateForWeekend(formattedDate);
      setDate(adjustedDate);
      setDateWarning(warning);
    }
  };

  const mxnAmount = calculateMXN();

  return (
    <div className="space-y-8">
      <div className="bg-[#C3F3E3] rounded-2xl p-6">
        <div className="flex flex-col space-y-2">
          <label className="text-xl font-bold text-black mb-3">
            Upload RSU Statement
          </label>
          <PDFReader onExtractedText={handleExtractedText} />
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-[#A5B4FC] rounded-2xl p-6">
            <label
              htmlFor="date"
              className="block text-xl font-bold text-black mb-3"
            >
              Select Date
            </label>
            <input
              type="date"
              id="date"
              value={date}
              onChange={handleDateChange}
              onBlur={handleDateBlur}
              className="w-full px-4 py-3 bg-white/90 rounded-xl text-lg font-medium focus:ring-4 focus:ring-indigo-400 outline-none transition-all text-black"
              required
            />
            {dateWarning && (
              <div className="mt-3 bg-amber-100 rounded-xl p-3">
                <p className="text-sm font-bold text-amber-700">
                  ⚠️ {dateWarning}
                </p>
              </div>
            )}
          </div>

          <div className="bg-[#FFE4A0] rounded-2xl p-6">
            <label
              htmlFor="grossProceeds"
              className="block text-xl font-bold text-black mb-3"
            >
              Gross Proceeds (USD)
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-xl font-bold">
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
                className="w-full pl-10 pr-4 py-3 bg-white/90 rounded-xl text-lg font-medium focus:ring-4 focus:ring-yellow-400 outline-none transition-all text-black"
              />
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-[#FF90E8] hover:bg-[#FF7EE2] text-black py-4 px-6 rounded-2xl font-bold text-xl transition-all"
        >
          {loading ? (
            <span className="flex items-center justify-center">
              <svg
                className="animate-spin -ml-1 mr-3 h-6 w-6"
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
            "Calculate Taxes"
          )}
        </button>
      </form>

      {error && (
        <div className="bg-red-100 rounded-2xl p-6">
          <p className="text-lg font-bold text-red-700">{error}</p>
        </div>
      )}

      {rate !== null && mxnAmount.original !== null && (
        <div className="space-y-6">
          <CalculationResultCard
            grossProceeds={grossProceeds}
            rate={rate}
            originalAmount={mxnAmount.original}
          />
          <TaxCalculationCard
            tax={mxnAmount.tax}
            roundedAmount={mxnAmount.rounded}
          />
        </div>
      )}
    </div>
  );
}

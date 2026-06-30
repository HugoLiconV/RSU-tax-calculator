"use client";

import { useState } from "react";
import { calculateTax, TaxCalculationResult } from "../services/tax";
import PDFReader from "./PDFReader";
import CalculationResultCard from "./CalculationResultCard";
import TaxCalculationCard from "./TaxCalculationCard";
import { adjustDateForWeekendAndHolidays } from "../utils/dateAdjustments";
import {
  parseRsuStatement,
  type ParsedRsuStatement
} from "../utils/pdfStatementParser";

export default function ExchangeRateForm() {
  const [date, setDate] = useState("");
  const [grossProceeds, setGrossProceeds] = useState<string>("");
  const [rate, setRate] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dateWarning, setDateWarning] = useState<string | null>(null);
  const [parsedStatement, setParsedStatement] =
    useState<ParsedRsuStatement | null>(null);

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newDate = e.target.value;
    setDate(newDate);
    setRate(null);
    setError(null);
  };

  const handleDateBlur = () => {
    if (date) {
      const { adjustedDate, warning } = adjustDateForWeekendAndHolidays(date);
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
    const nextStatement = parseRsuStatement(extractedText);

    setParsedStatement(nextStatement);
    setGrossProceeds(nextStatement.grossProceeds);
    setDate(nextStatement.adjustedDate);
    setDateWarning(nextStatement.dateWarning);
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
          {parsedStatement && parsedStatement.vestEvents.length > 0 && (
            <div className="mt-4 rounded-2xl border border-black/10 bg-white/80 p-4 shadow-sm">
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="text-xs font-black uppercase tracking-[0.2em] text-slate-500">
                    Parsed statement
                  </p>
                  <p className="text-lg font-bold text-black">
                    {parsedStatement.vestEvents.length} vest event
                    {parsedStatement.vestEvents.length === 1 ? "" : "s"} found
                  </p>
                  <p className="text-sm text-slate-700">
                    Total gross proceeds from the statement: $
                    {parsedStatement.grossProceeds}
                  </p>
                </div>

                {parsedStatement.vestEvents.length > 1 && (
                  <div className="rounded-xl bg-amber-100 px-4 py-3 text-sm font-semibold text-amber-900">
                    Multiple vest rows were detected and combined for the tax
                    calculation.
                  </div>
                )}
              </div>

              <div className="mt-4 overflow-x-auto">
                <table className="min-w-full border-separate border-spacing-0 text-left">
                  <thead>
                    <tr className="text-xs uppercase tracking-[0.18em] text-slate-500">
                      <th className="border-b border-slate-200 px-3 py-2">
                        Vest
                      </th>
                      <th className="border-b border-slate-200 px-3 py-2">
                        Exercise date
                      </th>
                      <th className="border-b border-slate-200 px-3 py-2">
                        Adjusted date
                      </th>
                      <th className="border-b border-slate-200 px-3 py-2 text-right">
                        Gross proceeds
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {parsedStatement.vestEvents.map((event, index) => (
                      <tr key={`${event.exerciseDate}-${index}`}>
                        <td className="border-b border-slate-100 px-3 py-3 font-semibold text-black">
                          {index + 1}
                        </td>
                        <td className="border-b border-slate-100 px-3 py-3 text-slate-700">
                          {event.exerciseDate || "-"}
                        </td>
                        <td className="border-b border-slate-100 px-3 py-3 text-slate-700">
                          {event.adjustedDate || "-"}
                        </td>
                        <td className="border-b border-slate-100 px-3 py-3 text-right font-semibold text-black">
                          ${event.grossProceeds || "0.00"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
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
            date={date}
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

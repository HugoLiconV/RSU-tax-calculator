import { adjustDateForWeekendAndHolidays } from "./dateAdjustments";

export type ParsedRsuStatement = {
  grossProceeds: string;
  exerciseDate: string;
  adjustedDate: string;
  dateWarning: string | null;
};

const grossProceedsPattern =
  /Gross Proceeds.*?\$(\d{1,3}(?:,\d{3})*(?:\.\d{2})?)/;
const exerciseDatePattern = /Exercise Date.*?(\d{2}\/\d{2}\/\d{2})/;

export const extractGrossProceeds = (text: string): string => {
  const match = text.match(grossProceedsPattern);
  return match ? match[1].replace(/,/g, "") : "";
};

export const extractExerciseDate = (text: string): string => {
  const match = text.match(exerciseDatePattern);
  return match ? match[1] : "";
};

export const normalizeExerciseDate = (exerciseDate: string): string => {
  if (!exerciseDate) {
    return "";
  }

  const [month, day, year] = exerciseDate.split("/");
  const normalizedYear = year.length === 2 ? `20${year}` : year;

  return `${normalizedYear}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
};

export const parseRsuStatement = (text: string): ParsedRsuStatement => {
  const grossProceeds = extractGrossProceeds(text);
  const exerciseDate = extractExerciseDate(text);
  const normalizedExerciseDate = normalizeExerciseDate(exerciseDate);
  const { adjustedDate, warning } = normalizedExerciseDate
    ? adjustDateForWeekendAndHolidays(normalizedExerciseDate)
    : { adjustedDate: "", warning: null };

  return {
    grossProceeds,
    exerciseDate: normalizedExerciseDate,
    adjustedDate,
    dateWarning: warning
  };
};

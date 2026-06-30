import { adjustDateForWeekendAndHolidays } from "./dateAdjustments";

export type ParsedRsuVestEvent = {
  grossProceeds: string;
  exerciseDate: string;
  adjustedDate: string;
  dateWarning: string | null;
};

export type ParsedRsuStatement = {
  grossProceeds: string;
  exerciseDate: string;
  adjustedDate: string;
  dateWarning: string | null;
  vestEvents: ParsedRsuVestEvent[];
};

const legacyGrossProceedsPattern =
  /Gross Proceeds.*?\$(\d{1,3}(?:,\d{3})*(?:\.\d{2})?)/;
const legacyExerciseDatePattern = /Exercise Date.*?(\d{2}\/\d{2}\/\d{2})/;
const lapseDetailBlockPattern =
  /Lapse Detail - RSU([\s\S]*?)(?=Lapse Detail - RSU|Tax Details|$)/g;
const blockGrossProceedsPattern =
  /Gross Proceeds[\s\S]*?\$(\d{1,3}(?:,\d{3})*(?:\.\d{2})?)/;
const blockExerciseDatePattern =
  /Exercise Date Tax Treatment\s*(\d{2}\/\d{2}\/\d{2})/;

export const extractGrossProceeds = (text: string): string => {
  const match = text.match(legacyGrossProceedsPattern);
  return match ? match[1].replace(/,/g, "") : "";
};

export const extractExerciseDate = (text: string): string => {
  const match = text.match(legacyExerciseDatePattern);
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

const parseGrossProceedsValue = (value: string): number => {
  const parsedValue = Number.parseFloat(value.replace(/,/g, ""));
  return Number.isFinite(parsedValue) ? parsedValue : 0;
};

const formatGrossProceedsValue = (value: number): string =>
  value.toFixed(2);

const parseVestEvent = (text: string): ParsedRsuVestEvent => {
  const grossMatch = text.match(blockGrossProceedsPattern);
  const dateMatch = text.match(blockExerciseDatePattern);
  const grossProceeds = grossMatch ? grossMatch[1].replace(/,/g, "") : "";
  const exerciseDate = dateMatch ? dateMatch[1] : "";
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

const extractVestEvents = (text: string): ParsedRsuVestEvent[] => {
  const blocks = [...text.matchAll(lapseDetailBlockPattern)].map(
    match => match[1]
  );

  if (blocks.length > 0) {
    return blocks
      .map(block => parseVestEvent(block))
      .filter(event => event.grossProceeds || event.exerciseDate);
  }

  const legacyEvent = parseVestEvent(text);
  return legacyEvent.grossProceeds || legacyEvent.exerciseDate
    ? [legacyEvent]
    : [];
};

export const parseRsuStatement = (text: string): ParsedRsuStatement => {
  const vestEvents = extractVestEvents(text);
  const totalGrossProceeds = vestEvents
    .reduce((sum, event) => sum + parseGrossProceedsValue(event.grossProceeds), 0);
  const primaryEvent = vestEvents[0];

  return {
    grossProceeds:
      vestEvents.length > 0 ? formatGrossProceedsValue(totalGrossProceeds) : "",
    exerciseDate: primaryEvent?.exerciseDate ?? "",
    adjustedDate: primaryEvent?.adjustedDate ?? "",
    dateWarning: primaryEvent?.dateWarning ?? null,
    vestEvents
  };
};

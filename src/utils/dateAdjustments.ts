const MEXICAN_HOLIDAYS = [
  "2025-01-01", // New Year's Day
  "2025-02-03", // Constitution Day
  "2025-03-17", // Benito Juárez's Birthday
  "2025-04-17", // Holy Thursday
  "2025-04-18", // Good Friday
  "2025-05-01", // Labor Day
  "2025-09-16", // Independence Day
  "2025-11-17", // Revolution Day
  "2025-12-25" // Christmas Day
];

export const adjustDateForWeekendAndHolidays = (
  date: string
): {
  adjustedDate: string;
  warning: string | null;
} => {
  const [year, month, day] = date.split("-").map(Number);
  const selectedDate = new Date(year, month - 1, day, 12, 0, 0);
  let warning = null;

  while (true) {
    const dayOfWeek = selectedDate.getDay();
    const formattedDate = selectedDate.toISOString().split("T")[0];

    if (
      dayOfWeek === 0 ||
      dayOfWeek === 6 ||
      MEXICAN_HOLIDAYS.includes(formattedDate)
    ) {
      if (dayOfWeek === 0) {
        // Sunday
        selectedDate.setDate(selectedDate.getDate() - 2);
      } else if (dayOfWeek === 6) {
        // Saturday
        selectedDate.setDate(selectedDate.getDate() - 1);
      } else {
        // Holiday
        selectedDate.setDate(selectedDate.getDate() - 1);
      }

      // Update warning message
      const displayDate = selectedDate.toLocaleDateString("en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric"
      });
      warning = `Selected date falls on a weekend or holiday. Using previous valid date (${displayDate}) for exchange rate.`;
    } else {
      break;
    }
  }

  const adjustedYear = selectedDate.getFullYear();
  const adjustedMonth = String(selectedDate.getMonth() + 1).padStart(2, "0");
  const adjustedDay = String(selectedDate.getDate()).padStart(2, "0");
  const adjustedDate = `${adjustedYear}-${adjustedMonth}-${adjustedDay}`;

  return { adjustedDate, warning };
};

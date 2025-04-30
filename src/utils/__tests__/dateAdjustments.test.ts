import { adjustDateForWeekendAndHolidays } from "../dateAdjustments";

describe("adjustDateForWeekendAndHolidays", () => {
  it("should adjust a Sunday to the previous Friday", () => {
    const result = adjustDateForWeekendAndHolidays("2024-09-15"); // Sunday
    expect(result.adjustedDate).toBe("2024-09-13"); // Friday
    expect(result.warning).toContain("Using previous valid date");
  });

  it("should adjust a Saturday to the previous Friday", () => {
    const result = adjustDateForWeekendAndHolidays("2024-09-14"); // Saturday
    expect(result.adjustedDate).toBe("2024-09-13"); // Friday
    expect(result.warning).toContain("Using previous valid date");
  });

  it("should adjust a holiday to the previous day", () => {
    const result = adjustDateForWeekendAndHolidays("2025-04-20"); // Sunday
    expect(result.adjustedDate).toBe("2025-04-16"); // Wednesday as April 17 and 18 are holidays
    expect(result.warning).toContain("Using previous valid date");
  });

  it("should not adjust a regular weekday", () => {
    const result = adjustDateForWeekendAndHolidays("2024-09-17"); // Tuesday
    expect(result.adjustedDate).toBe("2024-09-17");
    expect(result.warning).toBeNull();
  });
});

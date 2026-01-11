// Time window and date utilities for velocity calculations

export type TimeWindow = "day" | "week" | "sprint" | "month";

export interface DateRange {
  start: Date;
  end: Date;
}

export function getStartOfDay(date: Date): Date {
  const result = new Date(date);
  result.setHours(0, 0, 0, 0);
  return result;
}

export function getEndOfDay(date: Date): Date {
  const result = new Date(date);
  result.setHours(23, 59, 59, 999);
  return result;
}

export function getStartOfWeek(date: Date): Date {
  const result = new Date(date);
  const day = result.getDay();
  const diff = day === 0 ? 6 : day - 1; // Monday start
  result.setDate(result.getDate() - diff);
  result.setHours(0, 0, 0, 0);
  return result;
}

export function getEndOfWeek(date: Date): Date {
  const result = getStartOfWeek(date);
  result.setDate(result.getDate() + 6);
  result.setHours(23, 59, 59, 999);
  return result;
}

export function getStartOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

export function getEndOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59, 999);
}

export function getDateRangeForPeriod(
  period: TimeWindow,
  referenceDate: Date = new Date()
): DateRange {
  switch (period) {
    case "day":
      return {
        start: getStartOfDay(referenceDate),
        end: getEndOfDay(referenceDate),
      };
    case "week":
      return {
        start: getStartOfWeek(referenceDate),
        end: getEndOfWeek(referenceDate),
      };
    case "month":
      return {
        start: getStartOfMonth(referenceDate),
        end: getEndOfMonth(referenceDate),
      };
    default:
      return {
        start: getStartOfDay(referenceDate),
        end: getEndOfDay(referenceDate),
      };
  }
}

export function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

export function formatDate(date: Date): string {
  return date.toISOString().split("T")[0];
}

/**
 * Time duration constants in milliseconds
 * Provides reusable time calculations for the entire application
 */

// Base time units
export const oneSecond = () => 1000;
export const oneMinute = () => 60 * oneSecond();
export const oneHour = () => 60 * oneMinute();
export const oneDay = () => 24 * oneHour();
export const oneWeek = () => 7 * oneDay();
export const twoWeeks = () => 14 * oneDay();
export const threeWeeks = () => 21 * oneDay();
export const oneMonth = () => 30 * oneDay();
export const twoMonths = () => 2 * oneMonth();
export const sixtyDays = () => 60 * oneDay();

// Common time intervals used in the app
export const TIME_INTERVALS = {
  HOUR: oneHour(),
  DAY: oneDay(),
  WEEK: oneWeek(),
  TWO_WEEKS: twoWeeks(),
  THREE_WEEKS: threeWeeks(),
  MONTH: oneMonth(),
  TWO_MONTHS: twoMonths(),
  SIXTY_DAYS: sixtyDays(),
} as const;

// Interval options for UI dropdowns
export const INTERVAL_OPTIONS = [
  { value: String(oneHour()), label: '1 Hour' },
  { value: String(oneDay()), label: '1 Day' },
  { value: String(oneWeek()), label: '7 Days' },
  { value: String(oneMonth()), label: '30 Days' },
  { value: String(sixtyDays()), label: '60 Days' },
];
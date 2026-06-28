const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;
const WEEKDAYS_LONG = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const;
const MONTHS_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;
const MONTHS_LONG = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

function parseEventAt(eventAt: string): {
  year: number;
  month: number;
  day: number;
  hours: number;
  minutes: number;
} {
  const [datePart, timePart = "00:00:00"] = eventAt.split("T");
  const [year, month, day] = datePart.split("-").map(Number);
  const [hours, minutes] = timePart.split(":").map(Number);
  return { year, month, day, hours, minutes };
}

function formatTime12Hour(hours: number, minutes: number): string {
  const period = hours >= 12 ? "PM" : "AM";
  const hour12 = hours % 12 || 12;
  const minuteStr = String(minutes).padStart(2, "0");
  return `${hour12}:${minuteStr} ${period}`;
}

export function eventDateKey(eventAt: string): string {
  const [datePart] = eventAt.split("T");
  return datePart;
}

export function isUpcomingEvent(eventAt: string, onOrAfterDateKey: string): boolean {
  return eventDateKey(eventAt) >= onOrAfterDateKey;
}

export function formatEventTime(eventAt: string): string {
  const { hours, minutes } = parseEventAt(eventAt);
  return formatTime12Hour(hours, minutes);
}

export function formatEventDateTime(eventAt: string): string {
  const { year, month, day, hours, minutes } = parseEventAt(eventAt);
  const weekday = WEEKDAYS[new Date(year, month - 1, day).getDay()];
  const monthLabel = MONTHS_SHORT[month - 1];

  return `${weekday}, ${monthLabel} ${day}, ${year} at ${formatTime12Hour(hours, minutes)}`;
}

export function formatMonthLabel(year: number, month: number): string {
  return `${MONTHS_LONG[month]} ${year}`;
}

export function formatDateHeading(dateKey: string): string {
  const [year, month, day] = dateKey.split("-").map(Number);
  const weekday = WEEKDAYS_LONG[new Date(year, month - 1, day).getDay()];
  const monthLabel = MONTHS_SHORT[month - 1];

  return `${weekday}, ${monthLabel} ${day}, ${year}`;
}

export function toDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getCalendarDays(
  year: number,
  month: number,
): (Date | null)[] {
  const firstDay = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const leadingEmptyCells = (firstDay.getDay() + 6) % 7;

  const days: (Date | null)[] = Array.from({ length: leadingEmptyCells }, () => null);

  for (let day = 1; day <= daysInMonth; day += 1) {
    days.push(new Date(year, month, day));
  }

  return days;
}

export function isSameMonth(date: Date, year: number, month: number): boolean {
  return date.getFullYear() === year && date.getMonth() === month;
}

const dateFormat = new Intl.DateTimeFormat("en-NZ", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

// For example "12 – 15 Jan 2027", or one date when both days are the same.
export function formatDateRange(from, to) {
  return dateFormat.formatRange(from, to);
}

export function formatDate(date) {
  return dateFormat.format(date);
}

// Dates are stored and sent as "YYYY-MM-DD" strings, because a Date can land on a
// different day in another time zone.
const DAY_IN_MS = 24 * 60 * 60 * 1000;

const newZealandDate = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Pacific/Auckland",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function toDateString(date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function fromDateString(dateString) {
  const [year, month, day] = dateString.split("-").map(Number);
  return new Date(year, month - 1, day);
}

// False for dates that don't exist, such as "2027-02-30".
export function isDateString(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const time = Date.parse(`${value}T00:00:00Z`);
  return !Number.isNaN(time) && new Date(time).toISOString().startsWith(value);
}

export function addDays(dateString, count) {
  const time = Date.parse(`${dateString}T00:00:00Z`) + count * DAY_IN_MS;
  return new Date(time).toISOString().slice(0, 10);
}

// Counts both the first and the last day.
export function countDays(from, to) {
  return (Date.parse(to) - Date.parse(from)) / DAY_IN_MS + 1;
}

// Every day from the first to the last, including both.
export function listDays(from, to) {
  return Array.from({ length: countDays(from, to) }, (_, index) => addDays(from, index));
}

export function todayInNewZealand() {
  const parts = Object.fromEntries(
    newZealandDate.formatToParts(new Date()).map(({ type, value }) => [type, value]),
  );
  return `${parts.year}-${parts.month}-${parts.day}`;
}

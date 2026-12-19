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

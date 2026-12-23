// Prices are stored in cents. Whole dollars leave out the ".00".
// Null means the price hasn't been set yet.
export function formatPrice(cents) {
  if (cents === null) return "[PRICE]";
  return `$${(cents / 100).toFixed(cents % 100 === 0 ? 0 : 2)}`;
}

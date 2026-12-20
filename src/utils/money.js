// Prices are stored in cents. Whole dollars leave out the ".00".
export function formatPrice(cents) {
  return `$${(cents / 100).toFixed(cents % 100 === 0 ? 0 : 2)}`;
}

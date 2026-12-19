// Days kept free after each rental for return postage and cleaning.
// Changing this doesn't affect rentals that are already accepted.
export const GAP_DAYS = 2;

// The shortest request the server will take, counting the first and last day.
export const MIN_RENTAL_DAYS = 2;

// The longest request the server will take. A safety limit, not a rental policy.
export const MAX_RENTAL_DAYS = 7;

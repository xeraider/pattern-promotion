// Days kept free after each rental for return postage and cleaning.
// Changing this doesn't affect rentals that are already accepted.
export const GAP_DAYS = 2;

// Free days before the function to receive the dress, and after it to return it.
export const BUFFER_DAYS = 1;

// The most function days a customer can request, not counting the buffer days.
export const MAX_FUNCTION_DAYS = 5;

// In cents. Added for each function day after the first, unless the dress has its own fee.
export const DEFAULT_EXTRA_DAY_FEE = 1000;

// The shortest booking you can enter in admin, counting the first and last day.
export const MIN_RENTAL_DAYS = 2;

// The longest booking you can enter in admin. A safety limit, not a rental policy.
export const MAX_RENTAL_DAYS = 7;

// How the customer gets the dress. The keys are saved on requests, so only change the labels.
export const DELIVERY_METHODS = { pickup: "Pickup", delivery: "Delivery" };

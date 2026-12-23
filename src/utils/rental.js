import { BUFFER_DAYS } from "@/data/rentalSettings";
import { addDays } from "@/utils/dates";

// The first and last day of the rental, including the free days around the function.
export function getRentalDates(functionFrom, functionTo) {
  return { from: addDays(functionFrom, -BUFFER_DAYS), to: addDays(functionTo, BUFFER_DAYS) };
}

// In cents: the rental price covers the first function day, and each extra one adds the fee.
// Null if the rental price hasn't been set. `dailyRate` is the rental price's old name.
export function getTotalPrice({ dailyRate, extraDayFee }, functionDays) {
  return dailyRate === null ? null : dailyRate + (functionDays - 1) * extraDayFee;
}

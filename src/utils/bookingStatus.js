// What a request's saved status and dates mean today. "onRent", "overdue" and "returned" are
// worked out here. In the database, all three are still "accepted".
export function getBookingStatus({ status, from, to, returnedAt }, today) {
  if (status !== "accepted") return status;
  if (returnedAt) return "returned";
  if (to < today) return "overdue";
  if (from <= today) return "onRent";
  return "accepted";
}

export const BOOKING_STATUSES = {
  pending: { label: "Pending", tone: "amber" },
  accepted: { label: "Accepted", tone: "green" },
  onRent: { label: "On rent", tone: "blue" },
  overdue: { label: "Overdue", tone: "red" },
  returned: { label: "Returned", tone: "grey" },
  declined: { label: "Declined", tone: "grey" },
  cancelled: { label: "Cancelled", tone: "grey" },
};

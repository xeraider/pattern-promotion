import { AdminStats } from "@/components/AdminShell/AdminShell";
import { listRequests } from "@/lib/requests";
import BookingList from "./BookingList";

export default async function BookingDashboard() {
  // Sends anyone who isn't logged in to the login page.
  const { bookings, today } = await listRequests();
  const count = (status) => bookings.filter((booking) => booking.status === status).length;
  const overdue = count("overdue");

  return (
    <>
      <AdminStats
        stats={[
          {
            label: "Total bookings",
            value: bookings.length,
            note: "Across all statuses",
            icon: "calendar",
          },
          { label: "Accepted", value: count("accepted"), note: "Not started yet", icon: "tick" },
          { label: "Pending", value: count("pending"), note: "Awaiting your decision", icon: "clock" },
          {
            label: "On rent",
            value: count("onRent") + overdue,
            note: overdue > 0 ? `${overdue} overdue` : "Currently with customers",
            icon: "box",
          },
        ]}
      />
      <BookingList bookings={bookings} today={today} />
    </>
  );
}

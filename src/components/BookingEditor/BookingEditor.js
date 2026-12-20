import { notFound } from "next/navigation";
import BookingForm from "@/components/BookingForm/BookingForm";
import BookingManager from "@/components/BookingManager/BookingManager";
import ResetOnLeave from "@/components/ResetOnLeave/ResetOnLeave";
import WorkflowCard from "@/components/WorkflowCard/WorkflowCard";
import { listStock } from "@/lib/dresses";
import { getRequest } from "@/lib/requests";
import { todayInNewZealand } from "@/utils/dates";

export async function NewBooking() {
  const stock = await listStock();
  const items = stock
    .filter(({ size }) => size !== null)
    .map(({ slug, name, size }) => ({ value: `${size}:${slug}`, label: `${name} · ${size}` }));

  return (
    <WorkflowCard
      backLabel="Back to bookings"
      backHref="/admin/bookings"
      section="Bookings"
      title="New booking"
      description="Add a booking with the customer, dress and rental dates."
    >
      <ResetOnLeave>
        <BookingForm items={items} today={todayInNewZealand()} />
      </ResetOnLeave>
    </WorkflowCard>
  );
}

// `params` is a promise, so it's read here, inside the page's Suspense.
export async function ManageBooking({ params }) {
  const { id } = await params;
  const booking = await getRequest(id);
  if (!booking) notFound();

  return (
    <ResetOnLeave>
      <BookingManager booking={booking} />
    </ResetOnLeave>
  );
}

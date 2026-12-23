"use client";

import { useActionState, useState } from "react";
import AdminButton from "@/components/AdminButton/AdminButton";
import StatusBadge from "@/components/StatusBadge/StatusBadge";
import WorkflowCard, { WorkflowActions } from "@/components/WorkflowCard/WorkflowCard";
import { DELIVERY_METHODS } from "@/data/rentalSettings";
import { BOOKING_STATUSES } from "@/utils/bookingStatus";
import { formatDate, formatDateRange, fromDateString } from "@/utils/dates";
import { formatPrice } from "@/utils/money";
import { decideRequest } from "./decideRequest";
import styles from "./BookingManager.module.css";

const timeFormat = new Intl.DateTimeFormat("en-NZ", {
  timeZone: "Pacific/Auckland",
  dateStyle: "medium",
  timeStyle: "short",
});

const decisions = {
  accepted: {
    button: "Accept request",
    title: "Accept request?",
    description: "This sets aside a dress for these dates and emails the customer.",
    variant: "primary",
  },
  declined: {
    button: "Decline request",
    title: "Decline request?",
    description: "The customer is emailed. This can't be undone.",
    variant: "danger",
  },
  cancelled: {
    button: "Cancel booking",
    title: "Cancel booking?",
    description: "This frees the dates and emails the customer. It can't be undone.",
    variant: "danger",
  },
  returned: {
    button: "Mark returned",
    title: "Mark as returned?",
    description: "Use this when the dress is back with you. The customer isn't emailed.",
    variant: "primary",
  },
};

function getChoices({ status, canCancel }) {
  if (status === "pending") return ["accepted", "declined"];
  if (status === "onRent" || status === "overdue") return ["returned"];
  return canCancel ? ["cancelled"] : [];
}

export default function BookingManager({ booking }) {
  const [choice, setChoice] = useState(null);
  const choices = getChoices(booking);

  // Once a decision is saved, the booking no longer offers that choice.
  if (choices.includes(choice)) {
    return <ConfirmDecision booking={booking} choice={choice} onBack={() => setChoice(null)} />;
  }

  return (
    <WorkflowCard
      backLabel="Back to bookings"
      backHref="/admin/bookings"
      section="Bookings"
      title="Manage booking"
      description="Review the customer and rental dates before making a decision."
    >
      <BookingOverview booking={booking} />
      {choices.length > 0 && (
        <section className={styles.decisions}>
          <h2 className={styles.heading}>
            {booking.status === "pending" ? "Request decision" : "Next step"}
          </h2>
          <div className={styles.choices}>
            {choices.map((id) => (
              <AdminButton key={id} variant={decisions[id].variant} onClick={() => setChoice(id)}>
                {decisions[id].button}
              </AdminButton>
            ))}
          </div>
        </section>
      )}
    </WorkflowCard>
  );
}

function ConfirmDecision({ booking, choice, onBack }) {
  const [state, formAction, pending] = useActionState(decideRequest, {});
  const { title, description, button, variant } = decisions[choice];

  return (
    <WorkflowCard
      backLabel="Back to booking"
      onBack={onBack}
      section="Bookings"
      title={title}
      description={description}
    >
      <dl className={styles.overview}>
        <Detail label="Booking">{booking.reference ? `#${booking.reference}` : "–"}</Detail>
        <Detail label="Customer">{booking.name}</Detail>
        <Detail label="Rental item">
          {booking.dressName} · {booking.size}
        </Detail>
        <Detail label="Dates">
          {formatDate(fromDateString(booking.from))} to {formatDate(fromDateString(booking.to))}
        </Detail>
      </dl>
      {state.error && (
        <p role="alert" className={styles.error}>
          {state.error}
        </p>
      )}
      <form action={formAction}>
        <input type="hidden" name="id" value={booking.id} />
        <input type="hidden" name="decision" value={choice} />
        <WorkflowActions>
          <AdminButton onClick={onBack} disabled={pending}>
            Go back
          </AdminButton>
          <AdminButton type="submit" variant={variant} disabled={pending}>
            {pending ? "Saving…" : button}
          </AdminButton>
        </WorkflowActions>
      </form>
    </WorkflowCard>
  );
}

// What the last email to the customer should have told them.
function getEmailSubject(status) {
  if (status === "pending") return "received";
  return status === "declined" || status === "cancelled" ? status : "accepted";
}

function BookingOverview({ booking }) {
  const { label, tone } = BOOKING_STATUSES[booking.status];

  return (
    <>
      {!booking.isEmailSent && (
        <p className={styles.error}>
          Email not sent: the customer hasn&apos;t been told this request was{" "}
          {getEmailSubject(booking.status)}.
        </p>
      )}
      <div className={styles.box}>
        <div className={styles.top}>
          <p className={styles.reference}>{booking.reference && `#${booking.reference}`}</p>
          <StatusBadge tone={tone}>{label}</StatusBadge>
        </div>
        <dl className={styles.details}>
          <Detail label="Customer">{booking.name}</Detail>
          <Detail label="Rental item">
            {booking.dressName} · {booking.size}
          </Detail>
          <Detail label="Email">
            <a href={`mailto:${encodeURIComponent(booking.email)}`}>{booking.email}</a>
          </Detail>
          <Detail label="Phone">
            {booking.phone ? (
              <a href={`tel:${booking.phone.replace(/[^\d+]/g, "")}`}>{booking.phone}</a>
            ) : (
              "–"
            )}
          </Detail>
          <Detail label="First day">{formatDate(fromDateString(booking.from))}</Detail>
          <Detail label="Last day">{formatDate(fromDateString(booking.to))}</Detail>
          <Detail label="Function">
            {booking.functionFrom
              ? formatDateRange(
                  fromDateString(booking.functionFrom),
                  fromDateString(booking.functionTo),
                )
              : "–"}
          </Detail>
          <Detail label="Rental price">
            {booking.totalPrice === null ? "–" : formatPrice(booking.totalPrice)}
          </Detail>
          <Detail label="Pickup or delivery">
            {DELIVERY_METHODS[booking.deliveryMethod] ?? "–"}
          </Detail>
          {booking.deliveryMethod !== "pickup" && (
            <Detail label="Delivery address">{booking.address || "–"}</Detail>
          )}
          <Detail label="Copy">
            {booking.copyCode ?? (booking.status === "pending" ? "Chosen when you accept" : "–")}
          </Detail>
          <Detail label="Added">{timeFormat.format(booking.createdAt)}</Detail>
          {booking.returnedAt && (
            <Detail label="Returned">{timeFormat.format(booking.returnedAt)}</Detail>
          )}
          {booking.message && <Detail label="Message">{booking.message}</Detail>}
        </dl>
      </div>
    </>
  );
}

function Detail({ label, children }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

"use client";

import { RowLink, TwoLines } from "@/components/AdminCell/AdminCell";
import AdminList from "@/components/AdminList/AdminList";
import StatusBadge from "@/components/StatusBadge/StatusBadge";
import { BOOKING_STATUSES } from "@/utils/bookingStatus";
import { addDays, formatDate, fromDateString } from "@/utils/dates";

const columns = [
  {
    label: "Customer",
    area: "main",
    render: (booking) => <TwoLines title={booking.name}>{booking.email}</TwoLines>,
  },
  {
    label: "Rental item",
    area: "extra",
    render: (booking) => (
      <TwoLines title={booking.dressName}>
        {[booking.size, booking.sku].filter(Boolean).join(" · ")}
      </TwoLines>
    ),
  },
  { label: "Booking", render: (booking) => (booking.reference ? `#${booking.reference}` : "–") },
  { label: "First day", render: (booking) => formatDate(fromDateString(booking.from)) },
  { label: "Last day", render: (booking) => formatDate(fromDateString(booking.to)) },
  {
    label: "Status",
    area: "status",
    render: ({ status }) => (
      <StatusBadge tone={BOOKING_STATUSES[status].tone}>{BOOKING_STATUSES[status].label}</StatusBadge>
    ),
  },
  {
    label: "Action",
    area: "action",
    render: (booking) => (
      <RowLink href={`/admin/bookings/${booking.id}`} label={`${booking.name}, ${booking.dressName}`}>
        Manage booking
      </RowLink>
    ),
  },
];

const statusFilter = {
  id: "status",
  label: "All statuses",
  options: Object.entries(BOOKING_STATUSES).map(([value, { label }]) => ({ value, label })),
  matches: (booking, value) => booking.status === value,
};

export default function BookingList({ bookings, today }) {
  const nextWeek = addDays(today, 7);
  const dateFilter = {
    id: "dates",
    label: "All dates",
    options: [
      { value: "week", label: "Starts in 7 days" },
      { value: "current", label: "Now and later" },
      { value: "past", label: "Past" },
    ],
    matches: ({ from, to }, value) => {
      if (value === "week") return from >= today && from <= nextWeek;
      return value === "current" ? to >= today : to < today;
    },
  };

  return (
    <AdminList
      title="Customer bookings"
      description="Review requests, rentals and returns."
      addHref="/admin/bookings/new"
      addLabel="New booking"
      noun="booking"
      rows={bookings}
      getKey={(booking) => booking.id}
      getText={({ name, email, reference, dressName, sku }) =>
        `${name} ${email} #${reference} ${dressName} ${sku}`
      }
      searchLabel="Search by customer or booking ID"
      filters={[statusFilter, dateFilter]}
      columns={columns}
    />
  );
}

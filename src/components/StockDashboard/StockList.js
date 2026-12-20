"use client";

import { RowLink, TwoLines } from "@/components/AdminCell/AdminCell";
import AdminList from "@/components/AdminList/AdminList";
import StatusBadge from "@/components/StatusBadge/StatusBadge";
import { SIZES } from "@/data/dressOptions";

const STATUSES = {
  available: { label: "Available", tone: "green" },
  low: { label: "Low stock", tone: "amber" },
  unavailable: { label: "Unavailable", tone: "grey" },
  none: { label: "No copies yet", tone: "grey" },
};

const filters = [
  {
    id: "status",
    label: "All statuses",
    options: Object.entries(STATUSES).map(([value, { label }]) => ({ value, label })),
    matches: (row, value) => row.status === value,
  },
  {
    id: "size",
    label: "All sizes",
    options: SIZES.map((size) => ({ value: size, label: size })),
    matches: (row, value) => row.size === value,
  },
];

const columns = [
  {
    label: "Rental item",
    area: "main",
    render: (row) => (
      <TwoLines title={row.name}>
        {row.sku} · {row.colour}
        {row.isHidden && " · Hidden from the site"}
      </TwoLines>
    ),
  },
  { label: "Size", render: (row) => row.size ?? "–" },
  { label: "Total units", render: (row) => row.total },
  { label: "On rent", render: (row) => row.onRent },
  { label: "In care", render: (row) => row.inCare },
  { label: "Available", render: (row) => <strong>{row.available}</strong> },
  {
    label: "Status",
    area: "status",
    render: (row) => (
      <StatusBadge tone={STATUSES[row.status].tone}>{STATUSES[row.status].label}</StatusBadge>
    ),
  },
  {
    label: "Action",
    area: "action",
    render: (row) => (
      <RowLink href={`/admin/stock/${row.slug}`} label={row.name}>
        Edit item
      </RowLink>
    ),
  },
];

export default function StockList({ rows }) {
  return (
    <AdminList
      title="Rental inventory"
      description="Track availability and update rental stock."
      addHref="/admin/stock/new"
      addLabel="Add rental item"
      noun="item"
      rows={rows}
      getKey={(row) => `${row.slug}:${row.size}`}
      getText={(row) => `${row.name} ${row.sku} ${row.colour}`}
      searchLabel="Search by item or SKU"
      filters={filters}
      columns={columns}
    />
  );
}

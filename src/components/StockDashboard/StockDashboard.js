import { AdminStats } from "@/components/AdminShell/AdminShell";
import { listStock } from "@/lib/dresses";
import StockList from "./StockList";

function sum(rows, field) {
  return rows.reduce((total, row) => total + row[field], 0);
}

export default async function StockDashboard() {
  // Sends anyone who isn't logged in to the login page.
  const rows = await listStock();
  const dressCount = new Set(rows.map(({ slug }) => slug)).size;

  return (
    <>
      <AdminStats
        stats={[
          {
            label: "Total units",
            value: sum(rows, "total"),
            note: `Across ${dressCount} dress ${dressCount === 1 ? "listing" : "listings"}`,
            icon: "box",
          },
          { label: "Available", value: sum(rows, "available"), note: "Ready to rent", icon: "tick" },
          {
            label: "On rent",
            value: sum(rows, "onRent"),
            note: "Currently with customers",
            icon: "clock",
          },
          { label: "In care", value: sum(rows, "inCare"), note: "Cleaning or repair", icon: "spark" },
        ]}
      />
      <StockList rows={rows} />
    </>
  );
}

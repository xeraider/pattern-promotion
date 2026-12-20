import { Suspense } from "react";
import AdminShell from "@/components/AdminShell/AdminShell";
import StockDashboard from "@/components/StockDashboard/StockDashboard";
import styles from "../page.module.css";

export const metadata = {
  title: "Stock | Pattern Promotion",
  robots: { index: false, follow: false },
};

export default function StockPage() {
  return (
    <main className={styles.main}>
      <AdminShell active="stock">
        <Suspense fallback={<p>Loading stock…</p>}>
          <StockDashboard />
        </Suspense>
      </AdminShell>
    </main>
  );
}

import { Suspense } from "react";
import AdminShell from "@/components/AdminShell/AdminShell";
import BookingDashboard from "@/components/BookingDashboard/BookingDashboard";
import styles from "../page.module.css";

export const metadata = {
  title: "Bookings | Pattern Promotion",
  robots: { index: false, follow: false },
};

export default function BookingsPage() {
  return (
    <main className={styles.main}>
      <AdminShell active="bookings">
        <Suspense fallback={<p>Loading bookings…</p>}>
          <BookingDashboard />
        </Suspense>
      </AdminShell>
    </main>
  );
}

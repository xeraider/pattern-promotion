import { Suspense } from "react";
import { ManageBooking } from "@/components/BookingEditor/BookingEditor";
import styles from "../../page.module.css";

export const metadata = {
  title: "Manage booking | Pattern Promotion",
  robots: { index: false, follow: false },
};

export default function ManageBookingPage({ params }) {
  return (
    <main className={styles.main}>
      <Suspense fallback={<p>Loading…</p>}>
        <ManageBooking params={params} />
      </Suspense>
    </main>
  );
}

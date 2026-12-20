import { Suspense } from "react";
import { NewBooking } from "@/components/BookingEditor/BookingEditor";
import styles from "../../page.module.css";

export const metadata = {
  title: "New booking | Pattern Promotion",
  robots: { index: false, follow: false },
};

export default function NewBookingPage() {
  return (
    <main className={styles.main}>
      <Suspense fallback={<p>Loading…</p>}>
        <NewBooking />
      </Suspense>
    </main>
  );
}

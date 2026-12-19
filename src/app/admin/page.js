import { Suspense } from "react";
import AdminRequests from "@/components/AdminRequests/AdminRequests";
import styles from "./page.module.css";

export const metadata = {
  title: "Requests | Pattern Promotion",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return (
    <main className={styles.main}>
      <Suspense fallback={<p>Loading requests…</p>}>
        <AdminRequests />
      </Suspense>
    </main>
  );
}

import { Suspense } from "react";
import { EditDress } from "@/components/DressEditor/DressEditor";
import styles from "../../page.module.css";

export const metadata = {
  title: "Edit rental item | Pattern Promotion",
  robots: { index: false, follow: false },
};

export default function EditDressPage({ params }) {
  return (
    <main className={styles.main}>
      <Suspense fallback={<p>Loading…</p>}>
        <EditDress params={params} />
      </Suspense>
    </main>
  );
}

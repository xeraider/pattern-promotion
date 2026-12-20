import { Suspense } from "react";
import { NewDress } from "@/components/DressEditor/DressEditor";
import styles from "../../page.module.css";

export const metadata = {
  title: "Add rental item | Pattern Promotion",
  robots: { index: false, follow: false },
};

export default function NewDressPage() {
  return (
    <main className={styles.main}>
      <Suspense fallback={<p>Loading…</p>}>
        <NewDress />
      </Suspense>
    </main>
  );
}

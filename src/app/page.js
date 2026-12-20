import { Suspense } from "react";
import DressCatalogue, {
  DressCatalogueLoading,
} from "@/components/DressCatalogue/DressCatalogue";
import styles from "./page.module.css";

export default function Home() {
  return (
    <main className={styles.main}>
      <h1 className={styles.heading}>Dresses to rent</h1>
      <Suspense fallback={<DressCatalogueLoading />}>
        <DressCatalogue />
      </Suspense>
    </main>
  );
}

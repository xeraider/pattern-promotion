import DressGrid from "@/components/DressGrid/DressGrid";
import { dresses } from "@/data/dresses";
import styles from "./page.module.css";

export default function Home() {
  return (
    <main className={styles.main}>
      <h1 className={styles.heading}>Dresses to rent</h1>
      <DressGrid dresses={dresses} />
    </main>
  );
}

import { connection } from "next/server";
import DressGrid from "@/components/DressGrid/DressGrid";
import { getPublicDresses } from "@/lib/dresses";
import styles from "./DressCatalogue.module.css";

export default async function DressCatalogue() {
  // Waits for a real visit, so the site can be built without a database.
  await connection();

  let dresses;
  try {
    dresses = await getPublicDresses();
  } catch (error) {
    console.error("Dresses not loaded:", error.message);
    return <p className={styles.message}>We couldn&apos;t load the dresses. Please try again soon.</p>;
  }

  if (dresses.length === 0) {
    return <p className={styles.message}>There are no dresses to show right now.</p>;
  }
  return <DressGrid dresses={dresses} />;
}

export function DressCatalogueLoading() {
  return <p className={styles.message}>Loading dresses…</p>;
}

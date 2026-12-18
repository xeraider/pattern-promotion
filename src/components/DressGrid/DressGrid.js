import DressCard from "@/components/DressCard/DressCard";
import styles from "./DressGrid.module.css";

export default function DressGrid({ dresses }) {
  return (
    <ul className={styles.grid}>
      {dresses.map((dress, index) => (
        <li key={dress.slug}>
          {/* Preload the first row of photos so the top of the page appears quickly. */}
          <DressCard dress={dress} preload={index < 4} />
        </li>
      ))}
    </ul>
  );
}

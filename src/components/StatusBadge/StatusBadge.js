import styles from "./StatusBadge.module.css";

// `tone` is "green", "amber", "blue", "red" or "grey".
export default function StatusBadge({ tone, children }) {
  return <span className={`${styles.badge} ${styles[tone]}`}>{children}</span>;
}

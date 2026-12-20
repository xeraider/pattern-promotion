import styles from "./AdminIcon.module.css";

// `name` is a class in AdminIcon.module.css. Icons are decorative and take the text colour.
export default function AdminIcon({ name }) {
  return <span aria-hidden="true" className={`${styles.icon} ${styles[name]}`} />;
}

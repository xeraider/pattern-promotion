import Link from "next/link";
import AdminIcon from "@/components/AdminIcon/AdminIcon";
import styles from "./AdminCell.module.css";

// Two lines of text in a list, such as a name and an email address.
export function TwoLines({ title, children }) {
  return (
    <>
      <p className={styles.title}>{title}</p>
      <p className={styles.note}>{children}</p>
    </>
  );
}

// `label` says which row the link is for, for screen readers.
export function RowLink({ href, label, children }) {
  return (
    <Link href={href} aria-label={`${children}: ${label}`} className={styles.link}>
      {children}
      <AdminIcon name="arrowRight" />
    </Link>
  );
}

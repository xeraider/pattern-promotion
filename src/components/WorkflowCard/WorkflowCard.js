import Link from "next/link";
import AdminIcon from "@/components/AdminIcon/AdminIcon";
import styles from "./WorkflowCard.module.css";

// The centred card for adding or managing one thing. Give `backHref` for a link or `onBack`
// for a button.
export default function WorkflowCard({
  backLabel,
  backHref,
  onBack,
  section,
  title,
  description,
  children,
}) {
  const back = (
    <>
      <AdminIcon name="chevronLeft" />
      {backLabel}
    </>
  );

  return (
    <div className={styles.panel}>
      {backHref ? (
        <Link href={backHref} className={styles.back}>
          {back}
        </Link>
      ) : (
        <button type="button" onClick={onBack} className={styles.back}>
          {back}
        </button>
      )}

      <div className={styles.card}>
        <div>
          <p className={styles.label}>Rental operations / {section}</p>
          <h1 className={styles.title}>{title}</h1>
          <p className={styles.description}>{description}</p>
        </div>
        {children}
      </div>
    </div>
  );
}

export function WorkflowActions({ children }) {
  return <div className={styles.actions}>{children}</div>;
}

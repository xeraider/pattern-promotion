import { useId } from "react";
import styles from "./AdminField.module.css";

// A label, a control and its error. `as` is "input", "select" or "textarea".
export default function AdminField({ as: Control = "input", label, hint, error, ...props }) {
  const id = useId();
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ");

  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      <Control
        {...props}
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy || undefined}
        className={styles.control}
      />
      {hint && (
        <p id={`${id}-hint`} className={styles.hint}>
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} role="alert" className={styles.error}>
          {error}
        </p>
      )}
    </div>
  );
}

// A heading with fields under it, two to a row where there's room.
export function AdminFieldGroup({ title, children }) {
  return (
    <section className={styles.group}>
      <h2 className={styles.title}>{title}</h2>
      <div className={styles.fields}>{children}</div>
    </section>
  );
}

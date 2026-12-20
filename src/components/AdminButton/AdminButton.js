import Link from "next/link";
import styles from "./AdminButton.module.css";

// `variant` is "primary", "secondary" or "danger". With an `href` it's a link.
export default function AdminButton({ variant = "secondary", href, children, ...props }) {
  const className = `${styles.button} ${styles[variant] ?? ""}`;
  if (href) {
    return (
      <Link href={href} className={className} {...props}>
        {children}
      </Link>
    );
  }
  return (
    <button type="button" className={className} {...props}>
      {children}
    </button>
  );
}

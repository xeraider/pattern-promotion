import Link from "next/link";
import AdminButton from "@/components/AdminButton/AdminButton";
import AdminIcon from "@/components/AdminIcon/AdminIcon";
import { logOut } from "@/components/AdminLogin/adminSession";
import styles from "./AdminShell.module.css";

const TABS = [
  { id: "stock", href: "/admin/stock", icon: "box", label: "Stock management" },
  { id: "bookings", href: "/admin/bookings", icon: "calendar", label: "Customer bookings" },
];

// The heading and tabs. `active` is the id of the open tab.
export default function AdminShell({ active, children }) {
  return (
    <div className={styles.shell}>
      <div className={styles.intro}>
        <div>
          <p className={styles.label}>Rental operations</p>
          <h1 className={styles.title}>Admin dashboard</h1>
          <p className={styles.description}>
            Manage dress rentals and customer bookings in one place.
          </p>
        </div>
        <form action={logOut}>
          <AdminButton type="submit">Log out</AdminButton>
        </form>
      </div>

      <nav aria-label="Admin" className={styles.tabs}>
        {TABS.map((tab) => (
          <Link
            key={tab.id}
            href={tab.href}
            aria-current={tab.id === active ? "page" : undefined}
            className={styles.tab}
          >
            <AdminIcon name={tab.icon} />
            {tab.label}
          </Link>
        ))}
      </nav>

      {children}
    </div>
  );
}

// `stats` is a list of { label, value, note, icon }.
export function AdminStats({ stats }) {
  return (
    <dl className={styles.stats}>
      {stats.map((stat) => (
        <div key={stat.label} className={styles.stat}>
          <dt className={styles.statLabel}>
            {stat.label}
            <span className={styles.tile}>
              <AdminIcon name={stat.icon} />
            </span>
          </dt>
          <dd className={styles.statValue}>{stat.value}</dd>
          <dd className={styles.statNote}>{stat.note}</dd>
        </div>
      ))}
    </dl>
  );
}

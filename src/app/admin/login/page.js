import AdminLogin from "@/components/AdminLogin/AdminLogin";
import styles from "../page.module.css";

export const metadata = {
  title: "Admin login | Pattern Promotion",
  robots: { index: false, follow: false },
};

export default function AdminLoginPage() {
  return (
    <main className={styles.main}>
      <AdminLogin />
    </main>
  );
}

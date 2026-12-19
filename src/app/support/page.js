import SupportForm from "@/components/SupportForm/SupportForm";
import styles from "./page.module.css";

export const metadata = {
  title: "Support | Pattern Promotion",
};

export default function SupportPage() {
  return (
    <main className={styles.main}>
      <SupportForm />
    </main>
  );
}

import TermsContent from "@/components/TermsContent/TermsContent";
import styles from "./page.module.css";

export const metadata = {
  title: "Terms & Conditions | Pattern Promotion",
};

export default function TermsPage() {
  return (
    <main className={styles.main}>
      <TermsContent />
    </main>
  );
}

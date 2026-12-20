import TermsContent from "@/components/TermsContent/TermsContent";
import { refundIntro, refundSections } from "@/data/refundPolicy";
import styles from "./page.module.css";

export const metadata = {
  title: "Cancellation and Refund Policy | Pattern Promotion",
};

export default function RefundsPage() {
  return (
    <main className={styles.main}>
      <TermsContent title="Cancellation and Refund Policy" intro={refundIntro} sections={refundSections} />
    </main>
  );
}

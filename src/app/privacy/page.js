import TermsContent from "@/components/TermsContent/TermsContent";
import { privacyIntro, privacySections } from "@/data/privacyPolicy";
import styles from "./page.module.css";

export const metadata = {
  title: "Privacy Policy | Pattern Promotion",
};

export default function PrivacyPage() {
  return (
    <main className={styles.main}>
      <TermsContent title="Privacy Policy" intro={privacyIntro} sections={privacySections} />
    </main>
  );
}

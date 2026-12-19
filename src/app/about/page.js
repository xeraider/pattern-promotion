import AboutInfo from "@/components/AboutInfo/AboutInfo";
import styles from "./page.module.css";

export const metadata = {
  title: "About | Pattern Promotion",
};

export default function AboutPage() {
  return (
    <main className={styles.main}>
      <AboutInfo />
    </main>
  );
}

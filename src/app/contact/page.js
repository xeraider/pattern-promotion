import ContactForm from "@/components/ContactForm/ContactForm";
import styles from "./page.module.css";

export const metadata = {
  title: "Contact Us | Pattern Promotion",
};

export default function ContactPage() {
  return (
    <main className={styles.main}>
      <ContactForm />
    </main>
  );
}

import Image from "next/image";
import Link from "next/link";
import styles from "./ThanksMessage.module.css";

// Outside the component so it only runs when the heading first appears.
function focusOnAppear(element) {
  element?.focus();
}

// Shown once a form is sent. On a page it is a card that links home. In a modal,
// pass `onClose`: the modal is already the card, and closing it shows the home page.
export default function ThanksMessage({ title, children, onClose }) {
  const Heading = onClose ? "h2" : "h1";

  return (
    <section className={onClose ? styles.thanks : `${styles.thanks} ${styles.card}`}>
      <div className={styles.badge}>
        <Image src="/images/icons/check.svg" alt="" width={26} height={26} />
      </div>
      <div className={styles.message}>
        <Heading ref={focusOnAppear} tabIndex={-1} className={styles.title}>
          {title}
        </Heading>
        <p className={styles.text}>{children}</p>
      </div>
      {onClose ? (
        <button type="button" className={styles.home} onClick={onClose}>
          Back to home
        </button>
      ) : (
        <Link href="/" className={styles.home}>
          Back to home
        </Link>
      )}
    </section>
  );
}

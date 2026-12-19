import styles from "./ContactForm.module.css";

// Submit stays disabled until there is somewhere to send the messages.
export default function ContactForm() {
  return (
    <form className={styles.form}>
      <h1 className={styles.title}>Contact Us</h1>

      <div className={styles.field}>
        <label htmlFor="contact-name">Name *</label>
        <input
          id="contact-name"
          name="name"
          type="text"
          autoComplete="name"
          placeholder="E.g. John"
          required
          className={styles.control}
        />
      </div>

      <div className={styles.field}>
        <label htmlFor="contact-email">Email *</label>
        <input
          id="contact-email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="E.g. john@example.com"
          required
          className={styles.control}
        />
      </div>

      <div className={styles.field}>
        <label htmlFor="contact-message">Describe your problem *</label>
        <textarea
          id="contact-message"
          name="message"
          required
          className={`${styles.control} ${styles.message}`}
        />
      </div>

      <div className={styles.field}>
        <button
          type="submit"
          disabled
          aria-describedby="contact-status"
          className={styles.button}
        >
          Submit
        </button>
      </div>
    </form>
  );
}

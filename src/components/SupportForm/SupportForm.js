import styles from "./SupportForm.module.css";

// Submit stays disabled until there is somewhere to send the messages.
export default function SupportForm() {
  return (
    <form className={styles.form}>
      <h1 className={styles.title}>Support</h1>

      <div className={styles.field}>
        <label htmlFor="support-name">Name *</label>
        <input
          id="support-name"
          name="name"
          type="text"
          autoComplete="name"
          placeholder="E.g. John"
          required
          className={styles.control}
        />
      </div>

      <div className={styles.field}>
        <label htmlFor="support-email">Email *</label>
        <input
          id="support-email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="E.g. john@example.com"
          required
          className={styles.control}
        />
      </div>

      <div className={styles.field}>
        <label htmlFor="support-message">Describe your problem *</label>
        <textarea
          id="support-message"
          name="message"
          required
          className={`${styles.control} ${styles.message}`}
        />
      </div>

      <div className={styles.field}>
        <button
          type="submit"
          disabled
          className={styles.button}
        >
          Submit
        </button>
      </div>
    </form>
  );
}

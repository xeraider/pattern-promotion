"use client";

import { startTransition, useActionState, useLayoutEffect } from "react";
import { sendSupportMessage } from "./sendSupportMessage";
import styles from "./SupportForm.module.css";

const initialState = { status: "idle" };

const problems = {
  failed: "Your message couldn't be sent. Please try again.",
  limited: "You've sent a lot of messages. Please try again in an hour.",
};

// Sending `null` instead of form data resets the form.
function submitOrReset(previousState, formData) {
  if (formData === null) return initialState;
  return sendSupportMessage(previousState, formData);
}

// Outside the component so it only runs when the heading first appears.
function focusOnAppear(element) {
  element?.focus();
}

export default function SupportForm() {
  const [state, formAction, pending] = useActionState(
    submitOrReset,
    initialState,
  );
  const { status, errors = {}, values = {} } = state;

  // `cacheComponents` hides this page instead of removing it, so clear the
  // thank-you message on leaving. Unsent drafts are kept.
  useLayoutEffect(() => {
    if (status !== "success") return;
    return () => startTransition(() => formAction(null));
  }, [status, formAction]);

  if (status === "success") {
    return (
      <section className={`${styles.form} ${styles.thanks}`}>
        <h1 ref={focusOnAppear} tabIndex={-1} className={styles.title}>
          Thanks for your message
        </h1>
        <p className={styles.status}>
          We&apos;ve received it and will reply by email.
        </p>
      </section>
    );
  }

  return (
    <form action={formAction} className={styles.form}>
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
          defaultValue={values.name}
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name && "support-name-error"}
          className={styles.control}
        />
        <FieldError id="support-name-error" messages={errors.name} />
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
          defaultValue={values.email}
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email && "support-email-error"}
          className={styles.control}
        />
        <FieldError id="support-email-error" messages={errors.email} />
      </div>

      <div className={styles.field}>
        <label htmlFor="support-message">Describe your problem *</label>
        <textarea
          id="support-message"
          name="message"
          required
          defaultValue={values.message}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errors.message && "support-message-error"}
          className={`${styles.control} ${styles.message}`}
        />
        <FieldError id="support-message-error" messages={errors.message} />
      </div>

      {/* Catches bots: hidden from people, so it should always be empty. */}
      <div className={styles.honeypot} aria-hidden="true">
        <label htmlFor="support-extra">Leave this empty</label>
        <input
          id="support-extra"
          name="pp-extra"
          type="text"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      <div className={styles.field}>
        <button type="submit" disabled={pending} className={styles.button}>
          {pending ? "Sending…" : "Submit"}
        </button>
        {problems[status] && (
          <p role="alert" className={styles.error}>
            {problems[status]}
          </p>
        )}
      </div>
    </form>
  );
}

function FieldError({ id, messages }) {
  if (!messages) return null;
  return (
    <p id={id} role="alert" className={styles.error}>
      {messages[0]}
    </p>
  );
}

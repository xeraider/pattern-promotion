"use client";

import { useActionState } from "react";
import { decideRequest } from "./decideRequest";
import styles from "./AdminRequests.module.css";

export default function DecisionButtons({ id }) {
  const [state, formAction, pending] = useActionState(decideRequest, {});

  // Cancelling the submit also stops the form's action.
  function confirmDecision(event) {
    const verb = event.nativeEvent.submitter?.value === "accepted" ? "Accept" : "Decline";
    if (!window.confirm(`${verb} this request and email the customer?`)) event.preventDefault();
  }

  return (
    <form action={formAction} onSubmit={confirmDecision}>
      <input type="hidden" name="id" value={id} />
      <div className={styles.actions}>
        <button
          type="submit"
          name="decision"
          value="accepted"
          disabled={pending}
          className={styles.accept}
        >
          Accept
        </button>
        <button
          type="submit"
          name="decision"
          value="declined"
          disabled={pending}
          className={styles.decline}
        >
          Decline
        </button>
      </div>
      {state.error && (
        <p role="alert" className={styles.error}>
          {state.error}
        </p>
      )}
    </form>
  );
}

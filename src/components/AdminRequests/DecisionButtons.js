"use client";

import { useActionState } from "react";
import { decideRequest } from "./decideRequest";
import styles from "./AdminRequests.module.css";

const verbs = { accepted: "Accept", declined: "Decline", cancelled: "Cancel" };

// Pending requests can be accepted or declined. Accepted ones can be cancelled.
export default function DecisionButtons({ id, isPending }) {
  const [state, formAction, pending] = useActionState(decideRequest, {});

  // Cancelling the submit also stops the form's action.
  function confirmDecision(event) {
    const verb = verbs[event.nativeEvent.submitter?.value];
    if (!window.confirm(`${verb} this request and email the customer?`)) event.preventDefault();
  }

  return (
    <form action={formAction} onSubmit={confirmDecision}>
      <input type="hidden" name="id" value={id} />
      <div className={styles.actions}>
        {isPending && (
          <button
            type="submit"
            name="decision"
            value="accepted"
            disabled={pending}
            className={styles.accept}
          >
            Accept
          </button>
        )}
        <button
          type="submit"
          name="decision"
          value={isPending ? "declined" : "cancelled"}
          disabled={pending}
          className={styles.decline}
        >
          {isPending ? "Decline" : "Cancel request"}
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

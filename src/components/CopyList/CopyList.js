"use client";

import { useActionState } from "react";
import AdminButton from "@/components/AdminButton/AdminButton";
import AdminField from "@/components/AdminField/AdminField";
import StatusBadge from "@/components/StatusBadge/StatusBadge";
import { MAX_COPIES_PER_SIZE, SIZES } from "@/data/dressOptions";
import { addMoreCopies, changeCopy } from "./changeCopies";
import styles from "./CopyList.module.css";

export default function CopyList({ slug, copies }) {
  const [state, formAction, pending] = useActionState(addMoreCopies, {});

  return (
    <section className={styles.section}>
      <h2 className={styles.heading}>Copies ({copies.length})</h2>
      <p className={styles.muted}>
        Each physical dress has its own row. A copy in care isn&apos;t given to new rentals.
      </p>

      {copies.length > 0 && (
        <ul className={styles.copies}>
          {copies.map((copy) => (
            <Copy key={copy.id} copy={copy} />
          ))}
        </ul>
      )}

      <form action={formAction} className={styles.add}>
        <input type="hidden" name="slug" value={slug} />
        <AdminField as="select" label="Size" name="size">
          {SIZES.map((size) => (
            <option key={size}>{size}</option>
          ))}
        </AdminField>
        <AdminField
          label="Quantity"
          name="quantity"
          type="number"
          min={1}
          max={MAX_COPIES_PER_SIZE}
          defaultValue={1}
          required
        />
        <AdminButton type="submit" disabled={pending}>
          {pending ? "Adding…" : "Add copies"}
        </AdminButton>
      </form>
      {state.error && (
        <p role="alert" className={styles.error}>
          {state.error}
        </p>
      )}
    </section>
  );
}

function Copy({ copy }) {
  const [state, formAction, pending] = useActionState(changeCopy, {});
  const isOut = copy.isOnRent || copy.isOverdue;
  const upcoming = `${copy.upcoming} upcoming ${copy.upcoming === 1 ? "rental" : "rentals"}`;

  function getQuestion(change) {
    if (change === "retire") return `Delete ${copy.code} for good? This can't be undone.`;
    if (change === "care" && copy.upcoming > 0) {
      return `${copy.code} has ${upcoming}, which won't change. Put it in care?`;
    }
    return null;
  }

  // Cancelling the submit also stops the form's action.
  function confirmChange(event) {
    const question = getQuestion(event.nativeEvent.submitter?.value);
    if (question && !window.confirm(question)) event.preventDefault();
  }

  return (
    <li className={styles.copy}>
      <div>
        <p className={styles.code}>{copy.code}</p>
        <p className={styles.badges}>
          {copy.isOnRent && <StatusBadge tone="blue">On rent</StatusBadge>}
          {copy.isOverdue && <StatusBadge tone="red">Overdue</StatusBadge>}
          {copy.inCare && <StatusBadge tone="amber">In care</StatusBadge>}
          {!isOut && !copy.inCare && <StatusBadge tone="green">Available</StatusBadge>}
          {copy.upcoming > 0 && <span className={styles.muted}>{upcoming}</span>}
        </p>
      </div>
      <form action={formAction} onSubmit={confirmChange} className={styles.actions}>
        <input type="hidden" name="id" value={copy.id} />
        <AdminButton
          type="submit"
          name="change"
          value={copy.inCare ? "available" : "care"}
          disabled={pending}
        >
          {copy.inCare ? "End care" : "Put in care"}
        </AdminButton>
        <AdminButton
          type="submit"
          variant="danger"
          name="change"
          value="retire"
          disabled={pending || isOut || copy.upcoming > 0}
        >
          Retire
        </AdminButton>
      </form>
      {state.error && (
        <p role="alert" className={styles.error}>
          {state.error}
        </p>
      )}
    </li>
  );
}

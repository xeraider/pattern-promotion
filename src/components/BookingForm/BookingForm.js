"use client";

import { startTransition, useActionState, useState } from "react";
import AdminButton from "@/components/AdminButton/AdminButton";
import AdminField, { AdminFieldGroup } from "@/components/AdminField/AdminField";
import { WorkflowActions } from "@/components/WorkflowCard/WorkflowCard";
import { DELIVERY_METHODS } from "@/data/rentalSettings";
import { createBooking } from "./createBooking";
import styles from "./BookingForm.module.css";

// `items` is a list of { value, label }, one for each dress and size.
export default function BookingForm({ items, today }) {
  const [state, formAction, pending] = useActionState(createBooking, {});
  const [deliveryMethod, setDeliveryMethod] = useState("");
  const { errors = {} } = state;

  // React empties a form after its action runs. Calling the action like this keeps what was
  // typed when there's an error.
  function handleSubmit(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => formAction(formData));
  }

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      <AdminFieldGroup title="Customer details">
        <AdminField
          label="Customer name"
          name="name"
          required
          maxLength={100}
          autoComplete="off"
          error={errors.name?.[0]}
        />
        <AdminField
          label="Email address"
          name="email"
          type="email"
          required
          maxLength={254}
          autoComplete="off"
          error={errors.email?.[0]}
        />
        <AdminField
          label="Phone (optional)"
          name="phone"
          type="tel"
          maxLength={30}
          autoComplete="off"
          error={errors.phone?.[0]}
        />
        <AdminField
          as="select"
          label="Pickup or delivery"
          name="deliveryMethod"
          required
          value={deliveryMethod}
          onChange={(event) => setDeliveryMethod(event.target.value)}
          error={errors.deliveryMethod?.[0]}
        >
          <option value="" disabled>
            Choose pickup or delivery
          </option>
          {Object.entries(DELIVERY_METHODS).map(([id, label]) => (
            <option key={id} value={id}>
              {label}
            </option>
          ))}
        </AdminField>
        {deliveryMethod === "delivery" && (
          <AdminField
            as="textarea"
            label="Delivery address (optional)"
            name="address"
            rows={2}
            maxLength={500}
            error={errors.address?.[0]}
          />
        )}
      </AdminFieldGroup>

      <AdminFieldGroup title="Rental details">
        <AdminField
          as="select"
          label="Rental item"
          name="item"
          required
          defaultValue=""
          error={errors.item?.[0]}
        >
          <option value="" disabled>
            {items.length === 0 ? "Add copies in stock first" : "Choose an item and size"}
          </option>
          {items.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </AdminField>
        <AdminField
          as="textarea"
          label="Notes (optional)"
          name="message"
          rows={2}
          maxLength={2000}
          error={errors.message?.[0]}
        />
        <AdminField
          label="First day"
          name="from"
          type="date"
          min={today}
          required
          error={errors.dates?.[0]}
        />
        <AdminField label="Last day" name="to" type="date" min={today} required />
      </AdminFieldGroup>

      <p className={styles.note}>
        The booking is accepted straight away, and the customer gets the &quot;request
        accepted&quot; email.
      </p>
      {state.message && (
        <p role="alert" className={styles.error}>
          {state.message}
        </p>
      )}

      <WorkflowActions>
        <AdminButton href="/admin/bookings">Cancel</AdminButton>
        <AdminButton type="submit" variant="primary" disabled={pending}>
          {pending ? "Creating…" : "Create booking"}
        </AdminButton>
      </WorkflowActions>
    </form>
  );
}

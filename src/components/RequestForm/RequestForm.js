"use client";

import { useActionState, useState } from "react";
import ThanksMessage from "@/components/ThanksMessage/ThanksMessage";
import { DELIVERY_METHODS } from "@/data/rentalSettings";
import { countDays, formatDateRange, fromDateString, toDateString } from "@/utils/dates";
import { formatPrice } from "@/utils/money";
import { getRentalDates, getTotalPrice } from "@/utils/rental";
import { sendRentalRequest } from "./sendRentalRequest";
import styles from "./RequestForm.module.css";

const problems = {
  failed: "Your request couldn't be sent. Please try again.",
  limited: "You've sent a lot of requests. Please try again in an hour.",
};

// Outside the component so it only runs when the heading appears.
function focusOnAppear(element) {
  element?.focus();
}

// `range` is the days of the function.
export default function RequestForm({ dress, size, range, onChangeDates, onClose }) {
  const [state, formAction, pending] = useActionState(sendRentalRequest, { status: "idle" });
  const [deliveryMethod, setDeliveryMethod] = useState(null);
  const { status, errors = {}, values = {} } = state;

  if (status === "success") {
    return (
      <ThanksMessage title="Thanks for your request!" onClose={onClose}>
        We&apos;ve received your request and will reply to the email address you provided. Your
        dates aren&apos;t confirmed yet.
      </ThanksMessage>
    );
  }

  const functionFrom = toDateString(range.from);
  const functionTo = toDateString(range.to);
  const rental = getRentalDates(functionFrom, functionTo);
  const total = getTotalPrice(dress, countDays(functionFrom, functionTo));
  // Hide an old error once the customer has picked another size or different dates.
  const isSameRental =
    state.size === size && state.functionFrom === functionFrom && state.functionTo === functionTo;
  const datesError = isSameRental ? state.datesError : null;

  return (
    <form action={formAction} className={styles.form}>
      <input type="hidden" name="slug" value={dress.slug} />
      <input type="hidden" name="size" value={size} />
      <input type="hidden" name="functionFrom" value={functionFrom} />
      <input type="hidden" name="functionTo" value={functionTo} />

      <h2 ref={focusOnAppear} tabIndex={-1} className={styles.title}>
        Your details
      </h2>

      <div className={styles.summary}>
        <p>
          {dress.name}, size {size}
        </p>
        <p className={styles.dates}>
          <span>Function: {formatDateRange(range.from, range.to)}</span>
          <button type="button" className={styles.change} onClick={onChangeDates}>
            Change dates
          </button>
        </p>
        <p>
          Rental: {formatDateRange(fromDateString(rental.from), fromDateString(rental.to))}
        </p>
        <p>
          Total: {formatPrice(total)}
          {deliveryMethod === "delivery" && " + delivery fee"}
        </p>
        {datesError && (
          <p role="alert" className={styles.error}>
            {datesError}
          </p>
        )}
      </div>

      <Field label="Name *" name="name" autoComplete="name" required values={values} errors={errors} />
      <Field
        label="Email *"
        name="email"
        type="email"
        autoComplete="email"
        required
        values={values}
        errors={errors}
      />
      <Field
        label="Phone *"
        name="phone"
        type="tel"
        autoComplete="tel"
        required
        values={values}
        errors={errors}
      />
      <DeliveryMethodField
        value={values.deliveryMethod}
        error={errors.deliveryMethod?.[0]}
        onChange={setDeliveryMethod}
      />
      {deliveryMethod === "pickup" && (
        <p className={styles.muted}>We&apos;ll email you to arrange pickup.</p>
      )}
      {deliveryMethod === "delivery" && (
        <>
          <p className={styles.muted}>
            A delivery fee applies. We&apos;ll tell you the amount if we accept your request.
          </p>
          <Field
            as="textarea"
            label="Delivery address *"
            name="address"
            autoComplete="street-address"
            rows={3}
            required
            values={values}
            errors={errors}
          />
        </>
      )}
      <Field
        as="textarea"
        label="Message (optional)"
        name="message"
        rows={3}
        values={values}
        errors={errors}
      />

      {/* Catches bots: hidden from people, so it should always be empty. */}
      <div className={styles.honeypot} aria-hidden="true">
        <label htmlFor="request-extra">Leave this empty</label>
        <input id="request-extra" name="pp-extra" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className={styles.field}>
        <p className={styles.muted}>This is a request. Dates aren&apos;t confirmed until we reply.</p>
        <button type="submit" disabled={pending} className={styles.button}>
          {pending ? "Sending…" : "Send request"}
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

// `value` is the choice last sent. React resets the form after sending, which would clear the
// radios if they used `checked` instead of `defaultChecked`.
function DeliveryMethodField({ value, error, onChange }) {
  return (
    <fieldset
      className={styles.methods}
      aria-describedby={error && "request-deliveryMethod-error"}
    >
      <legend className={styles.legend}>Pickup or delivery *</legend>
      <div className={styles.options}>
        {Object.entries(DELIVERY_METHODS).map(([id, label]) => (
          <label key={id} className={styles.option}>
            <input
              type="radio"
              name="deliveryMethod"
              value={id}
              required
              defaultChecked={id === value}
              onChange={() => onChange(id)}
              className={styles.radio}
            />
            <span className={styles.method}>{label}</span>
          </label>
        ))}
      </div>
      {error && (
        <p id="request-deliveryMethod-error" role="alert" className={styles.error}>
          {error}
        </p>
      )}
    </fieldset>
  );
}

function Field({ as: Control = "input", label, name, values, errors, ...props }) {
  const id = `request-${name}`;
  const error = errors[name]?.[0];
  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      <Control
        {...props}
        id={id}
        name={name}
        defaultValue={values[name]}
        aria-invalid={Boolean(error)}
        aria-describedby={error && `${id}-error`}
        className={styles.control}
      />
      {error && (
        <p id={`${id}-error`} role="alert" className={styles.error}>
          {error}
        </p>
      )}
    </div>
  );
}

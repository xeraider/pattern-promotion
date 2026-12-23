"use client";

import { startTransition, useActionState, useState } from "react";
import AdminButton from "@/components/AdminButton/AdminButton";
import AdminField, { AdminFieldGroup } from "@/components/AdminField/AdminField";
import { WorkflowActions } from "@/components/WorkflowCard/WorkflowCard";
import { MAX_COPIES_PER_SIZE, MEASUREMENTS, SIZES } from "@/data/dressOptions";
import { DEFAULT_EXTRA_DAY_FEE } from "@/data/rentalSettings";
import { formatPrice } from "@/utils/money";
import PhotoField from "./PhotoField";
import { saveDress } from "./saveDress";
import styles from "./DressForm.module.css";

const STRETCH_VALUES = { true: "yes", false: "no" };

// Without a `dress`, it adds a new one.
export default function DressForm({ dress, suggestedSku }) {
  const [state, formAction, pending] = useActionState(saveDress, {});
  const [isUploading, setIsUploading] = useState(false);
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
      {dress && <input type="hidden" name="slug" value={dress.slug} />}

      <AdminFieldGroup title="Item details">
        <AdminField
          label="Item name"
          name="name"
          required
          maxLength={100}
          defaultValue={dress?.name}
          error={errors.name?.[0]}
        />
        <AdminField
          label="SKU"
          name="sku"
          required
          maxLength={20}
          defaultValue={dress?.sku ?? suggestedSku}
          error={errors.sku?.[0]}
        />
        <AdminField
          label="Colour"
          name="colour"
          required
          maxLength={60}
          defaultValue={dress?.colour}
          error={errors.colour?.[0]}
        />
        <AdminField
          label="Rental price (NZ$)"
          name="dailyRate"
          inputMode="decimal"
          hint="Covers one function day. The site shows [PRICE] while this is empty."
          defaultValue={dress?.dailyRate ? dress.dailyRate / 100 : ""}
          error={errors.dailyRate?.[0]}
        />
        <AdminField
          label="Extra day fee (NZ$)"
          name="extraDayFee"
          inputMode="decimal"
          hint={`Added for each function day after the first. Leave empty to use ${formatPrice(DEFAULT_EXTRA_DAY_FEE)}.`}
          defaultValue={dress?.extraDayFee ? dress.extraDayFee / 100 : ""}
          error={errors.extraDayFee?.[0]}
        />
        <AdminField
          label="Material (optional)"
          name="material"
          maxLength={60}
          defaultValue={dress?.material ?? ""}
          error={errors.material?.[0]}
        />
        <AdminField
          label="Fit (optional)"
          name="fit"
          maxLength={60}
          defaultValue={dress?.fit ?? ""}
          error={errors.fit?.[0]}
        />
        <AdminField
          as="select"
          label="Stretch"
          name="stretch"
          defaultValue={STRETCH_VALUES[dress?.stretch] ?? ""}
        >
          <option value="">Not known</option>
          <option value="yes">Yes</option>
          <option value="no">No</option>
        </AdminField>
      </AdminFieldGroup>

      <PhotoField
        initialPhotos={dress?.photos ?? []}
        error={errors.photos?.[0]}
        isUploading={isUploading}
        onUploadingChange={setIsUploading}
      />

      <section className={styles.section}>
        <h2 className={styles.heading}>{dress ? "Measurements" : "Copies and measurements"}</h2>
        <p className={styles.muted}>
          {!dress && "Enter how many you own of each size. "}
          Measurements are in inches. Customers only see the sizes you own.
        </p>
        <table className={styles.sizes}>
          <thead>
            <tr>
              <th scope="col">Size</th>
              {!dress && <th scope="col">Copies</th>}
              {MEASUREMENTS.map(({ key, label }) => (
                <th key={key} scope="col">
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {SIZES.map((size) => (
              <tr key={size}>
                <th scope="row">{size}</th>
                {!dress && (
                  <td>
                    <input
                      name={`copies-${size}`}
                      type="number"
                      min={0}
                      max={MAX_COPIES_PER_SIZE}
                      placeholder="0"
                      aria-label={`Copies of size ${size}`}
                    />
                  </td>
                )}
                {MEASUREMENTS.map(({ key, label }) => (
                  <td key={key}>
                    <input
                      name={`${key}-${size}`}
                      inputMode="decimal"
                      maxLength={6}
                      defaultValue={dress?.measurements[size]?.[key] ?? ""}
                      aria-label={`${label} for size ${size}`}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        {errors.sizes && (
          <p role="alert" className={styles.error}>
            {errors.sizes[0]}
          </p>
        )}
      </section>

      <label className={styles.checkbox}>
        <input type="checkbox" name="isHidden" defaultChecked={dress?.isHidden ?? false} />
        Hide this item from the site
      </label>

      {state.message && (
        <p role="alert" className={styles.error}>
          {state.message}
        </p>
      )}
      {state.isSaved && !pending && (
        <p role="status" className={styles.saved}>
          Saved. The site is up to date.
        </p>
      )}

      <WorkflowActions>
        <AdminButton href="/admin/stock">Cancel</AdminButton>
        <AdminButton type="submit" variant="primary" disabled={pending || isUploading}>
          {pending ? "Saving…" : dress ? "Save changes" : "Save rental item"}
        </AdminButton>
      </WorkflowActions>
    </form>
  );
}

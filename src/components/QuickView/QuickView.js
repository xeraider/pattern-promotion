"use client";

import { Activity, useId, useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import RequestDates from "@/components/RequestDates/RequestDates";
import RequestForm from "@/components/RequestForm/RequestForm";
import SizePicker from "@/components/SizePicker/SizePicker";
import { MEASUREMENTS } from "@/data/dressOptions";
import styles from "./QuickView.module.css";

// Details that aren't known yet are null in the data and left out.
function getSpecs({ colour, material, fit, stretch }) {
  return [
    { label: "Colour", value: colour },
    { label: "Material", value: material },
    { label: "Fit", value: fit },
    { label: "Stretch", value: stretch === null ? null : stretch ? "Yes" : "No" },
  ].filter((spec) => spec.value !== null);
}

// Opens as soon as it is rendered.
export default function QuickView({ dress, photos, onClose }) {
  const dialogRef = useRef(null);
  const titleId = useId();
  const [photoIndex, setPhotoIndex] = useState(0);
  const [size, setSize] = useState(dress.sizes.length === 1 ? dress.sizes[0] : null);
  // The days of the customer's function, not of the whole rental.
  const [range, setRange] = useState();
  // Kept separate from `range`, which changes while new dates are being picked.
  const [requestedRange, setRequestedRange] = useState();
  const [isRequesting, setIsRequesting] = useState(false);
  const photo = photos[photoIndex];

  // Not every dress has a waist measurement, so only show columns that have values.
  const columns = MEASUREMENTS.filter(({ key }) =>
    dress.sizes.some((size) => dress.measurements[size]?.[key] !== undefined),
  );

  // Next.js hides the page instead of removing it when you navigate away.
  // The cleanup also runs then, so the modal isn't still open on return.
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  // In development React runs the effect twice, so a close event can arrive
  // after the dialog has already reopened.
  function handleClose() {
    if (!dialogRef.current?.open) onClose();
  }

  // The panel covers the whole dialog, so only backdrop clicks hit the dialog itself.
  function handleDialogClick(event) {
    if (event.target === event.currentTarget) event.currentTarget.close();
  }

  function stepPhoto(step) {
    setPhotoIndex((photoIndex + step + photos.length) % photos.length);
  }

  // Each size has its own free days, so the dates have to be chosen again.
  function handleSizeChange(newSize) {
    setSize(newSize);
    setRange(undefined);
  }

  function handleContinue() {
    setRequestedRange(range);
    setIsRequesting(true);
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className={styles.dialog}
      onClose={handleClose}
      onClick={handleDialogClick}
    >
      <div className={styles.panel}>
        <div className={styles.gallery}>
          <div className={styles.photo}>
            <Image
              key={photo.src}
              src={photo.src}
              alt={photo.alt}
              fill
              sizes="(min-width: 880px) 424px, 100vw"
              className={styles.image}
            />
          </div>

          {photos.length > 1 && (
            <div className={styles.controls}>
              <button
                type="button"
                className={styles.roundButton}
                aria-label="Previous photo"
                onClick={() => stepPhoto(-1)}
              >
                ‹
              </button>
              <p className={styles.position} aria-live="polite">
                {photoIndex + 1} / {photos.length}
              </p>
              <button
                type="button"
                className={styles.roundButton}
                aria-label="Next photo"
                onClick={() => stepPhoto(1)}
              >
                ›
              </button>
            </div>
          )}
        </div>

        <div className={styles.info}>
          {/* Activity hides a step without losing what was typed in it. */}
          <Activity mode={isRequesting ? "hidden" : "visible"}>
            <div className={styles.details}>
              <p className={styles.label}>Quick view</p>
              <h2 id={titleId} className={styles.name}>
                {dress.name}
              </h2>

              <dl className={styles.specs}>
                {getSpecs(dress).map((spec) => (
                  <div key={spec.label} className={styles.spec}>
                    <dt>{spec.label}</dt>
                    <dd>{spec.value}</dd>
                  </div>
                ))}
              </dl>

              {columns.length > 0 && (
                <table className={styles.measurements}>
                  <caption>Measurements (inches)</caption>
                  <thead>
                    <tr>
                      <th scope="col">Size</th>
                      {columns.map((column) => (
                        <th key={column.key} scope="col">
                          {column.label}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {dress.sizes.map((size) => (
                      <tr key={size}>
                        <th scope="row">{size}</th>
                        {columns.map((column) => (
                          <td key={column.key}>{dress.measurements[size]?.[column.key] ?? "–"}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            {dress.sizes.length === 0 ? (
              <p className={styles.unavailable}>This dress can&apos;t be requested yet.</p>
            ) : (
              <div className={styles.request}>
                <SizePicker
                  name={`${titleId}-size`}
                  sizes={dress.sizes}
                  value={size}
                  onChange={handleSizeChange}
                />
                <RequestDates
                  key={size}
                  dress={dress}
                  size={size}
                  range={range}
                  onRangeChange={setRange}
                  onContinue={handleContinue}
                />
              </div>
            )}
          </Activity>

          {requestedRange && (
            <Activity mode={isRequesting ? "visible" : "hidden"}>
              <RequestForm
                dress={dress}
                size={size}
                range={requestedRange}
                onChangeDates={() => setIsRequesting(false)}
                onClose={() => dialogRef.current.close()}
              />
            </Activity>
          )}
        </div>
      </div>

      <button
        type="button"
        className={`${styles.roundButton} ${styles.close}`}
        aria-label="Close quick view"
        onClick={() => dialogRef.current.close()}
      >
        ×
      </button>
    </dialog>
  );
}

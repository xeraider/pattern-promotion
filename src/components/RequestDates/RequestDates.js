"use client";

import { useEffect, useState } from "react";
import * as Popover from "@radix-ui/react-popover";
import { DayPicker } from "react-day-picker";
import { MAX_RENTAL_DAYS, MIN_RENTAL_DAYS } from "@/data/rentalSettings";
import { formatDate, formatDateRange, fromDateString } from "@/utils/dates";
import styles from "./RequestDates.module.css";

const calendarClassNames = {
  months: styles.months,
  month_caption: styles.caption,
  nav: styles.nav,
  button_previous: styles.navButton,
  button_next: styles.navButton,
  chevron: styles.chevron,
  month_grid: styles.grid,
  weekday: styles.weekday,
  day: styles.day,
  day_button: styles.dayButton,
  today: styles.today,
  disabled: styles.disabled,
  selected: styles.selected,
  range_start: styles.rangeStart,
  range_middle: styles.rangeMiddle,
  range_end: styles.rangeEnd,
};

function getStatus(range, isComplete) {
  if (isComplete) return formatDateRange(range.from, range.to);
  if (range?.from) {
    return `From ${formatDate(range.from)}. Choose your last day (at least ${MIN_RENTAL_DAYS} days in total).`;
  }
  return "Choose your first day.";
}

// Loads again each time the calendar is shown, so the days stay up to date.
function useUnavailableDays(slug) {
  const [result, setResult] = useState({ status: "loading", days: [] });

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        const response = await fetch(`/api/availability/${slug}`, { signal: controller.signal });
        if (!response.ok) throw new Error("Availability not loaded");
        const { days } = await response.json();
        setResult({ status: "ready", days: days.map(fromDateString) });
      } catch {
        if (!controller.signal.aborted) setResult({ status: "failed", days: [] });
      }
    }

    load();
    return () => controller.abort();
  }, [slug]);

  return result;
}

export default function RequestDates({ slug, range, onRangeChange, onContinue }) {
  const [today] = useState(() => new Date());
  const [isOpen, setIsOpen] = useState(false);
  const unavailable = useUnavailableDays(slug);
  const isComplete = Boolean(range?.from && range?.to);

  return (
    <div className={styles.request}>
      <Popover.Root open={isOpen} onOpenChange={setIsOpen}>
        <Popover.Trigger className={isComplete ? styles.dates : styles.primary}>
          {isComplete ? (
            <>
              <span>{formatDateRange(range.from, range.to)}</span>
              <span className={styles.change}>Change</span>
            </>
          ) : (
            <>
              <span>Request dates</span>
              <span className={styles.price}>[PRICE] / [UNIT]</span>
            </>
          )}
        </Popover.Trigger>

        {/* No Popover.Portal: it would move the calendar out of the open <dialog>,
            and everything outside an open modal dialog can't be clicked. */}
        <Popover.Content
          side="top"
          sideOffset={8}
          collisionPadding={6}
          aria-label="Choose dates"
          className={styles.popover}
        >
          <DayPicker
            mode="range"
            selected={range}
            onSelect={onRangeChange}
            resetOnSelect
            excludeDisabled
            // These count nights, so they are one less than the number of days.
            min={MIN_RENTAL_DAYS - 1}
            max={MAX_RENTAL_DAYS - 1}
            disabled={[{ before: today }, ...unavailable.days]}
            startMonth={today}
            defaultMonth={range?.from ?? today}
            weekStartsOn={1}
            autoFocus
            classNames={calendarClassNames}
          />

          <p className={styles.status} aria-live="polite">
            {getStatus(range, isComplete)}
          </p>
          {unavailable.status === "loading" && (
            <p className={styles.note}>Checking which dates are taken…</p>
          )}
          {unavailable.status === "failed" && (
            <p className={styles.note}>
              We couldn&apos;t check which dates are taken. You can still send a request.
            </p>
          )}
          <p className={styles.note}>This is a request. Dates aren&apos;t confirmed until we reply.</p>

          <div className={styles.actions}>
            <button
              type="button"
              className={styles.clear}
              disabled={!range}
              onClick={() => onRangeChange(undefined)}
            >
              Clear
            </button>
            <Popover.Close className={styles.done} disabled={!isComplete}>
              Done
            </Popover.Close>
          </div>
        </Popover.Content>
      </Popover.Root>

      {isComplete && (
        <button type="button" className={styles.primary} onClick={onContinue}>
          <span>Continue</span>
          <span className={styles.price}>[PRICE] / [UNIT]</span>
        </button>
      )}
    </div>
  );
}

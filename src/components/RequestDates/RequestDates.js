"use client";

import { useEffect, useState } from "react";
import * as Popover from "@radix-ui/react-popover";
import { DayPicker } from "react-day-picker";
import { BUFFER_DAYS, MAX_FUNCTION_DAYS } from "@/data/rentalSettings";
import {
  addDays,
  countDays,
  formatDateRange,
  fromDateString,
  listDays,
  toDateString,
} from "@/utils/dates";
import { formatPrice } from "@/utils/money";
import { getRentalDates, getTotalPrice } from "@/utils/rental";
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

// What the chosen function days mean for the rental, or null before any are chosen.
function getRental(dress, range) {
  if (!range?.from || !range?.to) return null;
  const functionFrom = toDateString(range.from);
  const functionTo = toDateString(range.to);
  const { from, to } = getRentalDates(functionFrom, functionTo);
  return {
    dates: formatDateRange(fromDateString(from), fromDateString(to)),
    total: formatPrice(getTotalPrice(dress, countDays(functionFrom, functionTo))),
    bufferDays: [
      ...listDays(from, addDays(functionFrom, -1)),
      ...listDays(addDays(functionTo, 1), to),
    ].map(fromDateString),
  };
}

// The days that can't be a function day, because the rental around it would include a taken day.
function widenTakenDays(days) {
  return [
    ...new Set(days.flatMap((day) => listDays(addDays(day, -BUFFER_DAYS), addDays(day, BUFFER_DAYS)))),
  ];
}

// Each copy of the dress has its own days that can't be a function day, so a day is only taken when every copy is.
function daysTakenInEvery(copies) {
  const [first = [], ...others] = copies;
  return first.filter((day) => others.every((days) => days.includes(day)));
}

// One copy has to be free for the whole rental. `copies` are already widened by the buffer days.
function isRangeFree(range, copies) {
  const from = toDateString(range.from);
  const to = toDateString(range.to);
  return copies.some((days) => !days.some((day) => day >= from && day <= to));
}

// Loads again each time the calendar is shown, so the days stay up to date.
function useUnavailableDays(slug, size) {
  const [result, setResult] = useState({ status: "loading", copies: [] });

  useEffect(() => {
    if (!size) return;
    const controller = new AbortController();

    async function load() {
      try {
        const response = await fetch(`/api/availability/${slug}?size=${size}`, {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error("Availability not loaded");
        const { copies } = await response.json();
        setResult({ status: "ready", copies: copies.map(widenTakenDays) });
      } catch {
        if (!controller.signal.aborted) setResult({ status: "failed", copies: [] });
      }
    }

    load();
    return () => controller.abort();
  }, [slug, size]);

  return result;
}

// Give this a `key` of the size, so it starts again when the size changes.
export default function RequestDates({ dress, size, range, onRangeChange, onContinue }) {
  const [today] = useState(() => new Date());
  const [isOpen, setIsOpen] = useState(false);
  const { status, copies } = useUnavailableDays(dress.slug, size);
  const rental = getRental(dress, range);
  const isComplete = rental !== null;
  // If the days couldn't be loaded, the server still checks the request.
  const isFree = !isComplete || status !== "ready" || isRangeFree(range, copies);
  const price = `${formatPrice(dress.dailyRate)} / rental`;
  // The dress has to be sent before the function, so today is too late.
  const firstFunctionDay = fromDateString(addDays(toDateString(today), BUFFER_DAYS));

  // The calendar leaves out the last day when it starts a new range. One day is a full choice here.
  function handleSelect(newRange) {
    onRangeChange(newRange?.from ? { from: newRange.from, to: newRange.to ?? newRange.from } : undefined);
  }

  if (!size) {
    return (
      <div className={styles.request}>
        <button type="button" disabled className={styles.primary}>
          <span>Choose a size</span>
          <span className={styles.price}>{price}</span>
        </button>
      </div>
    );
  }

  // Every copy of this size is being cleaned or repaired.
  if (status === "ready" && copies.length === 0) {
    return <p className={styles.unavailable}>Size {size} isn&apos;t available at the moment.</p>;
  }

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
              <span className={styles.price}>{price}</span>
            </>
          )}
        </Popover.Trigger>

        {/* No Popover.Portal: it would move the calendar out of the open <dialog>,
            and everything outside an open modal dialog can't be clicked. */}
        <Popover.Content
          side="top"
          sideOffset={8}
          collisionPadding={6}
          aria-label="Choose your function dates"
          className={styles.popover}
        >
          <DayPicker
            mode="range"
            selected={range}
            onSelect={handleSelect}
            excludeDisabled
            // This counts nights, so it is one less than the number of days.
            max={MAX_FUNCTION_DAYS - 1}
            modifiers={{ buffer: rental?.bufferDays ?? [] }}
            modifiersClassNames={{ buffer: styles.buffer }}
            disabled={[{ before: firstFunctionDay }, ...daysTakenInEvery(copies).map(fromDateString)]}
            startMonth={today}
            defaultMonth={range?.from ?? firstFunctionDay}
            weekStartsOn={1}
            autoFocus
            classNames={calendarClassNames}
          />

          <div className={styles.status} aria-live="polite">
            {!isComplete && <p>Choose the day of your function.</p>}
            {isComplete && !isFree && (
              <p>No single dress is free for all of these days. Choose fewer or different days.</p>
            )}
            {isComplete && isFree && (
              <>
                <p>Function: {formatDateRange(range.from, range.to)}</p>
                <p>Rental: {rental.dates}</p>
                <p>Total: {rental.total}</p>
              </>
            )}
          </div>
          <p className={styles.note}>
            The rental includes the day before and the day after your function at no extra cost. For
            a longer function, choose another day too (up to {MAX_FUNCTION_DAYS} days). Each extra
            function day is {formatPrice(dress.extraDayFee)}.
          </p>
          {status === "loading" && (
            <p className={styles.note}>Checking which dates are taken…</p>
          )}
          {status === "failed" && (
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
            <Popover.Close className={styles.done} disabled={!isComplete || !isFree}>
              Done
            </Popover.Close>
          </div>
        </Popover.Content>
      </Popover.Root>

      {isComplete && isFree && (
        <button type="button" className={styles.primary} onClick={onContinue}>
          <span>Continue</span>
          <span className={styles.price}>{rental.total} total</span>
        </button>
      )}
    </div>
  );
}

"use client";

import { useState } from "react";
import * as Popover from "@radix-ui/react-popover";
import { DayPicker } from "react-day-picker";
import { formatDate, formatDateRange } from "@/utils/dates";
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
  if (range?.from) return `From ${formatDate(range.from)}. Choose your last day.`;
  return "Choose your first day.";
}

// Send request stays disabled until there is somewhere to send the requests.
export default function RequestDates() {
  const [today] = useState(() => new Date());
  const [isOpen, setIsOpen] = useState(false);
  const [range, setRange] = useState();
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
            onSelect={setRange}
            resetOnSelect
            disabled={{ before: today }}
            startMonth={today}
            defaultMonth={range?.from ?? today}
            weekStartsOn={1}
            autoFocus
            classNames={calendarClassNames}
          />

          <p className={styles.status} aria-live="polite">
            {getStatus(range, isComplete)}
          </p>
          <p className={styles.note}>This is a request. Dates aren&apos;t confirmed until we reply.</p>

          <div className={styles.actions}>
            <button
              type="button"
              className={styles.clear}
              disabled={!range}
              onClick={() => setRange(undefined)}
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
        <button type="button" disabled className={styles.primary}>
          <span>Send request</span>
          <span className={styles.price}>[PRICE] / [UNIT]</span>
        </button>
      )}
    </div>
  );
}

"use client";

import styles from "./ThemeToggle.module.css";

// Both icons are always rendered and CSS shows the right one, so the server and
// browser render the same thing whatever the theme is.
export default function ThemeToggle() {
  function toggleTheme() {
    const root = document.documentElement;
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {
      // Storage can be blocked; the theme still changes for this page.
    }
  }

  return (
    <button
      type="button"
      className={styles.toggle}
      aria-label="Switch light or dark mode"
      onClick={toggleTheme}
    >
      <span aria-hidden="true" className={`${styles.icon} ${styles.moon}`} />
      <span aria-hidden="true" className={`${styles.icon} ${styles.sun}`} />
    </button>
  );
}

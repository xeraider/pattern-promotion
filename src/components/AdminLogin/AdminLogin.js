"use client";

import { useActionState } from "react";
import { logIn } from "./adminSession";
import styles from "./AdminLogin.module.css";

export default function AdminLogin() {
  const [state, formAction, pending] = useActionState(logIn, {});

  return (
    <form action={formAction} className={styles.form}>
      <h1 className={styles.title}>Admin login</h1>
      <div className={styles.field}>
        <label htmlFor="admin-password">Password</label>
        <input
          id="admin-password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          aria-invalid={Boolean(state.error)}
          aria-describedby={state.error && "admin-password-error"}
          className={styles.control}
        />
        {state.error && (
          <p id="admin-password-error" role="alert" className={styles.error}>
            {state.error}
          </p>
        )}
      </div>
      <button type="submit" disabled={pending} className={styles.button}>
        {pending ? "Logging in…" : "Log in"}
      </button>
    </form>
  );
}

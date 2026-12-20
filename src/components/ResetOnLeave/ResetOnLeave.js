"use client";

import { Fragment, useLayoutEffect, useState } from "react";

// Next.js hides a page instead of removing it when you navigate away, so a form would still be
// filled in on the next visit. Changing the key clears everything inside.
export default function ResetOnLeave({ children }) {
  const [visit, setVisit] = useState(0);

  useLayoutEffect(() => {
    return () => setVisit((v) => v + 1);
  }, []);

  return <Fragment key={visit}>{children}</Fragment>;
}

"use client";

import { useLayoutEffect, useState } from "react";
import dynamic from "next/dynamic";
import styles from "./LocationMap.module.css";

// Leaflet reads `window` as soon as it's imported, so it can only load in the browser.
const LeafletMap = dynamic(() => import("./LeafletMap"), { ssr: false });

export default function LocationMap({ address, position }) {
  const [visit, setVisit] = useState(0);

  // Next.js hides this page instead of removing it when you navigate away, but Leaflet
  // can't reuse a map after that. Changing the key builds a new one for the next visit.
  useLayoutEffect(() => {
    return () => setVisit((v) => v + 1);
  }, []);

  return (
    <div role="region" aria-label="Map of our location" className={styles.frame}>
      <LeafletMap key={visit} address={address} position={position} />
    </div>
  );
}

"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import styles from "./PhotoCarousel.module.css";

export default function PhotoCarousel({ photos, label, preload = false }) {
  const trackRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const hasControls = photos.length > 1;

  // Swiping, the arrows and the dots all scroll the track; this keeps the dots in step.
  function handleScroll() {
    const track = trackRef.current;
    setActiveIndex(Math.round(track.scrollLeft / track.clientWidth));
  }

  function showPhoto(index) {
    const track = trackRef.current;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    track.scrollTo({
      left: index * track.clientWidth,
      behavior: reduceMotion ? "instant" : "smooth",
    });
  }

  return (
    <div role="group" aria-roledescription="carousel" aria-label={label} className={styles.carousel}>
      <ul ref={trackRef} className={styles.track} onScroll={handleScroll}>
        {photos.map((photo, index) => (
          <li key={photo.src} className={styles.slide}>
            <Image
              src={photo.src}
              alt={photo.alt}
              fill
              sizes="304px"
              preload={preload && index === 0}
              className={styles.image}
            />
          </li>
        ))}
      </ul>

      {hasControls && (
        <>
          <button
            type="button"
            className={`${styles.arrow} ${styles.previous}`}
            aria-label="Previous photo"
            disabled={activeIndex === 0}
            onClick={() => showPhoto(activeIndex - 1)}
          >
            ‹
          </button>
          <button
            type="button"
            className={`${styles.arrow} ${styles.next}`}
            aria-label="Next photo"
            disabled={activeIndex === photos.length - 1}
            onClick={() => showPhoto(activeIndex + 1)}
          >
            ›
          </button>

          <div className={styles.dots}>
            {photos.map((photo, index) => (
              <button
                key={photo.src}
                type="button"
                className={styles.dot}
                aria-label={`Show photo ${index + 1} of ${photos.length}`}
                aria-current={index === activeIndex}
                onClick={() => showPhoto(index)}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

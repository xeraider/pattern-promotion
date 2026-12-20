"use client";

import { useState } from "react";
import PhotoCarousel from "@/components/PhotoCarousel/PhotoCarousel";
import QuickView from "@/components/QuickView/QuickView";
import { formatPrice } from "@/utils/money";
import styles from "./DressCard.module.css";

export default function DressCard({ dress, preload = false }) {
  const [isOpen, setIsOpen] = useState(false);

  const photos = dress.photos.map((src, index) => ({
    src,
    alt: `${dress.name}, photo ${index + 1} of ${dress.photos.length}`,
  }));

  // The whole card opens the quick view, except the carousel's arrows and dots.
  function handleCardClick(event) {
    const isCarouselButton = event.target.closest("[aria-roledescription='carousel'] button");
    if (!isCarouselButton) setIsOpen(true);
  }

  return (
    <>
      <article className={styles.card} onClick={handleCardClick}>
        <div className={styles.photo}>
          <PhotoCarousel photos={photos} label={`${dress.name} photos`} preload={preload} />
        </div>

        <div className={styles.content}>
          <h2 className={styles.name}>{dress.name}</h2>

          <div className={styles.footer}>
            <div>
              <p className={styles.priceLabel}>Rent from</p>
              <p className={styles.price}>
                {dress.dailyRate === null ? "[PRICE]" : formatPrice(dress.dailyRate)}{" "}
                <span className={styles.priceUnit}>
                  / {dress.dailyRate === null ? "[UNIT]" : "day"}
                </span>
              </p>
            </div>
            <button type="button" aria-haspopup="dialog" className={styles.button}>
              Request dates
            </button>
          </div>
        </div>
      </article>

      {/* Outside the article, so clicks in the modal don't count as card clicks. */}
      {isOpen && <QuickView dress={dress} photos={photos} onClose={() => setIsOpen(false)} />}
    </>
  );
}

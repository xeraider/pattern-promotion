import PhotoCarousel from "@/components/PhotoCarousel/PhotoCarousel";
import { dressImageUrl } from "@/data/dresses";
import styles from "./DressCard.module.css";

export default function DressCard({ dress, preload = false }) {
  const photos = dress.photos.map((file, index) => ({
    src: dressImageUrl(dress.slug, file),
    alt: `${dress.name}, photo ${index + 1} of ${dress.photos.length}`,
  }));

  return (
    <article className={styles.card}>
      <div className={styles.photo}>
        <PhotoCarousel photos={photos} label={`${dress.name} photos`} preload={preload} />
      </div>

      <div className={styles.content}>
        <h2 className={styles.name}>{dress.name}</h2>

        <div className={styles.footer}>
          <div>
            <p className={styles.priceLabel}>Rent from</p>
            <p className={styles.price}>
              [PRICE] <span className={styles.priceUnit}>/ [UNIT]</span>
            </p>
          </div>
          <button type="button" className={styles.button}>
            Request dates
          </button>
        </div>
      </div>
    </article>
  );
}

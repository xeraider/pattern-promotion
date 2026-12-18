import Link from "next/link";
import Image from "next/image";
import { dressImageUrl } from "@/data/dresses";
import styles from "./DressCard.module.css";

export default function DressCard({ dress, preload = false }) {
  const mainPhoto = dress.photos[0];

  return (
    <article className={styles.card}>
      <div className={styles.photo}>
        {mainPhoto && (
          <Image
            src={dressImageUrl(dress.slug, mainPhoto)}
            alt={dress.name}
            fill
            sizes="304px"
            preload={preload}
            className={styles.image}
          />
        )}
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
          {/* The single dress page doesn't exist yet, so this link 404s for now. */}
          <Link href={`/dresses/${dress.slug}`} className={styles.button}>
            Request dates
          </Link>
        </div>
      </div>
    </article>
  );
}

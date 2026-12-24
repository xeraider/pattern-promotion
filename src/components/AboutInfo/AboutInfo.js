import LocationMap from "@/components/LocationMap/LocationMap";
import { location } from "@/data/location";
import styles from "./AboutInfo.module.css";

export default function AboutInfo() {
  return (
    <>
      <section className={`${styles.section} ${styles.hero}`}>
        <p className={styles.label}>Our Aim</p>
        <h1 className={styles.title}>Rent Pattern Promotion</h1>
        <p className={styles.description}>
          Planning your next dress rental? Find our address and ways to get in touch below.
        </p>
      </section>

      <section className={`${styles.section} ${styles.contact}`}>
        <h2 className={styles.heading}>Get in touch with us</h2>
        <p>Do not hesitate to call us with any inquiries.</p>
        <dl className={styles.details}>
          <div>
            <dt className={styles.term}>Phone</dt>
            <dd className={styles.value}>
              <span className={styles.area}>Auckland</span>
              +0064 220 990 429
            </dd>
            <dd className={styles.value}>
              <span className={styles.area}>Hamilton and other areas</span>
              +0064 210 830 9105
            </dd>
          </div>
          <div>
            <dt className={styles.term}>Email</dt>
            <dd className={styles.value}>patternpromotion@gmail.com</dd>
          </div>
          <div>
            <dt className={styles.term}>Address</dt>
            <dd className={styles.value}>{location.address}</dd>
          </div>
        </dl>
        <LocationMap address={location.address} position={location.position} />
      </section>
    </>
  );
}

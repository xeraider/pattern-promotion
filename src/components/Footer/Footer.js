import Link from "next/link";
import SocialLinks from "@/components/SocialLinks/SocialLinks";
import { footerLinks } from "@/data/siteLinks";
import styles from "./Footer.module.css";

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.brand}>
        <p className={styles.name}>Pattern Promotion</p>
        <p className={styles.tagline}>Rent dresses at an affordable price.</p>
      </div>

      <nav aria-label="Footer">
        <ul className={styles.links}>
          {footerLinks.map((link) => (
            <li key={link.href}>
              <Link href={link.href} className={styles.link}>
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <SocialLinks />
    </footer>
  );
}

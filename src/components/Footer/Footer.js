import Link from "next/link";
import Image from "next/image";
import { footerLinks, socialLinks } from "@/data/siteLinks";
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

      <ul className={styles.social}>
        {socialLinks.map((social) => (
          <li key={social.label}>
            <a href={social.href} aria-label={social.label} className={styles.socialLink}>
              <Image src={social.icon} alt="" width={24} height={24} />
            </a>
          </li>
        ))}
      </ul>
    </footer>
  );
}

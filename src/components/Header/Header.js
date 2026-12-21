import Link from "next/link";
import { getImageProps } from "next/image";
import NavMenu from "@/components/NavMenu/NavMenu";
import ThemeToggle from "@/components/ThemeToggle/ThemeToggle";
import { mainLinks } from "@/data/siteLinks";
import styles from "./Header.module.css";

const alt = "Pattern Promotion home";

// Phones get the "PP" mark on its own; wider screens get the mark with the name.
function Logo({ desktop, phone, className }) {
  const common = { alt, preload: true };

  const {
    props: { src: desktopSrc },
  } = getImageProps({ ...common, width: 115, height: 115, src: desktop });

  const {
    props: imgProps
  } = getImageProps({
    ...common,
    width: 72,
    height: 72,
    src: phone,
  });

  return (
    <picture>
      <source media="(min-width: 768px)" srcSet={desktopSrc} />
      <img {...imgProps} alt={alt} className={`${styles.logo} ${className}`} />
    </picture>
  );
}

export default function Header() {
  // Both logos are in the page; the theme decides which one shows.
  return (
    <header className={styles.header}>
      <Link href="/" className={styles.logoLink}>
        <Logo
          desktop="/images/logo.svg"
          phone="/images/logo-mark.svg"
          className={styles.logoLight}
        />
        <Logo
          desktop="/images/logo-dark.svg"
          phone="/images/logo-mark-dark.svg"
          className={styles.logoDark}
        />
      </Link>
      <div className={styles.actions}>
        <ThemeToggle />
        <NavMenu links={mainLinks} />
      </div>
    </header>
  );
}

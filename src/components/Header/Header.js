import Link from "next/link";
import { getImageProps } from "next/image";
import NavMenu from "@/components/NavMenu/NavMenu";
import { mainLinks } from "@/data/siteLinks";
import styles from "./Header.module.css";

export default function Header() {
  // Phones get the "PP" mark on its own; wider screens get the mark with the name.
  const alt = "Pattern Promotion home";
  const common = { alt, preload: true };
  // Next.js serves SVGs as they are, so they have a src but no srcSet.
  const {
    props: { src: desktopSrc },
  } = getImageProps({ ...common, width: 115, height: 115, src: "/images/logo.svg" });
  const { props: imgProps } = getImageProps({
    ...common,
    width: 72,
    height: 72,
    src: "/images/logo-mark.svg",
  });

  return (
    <header className={styles.header}>
      <Link href="/" className={styles.logoLink}>
        <picture>
          <source media="(min-width: 768px)" srcSet={desktopSrc} />
          <img {...imgProps} alt={alt} className={styles.logo} />
        </picture>
      </Link>
      <NavMenu links={mainLinks} />
    </header>
  );
}

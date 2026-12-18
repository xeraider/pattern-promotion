import Link from "next/link";
import { getImageProps } from "next/image";
import NavMenu from "@/components/NavMenu/NavMenu";
import { mainLinks } from "@/data/siteLinks";
import styles from "./Header.module.css";

export default function Header() {
  // Phones get the "PP" mark on its own; wider screens get the mark with the name.
  const alt = "Pattern Promotion home";
  const common = { alt, preload: true };
  const {
    props: { srcSet: desktopSrcSet },
  } = getImageProps({ ...common, width: 126, height: 90, src: "/images/logo.png" });
  const {
    props: { srcSet: mobileSrcSet, ...imgProps },
  } = getImageProps({ ...common, width: 56, height: 56, src: "/images/logo-mark.png" });

  return (
    <header className={styles.header}>
      <Link href="/" className={styles.logoLink}>
        <picture>
          <source media="(min-width: 768px)" srcSet={desktopSrcSet} />
          <source srcSet={mobileSrcSet} />
          <img {...imgProps} alt={alt} className={styles.logo} />
        </picture>
      </Link>
      <NavMenu links={mainLinks} />
    </header>
  );
}

"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import styles from "./NavMenu.module.css";

export default function NavMenu({ links }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <nav aria-label="Main" className={styles.nav}>
      <button
        type="button"
        className={styles.toggle}
        aria-expanded={isOpen}
        aria-controls="main-menu"
        aria-label="Menu"
        onClick={() => setIsOpen(!isOpen)}
      >
        <Image
          src="/images/icons/menu.png"
          alt=""
          width={30}
          height={30}
          className={styles.icon}
        />
      </button>
      <ul id="main-menu" className={isOpen ? `${styles.list} ${styles.open}` : styles.list}>
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className={styles.link} onClick={() => setIsOpen(false)}>
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

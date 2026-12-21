"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { socialLinks } from "@/data/siteLinks";
import styles from "./SocialLinks.module.css";

const MESSAGE_SECONDS = 4;

export default function SocialLinks() {
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(""), MESSAGE_SECONDS * 1000);
    return () => clearTimeout(timer);
  }, [message]);

  return (
    <div className={styles.social}>
      <ul className={styles.icons}>
        {socialLinks.map((social) => {
          const icon = (
            <Image src={social.icon} alt="" width={24} height={24} className={styles.icon} />
          );
          return (
            <li key={social.label}>
              {social.href ? (
                <a href={social.href} aria-label={social.label} className={styles.link}>
                  {icon}
                </a>
              ) : (
                <button
                  type="button"
                  aria-label={social.label}
                  className={styles.link}
                  onClick={() => setMessage(`${social.label} is unavailable for now.`)}
                >
                  {icon}
                </button>
              )}
            </li>
          );
        })}
      </ul>
      {/* Always in the page, so screen readers announce each new message. */}
      <p role="status" className={styles.message}>
        {message}
      </p>
    </div>
  );
}

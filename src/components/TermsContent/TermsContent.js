import { termsIntro, termsSections } from "@/data/terms";
import styles from "./TermsContent.module.css";

function TermsBlock({ block }) {
  if (Array.isArray(block)) {
    return (
      <ul className={styles.list}>
        {block.map((point) => (
          <li key={point}>{point}</li>
        ))}
      </ul>
    );
  }

  if (typeof block === "object") {
    return (
      <p>
        <strong>{block.strong}</strong>
      </p>
    );
  }

  return <p>{block}</p>;
}

export default function TermsContent() {
  return (
    <article className={styles.terms}>
      <header className={styles.intro}>
        <p className={styles.label}>Pattern Promotion</p>
        <h1 className={styles.title}>Terms &amp; Conditions</h1>
        {termsIntro.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </header>

      {termsSections.map((section, index) => (
        <section key={section.title} className={styles.section}>
          <h2 className={styles.heading}>
            {index + 1}. {section.title}
          </h2>
          {section.content.map((block, blockIndex) => (
            <TermsBlock key={blockIndex} block={block} />
          ))}
        </section>
      ))}
    </article>
  );
}

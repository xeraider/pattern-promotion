import styles from "./TermsContent.module.css";

function TermsBlock({ block }) {
  if (Array.isArray(block)) {
    return (
      <ul className={styles.list}>
        {block.map((point, index) => (
          <li key={index}>
            {typeof point === "object" ? (
              <>
                <strong>{point.strong}</strong> {point.text}
              </>
            ) : (
              point
            )}
          </li>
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

// Used by the terms, privacy and refund pages.
export default function TermsContent({ title, intro, sections }) {
  return (
    <article className={styles.terms}>
      <header className={styles.intro}>
        <p className={styles.label}>Pattern Promotion</p>
        <h1 className={styles.title}>{title}</h1>
        {intro.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </header>

      {sections.map((section, index) => (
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

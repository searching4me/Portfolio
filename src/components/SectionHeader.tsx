import type { CSSProperties } from "react";

import styles from "@/styles/SectionHeader.module.css";

type SectionHeaderProps = {
  index: string;
  label: string;
  title: string;
  copy: string;
};

export function SectionHeader({ index, label, title, copy }: SectionHeaderProps) {
  return (
    <header className={styles.header} data-anime="section-header">
      <div className={styles.meta} data-anime="section-meta">
        <span>{index}</span>
        <span>{label}</span>
      </div>
      <h2 aria-label={title}>
        {title.split(" ").map((word, index) => (
          <span
            key={`${word}-${index}`}
            className={styles.word}
            aria-hidden="true"
            data-anime="section-word"
            style={{ "--word-index": index } as CSSProperties}
          >
            {word}
          </span>
        ))}
      </h2>
      <p data-anime="section-copy">{copy}</p>
    </header>
  );
}

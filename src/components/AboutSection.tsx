"use client";

import { Reveal } from "@/components/Reveal";
import { SectionHeader } from "@/components/SectionHeader";
import { useSiteConfig } from "@/components/SiteConfigProvider";
import { ArrowIcon } from "@/components/icons/ArrowIcon";

import styles from "@/styles/AboutSection.module.css";

export function AboutSection() {
  const { config } = useSiteConfig();
  const { profile, copy } = config;

  return (
    <section id="about" className={styles.section} data-motion-section>
      <Reveal variant="wipe">
        <SectionHeader index="01" label={copy.aboutLabel} title={copy.aboutTitle} copy={copy.aboutCopy} />
      </Reveal>

      <div className={styles.grid}>
        <Reveal className={styles.statement} delay={80} variant="left">
          <p data-anime="about-overview">{profile.overview}</p>
          <div className={styles.timeline}>
            {copy.aboutTimeline.map((item) => <div key={`${item.label}-${item.text}`} data-anime="about-timeline"><span>{item.label}</span><p>{item.text}</p></div>)}
          </div>
        </Reveal>

        <Reveal className={styles.focus} delay={150} variant="right">
          <p className={styles.label}>CURRENT FOCUS</p>
          <ul>
            {profile.focus.map((item, index) => (
              <li key={`${item}-${index}`} data-anime="about-focus"><span>{String(index + 1).padStart(2, "0")}</span><strong>{item}</strong><i><ArrowIcon /></i></li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}

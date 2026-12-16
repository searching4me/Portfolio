"use client";

import { Reveal } from "@/components/Reveal";
import { useSiteConfig } from "@/components/SiteConfigProvider";
import { ArrowIcon } from "@/components/icons/ArrowIcon";

import styles from "@/styles/ContactSection.module.css";

export function ContactSection() {
  const { config } = useSiteConfig();

  return (
    <section id="contact" className={styles.section} data-motion-section>
      <Reveal className={styles.heading} variant="wipe">
        <span>04 / {config.copy.contactLabel}</span>
        <h2 data-anime="contact-title">{config.copy.contactTitle}</h2>
        <p data-anime="contact-copy">{config.copy.contactCopy}</p>
      </Reveal>
      <div className={styles.links}>
        {config.profile.links.map((link, index) => (
          <Reveal key={`${link.href}-${index}`} delay={index * 65} variant={index % 2 === 0 ? "left" : "right"}>
            <a href={link.href} target="_blank" rel="noreferrer" data-magnetic="7" data-anime="contact-link">
              <span>{link.label}</span><strong>{link.value}</strong><i><ArrowIcon /></i>
            </a>
          </Reveal>
        ))}
      </div>
      <footer className={styles.footer} aria-label="made with love by me">
        <span>made with</span><i className={styles.heart} aria-hidden="true" /><span>by me</span>
      </footer>
    </section>
  );
}

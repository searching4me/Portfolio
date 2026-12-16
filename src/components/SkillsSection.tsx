"use client";

import type { CSSProperties } from "react";

import { Reveal } from "@/components/Reveal";
import { SectionHeader } from "@/components/SectionHeader";
import { TechIcon } from "@/components/TechIcon";
import { useSiteConfig } from "@/components/SiteConfigProvider";

import styles from "@/styles/SkillsSection.module.css";

export function SkillsSection() {
  const { config } = useSiteConfig();

  return (
    <section id="skills" className={styles.section} data-motion-section>
      <Reveal variant="wipe">
        <SectionHeader index="02" label={config.copy.skillsLabel} title={config.copy.skillsTitle} copy={config.copy.skillsCopy} />
      </Reveal>

      <div className={styles.groups}>
        {config.skillGroups.map((group, groupIndex) => (
          <Reveal key={group.id} className={styles.group} delay={Math.min(groupIndex * 70, 280)} variant={groupIndex % 2 === 0 ? "left" : "right"}>
            <div className={styles.groupHeader}>
              <div><span>{String(groupIndex + 1).padStart(2, "0")}</span><h3>{group.label}</h3></div>
              <strong>{group.years}</strong>
            </div>
            <p>{group.description}</p>
            <div className={styles.items}>
              {group.items.map((item, itemIndex) => (
                <span key={`${item}-${itemIndex}`} data-anime="skill-item" style={{ "--item-index": itemIndex } as CSSProperties}>
                  <TechIcon label={item} />
                  <b>{item}</b>
                </span>
              ))}
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

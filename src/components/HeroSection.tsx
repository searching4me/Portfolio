"use client";

import Image from "next/image";
import type { CSSProperties, PointerEvent } from "react";
import { useRef } from "react";

import { Reveal } from "@/components/Reveal";
import { useSiteConfig } from "@/components/SiteConfigProvider";
import { ArrowIcon } from "@/components/icons/ArrowIcon";

import styles from "@/styles/HeroSection.module.css";

export function HeroSection() {
  const panelRef = useRef<HTMLDivElement>(null);
  const { config } = useSiteConfig();
  const { profile, copy } = config;
  const lineOffsets = copy.heroHeadline.map((_, lineIndex) =>
    copy.heroHeadline
      .slice(0, lineIndex)
      .reduce((total, line) => total + Array.from(line).length + 1, 0),
  );

  const movePanel = (event: PointerEvent<HTMLDivElement>) => {
    const panel = panelRef.current;
    if (!panel || event.pointerType === "touch") return;

    const bounds = panel.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width;
    const y = (event.clientY - bounds.top) / bounds.height;
    panel.style.setProperty("--panel-x", `${x * 100}%`);
    panel.style.setProperty("--panel-y", `${y * 100}%`);
    panel.style.setProperty("--panel-rx", `${(0.5 - y) * 9}deg`);
    panel.style.setProperty("--panel-ry", `${(x - 0.5) * 11}deg`);
  };

  const resetPanel = () => {
    const panel = panelRef.current;
    if (!panel) return;
    panel.style.setProperty("--panel-x", "50%");
    panel.style.setProperty("--panel-y", "50%");
    panel.style.setProperty("--panel-rx", "0deg");
    panel.style.setProperty("--panel-ry", "0deg");
  };

  return (
    <section id="home" className={styles.hero} data-motion-section>
      <div className={styles.coordinate}>60.4720° N / 8.4689° E</div>

      <div className={styles.copy}>
        <p className={styles.kicker} data-anime="hero-kicker">{copy.heroKicker}</p>
        <h1 className={styles.headline} aria-label={copy.heroHeadline.join(" ")}>
          {copy.heroHeadline.map((line, index) => (
            <span
              key={`${line}-${index}`}
              className={`${styles.headlineLine} ${index === 0 ? styles.electroGarden : ""} ${index === 1 ? styles.outline : ""}`}
              data-anime="hero-line"
            >
              <span className={styles.lineText} aria-hidden="true">
                {Array.from(line).map((character, characterIndex) => (
                  <span
                    key={`${character}-${characterIndex}`}
                    className={styles.character}
                    data-anime="hero-character"
                    style={{
                      "--char-index": lineOffsets[index] + characterIndex,
                    } as CSSProperties}
                  >
                    {character === " " ? "\u00a0" : character}
                  </span>
                ))}
              </span>
            </span>
          ))}
        </h1>
        <p className={styles.lede} data-anime="hero-lede">{profile.intro}</p>
        <div className={styles.actions} data-anime="hero-actions">
          <a href="#projects" data-magnetic="12"><span>{copy.heroPrimaryAction}</span><i><ArrowIcon direction="down-right" /></i></a>
          <a href="#contact" data-magnetic="12"><span>{copy.heroSecondaryAction}</span><i><ArrowIcon direction="down-right" /></i></a>
        </div>
      </div>

      <Reveal className={styles.systemWrap} delay={120} variant="scale">
        <div
          ref={panelRef}
          className={styles.system}
          data-anime="hero-system"
          onPointerMove={movePanel}
          onPointerLeave={resetPanel}
          style={{ "--panel-x": "50%", "--panel-y": "50%" } as CSSProperties}
        >
          <div className={styles.panelGlow} />
          <div className={styles.systemTop}>
            <span>DEVELOPER PROFILE</span>
            <span><i /> ONLINE</span>
          </div>

          <svg className={styles.network} viewBox="0 0 520 330" aria-hidden="true">
            <path d="M20 244 C112 178 135 270 219 197 S355 65 500 112" />
            <path d="M18 90 C118 120 151 42 251 96 S379 256 505 219" />
            <circle cx="20" cy="244" r="3" />
            <circle cx="219" cy="197" r="3" />
            <circle cx="500" cy="112" r="3" />
            <circle cx="18" cy="90" r="3" />
            <circle cx="251" cy="96" r="3" />
            <circle cx="505" cy="219" r="3" />
          </svg>

          <div className={styles.core}>
            <div className={styles.tickRing} aria-hidden="true">
              {Array.from({ length: 24 }).map((_, index) => (
                <i key={index} style={{ "--tick": index } as CSSProperties} />
              ))}
            </div>
            <div className={styles.coreRing} />
            <div className={styles.coreRing} />
            <div className={styles.coreRing} />
            <div className={styles.coreAvatar}>
              <Image src="/profile.jpg" alt={`${profile.name} profile photo`} fill priority sizes="160px" suppressHydrationWarning />
            </div>
            <span className={styles.corePulse} />
          </div>

          <dl className={styles.metrics}>
            <div><dt>NAME</dt><dd>{profile.name}</dd></div>
            <div><dt>ROLE</dt><dd>{profile.role}</dd></div>
            <div><dt>STUDIO</dt><dd>{profile.studio}</dd></div>
            <div><dt>LOCATION</dt><dd>{profile.location}</dd></div>
          </dl>
        </div>
      </Reveal>

    </section>
  );
}

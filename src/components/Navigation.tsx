"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

import { navigation } from "@/content/navigation";
import { useSiteConfig } from "@/components/SiteConfigProvider";

import styles from "@/styles/Navigation.module.css";

export function Navigation({ visible }: { visible: boolean }) {
  const { config } = useSiteConfig();
  const [compact, setCompact] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("#home");

  useEffect(() => {
    const update = () => setCompact(window.scrollY > 40);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  useEffect(() => {
    const sections = navigation.map((item) => document.querySelector<HTMLElement>(item.href)).filter((section): section is HTMLElement => Boolean(section));
    let frame = 0;

    const updateActiveSection = () => {
      frame = 0;
      const probe = window.scrollY + Math.min(window.innerHeight * 0.32, 260);
      let current: HTMLElement | undefined = sections[0];

      for (const section of sections) {
        if (section.offsetTop <= probe) current = section;
        else break;
      }

      const atPageEnd =
        window.scrollY + window.innerHeight >=
        document.documentElement.scrollHeight - 2;

      if (atPageEnd) current = sections.at(-1);
      if (current) setActive(`#${current.id}`);
    };

    const scheduleUpdate = () => {
      if (!frame) frame = requestAnimationFrame(updateActiveSection);
    };

    updateActiveSection();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
    };
  }, []);

  return (
    <header className={`${styles.nav} ${visible ? styles.visible : ""} ${compact ? styles.compact : ""}`}>
      <a className={styles.brand} href="#home" aria-label={`${config.profile.name} home`} data-magnetic="8">
        <span className={styles.avatar}><Image src="/profile.jpg" alt="" width={34} height={34} priority suppressHydrationWarning /></span>
        <strong>{config.profile.name.toUpperCase()}</strong>
      </a>
      <nav className={`${styles.links} ${open ? styles.open : ""}`} aria-label="Primary navigation">
        {navigation.map((item) => <a key={item.href} href={item.href} data-active={active === item.href} data-magnetic="6" onClick={() => setOpen(false)}>{item.label}</a>)}
      </nav>
      <div className={styles.status}><i /> AVAILABLE</div>
      <button className={`${styles.menu} ${open ? styles.menuOpen : ""}`} type="button" data-magnetic="8" onClick={() => setOpen((value) => !value)} aria-label="Toggle navigation"><span /><span /></button>
    </header>
  );
}

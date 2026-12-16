"use client";

import { useSiteConfig } from "@/components/SiteConfigProvider";

import styles from "@/styles/AdminPanel.module.css";

export function TextEditor() {
  const { config, setConfig } = useSiteConfig();
  const copy = config.copy;

  const patch = (field: keyof typeof copy, value: unknown) => {
    setConfig((current) => ({ ...current, copy: { ...current.copy, [field]: value } }));
  };

  return (
    <div className={styles.formGrid}>
      <label className={styles.full}><span>Hero kicker</span><input value={copy.heroKicker} onChange={(event) => patch("heroKicker", event.target.value)} /></label>
      {copy.heroHeadline.map((line, index) => (
        <label key={index}><span>Hero line {index + 1}</span><input value={line} onChange={(event) => {
          const next = [...copy.heroHeadline] as [string, string, string];
          next[index] = event.target.value;
          patch("heroHeadline", next);
        }} /></label>
      ))}
      <label><span>Primary action</span><input value={copy.heroPrimaryAction} onChange={(event) => patch("heroPrimaryAction", event.target.value)} /></label>
      <label><span>Secondary action</span><input value={copy.heroSecondaryAction} onChange={(event) => patch("heroSecondaryAction", event.target.value)} /></label>
      {([
        ["aboutLabel", "About label"], ["aboutTitle", "About title"], ["aboutCopy", "About subtitle"],
        ["skillsLabel", "Skills label"], ["skillsTitle", "Skills title"], ["skillsCopy", "Skills subtitle"],
        ["projectsLabel", "Projects label"], ["projectsTitle", "Projects title"], ["projectsCopy", "Projects subtitle"],
        ["contactLabel", "Contact label"], ["contactTitle", "Contact title"], ["contactCopy", "Contact subtitle"],
        ["footerLeft", "Footer left"], ["footerRight", "Footer right"],
      ] as const).map(([field, label]) => (
        <label key={field} className={field.endsWith("Copy") ? styles.full : undefined}>
          <span>{label}</span>
          {field.endsWith("Copy") ? (
            <textarea value={copy[field]} onChange={(event) => patch(field, event.target.value)} />
          ) : (
            <input value={copy[field]} onChange={(event) => patch(field, event.target.value)} />
          )}
        </label>
      ))}
      <label className={styles.full}>
        <span>About timeline — label | text</span>
        <textarea
          value={copy.aboutTimeline.map((item) => `${item.label} | ${item.text}`).join("\n")}
          onChange={(event) => patch("aboutTimeline", event.target.value.split("\n").filter(Boolean).map((line) => {
            const [label, ...text] = line.split("|");
            return { label: label.trim(), text: text.join("|").trim() };
          }))}
        />
      </label>
    </div>
  );
}

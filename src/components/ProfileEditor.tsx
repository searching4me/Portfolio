"use client";

import { useSiteConfig } from "@/components/SiteConfigProvider";

import styles from "@/styles/AdminPanel.module.css";

export function ProfileEditor() {
  const { config, setConfig } = useSiteConfig();
  const profile = config.profile;

  const patch = (field: keyof typeof profile, value: unknown) => {
    setConfig((current) => ({ ...current, profile: { ...current.profile, [field]: value } }));
  };

  return (
    <div className={styles.formGrid}>
      <label><span>Name</span><input value={profile.name} onChange={(event) => patch("name", event.target.value)} /></label>
      <label><span>Role</span><input value={profile.role} onChange={(event) => patch("role", event.target.value)} /></label>
      <label><span>Studio</span><input value={profile.studio} onChange={(event) => patch("studio", event.target.value)} /></label>
      <label><span>Location</span><input value={profile.location} onChange={(event) => patch("location", event.target.value)} /></label>
      <label><span>Age</span><input type="number" value={profile.age} onChange={(event) => patch("age", Number(event.target.value) || 0)} /></label>
      <label className={styles.full}><span>Hero introduction</span><textarea value={profile.intro} onChange={(event) => patch("intro", event.target.value)} /></label>
      <label className={styles.full}><span>About text</span><textarea value={profile.overview} onChange={(event) => patch("overview", event.target.value)} /></label>
      <label className={styles.full}><span>Focus items — one per line</span><textarea value={profile.focus.join("\n")} onChange={(event) => patch("focus", event.target.value.split("\n").filter(Boolean))} /></label>
      <div className={styles.full}>
        <div className={styles.rowTitle}><span>Contact links</span><button type="button" onClick={() => patch("links", [...profile.links, { label: "Link", value: "example.com", href: "https://example.com" }])}>ADD</button></div>
        <div className={styles.stackList}>
          {profile.links.map((link, index) => (
            <div className={styles.inlineGrid} key={`${link.href}-${index}`}>
              <input value={link.label} placeholder="Label" onChange={(event) => patch("links", profile.links.map((item, itemIndex) => itemIndex === index ? { ...item, label: event.target.value } : item))} />
              <input value={link.value} placeholder="Visible value" onChange={(event) => patch("links", profile.links.map((item, itemIndex) => itemIndex === index ? { ...item, value: event.target.value } : item))} />
              <input value={link.href} placeholder="https://" onChange={(event) => patch("links", profile.links.map((item, itemIndex) => itemIndex === index ? { ...item, href: event.target.value } : item))} />
              <button type="button" className={styles.remove} aria-label={`Remove ${link.label}`} onClick={() => patch("links", profile.links.filter((_, itemIndex) => itemIndex !== index))}>REMOVE</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

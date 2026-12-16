"use client";

import { useSiteConfig } from "@/components/SiteConfigProvider";

import styles from "@/styles/AdminPanel.module.css";

export function ThemeEditor() {
  const { config, setConfig, resetConfig, saving } = useSiteConfig();

  return (
    <div className={styles.themeEditor}>
      <label className={styles.colorControl}>
        <span>Website accent color</span>
        <input type="color" value={config.theme.accent} onChange={(event) => setConfig((current) => ({ ...current, theme: { ...current.theme, accent: event.target.value } }))} />
        <strong>{config.theme.accent.toUpperCase()}</strong>
      </label>
      <button type="button" disabled={saving} onClick={() => void resetConfig()}>RESET WEBSITE CONTENT</button>
    </div>
  );
}

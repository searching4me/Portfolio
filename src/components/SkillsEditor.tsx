"use client";

import { useState } from "react";

import { useSiteConfig } from "@/components/SiteConfigProvider";

import styles from "@/styles/AdminPanel.module.css";

export function SkillsEditor() {
  const { config, setConfig } = useSiteConfig();
  const [selected, setSelected] = useState(0);
  const group = config.skillGroups[selected];

  const updateGroup = (patch: Partial<NonNullable<typeof group>>) => {
    setConfig((current) => ({
      ...current,
      skillGroups: current.skillGroups.map((item, index) => index === selected ? { ...item, ...patch } : item),
    }));
  };

  const addGroup = () => {
    setConfig((current) => ({
      ...current,
      skillGroups: [...current.skillGroups, { id: `group-${Date.now()}`, label: "New group", description: "", years: "", items: [] }],
    }));
    setSelected(config.skillGroups.length);
  };

  if (!group) return <button type="button" onClick={addGroup}>ADD SKILL GROUP</button>;

  return (
    <div className={styles.editorSplit}>
      <div className={styles.selectorList}>
        {config.skillGroups.map((item, index) => <button type="button" key={item.id} data-active={selected === index} onClick={() => setSelected(index)}>{item.label}</button>)}
        <button type="button" onClick={addGroup}>+ ADD GROUP</button>
      </div>
      <div className={styles.formGrid}>
        <label><span>Group name</span><input value={group.label} onChange={(event) => updateGroup({ label: event.target.value })} /></label>
        <label><span>Experience label</span><input value={group.years} onChange={(event) => updateGroup({ years: event.target.value })} /></label>
        <label className={styles.full}><span>Description</span><textarea value={group.description} onChange={(event) => updateGroup({ description: event.target.value })} /></label>
        <label className={styles.full}><span>Tools — one per line</span><textarea value={group.items.join("\n")} onChange={(event) => updateGroup({ items: event.target.value.split("\n").filter(Boolean) })} /></label>
        <button type="button" className={styles.dangerButton} onClick={() => {
          setConfig((current) => ({ ...current, skillGroups: current.skillGroups.filter((_, index) => index !== selected) }));
          setSelected(Math.max(0, selected - 1));
        }}>REMOVE GROUP</button>
      </div>
    </div>
  );
}

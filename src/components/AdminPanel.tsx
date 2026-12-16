"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { MusicEditor } from "@/components/MusicEditor";
import { ProfileEditor } from "@/components/ProfileEditor";
import { ProjectsEditor } from "@/components/ProjectsEditor";
import { SkillsEditor } from "@/components/SkillsEditor";
import { TextEditor } from "@/components/TextEditor";
import { ThemeEditor } from "@/components/ThemeEditor";
import { useSiteConfig } from "@/components/SiteConfigProvider";

import styles from "@/styles/AdminPanel.module.css";

const tabs = ["PROFILE", "TEXT", "SKILLS", "PROJECTS", "MUSIC", "THEME"] as const;
type Tab = (typeof tabs)[number];

export function AdminPanel({ visible }: { visible: boolean }) {
  const router = useRouter();
  const { dirty, saveConfig, saveMessage, saving } = useSiteConfig();
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<Tab>("PROFILE");

  if (!visible) return null;

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/admin/login");
    router.refresh();
  };

  return (
    <>
      <button className={styles.launcher} type="button" onClick={() => setOpen(true)}>EDIT WEBSITE</button>
      {open && (
        <div className={styles.backdrop} role="presentation" onMouseDown={() => setOpen(false)}>
          <section className={styles.panel} role="dialog" aria-modal="true" aria-label="Portfolio editor" onMouseDown={(event) => event.stopPropagation()}>
            <header>
              <div>
                <span>PORTFOLIO CONTROL</span>
                <strong>LIVE WEBSITE EDITOR</strong>
              </div>
              <div className={styles.headerActions}>
                {saveMessage && <small className={styles.saveStatus}>{saveMessage}</small>}
                <button type="button" disabled={!dirty || saving} onClick={() => void saveConfig()}>
                  {saving ? "SAVING" : dirty ? "SAVE" : "SAVED"}
                </button>
                <button type="button" onClick={() => void logout()}>LOG OUT</button>
                <button type="button" onClick={() => setOpen(false)}>CLOSE</button>
              </div>
            </header>
            <nav>
              {tabs.map((item) => <button type="button" key={item} data-active={tab === item} onClick={() => setTab(item)}>{item}</button>)}
            </nav>
            <div className={styles.content}>
              {tab === "PROFILE" && <ProfileEditor />}
              {tab === "TEXT" && <TextEditor />}
              {tab === "SKILLS" && <SkillsEditor />}
              {tab === "PROJECTS" && <ProjectsEditor />}
              {tab === "MUSIC" && <MusicEditor />}
              {tab === "THEME" && <ThemeEditor />}
            </div>
          </section>
        </div>
      )}
    </>
  );
}

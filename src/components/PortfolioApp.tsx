"use client";

import { useCallback, useEffect, useMemo, useState, type CSSProperties } from "react";

import { AboutSection } from "@/components/AboutSection";
import { AdminPanel } from "@/components/AdminPanel";
import { AmbientBackground } from "@/components/AmbientBackground";
import { AudioDock } from "@/components/AudioDock";
import { AudioProvider } from "@/components/AudioProvider";
import { AuthGate } from "@/components/AuthGate";
import { ContactSection } from "@/components/ContactSection";
import { CursorGlow } from "@/components/CursorGlow";
import { HeroSection } from "@/components/HeroSection";
import { MotionController } from "@/components/MotionController";
import { Navigation } from "@/components/Navigation";
import { ProjectsSection } from "@/components/ProjectsSection";
import { ScrollProgress } from "@/components/ScrollProgress";
import { SiteConfigProvider, useSiteConfig } from "@/components/SiteConfigProvider";
import { SkillsSection } from "@/components/SkillsSection";
import { StartupScreen } from "@/components/StartupScreen";
import type { PortfolioConfig } from "@typings/site";

import styles from "@/styles/PortfolioApp.module.css";

function hexToRgb(hex: string): string {
  const value = hex.replace("#", "");
  const normalized = value.length === 3 ? value.split("").map((part) => part + part).join("") : value;
  const number = Number.parseInt(normalized, 16);
  if (Number.isNaN(number)) return "101, 251, 211";
  return `${(number >> 16) & 255}, ${(number >> 8) & 255}, ${number & 255}`;
}

function PortfolioContent({ adminMode }: { adminMode: boolean }) {
  const [entered, setEntered] = useState(false);
  const { config } = useSiteConfig();

  const themeStyle = useMemo(() => {
    const accentRgb = hexToRgb(config.theme.accent);

    return {
      "--accent": config.theme.accent,
      "--accent-rgb": accentRgb,
      "--accent-soft": `rgba(${accentRgb}, 0.14)`,
    } as CSSProperties;
  }, [config.theme.accent]);

  useEffect(() => {
    delete document.documentElement.dataset.portfolioEntered;
  }, []);

  useEffect(() => {
    if (entered) return;

    const root = document.documentElement;
    const previousRootOverflow = root.style.overflow;
    const previousBodyOverflow = document.body.style.overflow;
    const previousScrollBehavior = root.style.scrollBehavior;

    root.style.scrollBehavior = "auto";
    root.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    window.scrollTo(0, 0);

    const restoreScrollBehavior = requestAnimationFrame(() => {
      root.style.scrollBehavior = previousScrollBehavior;
    });

    return () => {
      cancelAnimationFrame(restoreScrollBehavior);
      root.style.overflow = previousRootOverflow;
      document.body.style.overflow = previousBodyOverflow;
      root.style.scrollBehavior = previousScrollBehavior;
    };
  }, [entered]);

  const handleEntered = useCallback(() => {
    document.documentElement.dataset.portfolioEntered = "true";
    setEntered(true);
    requestAnimationFrame(() => window.dispatchEvent(new Event("portfolio:entered")));
  }, []);

  return (
    <div suppressHydrationWarning className={styles.app} data-entered={entered} style={themeStyle}>
      <AmbientBackground />
      <CursorGlow />
      <ScrollProgress />
      <MotionController />
      {!entered && <StartupScreen onComplete={handleEntered} />}
      <Navigation visible={entered} />
      <main className={styles.main} aria-hidden={!entered}>
        <HeroSection />
        <AboutSection />
        <SkillsSection />
        <ProjectsSection />
        <ContactSection />
      </main>
      <AudioDock visible={entered} />
      <AdminPanel visible={entered && adminMode} />
    </div>
  );
}

export function PortfolioApp({
  initialConfig,
  adminMode = false,
}: {
  initialConfig: PortfolioConfig;
  adminMode?: boolean;
}) {
  const content = (
    <SiteConfigProvider initialConfig={initialConfig}>
      <AudioProvider>
        <PortfolioContent adminMode={adminMode} />
      </AudioProvider>
    </SiteConfigProvider>
  );

  return adminMode ? <AuthGate>{content}</AuthGate> : content;
}

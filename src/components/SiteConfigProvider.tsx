"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { defaultPortfolioConfig } from "@/content/defaultConfig";
import type { PortfolioConfig } from "@typings/site";

function cloneConfig(config: PortfolioConfig): PortfolioConfig {
  return structuredClone(config);
}

function hexToRgb(hex: string): string {
  const value = hex.replace("#", "");
  const normalized = value.length === 3 ? value.split("").map((part) => part + part).join("") : value;
  const number = Number.parseInt(normalized, 16);
  if (Number.isNaN(number)) return "101, 251, 211";
  return `${(number >> 16) & 255}, ${(number >> 8) & 255}, ${number & 255}`;
}

type SiteConfigController = {
  config: PortfolioConfig;
  setConfig: (next: PortfolioConfig | ((current: PortfolioConfig) => PortfolioConfig)) => void;
  saveConfig: () => Promise<boolean>;
  resetConfig: () => Promise<boolean>;
  saving: boolean;
  dirty: boolean;
  saveMessage: string;
};

const SiteConfigContext = createContext<SiteConfigController | null>(null);

export function SiteConfigProvider({
  children,
  initialConfig = defaultPortfolioConfig,
}: {
  children: ReactNode;
  initialConfig?: PortfolioConfig;
}) {
  const [config, setConfigState] = useState<PortfolioConfig>(() => cloneConfig(initialConfig));
  const [lastSaved, setLastSaved] = useState<PortfolioConfig>(() => cloneConfig(initialConfig));
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");

  useEffect(() => {
    document.documentElement.style.setProperty("--accent", config.theme.accent);
    document.documentElement.style.setProperty("--accent-rgb", hexToRgb(config.theme.accent));
    document.documentElement.style.setProperty("--accent-soft", `rgba(${hexToRgb(config.theme.accent)}, 0.14)`);
  }, [config.theme.accent]);

  const setConfig = useCallback((next: PortfolioConfig | ((current: PortfolioConfig) => PortfolioConfig)) => {
    setConfigState((current) => (typeof next === "function" ? next(current) : next));
    setSaveMessage("");
  }, []);

  const saveConfig = useCallback(async () => {
    if (saving) return false;
    setSaving(true);
    setSaveMessage("SAVING");

    try {
      const response = await fetch("/api/config", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(config),
      });

      if (!response.ok) throw new Error("Save failed");
      const saved = (await response.json()) as PortfolioConfig;
      setConfigState(saved);
      setLastSaved(cloneConfig(saved));
      setSaveMessage("SAVED TO WEBSITE");
      return true;
    } catch {
      setSaveMessage("SAVE FAILED");
      return false;
    } finally {
      setSaving(false);
    }
  }, [config, saving]);

  const resetConfig = useCallback(async () => {
    if (saving) return false;
    setSaving(true);
    setSaveMessage("RESETTING");

    try {
      const response = await fetch("/api/config", { method: "DELETE" });
      if (!response.ok) throw new Error("Reset failed");
      const fresh = (await response.json()) as PortfolioConfig;
      setConfigState(fresh);
      setLastSaved(cloneConfig(fresh));
      setSaveMessage("RESET SAVED");
      return true;
    } catch {
      setSaveMessage("RESET FAILED");
      return false;
    } finally {
      setSaving(false);
    }
  }, [saving]);

  const dirty = useMemo(() => JSON.stringify(config) !== JSON.stringify(lastSaved), [config, lastSaved]);

  const value = useMemo(
    () => ({ config, setConfig, saveConfig, resetConfig, saving, dirty, saveMessage }),
    [config, dirty, resetConfig, saveConfig, saveMessage, saving, setConfig],
  );

  return <SiteConfigContext.Provider value={value}>{children}</SiteConfigContext.Provider>;
}

export function useSiteConfig() {
  const context = useContext(SiteConfigContext);
  if (!context) throw new Error("useSiteConfig must be used inside SiteConfigProvider");
  return context;
}

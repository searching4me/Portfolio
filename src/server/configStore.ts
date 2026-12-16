import "server-only";

import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";

import { defaultPortfolioConfig } from "@/content/defaultConfig";
import type { PortfolioConfig } from "@typings/site";

const DATA_DIRECTORY = path.join(process.cwd(), "src", "server-data");
const CONFIG_FILE = path.join(DATA_DIRECTORY, "site-config.json");

function cloneDefaults(): PortfolioConfig {
  return structuredClone(defaultPortfolioConfig);
}

const MONTHS: Record<string, number> = {
  january: 0, february: 1, march: 2, april: 3, may: 4, june: 5,
  july: 6, august: 7, september: 8, october: 9, november: 10, december: 11,
};

function dateFromTimeline(timeline: string): string {
  const match = timeline.toLowerCase().match(/(january|february|march|april|may|june|july|august|september|october|november|december)\s+(\d{4})/);
  if (!match) return "1970-01-01";
  const month = String(MONTHS[match[1]] + 1).padStart(2, "0");
  return `${match[2]}-${month}-01`;
}

function normalizeProjects(projects: PortfolioConfig["projects"], accent: string): PortfolioConfig["projects"] {
  return projects.map((project) => ({
    ...project,
    date: project.date || dateFromTimeline(project.timeline),
    accent,
    description: Array.isArray(project.description) ? project.description : [],
    cover: typeof project.cover === "string" ? project.cover : "",
    media: Array.isArray(project.media)
      ? project.media.filter((image): image is string => typeof image === "string" && image.length > 0)
      : [],
    tags: Array.isArray(project.tags) ? project.tags : [],
  }));
}

function mergeConfig(saved: Partial<PortfolioConfig>): PortfolioConfig {
  const defaults = cloneDefaults();
  const theme = { ...defaults.theme, ...saved.theme };
  const sourceProjects = Array.isArray(saved.projects) ? saved.projects : defaults.projects;

  return {
    ...defaults,
    ...saved,
    profile: {
      ...defaults.profile,
      ...saved.profile,
      focus: Array.isArray(saved.profile?.focus) ? saved.profile.focus : defaults.profile.focus,
      links: Array.isArray(saved.profile?.links) ? saved.profile.links : defaults.profile.links,
    },
    copy: {
      ...defaults.copy,
      ...saved.copy,
      skillsLabel:
        saved.copy?.skillsLabel?.trim().toLowerCase() === "stack"
          ? "SKILLS"
          : saved.copy?.skillsLabel ?? defaults.copy.skillsLabel,
      skillsTitle:
        saved.copy?.skillsTitle?.trim().toLowerCase() === "tools i use."
          ? "Tools & technologies."
          : saved.copy?.skillsTitle ?? defaults.copy.skillsTitle,
      heroHeadline:
        Array.isArray(saved.copy?.heroHeadline) && saved.copy.heroHeadline.length === 3
          ? (saved.copy.heroHeadline as [string, string, string])
          : defaults.copy.heroHeadline,
      aboutTimeline: Array.isArray(saved.copy?.aboutTimeline)
        ? saved.copy.aboutTimeline
        : defaults.copy.aboutTimeline,
    },
    theme,
    skillGroups: Array.isArray(saved.skillGroups) ? saved.skillGroups : defaults.skillGroups,
    projects: normalizeProjects(sourceProjects, theme.accent),
  };
}

export async function readPortfolioConfig(): Promise<PortfolioConfig> {
  try {
    const raw = await readFile(CONFIG_FILE, "utf8");
    return mergeConfig(JSON.parse(raw) as Partial<PortfolioConfig>);
  } catch {
    return cloneDefaults();
  }
}

export async function writePortfolioConfig(config: PortfolioConfig): Promise<PortfolioConfig> {
  const normalized = mergeConfig(config);
  await mkdir(DATA_DIRECTORY, { recursive: true });

  const temporaryFile = `${CONFIG_FILE}.${process.pid}.${Date.now()}.tmp`;
  await writeFile(temporaryFile, `${JSON.stringify(normalized, null, 2)}\n`, "utf8");
  await rename(temporaryFile, CONFIG_FILE);

  return normalized;
}

export async function resetPortfolioConfig(): Promise<PortfolioConfig> {
  return writePortfolioConfig(cloneDefaults());
}

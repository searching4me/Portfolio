import { profile } from "@/content/profile";
import { projects } from "@/content/projects";
import { skillGroups } from "@/content/skills";
import type { PortfolioConfig } from "@typings/site";

export const defaultPortfolioConfig: PortfolioConfig = {
  profile: {
    name: profile.name,
    location: profile.location,
    age: profile.age,
    role: profile.role,
    studio: profile.studio,
    intro: profile.intro,
    overview: profile.overview,
    focus: [...profile.focus],
    links: profile.links.map((link) => ({ ...link })),
  },
  copy: {
    heroKicker: "SEARCH / FULL-STACK DEVELOPER / NORWAY",
    heroHeadline: ["Search.", "FULL-STACK", "DEVELOPER."],
    heroPrimaryAction: "VIEW PROJECTS",
    heroSecondaryAction: "CONTACT",
    aboutLabel: "ABOUT",
    aboutTitle: "About Search.",
    aboutCopy: "Background, experience, and the products I work on.",
    aboutTimeline: [
      { label: "14", text: "Started building websites and Discord bots." },
      { label: "15–16", text: "Focused on frontend, backend, automation, and product development." },
      { label: "NOW", text: "Founder of SearcherStudio and developer of privacy-focused products, bots, integrations, and open-source tools." },
    ],
    skillsLabel: "SKILLS",
    skillsTitle: "Tools & technologies.",
    skillsCopy: "Frontend, backend, infrastructure, design, and development tools.",
    projectsLabel: "PROJECTS",
    projectsTitle: "Selected work.",
    projectsCopy: "Products, tools, bots, integrations, and platforms I have built or contributed to.",
    contactLabel: "CONTACT",
    contactTitle: "Contact Search.",
    contactCopy: "GitHub, Searcher, SearcherStudio, and other profiles.",
    footerLeft: "SEARCH / NORWAY",
    footerRight: "FULL-STACK DEVELOPER",
  },
  theme: {
    accent: "#65fbd3",
  },
  skillGroups: skillGroups.map((group) => ({ ...group, items: [...group.items] })),
  projects: projects.map((project) => ({
    ...project,
    accent: "#65fbd3",
    description: [...project.description],
    cover: "",
    media: [],
    tags: [...project.tags],
  })),
};

import type { Project } from "./project";
import type { SkillGroup } from "./skill";

export type ProfileLink = {
  label: string;
  value: string;
  href: string;
};

export type TimelineItem = {
  label: string;
  text: string;
};

export type PortfolioProfile = {
  name: string;
  location: string;
  age: number;
  role: string;
  studio: string;
  intro: string;
  overview: string;
  focus: string[];
  links: ProfileLink[];
};

export type PortfolioCopy = {
  heroKicker: string;
  heroHeadline: [string, string, string];
  heroPrimaryAction: string;
  heroSecondaryAction: string;
  aboutLabel: string;
  aboutTitle: string;
  aboutCopy: string;
  aboutTimeline: TimelineItem[];
  skillsLabel: string;
  skillsTitle: string;
  skillsCopy: string;
  projectsLabel: string;
  projectsTitle: string;
  projectsCopy: string;
  contactLabel: string;
  contactTitle: string;
  contactCopy: string;
  footerLeft: string;
  footerRight: string;
};

export type PortfolioTheme = {
  accent: string;
};

export type PortfolioConfig = {
  profile: PortfolioProfile;
  copy: PortfolioCopy;
  theme: PortfolioTheme;
  skillGroups: SkillGroup[];
  projects: Project[];
};

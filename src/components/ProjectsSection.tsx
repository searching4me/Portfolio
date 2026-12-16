"use client";

import { useState } from "react";

import type { Project } from "@typings/project";

import { ProjectCard } from "@/components/ProjectCard";
import { ProjectModal } from "@/components/ProjectModal";
import { Reveal } from "@/components/Reveal";
import { SectionHeader } from "@/components/SectionHeader";
import { useSiteConfig } from "@/components/SiteConfigProvider";

import styles from "@/styles/ProjectsSection.module.css";

export function ProjectsSection() {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const { config } = useSiteConfig();
  const projects = config.projects;

  return (
    <section id="projects" className={styles.section} data-motion-section>
      <Reveal variant="wipe">
        <SectionHeader index="03" label={config.copy.projectsLabel} title={config.copy.projectsTitle} copy={config.copy.projectsCopy} />
      </Reveal>

      <div className={styles.grid}>
        {projects.map((project, index) => (
          <Reveal key={project.id} delay={(index % 3) * 65} variant="scale">
            <ProjectCard project={project} onOpen={setSelectedProject} />
          </Reveal>
        ))}
      </div>

      <ProjectModal project={selectedProject} onClose={() => setSelectedProject(null)} />
    </section>
  );
}

"use client";

import type { PointerEvent } from "react";
import { useRef } from "react";

import type { Project } from "@typings/project";
import { ArrowIcon } from "@/components/icons/ArrowIcon";

import styles from "@/styles/ProjectCard.module.css";

type ProjectCardProps = {
  project: Project;
  onOpen: (project: Project) => void;
};

export function ProjectCard({ project, onOpen }: ProjectCardProps) {
  const cardRef = useRef<HTMLElement>(null);
  const previewImage = project.cover || project.media[0] || "";

  const handlePointerMove = (event: PointerEvent<HTMLElement>) => {
    const card = cardRef.current;
    if (!card || event.pointerType === "touch") return;

    const bounds = card.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width;
    const y = (event.clientY - bounds.top) / bounds.height;
    card.style.setProperty("--mouse-x", `${x * 100}%`);
    card.style.setProperty("--mouse-y", `${y * 100}%`);
    card.style.setProperty("--rotate-x", `${(0.5 - y) * 1.4}deg`);
    card.style.setProperty("--rotate-y", `${(x - 0.5) * 1.8}deg`);
  };

  const handlePointerLeave = () => {
    const card = cardRef.current;
    if (!card) return;
    card.style.setProperty("--mouse-x", "50%");
    card.style.setProperty("--mouse-y", "50%");
    card.style.setProperty("--rotate-x", "0deg");
    card.style.setProperty("--rotate-y", "0deg");
  };

  return (
    <article
      ref={cardRef}
      className={styles.card}
      data-anime="project-card"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <span className={styles.spotlight} aria-hidden="true" />
      <button className={styles.open} type="button" onClick={() => onOpen(project)} aria-label={`Open ${project.title}`}>
        <div className={styles.media}>
          {previewImage ? (
            <img src={previewImage} alt={`${project.title} project preview`} loading="lazy" decoding="async" data-anime="project-image" />
          ) : (
            <div className={styles.mediaPlaceholder} aria-hidden="true" />
          )}
          <span className={styles.mediaShade} aria-hidden="true" />
          <div className={styles.topline}>
            <span>{project.role}</span>
            <span>{project.timeline}</span>
          </div>
          <span className={styles.arrow}><ArrowIcon /></span>
        </div>
        <div className={styles.body}>
          <h3>{project.title}</h3>
          <p>{project.summary}</p>
          <div className={styles.tags}>
            {project.tags.map((tag) => <span key={tag}>{tag}</span>)}
          </div>
        </div>
      </button>
    </article>
  );
}

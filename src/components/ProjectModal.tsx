"use client";

import { useEffect } from "react";

import type { Project } from "@typings/project";
import { ArrowIcon } from "@/components/icons/ArrowIcon";

import styles from "@/styles/ProjectModal.module.css";

type ProjectModalProps = {
  project: Project | null;
  onClose: () => void;
};

export function ProjectModal({ project, onClose }: ProjectModalProps) {
  useEffect(() => {
    if (!project) return;
    document.body.classList.add("modal-open");

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.classList.remove("modal-open");
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [onClose, project]);

  if (!project) return null;

  const projectImages = Array.from(new Set([project.cover, ...project.media].filter(Boolean)));
  const [primaryImage, ...galleryImages] = projectImages;

  return (
    <div className={styles.backdrop} role="presentation" onMouseDown={onClose}>
      <section className={styles.modal} role="dialog" aria-modal="true" aria-labelledby="project-title" onMouseDown={(event) => event.stopPropagation()}>
        <header className={styles.header}>
          <div>
            <span>{project.role}</span>
            <h2 id="project-title">{project.title}</h2>
            <p>{project.summary}</p>
          </div>
          <button className={styles.close} type="button" onClick={onClose} aria-label="Close project">CLOSE</button>
        </header>
        {primaryImage ? (
          <div className={styles.preview}>
            <img src={primaryImage} alt={`${project.title} project preview`} />
          </div>
        ) : null}
        {galleryImages.length > 0 && (
          <div className={styles.gallery}>
            {galleryImages.map((image, index) => (
              <img key={image} src={image} alt={`${project.title} project image ${index + 2}`} loading="lazy" />
            ))}
          </div>
        )}
        <div className={styles.content}>
          <aside>
            <dl>
              <div><dt>ROLE</dt><dd>{project.role}</dd></div>
              <div><dt>TIMELINE</dt><dd>{project.timeline}</dd></div>
              <div><dt>TOOLS</dt><dd>{project.tags.join(" / ")}</dd></div>
            </dl>
            <a href={project.url} target="_blank" rel="noreferrer">OPEN PROJECT <ArrowIcon /></a>
          </aside>
          <div className={styles.description}>
            {project.description.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </div>
        </div>
      </section>
    </div>
  );
}

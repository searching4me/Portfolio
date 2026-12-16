"use client";

import { useState, type ChangeEvent } from "react";

import { useSiteConfig } from "@/components/SiteConfigProvider";

import styles from "@/styles/AdminPanel.module.css";

export function ProjectsEditor() {
  const { config, setConfig } = useSiteConfig();
  const [selected, setSelected] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState("");
  const project = config.projects[selected];

  const updateProject = (patch: Partial<NonNullable<typeof project>>) => {
    setConfig((current) => ({
      ...current,
      projects: current.projects.map((item, index) => index === selected ? { ...item, ...patch } : item),
    }));
  };

  const addProject = () => {
    setConfig((current) => ({
      ...current,
      projects: [...current.projects, {
        id: `project-${Date.now()}`,
        title: "New Project",
        url: "https://example.com",
        role: "Developer",
        timeline: new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" }),
        date: new Date().toISOString().slice(0, 10),
        summary: "Project summary.",
        description: ["Project description."],
        cover: "",
        media: [],
        tags: ["TypeScript"],
        accent: current.theme.accent,
      }],
    }));
    setSelected(config.projects.length);
  };

  const moveProject = (direction: -1 | 1) => {
    const target = selected + direction;
    if (target < 0 || target >= config.projects.length) return;

    setConfig((current) => {
      const projects = [...current.projects];
      [projects[selected], projects[target]] = [projects[target], projects[selected]];
      return { ...current, projects };
    });
    setSelected(target);
  };

  const uploadImages = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (!files.length || uploading) return;

    setUploading(true);
    setUploadMessage("UPLOADING PROJECT IMAGES");

    try {
      const uploadedPaths: string[] = [];

      for (const file of files) {
        const form = new FormData();
        form.set("kind", "project");
        form.set("file", file);

        const response = await fetch("/api/admin/upload", {
          method: "POST",
          body: form,
        });

        const responseText = await response.text();
        let payload: { path?: string; error?: string } = {};

        if (responseText) {
          try {
            payload = JSON.parse(responseText) as { path?: string; error?: string };
          } catch {
            payload = {};
          }
        }

        if (!response.ok || !payload.path) {
          throw new Error(payload.error || `Upload failed (${response.status})`);
        }

        uploadedPaths.push(payload.path);
      }

      setConfig((current) => ({
        ...current,
        projects: current.projects.map((item, index) => {
          if (index !== selected) return item;

          const cover = item.cover || uploadedPaths[0] || "";
          const newGalleryImages = item.cover ? uploadedPaths : uploadedPaths.slice(1);
          const media = Array.from(new Set([...item.media, ...newGalleryImages])).filter((path) => path !== cover);

          return { ...item, cover, media };
        }),
      }));

      setUploadMessage(`${uploadedPaths.length} IMAGE${uploadedPaths.length === 1 ? "" : "S"} ADDED`);
    } catch (error) {
      setUploadMessage(error instanceof Error ? error.message.toUpperCase() : "UPLOAD FAILED");
    } finally {
      setUploading(false);
    }
  };

  const setCoverImage = (path: string) => {
    setConfig((current) => ({
      ...current,
      projects: current.projects.map((item, index) => {
        if (index !== selected) return item;

        const previousCover = item.cover;
        const media = item.media.filter((image) => image !== path);
        if (previousCover && previousCover !== path) media.unshift(previousCover);

        return { ...item, cover: path, media: Array.from(new Set(media)) };
      }),
    }));
  };

  const removeImage = async (path: string) => {
    setConfig((current) => ({
      ...current,
      projects: current.projects.map((item, index) => {
        if (index !== selected) return item;

        if (item.cover === path) {
          const [nextCover = "", ...remainingMedia] = item.media.filter((image) => image !== path);
          return { ...item, cover: nextCover, media: remainingMedia };
        }

        return { ...item, media: item.media.filter((image) => image !== path) };
      }),
    }));

    if (!path.startsWith("/uploads/projects/")) return;

    await fetch("/api/admin/upload", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ path }),
    }).catch(() => undefined);
  };

  if (!project) return <button type="button" onClick={addProject}>ADD PROJECT</button>;

  const projectImages = Array.from(new Set([project.cover, ...project.media].filter(Boolean)));

  return (
    <div className={styles.editorSplit}>
      <div className={styles.selectorList}>
        {config.projects.map((item, index) => <button type="button" key={item.id} data-active={selected === index} onClick={() => setSelected(index)}>{item.title}</button>)}
        <button type="button" onClick={addProject}>+ ADD PROJECT</button>
      </div>
      <div className={styles.formGrid}>
        <label><span>Title</span><input value={project.title} onChange={(event) => updateProject({ title: event.target.value })} /></label>
        <label><span>Role</span><input value={project.role} onChange={(event) => updateProject({ role: event.target.value })} /></label>
        <label><span>Timeline</span><input value={project.timeline} onChange={(event) => updateProject({ timeline: event.target.value })} /></label>
        <label><span>Project date</span><input type="date" value={project.date || ""} onChange={(event) => updateProject({ date: event.target.value })} /></label>
        <label className={styles.full}><span>Project URL</span><input value={project.url} onChange={(event) => updateProject({ url: event.target.value })} /></label>
        <label className={styles.full}><span>Summary</span><textarea value={project.summary} onChange={(event) => updateProject({ summary: event.target.value })} /></label>
        <label className={styles.full}><span>Description — one paragraph per line</span><textarea value={project.description.join("\n")} onChange={(event) => updateProject({ description: event.target.value.split("\n").filter(Boolean) })} /></label>
        <label className={styles.full}><span>Tags — comma separated</span><input value={project.tags.join(", ")} onChange={(event) => updateProject({ tags: event.target.value.split(",").map((item) => item.trim()).filter(Boolean) })} /></label>

        <section className={`${styles.full} ${styles.projectImagesEditor}`}>
          <div className={styles.rowTitle}>
            <div>
              <strong>PROJECT IMAGES</strong>
              <span>Upload a cover image and any extra gallery images</span>
            </div>
          </div>

          <label className={styles.uploadBox}>
            <span>ADD PROJECT IMAGES</span>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
              multiple
              disabled={uploading}
              onChange={(event) => void uploadImages(event)}
            />
          </label>

          <label>
            <span>Cover image URL</span>
            <input
              value={project.cover}
              placeholder="/uploads/projects/image.jpg or https://..."
              onChange={(event) => updateProject({ cover: event.target.value.trim() })}
            />
          </label>

          <label>
            <span>Gallery image URLs — one per line</span>
            <textarea
              value={project.media.join("\n")}
              placeholder="/uploads/projects/image-2.jpg"
              onChange={(event) => updateProject({
                media: Array.from(new Set(event.target.value.split("\n").map((item) => item.trim()).filter(Boolean))),
              })}
            />
          </label>

          {uploadMessage && <p className={styles.saveStatus}>{uploadMessage}</p>}

          {projectImages.length > 0 && (
            <div className={styles.projectImageGrid}>
              {projectImages.map((image) => (
                <article className={styles.projectImageCard} key={image}>
                  <div className={styles.projectImagePreview}>
                    <img src={image} alt="" />
                    {image === project.cover && <span>COVER</span>}
                  </div>
                  <div className={styles.projectImageActions}>
                    {image !== project.cover && <button type="button" onClick={() => setCoverImage(image)}>SET COVER</button>}
                    <button type="button" className={styles.removeImageButton} onClick={() => void removeImage(image)}>REMOVE</button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <div className={styles.full} style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <button type="button" onClick={() => moveProject(-1)} disabled={selected === 0}>MOVE UP</button>
          <button type="button" onClick={() => moveProject(1)} disabled={selected === config.projects.length - 1}>MOVE DOWN</button>
        </div>
        <button type="button" className={styles.dangerButton} onClick={() => {
          setConfig((current) => ({ ...current, projects: current.projects.filter((_, index) => index !== selected) }));
          setSelected(Math.max(0, selected - 1));
        }}>REMOVE PROJECT</button>
      </div>
    </div>
  );
}

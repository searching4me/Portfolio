"use client";

import { useState } from "react";

import styles from "@/styles/SkillsSection.module.css";

const DEVICON_BASE = "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons";

const darkMonochromeIcons = new Set([
  "Next.JS",
  "Unity",
  "Unreal Engine",
  "Bash",
  "Github",
  "Vercel",
  "Rust",
]);

const iconPaths: Record<string, string> = {
  HTML: "html5/html5-original.svg",
  CSS: "css3/css3-original.svg",
  TailwindCSS: "tailwindcss/tailwindcss-original.svg",
  React: "react/react-original.svg",
  "React Native": "reactnative/reactnative-original.svg",
  "Next.JS": "nextjs/nextjs-original.svg",
  Svelte: "svelte/svelte-original.svg",
  Bootstrap: "bootstrap/bootstrap-original.svg",
  Unity: "unity/unity-original.svg",
  "Unreal Engine": "unrealengine/unrealengine-original.svg",
  "Vue.js": "vuejs/vuejs-original.svg",
  VuePress: "vuejs/vuejs-original.svg",
  JavaScript: "javascript/javascript-original.svg",
  Lua: "lua/lua-original.svg",
  TypeScript: "typescript/typescript-original.svg",
  Python: "python/python-original.svg",
  NodeJS: "nodejs/nodejs-original.svg",
  MongoDB: "mongodb/mongodb-original.svg",
  DiscordJS: "discordjs/discordjs-original.svg",
  C: "c/c-original.svg",
  "C#": "csharp/csharp-original.svg",
  "C++": "cplusplus/cplusplus-original.svg",
  MySQL: "mysql/mysql-original.svg",
  Bash: "bash/bash-original.svg",
  ".NET": "dot-net/dot-net-original.svg",
  GO: "go/go-original.svg",
  Java: "java/java-original.svg",
  PHP: "php/php-original.svg",
  PostgreSQL: "postgresql/postgresql-original.svg",
  Rust: "rust/rust-original.svg",
  Git: "git/git-original.svg",
  Github: "github/github-original.svg",
  NPM: "npm/npm-original-wordmark.svg",
  "Visual Studio Code": "vscode/vscode-original.svg",
  "Visual Studio": "visualstudio/visualstudio-original.svg",
  Cloudflare: "cloudflare/cloudflare-original.svg",
  Vercel: "vercel/vercel-original.svg",
  Linux: "linux/linux-original.svg",
  DigitalOcean: "digitalocean/digitalocean-original.svg",
  Docker: "docker/docker-original.svg",
  Apache: "apache/apache-original.svg",
  AWS: "amazonwebservices/amazonwebservices-plain-wordmark.svg",
  Arduino: "arduino/arduino-original.svg",
  Heroku: "heroku/heroku-original.svg",
  "Adobe Illustrator": "illustrator/illustrator-original.svg",
  "Adobe Photoshop": "photoshop/photoshop-original.svg",
  "Adobe XD": "xd/xd-original.svg",
  Postman: "postman/postman-original.svg",
};

function initials(label: string) {
  const parts = label.replace(/[^a-zA-Z0-9+#. ]/g, " ").split(/\s+/).filter(Boolean);
  if (parts.length > 1) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return label.slice(0, 2).toUpperCase();
}

export function TechIcon({ label }: { label: string }) {
  const path = iconPaths[label];
  const [failed, setFailed] = useState(false);

  if (!path || failed) {
    return <span className={styles.fallbackIcon} aria-hidden="true">{initials(label)}</span>;
  }

  return (
    <img
      suppressHydrationWarning
      className={`${styles.techIcon} ${darkMonochromeIcons.has(label) ? styles.techIconLight : ""}`}
      src={`${DEVICON_BASE}/${path}`}
      alt=""
      loading="lazy"
      draggable={false}
      aria-hidden="true"
      onError={() => setFailed(true)}
    />
  );
}

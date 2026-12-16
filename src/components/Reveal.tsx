"use client";

import type { CSSProperties, ElementType, ReactNode } from "react";

import { useIntersectionReveal } from "@/hooks/useIntersectionReveal";

import styles from "@/styles/Reveal.module.css";

type RevealVariant = "rise" | "wipe" | "left" | "right" | "scale";

type RevealProps = {
  children: ReactNode;
  as?: ElementType;
  className?: string;
  delay?: number;
  variant?: RevealVariant;
};

export function Reveal({
  children,
  as: Component = "div",
  className = "",
  delay = 0,
  variant = "rise",
}: RevealProps) {
  const { ref, visible } = useIntersectionReveal<HTMLElement>();
  const style = { "--reveal-delay": `${delay}ms` } as CSSProperties;

  return (
    <Component
      ref={ref}
      className={`${styles.reveal} ${visible ? styles.visible : ""} ${className}`}
      data-variant={variant}
      data-reveal-visible={visible}
      style={style}
    >
      {children}
    </Component>
  );
}

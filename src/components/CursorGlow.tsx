"use client";

import { useEffect, useRef } from "react";

import { useReducedMotion } from "@/hooks/useReducedMotion";

import styles from "@/styles/CursorGlow.module.css";

export function CursorGlow() {
  const ref = useRef<HTMLDivElement>(null);
  const trailRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const element = ref.current;
    const trail = trailRefs.current.filter((node): node is HTMLSpanElement => Boolean(node));
    if (!element || reducedMotion || window.matchMedia("(pointer: coarse)").matches) return;

    let currentX = window.innerWidth / 2;
    let currentY = window.innerHeight / 2;
    let targetX = currentX;
    let targetY = currentY;
    let frame = 0;
    const trailPoints = trail.map(() => ({ x: currentX, y: currentY }));

    const handlePointer = (event: PointerEvent) => {
      targetX = event.clientX;
      targetY = event.clientY;

      const target = event.target instanceof Element ? event.target : null;
      element.dataset.interactive = String(Boolean(target?.closest("a, button, [role='button']")));
    };

    const render = () => {
      currentX += (targetX - currentX) * 0.14;
      currentY += (targetY - currentY) * 0.14;
      element.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;

      trailPoints.forEach((point, index) => {
        const leader = index === 0 ? { x: targetX, y: targetY } : trailPoints[index - 1];
        const spring = 0.2 - index * 0.018;
        point.x += (leader.x - point.x) * spring;
        point.y += (leader.y - point.y) * spring;
        trail[index].style.transform = `translate3d(${point.x}px, ${point.y}px, 0) translate(-50%, -50%)`;
      });

      frame = requestAnimationFrame(render);
    };

    window.addEventListener("pointermove", handlePointer, { passive: true });
    frame = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", handlePointer);
    };
  }, [reducedMotion]);

  return (
    <>
      <div ref={ref} className={styles.cursor} aria-hidden="true" />
      <div className={styles.trail} aria-hidden="true">
        {Array.from({ length: 5 }).map((_, index) => (
          <span
            key={index}
            ref={(node) => {
              trailRefs.current[index] = node;
            }}
          />
        ))}
      </div>
    </>
  );
}

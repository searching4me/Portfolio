"use client";

import { useEffect, useRef } from "react";

import { useReducedMotion } from "@/hooks/useReducedMotion";

import styles from "@/styles/AmbientBackground.module.css";

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  phase: number;
};

export function AmbientBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || reducedMotion) return;

    const context = canvas.getContext("2d");
    if (!context) return;

    let width = 0;
    let height = 0;
    let frame = 0;
    let particles: Particle[] = [];
    let pointerX = window.innerWidth * 0.5;
    let pointerY = window.innerHeight * 0.5;
    let targetX = pointerX;
    let targetY = pointerY;
    let scrollOffset = window.scrollY;
    let scrollVelocity = 0;
    let targetScrollVelocity = 0;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const ratio = Math.min(window.devicePixelRatio, 2);
      canvas.width = Math.floor(width * ratio);
      canvas.height = Math.floor(height * ratio);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);

      particles = Array.from({ length: Math.min(76, Math.max(32, Math.floor(width / 22))) }, (_, index) => ({
        x: (index * 137.5) % width,
        y: (index * 83.7) % height,
        vx: ((index % 7) - 3) * 0.018,
        vy: (((index * 3) % 9) - 4) * 0.015,
        size: 0.65 + (index % 4) * 0.18,
        phase: index * 0.73,
      }));
    };

    const handlePointer = (event: PointerEvent) => {
      targetX = event.clientX;
      targetY = event.clientY;
    };

    const handleScroll = () => {
      const nextScrollOffset = window.scrollY;
      targetScrollVelocity = Math.max(-42, Math.min(42, nextScrollOffset - scrollOffset));
      scrollOffset = nextScrollOffset;
    };

    const draw = (time: number) => {
      pointerX += (targetX - pointerX) * 0.045;
      pointerY += (targetY - pointerY) * 0.045;
      scrollVelocity += (targetScrollVelocity - scrollVelocity) * 0.12;
      targetScrollVelocity *= 0.9;
      context.clearRect(0, 0, width, height);

      const glow = context.createRadialGradient(pointerX, pointerY, 0, pointerX, pointerY, Math.min(width, 420));
      glow.addColorStop(0, "rgba(101,251,211,.045)");
      glow.addColorStop(0.5, "rgba(101,251,211,.014)");
      glow.addColorStop(1, "rgba(101,251,211,0)");
      context.fillStyle = glow;
      context.fillRect(0, 0, width, height);

      particles.forEach((particle, index) => {
        const wave = Math.sin(time * 0.00032 + particle.phase);
        particle.x += particle.vx + wave * 0.018;
        particle.y += particle.vy + Math.cos(time * 0.00027 + particle.phase) * 0.014 + scrollVelocity * 0.012;

        if (particle.x < -20) particle.x = width + 20;
        if (particle.x > width + 20) particle.x = -20;
        if (particle.y < -20) particle.y = height + 20;
        if (particle.y > height + 20) particle.y = -20;

        const pointerDistance = Math.hypot(particle.x - pointerX, particle.y - pointerY);
        if (pointerDistance < 160 && pointerDistance > 0) {
          const influence = (160 - pointerDistance) / 160;
          particle.x += ((particle.x - pointerX) / pointerDistance) * influence * 0.42;
          particle.y += ((particle.y - pointerY) / pointerDistance) * influence * 0.42;
        }

        context.fillStyle = `rgba(101,251,211,${0.24 + particle.size * 0.08})`;
        context.beginPath();
        context.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        context.fill();

        for (let nextIndex = index + 1; nextIndex < particles.length; nextIndex += 1) {
          const other = particles[nextIndex];
          const distance = Math.hypot(particle.x - other.x, particle.y - other.y);
          if (distance > 118) continue;

          const alpha = (1 - distance / 118) * 0.072;
          context.strokeStyle = `rgba(101,251,211,${alpha})`;
          context.lineWidth = 0.65 + Math.min(Math.abs(scrollVelocity) * 0.012, 0.35);
          context.beginPath();
          context.moveTo(particle.x, particle.y);
          context.lineTo(other.x, other.y);
          context.stroke();
        }
      });

      const sweepY = ((time * 0.025 + scrollOffset * 0.14) % (height + 300)) - 150;
      const sweep = context.createLinearGradient(0, sweepY - 80, 0, sweepY + 80);
      sweep.addColorStop(0, "rgba(101,251,211,0)");
      sweep.addColorStop(0.5, "rgba(101,251,211,.025)");
      sweep.addColorStop(1, "rgba(101,251,211,0)");
      context.fillStyle = sweep;
      context.fillRect(0, sweepY - 80, width, 160);

      if (Math.abs(scrollVelocity) > 1.2) {
        const streakAlpha = Math.min(Math.abs(scrollVelocity) / 42, 1) * 0.055;
        context.strokeStyle = `rgba(101,251,211,${streakAlpha})`;
        context.lineWidth = 0.7;
        particles.forEach((particle, index) => {
          if (index % 3 !== 0) return;
          context.beginPath();
          context.moveTo(particle.x, particle.y);
          context.lineTo(particle.x, particle.y - scrollVelocity * 1.8);
          context.stroke();
        });
      }

      frame = requestAnimationFrame(draw);
    };

    resize();
    frame = requestAnimationFrame(draw);
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", handlePointer, { passive: true });
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", handlePointer);
      window.removeEventListener("scroll", handleScroll);
    };
  }, [reducedMotion]);

  return (
    <div className={styles.background} aria-hidden="true">
      <canvas ref={canvasRef} />
      <div className={styles.aurora} />
      <div className={styles.grid} />
      <div className={styles.beam} />
      <div className={styles.glowOne} />
      <div className={styles.glowTwo} />
      <div className={styles.noise} />
      <div className={styles.vignette} />
    </div>
  );
}

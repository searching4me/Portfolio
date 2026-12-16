"use client";

import { useEffect } from "react";
import {
  animate,
  createTimeline,
  onScroll,
  set,
  stagger,
} from "animejs";

import { useReducedMotion } from "@/hooks/useReducedMotion";

type Revertible = {
  revert: () => unknown;
};

const selectAll = <T extends Element>(selector: string, root: ParentNode = document) =>
  Array.from(root.querySelectorAll<T>(selector));

export function MotionController() {
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion) return;

    const root = document.documentElement;
    const compactViewport = window.matchMedia("(max-width: 700px)").matches;
    const effects: Revertible[] = [];
    const remember = <T extends Revertible>(effect: T) => {
      effects.push(effect);
      return effect;
    };

    root.dataset.animeMotion = "true";

    const hero = document.querySelector<HTMLElement>("#home");
    const heroCharacters = selectAll<HTMLElement>('[data-anime="hero-character"]');
    const heroLines = selectAll<HTMLElement>('[data-anime="hero-line"]');
    const kicker = document.querySelector<HTMLElement>('[data-anime="hero-kicker"]');
    const lede = document.querySelector<HTMLElement>('[data-anime="hero-lede"]');
    const actions = document.querySelector<HTMLElement>('[data-anime="hero-actions"]');
    const system = document.querySelector<HTMLElement>('[data-anime="hero-system"]');
    const kickerTargets = kicker ? [kicker] : [];
    const ledeTargets = lede ? [lede] : [];
    const actionTargets = actions ? [actions] : [];
    const systemTargets = system ? [system] : [];

    set(heroCharacters, {
      opacity: 0,
      translateY: "1.15em",
      rotateX: -88,
      scale: 0.72,
    });
    set(kickerTargets, { opacity: 0, translateX: -48 });
    set(ledeTargets, { opacity: 0, translateY: 42 });
    set(actionTargets, { opacity: 0, translateY: 52 });
    set(systemTargets, {
      opacity: 0,
      translateX: 90,
      translateY: 45,
      rotateY: -24,
      rotateX: 9,
      scale: 0.76,
    });

    const intro = remember(
      createTimeline({
        autoplay: false,
        defaults: { ease: "out(4)", duration: 1100 },
      })
        .add(kickerTargets, { opacity: [0, 1], translateX: [-48, 0], duration: 720 }, 0)
        .add(
          heroCharacters,
          {
            opacity: [0, 1],
            translateY: ["1.15em", "0em"],
            rotateX: [-88, 0],
            scale: [0.72, 1],
            delay: stagger(19),
          },
          100,
        )
        .add(
          systemTargets,
          {
            opacity: [0, 1],
            translateX: [90, 0],
            translateY: [45, 0],
            rotateY: [-24, 0],
            rotateX: [9, 0],
            scale: [0.76, 1],
            duration: 1450,
          },
          240,
        )
        .add(ledeTargets, { opacity: [0, 1], translateY: [42, 0], duration: 820 }, 570)
        .add(actionTargets, { opacity: [0, 1], translateY: [52, 0], duration: 900 }, 680),
    );

    let introStarted = false;
    const startIntro = () => {
      if (introStarted) return;
      introStarted = true;
      intro.play();
    };

    if (root.dataset.portfolioEntered === "true") {
      requestAnimationFrame(startIntro);
    } else {
      window.addEventListener("portfolio:entered", startIntro, { once: true });
    }

    if (hero) {
      const heroObserver = remember(
        onScroll({
          target: hero,
          enter: "start start",
          leave: "start end",
          sync: 0.82,
        }),
      );
      remember(
        createTimeline({ autoplay: heroObserver, defaults: { ease: "linear" } })
          .add(heroLines.slice(0, 1), { translateX: [0, -170], rotateZ: [0, -4], opacity: [1, 0.18] }, 0)
          .add(heroLines.slice(1, 2), { translateX: [0, 210], rotateY: [0, 32], scale: [1, 0.78] }, 0)
          .add(heroLines.slice(2, 3), { translateX: [0, -110], translateY: [0, 95], rotateX: [0, -30] }, 0)
          .add(ledeTargets, { translateX: [0, -70], translateY: [0, 90], opacity: [1, 0.12] }, 0)
          .add(actionTargets, { translateX: [0, 90], translateY: [0, 125], opacity: [1, 0] }, 0)
          .add(
            systemTargets,
            {
              translateX: [0, 145],
              translateY: [0, 130],
              rotateY: [0, 28],
              rotateX: [0, -14],
              scale: [1, 0.68],
              opacity: [1, 0.18],
            },
            0,
          ),
      );
    }

    const sections = selectAll<HTMLElement>("[data-motion-section]").filter(
      (section) => section.id === "about" || section.id === "skills",
    );

    sections.forEach((section) => {
      const header = section.querySelector<HTMLElement>('[data-anime="section-header"]');
      const words = selectAll<HTMLElement>('[data-anime="section-word"]', section);
      const meta = selectAll<HTMLElement>('[data-anime="section-meta"]', section);
      const copy = selectAll<HTMLElement>('[data-anime="section-copy"]', section);
      const panels = selectAll<HTMLElement>("[data-reveal-visible]", section).filter(
        (panel) => !panel.querySelector('[data-anime="section-header"]'),
      );
      if (header) {
        const headerObserver = remember(
          onScroll({
            target: header,
            enter: "end start",
            leave: "center center",
            sync: 0.72,
          }),
        );

        remember(
          createTimeline({
            autoplay: headerObserver,
            defaults: { ease: "out(4)" },
          })
            .add(meta, { opacity: [0, 1], translateX: [-70, 0], skewX: [-12, 0], duration: 420 }, 0)
            .add(
              words,
              {
                opacity: [0, 1],
                translateY: ["1.05em", "0em"],
                translateZ: [-180, 0],
                rotateX: [-78, 0],
                scale: [0.72, 1],
                delay: stagger(58),
                duration: 620,
              },
              40,
            )
            .add(copy, { opacity: [0, 1], translateY: [46, 0], rotateX: [-14, 0], duration: 520 }, 150),
        );
      }

      panels.forEach((panel, index) => {
        const panelObserver = remember(
          onScroll({
            target: panel,
            enter: "end start",
            leave: "center center",
            sync: 0.76,
          }),
        );

        remember(
          animate(panel, {
            opacity: [0, 1],
            translateX: [index % 2 === 0 ? -64 : 64, 0],
            translateY: [96, 0],
            translateZ: [-180, 0],
            rotateX: [13, 0],
            rotateY: [index % 2 === 0 ? -9 : 9, 0],
            scale: [0.86, 1],
            duration: 1000,
            ease: "out(4)",
            autoplay: panelObserver,
          }),
        );
      });
    });

    const about = document.querySelector<HTMLElement>("#about");
    if (about) {
      const timelineItems = selectAll<HTMLElement>('[data-anime="about-timeline"]', about);
      const focusItems = selectAll<HTMLElement>('[data-anime="about-focus"]', about);
      const timelineTarget = timelineItems[0]?.parentElement;
      const focusTarget = focusItems[0]?.parentElement;

      if (timelineTarget) {
        const timelineObserver = remember(
          onScroll({
            target: timelineTarget,
            enter: "end start",
            leave: "center center",
            sync: 0.68,
          }),
        );
        remember(
          animate(timelineItems, {
            opacity: [0, 1],
            translateY: [52, 0],
            rotateX: [-38, 0],
            delay: stagger(90),
            duration: 720,
            ease: "out(4)",
            autoplay: timelineObserver,
          }),
        );
      }

      if (focusTarget) {
        const focusObserver = remember(
          onScroll({
            target: focusTarget,
            enter: "end start",
            leave: "center center",
            sync: 0.68,
          }),
        );
        remember(
          animate(focusItems, {
            opacity: [0, 1],
            translateX: [68, 0],
            skewX: [9, 0],
            delay: stagger(72),
            duration: 680,
            ease: "out(4)",
            autoplay: focusObserver,
          }),
        );
      }
    }

    const skills = document.querySelector<HTMLElement>("#skills");
    if (skills) {
      const items = selectAll<HTMLElement>('[data-anime="skill-item"]', skills);
      const itemGroups = Array.from(
        new Set(items.map((item) => item.parentElement).filter((group): group is HTMLElement => Boolean(group))),
      );

      itemGroups.forEach((group) => {
        const groupItems = selectAll<HTMLElement>('[data-anime="skill-item"]', group);
        const observer = remember(
          onScroll({
            target: group,
            enter: "end start",
            leave: "center center",
            sync: 0.7,
          }),
        );
        remember(
          animate(groupItems, {
            opacity: [0, 1],
            translateY: [44, 0],
            translateZ: [-140, 0],
            rotateX: [-54, 0],
            scale: [0.7, 1],
            delay: stagger(20, { from: "center" }),
            duration: 820,
            ease: "out(5)",
            autoplay: observer,
          }),
        );
      });
    }

    const projects = document.querySelector<HTMLElement>("#projects");
    if (projects) {
      const header = projects.querySelector<HTMLElement>('[data-anime="section-header"]');
      const words = selectAll<HTMLElement>('[data-anime="section-word"]', projects);
      const meta = selectAll<HTMLElement>('[data-anime="section-meta"]', projects);
      const copy = selectAll<HTMLElement>('[data-anime="section-copy"]', projects);
      const cards = selectAll<HTMLElement>('[data-anime="project-card"]', projects);
      const cardWrappers = cards
        .map((card) => card.closest<HTMLElement>("[data-reveal-visible]"))
        .filter((wrapper): wrapper is HTMLElement => Boolean(wrapper));

      if (header) {
        const headerObserver = remember(
          onScroll({
            target: header,
            enter: "end start",
            leave: "center center",
            sync: 0.72,
          }),
        );
        remember(
          createTimeline({ autoplay: headerObserver, defaults: { ease: "out(4)" } })
            .add(meta, { opacity: [0, 1], translateX: [-70, 0], skewX: [-12, 0], duration: 420 }, 0)
            .add(
              words,
              {
                opacity: [0, 1],
                translateY: ["1.05em", "0em"],
                translateZ: [-180, 0],
                rotateX: [-78, 0],
                scale: [0.72, 1],
                delay: stagger(58),
                duration: 620,
              },
              40,
            )
            .add(copy, { opacity: [0, 1], translateY: [46, 0], rotateX: [-14, 0], duration: 520 }, 150),
        );
      }

      cardWrappers.forEach((wrapper, index) => {
        const revealObserver = remember(
          onScroll({
            target: wrapper,
            enter: "end start",
            leave: "center center",
            sync: 0.78,
          }),
        );
        remember(
          animate(wrapper, {
            opacity: [0, 1],
            translateX: [index % 2 === 0 ? (compactViewport ? -28 : -72) : compactViewport ? 28 : 72, 0],
            translateY: [compactViewport ? 52 : 84, 0],
            rotateY: [index % 2 === 0 ? (compactViewport ? -5 : -12) : compactViewport ? 5 : 12, 0],
            rotateX: [compactViewport ? 6 : 10, 0],
            scale: [compactViewport ? 0.94 : 0.86, 1],
            clipPath: [
              compactViewport ? "inset(4% 2% 4% 2% round 22px)" : "inset(7% 4% 7% 4% round 26px)",
              "inset(0% 0% 0% 0% round 0px)",
            ],
            duration: 1000,
            ease: "out(4)",
            autoplay: revealObserver,
          }),
        );

        const image = wrapper.querySelector<HTMLElement>('[data-anime="project-image"]');
        if (image) {
          const parallaxObserver = remember(
            onScroll({
              target: wrapper,
              enter: "end start",
              leave: "start end",
              sync: 0.9,
            }),
          );
          remember(
            animate(image, {
              translateY: [-28, 28],
              scale: [1.08, 1.02],
              duration: 1000,
              ease: "linear",
              autoplay: parallaxObserver,
            }),
          );
        }
      });
    }

    const contact = document.querySelector<HTMLElement>("#contact");
    if (contact) {
      const title = document.querySelector<HTMLElement>('[data-anime="contact-title"]');
      const contactCopy = document.querySelector<HTMLElement>('[data-anime="contact-copy"]');
      const titleTargets = title ? [title] : [];
      const contactCopyTargets = contactCopy ? [contactCopy] : [];
      const links = selectAll<HTMLElement>('[data-anime="contact-link"]', contact);
      const observer = remember(
        onScroll({
          target: contact,
          enter: "end start",
          leave: "center center",
          sync: 0.72,
        }),
      );

      remember(
        createTimeline({ autoplay: observer, defaults: { ease: "out(4)" } })
          .add(
            titleTargets,
            {
              opacity: [0, 1],
              translateX: [-180, 0],
              translateZ: [-300, 0],
              rotateY: [-34, 0],
              scale: [0.68, 1],
              duration: 1050,
            },
            0,
          )
          .add(contactCopyTargets, { opacity: [0, 1], translateY: [70, 0], duration: 700 }, 280)
          .add(
            links,
            {
              opacity: [0, 1],
              translateX: (_target, index) => [(index ?? 0) % 2 === 0 ? -140 : 140, 0],
              skewX: (_target, index) => [(index ?? 0) % 2 === 0 ? -12 : 12, 0],
              delay: stagger(100),
              duration: 820,
            },
            360,
          ),
      );
    }

    return () => {
      window.removeEventListener("portfolio:entered", startIntro);
      effects.reverse().forEach((effect) => effect.revert());
      delete root.dataset.animeMotion;
    };
  }, [reducedMotion]);

  return null;
}

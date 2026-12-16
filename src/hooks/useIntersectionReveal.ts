"use client";

import { useEffect, useRef, useState } from "react";

export function useIntersectionReveal<T extends HTMLElement>(threshold = 0.06) {
  const ref = useRef<T>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element || visible) return;

    let observer: IntersectionObserver | null = null;

    const observe = () => {
      if (observer || visible) return;

      observer = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return;
          setVisible(true);
          observer?.disconnect();
          observer = null;
        },
        {
          threshold,
          rootMargin: "0px 0px -8% 0px",
        },
      );

      observer.observe(element);
    };

    const handleEntered = () => observe();

    if (document.documentElement.dataset.portfolioEntered === "true") {
      observe();
    } else {
      window.addEventListener("portfolio:entered", handleEntered, { once: true });
    }

    return () => {
      window.removeEventListener("portfolio:entered", handleEntered);
      observer?.disconnect();
    };
  }, [threshold, visible]);

  return { ref, visible };
}

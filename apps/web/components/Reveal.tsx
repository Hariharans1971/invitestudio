"use client";

import { useEffect, useRef } from "react";

/**
 * Scroll-reveal wrapper. Purpose: marks section entry cleanly without hiding above-the-fold
 * or no-JS/reduced-motion content.
 */
export function Reveal({
  children,
  className = "",
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || typeof IntersectionObserver === "undefined") {
      node.classList.add("is-visible");
      return;
    }

    const rect = node.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.92) {
      node.classList.add("is-visible");
      return;
    }

    node.classList.add("is-pending");
    let observer: IntersectionObserver;
    try {
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              node.classList.remove("is-pending");
              node.classList.add("is-visible");
              observer.unobserve(node);
            }
          }
        },
        { threshold: 0.12 },
      );
      observer.observe(node);
    } catch {
      node.classList.remove("is-pending");
      node.classList.add("is-visible");
      return;
    }
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`reveal ${className}`}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
    >
      {children}
    </div>
  );
}

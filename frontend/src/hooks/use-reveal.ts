import { useEffect, useRef } from "react";
import { animate, stagger } from "animejs";

/** Reveals direct children of the container with a smooth stagger on mount. */
export function useReveal(selector = "[data-reveal]", delay = 0) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const targets = el.querySelectorAll<HTMLElement>(selector);
    if (!targets.length) return;
    targets.forEach((t) => {
      t.style.opacity = "0";
      t.style.transform = "translateY(14px)";
    });
    const anim = animate(targets, {
      opacity: [0, 1],
      translateY: [14, 0],
      duration: 700,
      delay: stagger(60, { start: delay }),
      ease: "outExpo",
    });
    return () => {
      anim.pause();
    };
  }, [selector, delay]);
  return ref;
}

"use client";

import { useEffect } from "react";

// Plays each plugin demo once it scrolls into view (CSS does the animation, keyed off
// data-play), marks the matching entry in the sticky index, and wires the Replay buttons.
// Renders nothing. Reduced motion is handled in CSS: demos are shown finished.
export default function DemoPlayer() {
  useEffect(() => {
    const demos = [...document.querySelectorAll<HTMLElement>("[data-demo]")];
    const links = new Map(
      [...document.querySelectorAll<HTMLAnchorElement>("[data-demo-link]")].map((a) => [a.dataset.demoLink, a]),
    );

    const play = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          (e.target as HTMLElement).dataset.play = "1";
          play.unobserve(e.target);
        }
      },
      { threshold: 0.45 },
    );
    // "active" = the demo crossing the middle of the screen
    const active = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const a = links.get((e.target as HTMLElement).dataset.demo);
          if (!a) continue;
          if (e.isIntersecting) a.setAttribute("aria-current", "true");
          else a.removeAttribute("aria-current");
        }
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    demos.forEach((d) => {
      play.observe(d);
      active.observe(d);
    });

    const onClick = (ev: MouseEvent) => {
      const btn = (ev.target as Element).closest<HTMLElement>("[data-replay]");
      const demo = btn?.closest<HTMLElement>("[data-demo]");
      if (!demo) return;
      delete demo.dataset.play;
      void demo.offsetWidth; // restart the CSS animations
      demo.dataset.play = "1";
    };
    document.addEventListener("click", onClick);

    return () => {
      play.disconnect();
      active.disconnect();
      document.removeEventListener("click", onClick);
    };
  }, []);

  return null;
}

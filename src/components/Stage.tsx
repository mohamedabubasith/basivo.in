"use client";

import dynamic from "next/dynamic";
import { useSyncExternalStore } from "react";

// Loads the 3D world only in the browser, after the page is up, and only when the visitor
// allows motion; otherwise the journey is plain stacked content (see globals.css).
const World = dynamic(() => import("./World"), { ssr: false });

const MOTION = "(prefers-reduced-motion: no-preference)";
const SMALL = "(max-width: 760px), (pointer: coarse)"; // lighter particles and effects
const watch = (q: string) => (cb: () => void) => {
  const m = matchMedia(q);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};
const watchMotion = watch(MOTION);
const watchSmall = watch(SMALL);

export default function Stage({ names }: { names: string[] }) {
  const motion = useSyncExternalStore(watchMotion, () => matchMedia(MOTION).matches, () => false);
  const lite = useSyncExternalStore(watchSmall, () => matchMedia(SMALL).matches, () => false);
  return motion ? <World names={names} lite={lite} /> : null;
}

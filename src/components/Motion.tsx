"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import Lenis from "lenis";
import { REST, ss, toP, toT, world } from "@/world";

// All page motion outside the canvas, in one leaf that renders nothing. Only runs when the
// visitor allows motion (layout.tsx sets html.js-motion for the same condition; without it
// the journey is plain stacked content).
//   loader:  counts to 100, waits for the 3D world's first frame, then world.intro plays
//   journey: one ScrollTrigger over the tall section turns the scroll into world.t (the 3D
//            world reads it) and shows the words for that stop: the panel, the caption of
//            the current beat, the rail tick
//   rests:   when the scroll ends between two stops, it glides on to the one ahead (or back),
//            so it always comes to rest on a finished stop, never mid-flight
//   links:   #plugins and #demo-* scroll to that station's rest
//   rest:    the sections after the journey rise in as they come into view

gsap.registerPlugin(ScrollTrigger, ScrambleTextPlugin);
gsap.config({ nullTargetWarn: false });

function loader() {
  const count = document.querySelector<HTMLElement>(".loader .count");
  const c = { v: 0 };
  const open = gsap
    .timeline({ paused: true, defaults: { ease: "power3.out" } })
    .to(".loader", { autoAlpha: 0, duration: 0.7, ease: "power2.inOut" })
    .to(world, { intro: 1, duration: 2.4, ease: "none" }, "<0.1")
    .from(".intro .ln > span", { yPercent: 110, duration: 1, stagger: 0.12, ease: "power4.out" }, "<1")
    .from(".intro .lede, .intro .actions, .top", { y: 20, autoAlpha: 0, duration: 0.7, stagger: 0.08 }, "<0.4");
  const t0 = performance.now();
  // ponytail: waits at most 5 s for the 3D world, then opens anyway (no WebGL = words on dark)
  const wait = () => (world.ready || performance.now() - t0 > 5000 ? void open.play() : void requestAnimationFrame(wait));
  gsap.to(c, {
    v: 100,
    duration: 1.4,
    ease: "power2.inOut",
    onUpdate: () => void (count && (count.textContent = String(Math.round(c.v)))),
    onComplete: wait,
  });
}

function journey(lenis: Lenis) {
  const root = document.querySelector<HTMLElement>(".journey");
  if (!root) return () => {};
  const n = Number(root.dataset.n);
  const panels = Array.from(root.querySelectorAll<HTMLElement>(".panel")); // intro, stations, outro: index = stop
  const ticks = Array.from(root.querySelectorAll<HTMLElement>(".rail a"));
  let cur = -1;
  let beat = -1;
  let dir = 1;
  const y = (t: number) => root.offsetTop + (root.offsetHeight - innerHeight) * toP(t, n); // t -> scroll position

  const update = (p: number) => {
    const t = (world.t = toT(p, n));
    const k = Math.min(Math.floor(t), n + 1);
    const f = t - k;
    const station = k >= 1 && k <= n;
    const come = k === 0 ? 1 : ss(0, k > n ? 0.2 : 0.08, f);
    const go = k === 0 ? ss(0.08, 0.3, f) : k > n ? 0 : ss(0.62, 0.72, f);
    if (k !== cur) {
      panels.forEach((el, i) => i !== k && gsap.set(el, { autoAlpha: 0 }));
      ticks.forEach((a, i) => {
        a.classList.toggle("done", i < k - 1);
        if (i === k - 1) a.setAttribute("aria-current", "step");
        else a.removeAttribute("aria-current");
      });
      const name = panels[k].querySelector<HTMLElement>("h2[data-name]");
      if (name && cur !== -1) gsap.to(name, { duration: 0.8, scrambleText: { text: name.dataset.name!, chars: "lowerCase", speed: 0.6 } });
      cur = k;
      beat = -1;
    }
    gsap.set(panels[k], { autoAlpha: come * (1 - go), y: (1 - come) * 40 - go * 70 });
    const b = f < 0.3 ? 0 : f < 0.48 ? 1 : 2; // the beats of world.ts
    if (station && b !== beat) {
      panels[k].querySelectorAll(".caps li").forEach((li, i) => li.classList.toggle("on", i === b));
      beat = b;
    }
    gsap.set(".rail", { autoAlpha: ss(0.8, 1, t) * (1 - ss(n + 0.7, n + 0.9, t)) });
    gsap.set(".cue", { autoAlpha: 1 - ss(0, 0.1, t) });
  };
  ScrollTrigger.create({
    trigger: root,
    start: "top top",
    end: "bottom bottom",
    onUpdate: (s) => {
      dir = s.direction;
      update(s.progress);
    },
    onRefresh: (s) => update(s.progress),
  });

  // the rests: the intro, each station once its job is done, the outro. Past the last one the page scrolls freely.
  const rests = [0, ...Array.from({ length: n }, (_, i) => i + 1 + REST), n + 1.45];
  const settle = () => {
    const t = world.t;
    const i = rests.findIndex((r) => r > t + 0.01);
    if (i < 1) return;
    const prev = rests[i - 1];
    const next = rests[i];
    if (t - prev < 0.01) return; // already resting
    // a small move in a direction is enough to go on that way; a tiny one returns
    const to = dir > 0 ? (t - prev > 0.06 ? next : prev) : next - t > 0.06 ? prev : next;
    lenis.scrollTo(y(to), { duration: gsap.utils.clamp(0.7, 3.2, Math.abs(to - t) * 2.4), easing: (x) => (x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2) });
  };
  ScrollTrigger.addEventListener("scrollEnd", settle);

  const jump = (e: MouseEvent) => {
    const a = (e.target as Element).closest?.<HTMLAnchorElement>('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute("href")!.slice(1);
    const k = id === "plugins" ? 1 : panels.findIndex((el) => el.id === id);
    const to = !id ? 0 : k > 0 ? y(k + REST) : document.getElementById(id);
    if (to == null) return;
    e.preventDefault();
    lenis.scrollTo(to, { offset: typeof to === "number" ? 0 : -70 });
  };
  document.addEventListener("click", jump);
  return () => {
    document.removeEventListener("click", jump);
    ScrollTrigger.removeEventListener("scrollEnd", settle);
  };
}

function rest() {
  gsap.utils.toArray<HTMLElement>(".section-title, .rows li, .tools li, .about h3, .about p, .profiles li").forEach((el) =>
    gsap.from(el, { y: 50, opacity: 0, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 92%" } }),
  );
  // the install lines type as the terminal comes into view
  gsap.from(".install .term .ln", { opacity: 0, x: -10, duration: 0.25, stagger: 0.18, scrollTrigger: { trigger: ".install .term", start: "top 80%" } });
}

export default function Motion() {
  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const lenis = new Lenis();
      lenis.on("scroll", ScrollTrigger.update);
      const raf = (t: number) => lenis.raf(t * 1000);
      gsap.ticker.add(raf);
      gsap.ticker.lagSmoothing(0);
      loader();
      const stop = journey(lenis);
      rest();
      return () => {
        stop();
        gsap.ticker.remove(raf);
        lenis.destroy();
      };
    });
    return () => mm.revert();
  }, []);
  return null;
}

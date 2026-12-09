"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { world } from "@/world";

// All page motion, in one leaf that renders nothing. The server renders every section in
// its finished state; this adds the motion on top, only when the visitor allows motion
// (the pre-paint script in layout.tsx sets html.js-motion for the same condition, so the
// hero's parts start hidden instead of flashing).
//   hero:   a loader counts to 100, the 3D agent assembles (world.intro), the words drop and
//           the letters tumble in; the scroll then plugs the agent into the qa block (world.p)
//   scenes: each plugin scene is a 3-beat timeline built from data-in / data-out marks;
//           on wide screens the scroll scrubs it while the scene stays pinned (CSS sticky),
//           on narrow screens it plays once when the scene comes into view
//   always: eyes follow the cursor, blinks, the magnetic hero button, section entrances

gsap.registerPlugin(ScrollTrigger);
gsap.config({ nullTargetWarn: false }); // scenes use generic selectors; most beats leave nothing

const BEAT = 1.2; // timeline seconds per beat; the scroll maps onto the whole timeline

function sceneTimeline(scene: HTMLElement) {
  const q = (s: string) => Array.from(scene.querySelectorAll<HTMLElement>(s));
  const caps = q(".caps > li");
  const tl = gsap.timeline({ defaults: { duration: 0.45, ease: "power3.out" } });
  gsap.set(q("[data-in]"), { autoAlpha: 0 });
  gsap.set(caps.slice(1), { autoAlpha: 0 });
  gsap.set(q(".agent .joy"), { autoAlpha: 0 });
  for (let b = 1; b <= 3; b++) {
    const at = (b - 1) * BEAT;
    if (b > 1) {
      tl.to(caps[b - 2], { autoAlpha: 0, y: -14, duration: 0.3 }, at);
      tl.fromTo(caps[b - 1], { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0 }, at + 0.15);
    }
    tl.to(q(`[data-out="${b}"]`), { autoAlpha: 0, scale: 0.96, duration: 0.3 }, at);
    q(`[data-in="${b}"]`).forEach((el, i) => {
      const t = at + 0.2 + i * 0.14;
      const fx = el.dataset.fx;
      if (fx === "pop") tl.fromTo(el, { autoAlpha: 0, scale: 0.4 }, { autoAlpha: 1, scale: 1, ease: "back.out(2.4)" }, t);
      else if (fx === "slide") tl.fromTo(el, { autoAlpha: 0, x: 60 }, { autoAlpha: 1, x: 0 }, t);
      else tl.fromTo(el, { autoAlpha: 0, y: 22 }, { autoAlpha: 1, y: 0 }, t);
      if (fx === "shake") tl.to(el, { x: 7, duration: 0.05, repeat: 7, yoyo: true, ease: "none" }, t + 0.3);
    });
  }
  // the agent smiles when the job is done
  tl.to(q(".agent .eyes"), { autoAlpha: 0, duration: 0.15 }, 2 * BEAT + 0.6);
  tl.to(q(".agent .joy"), { autoAlpha: 1, duration: 0.15 }, 2 * BEAT + 0.65);
  tl.to(q(".agent"), { y: -10, duration: 0.25, yoyo: true, repeat: 1, ease: "power2.out" }, 2 * BEAT + 0.65);
  tl.to({}, { duration: 0.6 }); // hold the finished scene a little before it scrolls away
  return tl;
}

function hero() {
  gsap.set(".hero .w, .hero .ch, .hero-copy > *", { visibility: "visible" });
  const count = document.querySelector<HTMLElement>(".loader .count");
  const n = { v: 0 };
  gsap
    .timeline({ defaults: { ease: "power3.out" } })
    .to(n, { v: 100, duration: 1.3, ease: "power2.inOut", onUpdate: () => void (count && (count.textContent = String(Math.round(n.v)))) })
    .to(".loader", { yPercent: -100, duration: 0.8, ease: "power4.inOut" })
    .set(".loader", { display: "none" })
    .to(world, { intro: 1, duration: 1.8, ease: "none" }, "-=0.45")
    .from(".hero .w", { yPercent: 90, opacity: 0, duration: 0.7, stagger: 0.08 }, "<")
    .from(
      ".hero .ch",
      {
        y: () => gsap.utils.random(70, 170),
        rotation: () => gsap.utils.random(-35, 35),
        opacity: 0,
        duration: 0.9,
        ease: "back.out(1.7)",
        stagger: 0.045,
      },
      "<0.25",
    )
    .from(".hero-copy > *", { y: 26, opacity: 0, duration: 0.6, stagger: 0.08 }, "<0.5");

  // the scroll flies the agent to the qa block and plugs it in (AgentWorld reads world.p)
  gsap
    .timeline({ scrollTrigger: { trigger: ".hero", start: "top 60px", end: "bottom bottom", scrub: 0.8 } })
    .to(world, { p: 1, ease: "none", duration: 1 }, 0)
    .to(".hero-text", { y: -140, autoAlpha: 0, ease: "power2.in", duration: 0.25 }, 0.02)
    .fromTo(".plugged", { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.12 }, 0.66);

  // the install lines type as the terminal comes into view
  gsap.from(".install .term .ln", {
    opacity: 0,
    x: -10,
    duration: 0.25,
    stagger: 0.18,
    scrollTrigger: { trigger: ".install .term", start: "top 80%" },
  });
}

function scenes(wide: boolean) {
  gsap.utils.toArray<HTMLElement>(".scene").forEach((scene) => {
    const tl = sceneTimeline(scene);
    if (wide) {
      ScrollTrigger.create({ trigger: scene, start: "top 60px", end: "bottom bottom", scrub: 0.7, animation: tl });
    } else {
      tl.pause();
      ScrollTrigger.create({ trigger: scene.querySelector(".art"), start: "top 75%", once: true, onEnter: () => void tl.play() });
    }
    const link = document.querySelector<HTMLElement>(`[data-rail="${scene.dataset.scene}"]`);
    if (link)
      ScrollTrigger.create({
        trigger: scene,
        start: "top center",
        end: "bottom center",
        onToggle: (s) => (s.isActive ? link.setAttribute("aria-current", "step") : link.removeAttribute("aria-current")),
        onUpdate: (s) => link.style.setProperty("--p", s.progress.toFixed(3)),
      });
  });
}

function entrances() {
  gsap.utils.toArray<HTMLElement>(".section-title, .intro, .about h3, .about p, .profiles li, .close h2, .close p").forEach((el) =>
    gsap.from(el, { y: 60, opacity: 0, skewY: 3, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 90%" } }),
  );
  gsap
    .timeline({ scrollTrigger: { trigger: ".close", start: "top 75%" } })
    .from(".close-mascot", { x: "-45vw", rotation: -540, duration: 1.3, ease: "power3.out" })
    .to(".close-mascot", { rotation: -14, duration: 0.18, yoyo: true, repeat: 3, ease: "sine.inOut", transformOrigin: "50% 90%" }); // a wave
}

function alive() {
  // blinking, each agent on its own rhythm
  document.querySelectorAll<SVGElement>(".mascot .eyes").forEach((eyes) =>
    gsap
      .timeline({ repeat: -1, repeatDelay: gsap.utils.random(2.5, 6), delay: gsap.utils.random(1, 4) })
      .to(eyes, { scaleY: 0.1, transformOrigin: "50% 50%", duration: 0.08, yoyo: true, repeat: 1 }),
  );
  if (!matchMedia("(pointer: fine)").matches) return () => {};
  // eyes follow the cursor
  const faces = Array.from(document.querySelectorAll<SVGGElement>(".mascot .face")).map((face) => ({
    face,
    x: gsap.quickTo(face, "x", { duration: 0.4, ease: "power3" }),
    y: gsap.quickTo(face, "y", { duration: 0.4, ease: "power3" }),
  }));
  const look = (e: PointerEvent) => {
    for (const f of faces) {
      const r = f.face.ownerSVGElement!.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) continue;
      const dx = e.clientX - (r.left + r.width * 0.6);
      const dy = e.clientY - (r.top + r.height * 0.5);
      const d = Math.hypot(dx, dy) || 1;
      const k = Math.min(1, d / 300);
      f.x((dx / d) * 26 * k);
      f.y((dy / d) * 16 * k);
    }
  };
  // the hero button leans toward the cursor
  const btn = document.querySelector<HTMLElement>("[data-magnet]");
  const bx = btn && gsap.quickTo(btn, "x", { duration: 0.5, ease: "power3" });
  const by = btn && gsap.quickTo(btn, "y", { duration: 0.5, ease: "power3" });
  const pull = (e: PointerEvent) => {
    const r = btn!.getBoundingClientRect();
    bx!((e.clientX - r.left - r.width / 2) * 0.3);
    by!((e.clientY - r.top - r.height / 2) * 0.4);
  };
  const free = () => {
    bx!(0);
    by!(0);
  };
  addEventListener("pointermove", look, { passive: true });
  btn?.addEventListener("pointermove", pull);
  btn?.addEventListener("pointerleave", free);
  return () => {
    removeEventListener("pointermove", look);
    btn?.removeEventListener("pointermove", pull);
    btn?.removeEventListener("pointerleave", free);
  };
}

export default function Motion() {
  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: reduce)", () => {
      world.still = true;
      world.intro = 1;
    });
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      world.still = false;
      const lenis = new Lenis({ anchors: { offset: -60 } });
      lenis.on("scroll", ScrollTrigger.update);
      const raf = (t: number) => lenis.raf(t * 1000);
      gsap.ticker.add(raf);
      gsap.ticker.lagSmoothing(0);
      hero();
      entrances();
      const stop = alive();
      return () => {
        stop();
        gsap.ticker.remove(raf);
        lenis.destroy();
      };
    });
    mm.add({ motion: "(prefers-reduced-motion: no-preference)", wide: "(min-width: 900px)" }, (ctx) => {
      const { motion, wide } = ctx.conditions as { motion: boolean; wide: boolean };
      if (motion) scenes(wide);
    });
    return () => mm.revert();
  }, []);
  return null;
}

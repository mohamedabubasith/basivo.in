// Shared, mutable state between the GSAP timelines (Motion.tsx) and the 3D scene
// (AgentWorld.tsx). GSAP writes, the render loop reads every frame; no React state, so
// nothing re-renders while it animates.
export const world = {
  intro: 0, // 0..1: the agent assembles and the plugin blocks pop in
  p: 0, // 0..1: scroll progress through the pinned hero
  still: false, // reduced motion: render the finished pose, ignore the pointer
};

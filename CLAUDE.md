@AGENTS.md

# basivo.in

The public website for Basivo: one landing page presenting Basivo Orch (the agent pipeline platform) as the flagship,
the Claude Code plugins, and the developer tools. Visitors are developers arriving from GitHub, social posts or search.

## Stack

- **Framework**: Next.js 16 (App Router), fully static (every route prerenders). Chosen over Vite because it is a
  public marketing site: pre-rendered HTML for SEO and link previews, and room for more pages (blog, docs).
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4 is installed, but the page is styled by the hand-written CSS in `src/app/globals.css`.
  Tokens are exposed to Tailwind via `@theme`.
- **Fonts**: Bricolage Grotesque (headlines), Geist (text) and Geist Mono (HUD readouts, terminals, labels) via
  `next/font/google` (`--font-display`, `--font-geist`, `--font-geist-mono`).
- **Key libraries**: GSAP 3 with ScrollTrigger and ScrambleText plus Lenis (smooth scroll), only in
  `src/components/Motion.tsx`; three.js with @react-three/fiber, drei and @react-three/postprocessing, only in
  `src/components/World.tsx` (loaded in the browser after the page, via `Stage.tsx`).

## Commands

- `npm run dev` — dev server at http://localhost:3000
- `npm run build` — production build (must always pass)
- `npm run lint` — lint

## UI Requirements

One page. Basivo Orch is NOT on this site: no Orch section, tab, pipeline art, run receipt, $0.09 proof, outputs
gallery or Orch demo media. Do not add any back.

- **Journey** (the world edition, since 2026-12-10): the top of the page is one 3D world you scroll through, in the
  manner of igloo.inc. A loader counts to 100 and waits for the world's first frame. Then:
  - intro: sparks gather into the agent (the logo mark in 3D); the plugins orbit it as blocks of ice, each with its
    icon frozen inside. Over it: "Give Claude Code new skills.", the plugin count, CTAs.
  - one stop per plugin: the block sits on a pedestal in a snow valley; the agent flies in through a ring of light,
    plugs its prongs into the ice, and the block wakes in three beats (icon turns, a pulse runs out, the icon lights
    up rust and throws sparks; the agent smiles). The words are a small mono readout: index, name (scrambles in),
    hook, prompt, three captions (the current beat's is lit), GitHub link. A rail at the bottom lists the stops.
  - outro: the agent alone, "Install one plugin and try it.", CTA to the marketplace.
  - The scroll always comes to rest on a stop, never mid-flight: when it ends between two stops it glides on to the
    one ahead (or back). Works with wheel and touch. `#plugins` and `#demo-<name>` links land on a stop's rest.
- **After the journey**: the install terminal (`#install`), every plugin as a row ("All N plugins"), the tools as
  pills (`#tools`), About, footer.
- **About**: name, title, short bio, stack line, profile links (Portfolio, LinkedIn, GitHub, Medium, Hugging Face).
  No email unless asked.

How it is built:

- `src/world.ts`: the shared state. `world.t` is the journey's position in stops (0 intro, 1..n stations, n+1
  outro; the fraction is the progress through that stop), with the beat timings and the scroll weights. Motion
  writes it from the scroll; the render loop smooths it into `world.s` and positions everything from that. No React
  state while it animates.
- `src/components/Journey.tsx` (server): loader, top bar, the panels. `Stage.tsx` lazy-loads `World.tsx` only when
  motion is allowed. `World.tsx`: camera path (the lens is shifted so the action sits beside or above the words;
  the camera distance follows the screen's shape, so phones frame themselves), agent, ice blocks
  (MeshTransmissionMaterial), terrain, sky, snow, post effects. `Motion.tsx`: loader, the one ScrollTrigger, the
  rests, the HUD, link jumps.
- Under `prefers-reduced-motion` or without JS there is no canvas: the panels stack as a plain page.

Growing the site (it must stay proper as the lists grow):

- Plugins and tools are never typed in: plugins come from `basivo-plugins/.claude-plugin/marketplace.json`, tools
  from public repos tagged with the topic `basivo-tool` (`src/catalog.ts`, refreshed hourly; a private repo is
  never listed). A new plugin appears in "All N plugins" with no edit here.
- To give a plugin a stop in the journey, add its entry to `src/demos.ts` (hook, prompt, three captions, written
  from its README) and, for its own icon, a Phosphor fill icon's path data to `src/emblems.ts` under its short name
  (without one it gets the plug icon). Nothing else: positions, terrain length, scroll length, rail and rests all
  follow from the count.
- The journey shows at most `MAX_STOPS` (12, in `Journey.tsx`) plugins, in marketplace order, so the page keeps a
  sane length; the rest are still in the full list.

Look & feel: a snow valley at blue hour, in fog (`--paper` `#161b21`, fog `#5d6b7a`), cool white type, and the
rust of the logo (`--accent` `#f0703a`) as the only warm colour: the agent, lit icons, small accents. One theme,
dark; no theme switch. Buttons are pills, the terminal a rounded plate (`--radius` 20px). The words over the world
stay small and in mono; only the intro and outro headlines are large.

## Reference UI — LAW

Since 2026-12-10 the site no longer mirrors portfolio.basivo.in: the reference is igloo.inc for the feel (one foggy
world, real materials, small type), the logo kit in `design-refs/logo/final/` and the current `globals.css`. `design-refs/` otherwise holds older designs, history only. Design tokens live in `:root` and `@theme` in `src/app/globals.css`; style through those, not
ad-hoc values. Anything the reference does not show must follow its visual language and be flagged as an
extrapolation.

## Logo

Since 2026-12-10 the mark is a round rust agent with two cut-out eyes, plugged in by two prongs at its back (a
plugin that is also an agent at work), next to the wordmark "basivo" in Damion (SIL OFL), outlined to paths. The
full kit (light/dark lockups, flat and small-size cuts, one-colour, animated mark, icons, `USAGE.md`) is in
`design-refs/logo/final/`; the earlier b mark is archived in `design-refs/logo/old-b-mark/`.
On the site the lockup is inline SVG in `src/components/Brand.tsx` (prongs and wordmark use `currentColor`, the
body a gradient from `--accent`); favicon and apple icon are `src/app/favicon.ico`,
`icon.svg` (switches colours with `prefers-color-scheme`), `apple-icon.png`.

## Build Gate

Every change is complete only when:

1. `npm run build` passes with zero errors
2. `npm run lint` passes
3. The page was loaded and checked in a browser at 1440px and 390px (no horizontal scroll). Most visitors come on a
   phone first: check the journey there with touch swipes (each swipe must land on the next stop).

## Performance Budget

- Client JS only in `Motion.tsx` (renders nothing), `Stage.tsx` and the lazy 3D chunk (`World.tsx`). GSAP +
  ScrollTrigger + Lenis and three + fiber + drei + postprocessing are the only animation stack; do not add another.
- The canvas stops drawing once the journey has scrolled away. Small or touch screens get fewer particles and a
  lower pixel ratio; a device that cannot keep up drops to pixel ratio 1 without smoothing (PerformanceMonitor).
- In the render loop, change only refs and module-scope objects (the lint forbids changing hook values there).
- No dependency added without checking its size first.

## Conventions

- One component per section in `src/components/`, PascalCase files; `src/app/page.tsx` only composes them.
- Copy that repeats (nav, plugin and tool lists, flow nodes, links) lives in `src/content.ts`.
- Static assets in `public/assets/`; favicon, apple icon and OG image use the `src/app/` file conventions.

## Deploy

GitHub `mohamedabubasith/basivo.in` (use only the mohamedabubasith account). Vercel project `basivo-in`: every push
to `main` deploys to production at basivo.in; other branches get preview URLs.

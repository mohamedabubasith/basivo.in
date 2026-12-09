@AGENTS.md

# basivo.in

The public website for Basivo: one landing page presenting Basivo Orch (the agent pipeline platform) as the flagship,
the Claude Code plugins, and the developer tools. Visitors are developers arriving from GitHub, social posts or search.

## Stack

- **Framework**: Next.js 16 (App Router), fully static (every route prerenders). Chosen over Vite because it is a
  public marketing site: pre-rendered HTML for SEO and link previews, and room for more pages (blog, docs).
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4 is installed, but the page is styled by the hand-written CSS in `src/app/globals.css`,
  the motion edition described under Look & feel. Tokens are exposed to Tailwind via `@theme`.
- **Fonts**: Bricolage Grotesque (headlines), Geist (text) and Geist Mono (terminals, labels) via `next/font/google`
  (`--font-display`, `--font-geist`, `--font-geist-mono`).
- **Key libraries**: GSAP 3 with ScrollTrigger (all page motion) and Lenis (smooth scroll), both only in
  `src/components/Motion.tsx`; three.js with @react-three/fiber and drei for the 3D hero, only in
  `src/components/AgentWorld.tsx` (loaded in the browser after the page, via `Hero3D.tsx`).

## Commands

- `npm run dev` — dev server at http://localhost:3000
- `npm run build` — production build (must always pass)
- `npm run lint` — lint

## UI Requirements

One page, four sections, top to bottom. Basivo Orch is NOT on this site: no Orch section, tab, pipeline art,
run receipt, $0.09 proof, outputs gallery or Orch demo media. Do not add any back.

- **Hero** (3D, since 2026-12-10, branch motion-3d): a loader counts to 100, then a 3D world (`AgentWorld.tsx`):
  the glossy agent (the logo mark in 3D) with the plugins orbiting it as glass blocks; it leans toward the pointer.
  Over it: "Give Claude Code new skills." (words drop in, letters tumble), the plugin count, CTAs. The hero is tall
  and sticky; scrolling stops the orbit, flies the agent to the qa block and plugs it in. GSAP and the 3D scene share
  state through `src/world.ts`. Then an install band with the terminal.
- **Plugins**: "Watch each plugin work": one pinned scene per plugin, scrubbed by the scroll on wide screens and
  played once on narrow ones. Left: name, hook, prompt chip, three captions; right: a flat drawing in which the agent
  plugs into a window and does the job in three beats, smiling at the end. A rail on the left lists the plugins and
  fills as you scroll. Captions and prompts live in `src/demos.ts`, the drawings in `src/components/Scenes.tsx`, both
  written from each plugin's README; a plugin without a scene shows as a plain row. Then the tools as pills. The install command lives only in the hero terminal. Both lists are
  read from GitHub in `src/catalog.ts`, never typed in: plugins from `basivo-plugins/.claude-plugin/marketplace.json`,
  tools from public repos tagged with the topic `basivo-tool`. Refreshed hourly. To list a tool, add the topic to its
  repo; a private repo is never listed.
- **About**: name, title, short bio, stack line, profile links (Portfolio, LinkedIn, GitHub, Medium, Hugging Face).
  No email unless asked.
- **Closing**: "Install one plugin and try it." CTA to the plugin marketplace, then the footer.

Look & feel (since 2026-12-10, the motion edition): warm paper `#f3efe6`, ink `#1d1b18`, rust `#9a3b1e` as the
only accent (`#d0693f` in dark), matching the new logo: heavy Bricolage Grotesque headlines, soft rounded panels
(`--radius` 20px), pill buttons and chips, dark rounded terminals. Green (`--ok`) is used only for pass states inside
the scenes. Motion is GSAP, all in `Motion.tsx`: the server renders every section finished and Motion adds the
movement. Scenes are timelines built from `data-in` / `data-out` marks (beat 1 to 3) on the drawing's parts; wide
screens pin them with CSS sticky (`.scene` is 240vh) and ScrollTrigger scrubs them. A pre-paint script in `layout.tsx`
sets `html.js-motion` only when motion is allowed, so the hero's parts start hidden. Under `prefers-reduced-motion`
or without JS nothing moves and every scene shows its finished state.

The theme starts from the device setting (prefers-color-scheme), set before paint by the script in `layout.tsx`, which
always writes `data-theme` on `<html>`. A sun/moon switch in the top bar (`src/components/ThemeToggle.tsx`) flips it;
dark is only token overrides under `:root[data-theme="dark"]` in `globals.css`; the switch animates as a circle from the
button (View Transitions), and the choice is kept in localStorage (`basivo-theme`). New colours go through the tokens
so both themes get them.


## Reference UI — LAW

Since 2026-12-10 the site no longer mirrors portfolio.basivo.in: the reference is the logo kit in
`design-refs/logo/final/` and the current `globals.css`. `design-refs/` otherwise holds older designs, history only. Design tokens live in `:root` and `@theme` in `src/app/globals.css`; style through those, not
ad-hoc values. Anything the reference does not show must follow its visual language and be flagged as an
extrapolation.

## Logo

Since 2026-12-10 the mark is a round rust agent with two cut-out eyes, plugged in by two prongs at its back (a
plugin that is also an agent at work), next to the wordmark "basivo" in Damion (SIL OFL), outlined to paths. The
full kit (light/dark lockups, flat and small-size cuts, one-colour, animated mark, icons, `USAGE.md`) is in
`design-refs/logo/final/`; the earlier b mark is archived in `design-refs/logo/old-b-mark/`.
On the site the lockup is inline SVG in `src/components/Brand.tsx` (prongs and wordmark use `currentColor`, the
body a gradient from `--accent`, so it follows the theme); favicon and apple icon are `src/app/favicon.ico`,
`icon.svg` (switches colours with `prefers-color-scheme`), `apple-icon.png`.

## Build Gate

Every change is complete only when:

1. `npm run build` passes with zero errors
2. `npm run lint` passes
3. The page was loaded and checked in a browser at 1440px and 390px (no horizontal scroll)

## Performance Budget

- Client JS only in `ThemeToggle.tsx`, `Motion.tsx` (renders nothing) and the 3D hero (`Hero3D.tsx`,
  `AgentWorld.tsx`). GSAP + ScrollTrigger + Lenis (about 45 KB gzipped) and the 3D chunk (about 300 KB gzipped,
  lazy) are the only animation stack; do not add another. Animate transforms and
  opacity only.
- No dependency added without checking its size first.

## Conventions

- One component per section in `src/components/`, PascalCase files; `src/app/page.tsx` only composes them.
- Copy that repeats (nav, plugin and tool lists, flow nodes, links) lives in `src/content.ts`.
- Static assets in `public/assets/`; favicon, apple icon and OG image use the `src/app/` file conventions.

## Deploy

GitHub `mohamedabubasith/basivo.in` (use only the mohamedabubasith account). Vercel project `basivo-in`: every push
to `main` deploys to production at basivo.in; other branches get preview URLs.

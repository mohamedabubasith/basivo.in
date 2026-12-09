import type { CSSProperties } from "react";
import Brand from "./Brand";
import Mascot from "./Mascot";
import Stage from "./Stage";
import { getPlugins } from "@/catalog";
import { links, nav } from "@/content";
import { demos } from "@/demos";
import { totalUnits } from "@/world";

// The journey: the top of the page, one 3D world you scroll through (World.tsx) with the
// words over it. This renders the words as plain panels: the intro, one per plugin that has
// a demo, the outro. With motion on, the section is tall, the stage sticks, and Motion.tsx
// shows the panel for wherever the scroll is; without motion the panels simply stack.
// The journey shows at most this many plugins (the first ones in the marketplace that have a
// demo in demos.ts), so the page keeps its length as the list grows; the full list is below it.
const MAX_STOPS = 12;
const short = (name: string) => name.replace("basivo-", "");
const two = (i: number) => String(i).padStart(2, "0");

export default async function Journey() {
  const all = await getPlugins();
  const plugins = all.filter((p) => demos[p.name]).slice(0, MAX_STOPS);
  const n = plugins.length;
  return (
    <>
      <div className="loader" aria-hidden="true">
        <span className="count">0</span>
        <span className="label">Building the world</span>
      </div>
      <header className="top">
        <Brand />
        <nav aria-label="Main">
          {nav.map((l) => (
            <a key={l.label} href={l.href}>{l.label}</a>
          ))}
        </nav>
      </header>
      <section className="journey" data-n={n} style={{ "--units": totalUnits(n) } as CSSProperties}>
        <div className="stage">
          <Stage names={plugins.map((p) => short(p.name))} />
          <div className="hud">
            <div className="panel intro">
              <Mascot className="still" />
              <h1>
                <span className="ln"><span>Give Claude Code</span></span>
                <span className="ln"><span><em>new skills.</em></span></span>
              </h1>
              <p className="lede">
                {all.length} open-source plugins for Claude Code: a browser, a memory, a QA tester, a film studio and more.
              </p>
              <div className="actions">
                <a className="btn" href="#plugins">Watch them work</a>
                <a className="link" href={links.github}>GitHub</a>
              </div>
            </div>
            <span id="plugins" />
            {plugins.map((p, i) => {
              const d = demos[p.name];
              return (
                <article className="panel st" key={p.name} id={`demo-${short(p.name)}`}>
                  <p className="idx">{two(i + 1)} / {two(n)}</p>
                  <h2 data-name={p.name}>{p.name}</h2>
                  <p className="hook">{d.hook}</p>
                  <p className="prompt">{d.prompt}</p>
                  <ol className="caps">
                    {d.beats.map((b) => (
                      <li key={b}>{b}</li>
                    ))}
                  </ol>
                  <a className="go" href={p.href}>View on GitHub</a>
                </article>
              );
            })}
            <div className="panel outro">
              <h2>Install one plugin and try it.</h2>
              <p className="lede">Every tool is free, on GitHub, and keeps your data in repos you own.</p>
              <div className="actions">
                <a className="btn" href={links.marketplace}>Browse the plugins</a>
                <a className="link" href="#install">How to install</a>
              </div>
            </div>
            <ol className="rail" aria-label="Plugins">
              {plugins.map((p) => (
                <li key={p.name}>
                  <a href={`#demo-${short(p.name)}`}>{short(p.name)}</a>
                </li>
              ))}
            </ol>
            <p className="cue" aria-hidden="true">Scroll to begin</p>
          </div>
        </div>
      </section>
    </>
  );
}

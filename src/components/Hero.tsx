import Brand from "./Brand";
import Hero3D from "./Hero3D";
import { getPlugins } from "@/catalog";
import { links, nav } from "@/content";
import Terminal from "./Terminal";
import ThemeToggle from "./ThemeToggle";

// The headline is split into words and letters so Motion.tsx can drop them in; screen
// readers get the plain sentence from aria-label.
const line1 = ["Give", "Claude", "Code"];
const line2 = [..."new skills."];

export default async function Hero() {
  const plugins = await getPlugins();
  // the 3D blocks: short names, qa first (it is the one the agent plugs into)
  const names = plugins.map((p) => p.name.replace("basivo-", "")).sort((a, b) => Number(b === "qa") - Number(a === "qa"));
  return (
    <>
      <div className="loader" aria-hidden="true">
        <span className="count">0</span>
      </div>
      <header className="top">
        <Brand />
        <nav aria-label="Main">
          {nav.map((n) => (
            <a key={n.label} href={n.href}>{n.label}</a>
          ))}
        </nav>
        <ThemeToggle />
      </header>
      {/* a tall section: its frame sticks while the scroll flies the agent to the qa block and plugs it in */}
      <section className="hero">
        <div className="hero-frame">
          <Hero3D names={names} />
          <div className="wrap hero-text">
            <h1 aria-label="Give Claude Code new skills.">
              <span className="l1" aria-hidden="true">
                {line1.map((w, i) => (
                  <span key={w}>
                    <span className="w">{w}</span>
                    {i < line1.length - 1 && " "}
                  </span>
                ))}
              </span>
              <span className="l2" aria-hidden="true">
                {line2.map((c, i) => (
                  <span key={i} className="ch">{c === " " ? " " : c}</span>
                ))}
              </span>
            </h1>
            <div className="hero-copy">
              <p className="lede">
                {plugins.length} open-source plugins for Claude Code: a browser, a memory, a QA tester, a film studio and more.
              </p>
              <div className="actions">
                <a className="btn" href="#plugins" data-magnet>Watch them work</a>
                <a className="link" href={links.github}>GitHub</a>
              </div>
            </div>
          </div>
          <p className="plugged" aria-hidden="true">
            <b>basivo-qa</b> plugged in. Keep scrolling to watch it work.
          </p>
        </div>
      </section>
      <section className="wrap install">
        <h2 className="section-title">Install from your terminal</h2>
        <Terminal />
      </section>
    </>
  );
}

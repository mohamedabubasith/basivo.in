import Brand from "./Brand";
import Mascot from "./Mascot";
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
  return (
    <>
      <header className="top">
        <Brand />
        <nav aria-label="Main">
          {nav.map((n) => (
            <a key={n.label} href={n.href}>{n.label}</a>
          ))}
        </nav>
        <ThemeToggle />
      </header>
      <section className="wrap hero">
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
        {/* the agent flies in and plugs into the terminal, then the install commands type in */}
        <div className="plug-scene">
          <Mascot className="hero-mascot" />
          <i className="socket" aria-hidden="true" />
          <Terminal />
        </div>
      </section>
    </>
  );
}

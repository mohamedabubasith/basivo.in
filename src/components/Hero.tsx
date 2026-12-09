import Brand from "./Brand";
import Mascot from "./Mascot";
import { getPlugins } from "@/catalog";
import { links, nav } from "@/content";
import Terminal from "./Terminal";
import ThemeToggle from "./ThemeToggle";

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
        <div className="hero-copy">
          <h1>Give Claude Code <em>new skills</em>.</h1>
          <p className="lede">
            {plugins.length} open-source plugins: a browser, a memory, a QA tester, a film studio and more. Free, on GitHub.
          </p>
          <div className="actions">
            <a className="btn" href="#plugins">Watch them work</a>
            <a className="link" href={links.github}>GitHub</a>
          </div>
        </div>
        {/* the agent races in and plugs into the terminal, then the install commands type in */}
        <div className="plug-scene">
          <Mascot className="hero-mascot" />
          <Terminal />
        </div>
      </section>
    </>
  );
}

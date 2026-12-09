import Brand from "./Brand";
import { links, nav } from "@/content";
import Terminal from "./Terminal";
import ThemeToggle from "./ThemeToggle";

export default function Hero() {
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
      <section className="wrap">
        <div className="mast">
          <div>
            <span className="kicker">Basivo · Open source</span>
            <h1>Open-source tools for <em>AI engineers</em>.</h1>
            <p className="lede">Claude Code plugins and developer tools, built in the open and running on your own machine.</p>
            <div className="actions">
              <a className="btn" href="#plugins">Claude Code plugins</a>
              <a className="link" href={links.github}>GitHub</a>
            </div>
          </div>
          <Terminal />
        </div>
      </section>
    </>
  );
}

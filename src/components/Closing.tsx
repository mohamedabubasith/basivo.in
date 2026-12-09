import Brand from "./Brand";
import Mascot from "./Mascot";
import { links, nav } from "@/content";

export default function Closing() {
  return (
    <>
      <section className="wrap">
        <div className="close">
          <Mascot className="close-mascot" />
          <h2>Install one plugin and try it.</h2>
          <p>Every tool is free, on GitHub, and keeps your data in repos you own.</p>
          <div className="actions">
            <a className="btn" href={links.marketplace}>Browse the plugins on GitHub</a>
            <a className="link" href="#about">About me</a>
          </div>
        </div>
      </section>
      <footer className="foot">
        <Brand />
        <nav aria-label="Footer">
          {nav.map((n) => (
            <a key={n.label} href={n.href}>{n.label}</a>
          ))}
        </nav>
        <span>© 2026 Basivo, basivo.in</span>
      </footer>
    </>
  );
}

import Brand from "./Brand";
import { nav } from "@/content";

export default function Closing() {
  return (
    <footer className="foot">
      <Brand />
      <nav aria-label="Footer">
        {nav.map((n) => (
          <a key={n.label} href={n.href}>{n.label}</a>
        ))}
      </nav>
      <span>© 2026 Basivo, basivo.in</span>
    </footer>
  );
}

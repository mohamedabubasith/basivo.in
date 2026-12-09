import { getPlugins, getTools } from "@/catalog";
import { links } from "@/content";
import Terminal from "./Terminal";

// After the journey: how to install, every plugin in the marketplace (the journey features
// only some of them), and the tools. All three grow on their own from GitHub (catalog.ts).
export default async function Plugins() {
  const [plugins, tools] = await Promise.all([getPlugins(), getTools()]);
  return (
    <section className="wrap block install" id="install">
      <h2 className="section-title">
        Install from your terminal <a href={links.marketplace}>Marketplace</a>
      </h2>
      <Terminal />
      <h2 className="section-title sub">All {plugins.length} plugins</h2>
      <ul className="rows">
        {plugins.map((p) => (
          <li key={p.name}>
            <a className="row" href={p.href}>
              <h3>{p.name}</h3>
              <span className="go">GitHub →</span>
              {p.text && <p>{p.text}</p>}
            </a>
          </li>
        ))}
      </ul>
      {tools.length > 0 && (
        <div id="tools">
          <h2 className="section-title sub">Developer tools</h2>
          <ul className="tools">
            {tools.map((t) => (
              <li key={t.name}>
                <a href={t.href}>
                  <strong>{t.name}</strong>
                  {t.note && <span>{t.note}</span>}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

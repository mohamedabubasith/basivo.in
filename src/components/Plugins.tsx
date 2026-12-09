import { getPlugins, getTools } from "@/catalog";
import { links } from "@/content";

export default async function Plugins() {
  const [plugins, tools] = await Promise.all([getPlugins(), getTools()]);
  return (
    <section className="wrap block" id="plugins">
      <h2 className="section-title">
        Claude Code plugins <a href={links.marketplace}>Marketplace</a>
      </h2>
      <div className="intro">
        <p>Give Claude a browser, a memory and a studio. {plugins.length} plugins, one marketplace: add it once, then install the ones you need.</p>
      </div>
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
          <h2 className="section-title sub">Tools</h2>
          <ul className="rows">
            {tools.map((t) => (
              <li key={t.name}>
                <a className="row" href={t.href}>
                  <h3>{t.name}</h3>
                  <span className="go">GitHub →</span>
                  {t.note && <p>{t.note}</p>}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

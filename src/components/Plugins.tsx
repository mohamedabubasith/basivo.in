import { getPlugins, getTools } from "@/catalog";
import { links } from "@/content";
import { demos } from "@/demos";
import Demos from "./Demos";

export default async function Plugins() {
  const [plugins, tools] = await Promise.all([getPlugins(), getTools()]);
  const rest = plugins.filter((p) => !demos[p.name]);
  return (
    <section className="wrap block" id="plugins">
      <h2 className="section-title">
        Watch each plugin work <a href={links.marketplace}>Marketplace</a>
      </h2>
      <p className="intro">Add the marketplace once, then install the ones you need. Every demo below is what the plugin really does.</p>
      <Demos plugins={plugins} />
      {rest.length > 0 && (
        <ul className="rows">
          {rest.map((p) => (
            <li key={p.name}>
              <a className="row" href={p.href}>
                <h3>{p.name}</h3>
                <span className="go">GitHub →</span>
                {p.text && <p>{p.text}</p>}
              </a>
            </li>
          ))}
        </ul>
      )}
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

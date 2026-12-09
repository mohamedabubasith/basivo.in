import type { CSSProperties } from "react";
import Mascot from "./Mascot";
import DemoPlayer from "./DemoPlayer";
import { demos } from "@/demos";
import type { Plugin } from "@/catalog";

// One chapter per plugin that has a scripted demo: the prompt types, Claude works through
// the steps, the result lands. A sticky index on the left follows the chapter on screen.
export default function Demos({ plugins }: { plugins: Plugin[] }) {
  const shown = plugins.filter((p) => demos[p.name]);
  if (!shown.length) return null;
  return (
    <div className="demos">
      <nav className="demo-index" aria-label="Plugin demos">
        <ol>
          {shown.map((p) => (
            <li key={p.name}>
              <a href={`#demo-${p.name}`} data-demo-link={p.name}>{p.name.replace("basivo-", "")}</a>
            </li>
          ))}
        </ol>
      </nav>
      <div className="chapters">
        {shown.map((p) => {
          const d = demos[p.name];
          const n = d.steps.length;
          return (
            <article key={p.name} id={`demo-${p.name}`} className="chapter" data-demo={p.name}>
              <header>
                <h3>{p.name}</h3>
                <p>{d.hook}</p>
                <a className="go" href={p.href}>GitHub →</a>
              </header>
              <div className="stage" style={{ "--n": n } as CSSProperties}>
                <div className="stage-bar" aria-hidden="true"><i /><i /><i /><span>claude</span></div>
                <div className="stage-body">
                  <p className="ask">
                    <Mascot className="ask-agent" />
                    <span className="typed">{d.prompt}</span>
                  </p>
                  <ol className="steps">
                    {d.steps.map((s, i) => (
                      <li key={i} style={{ "--i": i } as CSSProperties}>{s}</li>
                    ))}
                  </ol>
                  <div className="result">
                    <strong>{d.result.title}</strong>
                    <span>{d.result.detail}</span>
                  </div>
                </div>
                <button className="replay" type="button" data-replay>Replay</button>
              </div>
            </article>
          );
        })}
      </div>
      <DemoPlayer />
    </div>
  );
}

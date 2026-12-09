import type { CSSProperties, ReactNode } from "react";
import Mascot from "./Mascot";
import { demos } from "@/demos";
import type { Plugin } from "@/catalog";

// One pinned scene per plugin. Each drawing is flat HTML in a 10:9 box; every part sits at
// x/y percent of the box. A part with `at` appears at that beat (1-3), one with `out` leaves
// at that beat; Motion.tsx turns those marks into a timeline that the scroll drives.
// Without motion the scene shows its finished state: `at` parts shown, `out` parts hidden.

type ElProps = {
  at?: 1 | 2 | 3;
  out?: 2 | 3;
  fx?: "pop" | "slide" | "shake";
  x: number;
  y: number;
  w?: number;
  h?: number;
  c?: string;
  rot?: number;
  children?: ReactNode;
};

function El({ at, out, fx, x, y, w, h, c = "", rot, children }: ElProps) {
  const style: CSSProperties = { left: `${x}%`, top: `${y}%` };
  if (w !== undefined) style.width = `${w}%`;
  if (h !== undefined) style.height = `${h}%`;
  if (rot) style.rotate = `${rot}deg`;
  return (
    <div className={`el ${c}`} data-in={at} data-out={out} data-fx={fx} style={style}>
      {children}
    </div>
  );
}

const Win = ({ url }: { url: string }) => (
  <El x={0} y={0} w={78} h={100} c="win">
    <span className="url">{url}</span>
  </El>
);
const Bar = ({ w }: { w: number }) => <i className="bar" style={{ width: `${w}%` }} />;
const Check = () => (
  <svg viewBox="0 0 24 24" className="tick" aria-hidden="true">
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);
const Cursor = () => (
  <svg viewBox="0 0 24 24" className="cur" aria-hidden="true">
    <path d="M3 2l17 9-7.5 1.8L9 20z" />
  </svg>
);
const Bridge = ({ shift = 0 }: { shift?: number }) => (
  <svg viewBox="0 0 120 80" className="bridge" aria-hidden="true">
    <path d="M0 58h120" className="river" />
    <path d="M6 50 Q60 14 114 50" className="arch" />
    <path d="M6 50h108" className="deck" />
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <circle key={i} cx={20 + i * 9 + shift} cy={45} r={3} className="men" />
    ))}
  </svg>
);

const scenes: Record<string, ReactNode> = {
  "basivo-qa": (
    <>
      <Win url="localhost:5173/login" />
      <El out={3} x={14} y={18} w={50} c="stack">
        <b className="h">Sign in</b>
        <span className="field">you@company.dev</span>
        <span className="field">••••••••</span>
        <span className="solid">Sign in</span>
      </El>
      <El at={2} out={3} x={12.5} y={31} w={53} h={24} c="alarm" />
      <El at={1} out={2} fx="pop" x={37} y={41} c="tap">
        <i className="ring" />
        <Cursor />
      </El>
      <El at={2} out={3} fx="shake" x={20} y={11} c="chip bad" rot={-2}>
        405 Method Not Allowed
      </El>
      <El at={2} fx="slide" x={2} y={62} w={56} c="code">
        <span className="dim">apps/web/Caddyfile</span>
        {"\n40  handle /login {\n41    redir /app "}
        <mark data-out="3">301</mark>
        <span data-in="3">
          <s>301</s> <em>308</em>
        </span>
        {"\n42  }"}
      </El>
      <El at={3} fx="pop" x={14} y={18} w={50} c="center">
        <span className="okdot">
          <Check />
        </span>
        <b className="h">Welcome back</b>
        <span className="small">Signed in. Redirected to /app</span>
      </El>
      <El at={3} fx="pop" x={46} y={88} c="chip ok" rot={-4}>
        4 of 4 flows pass
      </El>
    </>
  ),

  "basivo-operator": (
    <>
      <Win url="medium.com/new-story" />
      <El at={1} fx="pop" x={8} y={14} c="chip ink">
        Claude in Chrome connected
      </El>
      <El at={1} fx="pop" x={8} y={23} c="chip line">
        Medium: signed in
      </El>
      <El at={2} x={8} y={34} w={62} c="stack">
        <b className="h">Serverless cost optimization</b>
        <Bar w={92} />
        <Bar w={80} />
        <Bar w={86} />
      </El>
      <El at={2} x={8} y={58} w={50} c="code">
        {"aws lambda list-functions \\\n  --query 'Functions[].MemorySize'"}
      </El>
      <El at={2} fx="pop" x={44} y={80} c="chip ok">
        Draft saved and verified
      </El>
      <El at={3} x={0} y={9} w={78} h={91} c="veil" />
      <El at={3} fx="pop" x={12} y={30} w={54} c="sheet gate">
        <span className="small">Safety Gate</span>
        <b className="h">Publish public on Medium?</b>
        <span className="btns">
          <span className="solid">yes</span>
          <span className="hollow">no</span>
        </span>
      </El>
    </>
  ),

  "basivo-journal": (
    <>
      <Win url="~/.claude/projects" />
      <El at={1} fx="pop" x={8} y={14} w={62} c="search">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="10" cy="10" r="6" />
          <path d="M15 15l5 5" />
        </svg>
        CDK bootstrap profile
      </El>
      <El at={2} x={8} y={30} w={62} c="sheet">
        <span className="small">2026-09-14 · infra-app</span>
        <b>CDK bootstrap fails on profile</b>
      </El>
      <El at={2} out={3} x={8} y={46} w={62} c="sheet">
        <span className="small">2026-08-02 · chatbot-app</span>
        <b>Deploy the API with SST</b>
      </El>
      <El at={2} out={3} x={8} y={62} w={62} c="sheet">
        <span className="small">2026-07-21 · basivo-web</span>
        <b>Favicon not updating</b>
      </El>
      <El at={3} fx="pop" x={7} y={28.5} w={64} h={14.5} c="alarm" />
      <El at={3} fx="slide" x={8} y={48} w={62} c="code">
        <span className="dim"># the fix, from 2026-09-14</span>
        {"\nexport AWS_PROFILE=infra\ncdk bootstrap --profile infra"}
      </El>
      <El at={3} fx="pop" x={40} y={80} c="chip ok">
        Found in 1 session
      </El>
    </>
  ),

  "basivo-memory": (
    <>
      <Win url="memory space: chatbot" />
      <El at={1} fx="pop" x={6} y={16} w={30} c="sheet folder">
        <b>chatbot-spec</b>
        <Bar w={80} />
        <Bar w={60} />
      </El>
      <El at={1} fx="pop" x={42} y={16} w={30} c="sheet folder">
        <b>chatbot-app</b>
        <Bar w={70} />
        <Bar w={85} />
      </El>
      <El at={2} x={6} y={34} w={66} h={16} c="links">
        <svg viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true">
          <path d="M22 0 C22 14, 50 6, 50 18 M78 0 C78 14, 50 6, 50 18" />
        </svg>
      </El>
      <El at={2} fx="pop" x={26} y={48} c="chip bad">
        space: chatbot
      </El>
      <El at={2} fx="pop" x={48} y={49} c="chip line">
        secrets masked
      </El>
      <El at={3} fx="slide" x={6} y={62} w={66} c="code">
        <span className="dim">Next session · pinned RULES.md</span>
        {"\nRule: All API routes require JWT auth\nDecision: Deploy with SST, not raw CDK"}
      </El>
    </>
  ),

  "basivo-studio": (
    <>
      <Win url="studio" />
      <El at={1} fx="pop" x={8} y={14} w={62} c="sheet">
        <span className="small">Brief</span>
        <b>Ridgeline, a trail running app. Outdoors, calm.</b>
      </El>
      {[
        <path key="a" d="M10 70 L35 35 L50 52 L65 30 L90 70 Z" />,
        <g key="b">
          <circle cx="50" cy="42" r="22" />
          <path d="M14 76 L40 50 L52 62 L64 48 L86 76 Z" className="cut" />
        </g>,
        <path key="c" d="M20 70 L50 30 L80 70 M32 70 L50 46 L68 70" className="line" />,
      ].map((mark, i) => (
        <El key={i} at={2} fx="pop" x={8 + i * 21.5} y={36} w={18} h={22} c="tile">
          <svg viewBox="0 0 100 100" aria-hidden="true">
            {mark}
          </svg>
        </El>
      ))}
      <El at={3} fx="pop" x={28.5} y={34.5} w={20} h={25} c="pick" />
      <El at={3} fx="pop" x={46} y={61} c="chip bad">
        You picked 2
      </El>
      <El at={3} fx="slide" x={8} y={70} w={62} c="kit">
        <span className="kt">
          <svg viewBox="0 0 100 100" aria-hidden="true">
            <circle cx="50" cy="42" r="22" />
          </svg>
          Ridgeline
        </span>
        <span className="kt mono">
          <svg viewBox="0 0 100 100" aria-hidden="true">
            <circle cx="50" cy="42" r="22" />
          </svg>
          mono
        </span>
        <span className="kt rev">
          <svg viewBox="0 0 100 100" aria-hidden="true">
            <circle cx="50" cy="42" r="22" />
          </svg>
          reversed
        </span>
      </El>
    </>
  ),

  "basivo-crew": (
    <>
      <Win url="github.com/you/app/issues/17" />
      <El out={3} x={8} y={14} w={62} c="sheet">
        <span className="small">Issue #17</span>
        <b className="h">Add a dark mode toggle</b>
        <span className="btns">
          <span className="chip bad sm" data-in="1" data-fx="pop">
            crew:build
          </span>
        </span>
      </El>
      <El at={2} fx="slide" x={8} y={46} w={62} c="sheet worker">
        <Mascot className="mini" />
        <span>
          <b>developer</b> writing the change
        </span>
      </El>
      <El at={2} fx="slide" x={8} y={62} w={62} c="sheet worker">
        <Mascot className="mini" />
        <span>
          <b>reviewer</b> checking it
        </span>
      </El>
      <El at={3} fx="pop" x={8} y={14} w={62} c="sheet">
        <span className="small">Pull request #18</span>
        <b className="h">Add a dark mode toggle</b>
        <span className="btns">
          <span className="chip ok sm">Review passed</span>
          <span className="chip ink sm">Ready for you</span>
        </span>
      </El>
    </>
  ),

  "basivo-world": (
    <>
      <Win url="localhost/world" />
      <El at={1} x={8} y={14} w={62} c="code">
        {"◐ main      waiting on a helper  21k"}
        <span data-in="2">{"\n├─ ● indexer    Glob   3.2k"}</span>
        <span data-in="2">{"\n└─ ◐ reviewer   waiting  12k"}</span>
        <span data-in="2">{"\n   └─ ● tester  Bash   9.0k"}</span>
      </El>
      <El at={3} fx="slide" x={8} y={48} w={62} h={42} c="office">
        <svg viewBox="0 0 300 150" aria-hidden="true">
          <path d="M150 8 L292 75 L150 142 L8 75 Z" className="floor" />
          {[
            [90, 62],
            [150, 40],
            [150, 92],
            [210, 62],
          ].map(([x, y], i) => (
            <g key={i}>
              <path d={`M${x - 26} ${y + 14} L${x} ${y + 2} L${x + 26} ${y + 14} L${x} ${y + 26} Z`} className="desk" />
              <circle cx={x} cy={y - 4} r="11" className="bot" />
              <rect x={x - 1} y={y - 10} width="4" height="7" rx="2" className="bot-eye" />
              <rect x={x + 5} y={y - 10} width="4" height="7" rx="2" className="bot-eye" />
            </g>
          ))}
        </svg>
      </El>
      <El at={3} fx="pop" x={46} y={84} c="chip ok">
        4 agents, live
      </El>
    </>
  ),

  "basivo-review": (
    <>
      <Win url="github.com/you/app/pull/42" />
      <El x={8} y={14} w={62} c="code diff">
        <span>{"  def charge(user, amount):"}</span>
        <span className="minus">{"\n-   if amount > 0:"}</span>
        <span className="plus">{"\n+   if amount >= 0:"}</span>
        <span className="plus">{"\n+     log(user.card)"}</span>
        <span>{"\n      return pay(user, amount)"}</span>
      </El>
      <El at={2} fx="pop" x={66} y={26} c="pin">
        1
      </El>
      <El at={2} fx="pop" x={66} y={31.5} c="pin">
        2
      </El>
      <El at={2} fx="slide" x={8} y={46} w={62} c="sheet">
        <span className="small">Checked again in a fresh context</span>
        <b>1. A zero amount now charges the card</b>
        <b>2. The card number goes into the log</b>
      </El>
      <El at={3} x={0} y={9} w={78} h={91} c="veil" />
      <El at={3} fx="pop" x={12} y={34} w={54} c="sheet gate">
        <span className="small">Verdict: needs changes</span>
        <b className="h">Post 2 comments on #42?</b>
        <span className="btns">
          <span className="solid">yes</span>
          <span className="hollow">no</span>
        </span>
      </El>
    </>
  ),

  "basivo-toons": (
    <>
      <Win url="toons" />
      <El at={1} out={3} x={8} y={14} w={62} c="sheet">
        <span className="small">Script, 60 s</span>
        <b>In 1831, 74 soldiers marched across a bridge in step.</b>
        <span className="wave" aria-hidden="true">
          {[40, 70, 55, 90, 60, 35, 80, 50, 65, 30, 75, 45, 85, 55, 40, 70, 50, 60].map((v, i) => (
            <i key={i} style={{ height: `${v}%` }} />
          ))}
        </span>
      </El>
      <El at={2} out={3} x={8} y={50} w={62} c="strip">
        {[0, 12, 24].map((s, i) => (
          <span key={i} data-in="2" data-fx="pop">
            <Bridge shift={s} />
          </span>
        ))}
      </El>
      <El at={3} fx="pop" x={26} y={13} w={26} h={74} c="phone">
        <Bridge shift={18} />
        <svg viewBox="0 0 24 24" className="play" aria-hidden="true">
          <path d="M8 5v14l11-7z" />
        </svg>
      </El>
      <El at={3} fx="pop" x={53} y={78} c="chip ok">
        1080x1920, 60 s
      </El>
    </>
  ),

  "basivo-promo": (
    <>
      <Win url="your-app.dev" />
      <El x={8} y={14} w={62} c="sheet site">
        <b className="h">Your app</b>
        <Bar w={80} />
        <Bar w={62} />
        <span className="solid">Get started</span>
      </El>
      <El at={1} out={3} fx="pop" x={33} y={26} c="tap">
        <i className="ring" />
        <Cursor />
      </El>
      <El at={2} out={3} fx="pop" x={8.5} y={28} w={61} h={9.5} c="zoom" />
      <El at={2} out={3} fx="pop" x={30} y={44} c="chip bad">
        zoom on the click
      </El>
      <El at={2} out={3} fx="pop" x={30} y={51} c="chip line">
        speed through the waits
      </El>
      <El at={3} fx="slide" x={6} y={60} w={30} h={20} c="frame">
        16:9
      </El>
      <El at={3} fx="slide" x={39} y={56} w={13} h={34} c="frame">
        9:16
      </El>
      <El at={3} fx="slide" x={55} y={60} w={17} h={22} c="frame">
        1:1
      </El>
    </>
  ),
};

export default function Scenes({ plugins }: { plugins: Plugin[] }) {
  const shown = plugins.filter((p) => demos[p.name] && scenes[p.name]);
  if (!shown.length) return null;
  return (
    <div className="scenes">
      <nav className="rail" aria-label="Plugin scenes">
        <ol>
          {shown.map((p) => (
            <li key={p.name}>
              <a href={`#demo-${p.name}`} data-rail={p.name}>
                {p.name.replace("basivo-", "")}
              </a>
            </li>
          ))}
        </ol>
      </nav>
      <div>
        {shown.map((p) => {
          const d = demos[p.name];
          return (
            <article key={p.name} id={`demo-${p.name}`} className="scene" data-scene={p.name}>
              <div className="scene-frame">
                <header>
                  <h3>{p.name}</h3>
                  <p className="hook">{d.hook}</p>
                  <code className="prompt">{d.prompt}</code>
                  <ol className="caps">
                    {d.beats.map((b) => (
                      <li key={b}>{b}</li>
                    ))}
                  </ol>
                  <a className="go" href={p.href}>
                    GitHub →
                  </a>
                </header>
                <div className="art" aria-hidden="true">
                  {scenes[p.name]}
                  <div className="agent">
                    <Mascot />
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

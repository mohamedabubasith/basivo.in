import { links } from "@/content";

const profiles = [
  { label: "Portfolio", handle: "portfolio.basivo.in", href: "https://portfolio.basivo.in" },
  { label: "LinkedIn", handle: "mohamedabubasith", href: "https://www.linkedin.com/in/mohamedabubasith" },
  { label: "GitHub", handle: "mohamedabubasith", href: links.github },
  { label: "Medium", handle: "@mohamedabu.basith", href: "https://medium.com/@mohamedabu.basith_91257" },
  { label: "Hugging Face", handle: "abubasith86", href: "https://huggingface.co/abubasith86" },
];

const stack = ["OpenAI", "Anthropic", "Bedrock", "AgentCore", "Strands", "LangChain", "LangGraph", "MCP", "RAG", "pgvector"];

export default function About() {
  return (
    <section className="wrap block" id="about">
      <h2 className="section-title">About</h2>
      <div className="about">
        <div>
          <h3>Mohamed Abu Basith</h3>
          <span className="label">Generative AI Engineer, India</span>
          <p>
            I build production-grade Gen AI systems, from agents and RAG to voice-to-voice conversational agents.
            Basivo is where I open-source the tools: the Claude Code plugins and the developer tools.
          </p>
          <p className="stack">{stack.join(", ")}</p>
        </div>
        <ul className="profiles">
          {profiles.map((p) => (
            <li key={p.label}>
              <a href={p.href}>
                <span className="label">{p.label}</span>
                {p.handle}
                <span aria-hidden="true">→</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

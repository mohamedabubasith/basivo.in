// Scripted demos for the plugin chapters, written from each plugin's README (2026-12-10).
// Keyed by plugin name; a marketplace plugin without an entry here is listed without a demo.
// Example names and numbers are sample data in the shape the plugin really prints.
export type Demo = {
  hook: string;
  prompt: string;
  steps: string[];
  result: { title: string; detail: string };
};

export const demos: Record<string, Demo> = {
  "basivo-qa": {
    hook: "Tests your app and fixes what fails",
    prompt: "/qa http://localhost:5173",
    steps: [
      "Server answers at http://localhost:5173",
      "Loaded .qa/flows.yaml: 4 flows",
      "login  fail  still on /login, toast 'Method Not Allowed'",
      "qa-triage: suspect apps/web/Caddyfile:41",
      "Fix: use 308, not 301, to keep the POST. Accept? yes",
      "Rerun login  pass",
    ],
    result: { title: "Broken login found and fixed", detail: "A one-line fix, the rerun is green, verdicts saved in .qa/run/" },
  },
  "basivo-operator": {
    hook: "Does web tasks in your own browser",
    prompt: '/basivo-do medium "Draft my post on serverless cost optimization"',
    steps: [
      "Runtime: Claude in Chrome connected",
      "Medium: signed in, login detected",
      "Draft built: title, headings, list, code block",
      "Draft saved and verified",
      "Safety Gate: publish public on Medium? (yes/no)",
    ],
    result: { title: "Draft ready, publishing waits for you", detail: "Nothing goes public until you answer yes at the Safety Gate" },
  },
  "basivo-journal": {
    hook: "Searches your past Claude Code sessions",
    prompt: "Search my journal: how did I fix the CDK bootstrap profile issue?",
    steps: [
      'journal_search("CDK bootstrap profile")',
      "2026-09-14  infra-app  CDK bootstrap fails on profile",
      "journal_session: reading only the matching messages",
      "Found the fix in that session",
    ],
    result: { title: "Your old fix, found again", detail: "The exact steps from a past session, with its date and project" },
  },
  "basivo-memory": {
    hook: "Shares rules and decisions across related repos",
    prompt: "/memory-link chatbot",
    steps: [
      "Linked chatbot-app to space 'chatbot'",
      "Space repos: chatbot-spec, chatbot-app",
      "Docs snapshotted, secrets masked",
      "Next session card: pinned RULES.md",
      "Rule: All API routes require JWT auth",
      "Decision: Deploy with SST, not raw CDK",
    ],
    result: { title: "Two repos, one memory", detail: "Claude in the code repo starts each session knowing the spec repo's rules" },
  },
  "basivo-studio": {
    hook: "Designs logos, icons and social images",
    prompt: '/studio-logo Ridgeline "trail running app"',
    steps: [
      "Brief: trail running app, outdoors, calm",
      "3 distinct concepts drawn as SVG",
      "Tested at 16 to 32 px",
      "You picked concept 2",
      "Kit: lockups, colour, mono, reversed, icons",
      "Guidelines and presentation board rendered",
    ],
    result: { title: "A full logo kit", detail: "A real SVG logo with lockups, mono and reversed versions, icons and guidelines" },
  },
  "basivo-crew": {
    hook: "Turns issues into reviewed pull requests",
    prompt: "/crew-init basic",
    steps: [
      "GitHub remote found, default branch main",
      "Tier: Basic (developer + reviewer)",
      "Workflows written to .github/workflows/",
      "Wrote .basivo-crew.yml and AGENTS.md",
      "Label created: crew:build",
      "Left for you: CLAUDE_CODE_OAUTH_TOKEN secret",
    ],
    result: { title: "Issues become pull requests", detail: "Label an issue crew:build and the crew opens a reviewed pull request" },
  },
  "basivo-world": {
    hook: "Shows your agents working, live",
    prompt: "Review my changes and run the tests",
    steps: [
      "3 helpers, 2 running, 2 waiting, depth 2",
      "◐ main  waiting on a helper  21k",
      "├─ ● indexer  Glob  3.2k",
      "└─ ◐ reviewer  waiting on a helper  12k",
      "   └─ ● tester  Bash  9.0k",
      "/world opens the 3D office in your browser",
    ],
    result: { title: "Every agent, in plain view", detail: "A live tree of who spawned whom, and a 3D office in your browser" },
  },
  "basivo-review": {
    hook: "Reviews pull requests, posts only on yes",
    prompt: "/basivo-review:review 42",
    steps: [
      "Preflight: GitHub, gh signed in",
      "Reviewing pull request #42",
      "Two passes: correctness and tests, security and rules",
      "Each finding checked in a fresh context",
      "Verdict: needs changes, 2 findings",
      "Post inline comments and the summary? yes",
    ],
    result: { title: "A checked review, posted on yes", detail: "Inline comments on the exact lines and one summary comment on #42" },
  },
  "basivo-toons": {
    hook: "Makes animated story shorts on your machine",
    prompt: '/toon "How 74 soldiers knocked down a bridge by walking" 60',
    steps: [
      "Facts and script written for 60 s",
      "Narration: Kokoro voice with word timings",
      "Cast, world and shots built in three.js",
      "Contact sheet of stills ready for you",
      "Rendering 1080x1920 at 60 fps",
      "QA: framing, frozen frames, loudness",
    ],
    result: { title: "A finished animated short", detail: "A 60-second vertical mp4 with narration, music and sound effects" },
  },
  "basivo-promo": {
    hook: "Makes promo films from your real app",
    prompt: "/promo https://your-app.dev, a 30 second launch film",
    steps: [
      "Which assets do you have? site, logo, recordings",
      "promo extract: colours, font, logo, headings",
      "Storylines: launch film, demo, social ad",
      "record-web: tour flow at 60 fps",
      "screen: zoom on each click, speed ramps on idle",
      "Draft rendered: 16:9, 9:16 and 1:1",
    ],
    result: { title: "A draft promo film", detail: "Three cuts, 16:9, 9:16 and 1:1, with local voiceover, music and captions" },
  },
};

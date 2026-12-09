// The plugin scenes, written from each plugin's README (2026-12-10). Keyed by plugin name;
// a marketplace plugin without an entry here is listed as a plain row. Each scene has three
// beats; `beats` are the captions shown with them, and the drawing for each plugin is in
// src/components/Scenes.tsx. Names and numbers in the drawings are sample data in the shape
// the plugin really prints.
export type Demo = {
  hook: string;
  prompt: string;
  beats: [string, string, string];
};

export const demos: Record<string, Demo> = {
  "basivo-qa": {
    hook: "Tests your app and fixes what fails.",
    prompt: "/qa http://localhost:5173",
    beats: [
      "It opens your app and tries every flow, like a person would.",
      "Login fails. It reads the error and finds the line that caused it.",
      "It fixes the line, runs the flow again, and the login passes.",
    ],
  },
  "basivo-operator": {
    hook: "Does web tasks in your own browser.",
    prompt: '/basivo-do medium "Draft my post on serverless cost"',
    beats: [
      "It works in your own signed-in browser, so no passwords change hands.",
      "It writes the draft, saves it and checks that it saved.",
      "Publishing waits at the Safety Gate until you say yes.",
    ],
  },
  "basivo-journal": {
    hook: "Searches your past Claude Code sessions.",
    prompt: "How did I fix the CDK bootstrap profile issue?",
    beats: [
      "Ask about anything you did with Claude Code before.",
      "It searches every past session on your machine.",
      "It opens the one that matters and gives you the fix again.",
    ],
  },
  "basivo-memory": {
    hook: "Shares rules and decisions across related repos.",
    prompt: "/memory-link chatbot",
    beats: [
      "Your spec repo and your code repo know nothing of each other.",
      "Link both to one memory space. Secrets are masked.",
      "Every new session starts with the shared rules pinned.",
    ],
  },
  "basivo-studio": {
    hook: "Designs logos, icons and social images.",
    prompt: '/studio-logo Ridgeline "trail running app"',
    beats: [
      "It starts from a short brief about your product.",
      "It draws three different concepts as real SVG and tests them small.",
      "You pick one, and it builds the full kit around it.",
    ],
  },
  "basivo-crew": {
    hook: "Turns issues into reviewed pull requests.",
    prompt: "/crew-init basic",
    beats: [
      "Label an issue crew:build.",
      "A developer agent writes the change, a reviewer agent checks it.",
      "You get a reviewed pull request, ready for you to merge.",
    ],
  },
  "basivo-world": {
    hook: "Shows your agents working, live.",
    prompt: "Review my changes and run the tests",
    beats: [
      "Claude starts on your task.",
      "Helpers spawn helpers. The tree shows who waits on whom.",
      "/world opens them as a live 3D office in your browser.",
    ],
  },
  "basivo-review": {
    hook: "Reviews pull requests, posts only on yes.",
    prompt: "/basivo-review:review 42",
    beats: [
      "It reads the whole pull request, line by line.",
      "Each finding is checked again in a fresh context.",
      "Nothing is posted until you say yes.",
    ],
  },
  "basivo-toons": {
    hook: "Makes animated story shorts on your machine.",
    prompt: '/toon "How 74 soldiers knocked down a bridge" 60',
    beats: [
      "It writes the facts and the script, then voices it.",
      "It builds the cast, the world and every shot in three.js.",
      "Out comes a 60 second vertical short with music and sound.",
    ],
  },
  "basivo-promo": {
    hook: "Makes promo films from your real app.",
    prompt: "/promo https://your-app.dev, a 30 second launch film",
    beats: [
      "It records a tour of your real app.",
      "It zooms on every click and speeds through the waits.",
      "You get three cuts: 16:9, 9:16 and 1:1.",
    ],
  },
};

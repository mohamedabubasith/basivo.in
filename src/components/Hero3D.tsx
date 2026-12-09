"use client";

import dynamic from "next/dynamic";

// Loads the 3D world only in the browser, after the page is up; the server never renders it.
const AgentWorld = dynamic(() => import("./AgentWorld"), { ssr: false });

export default function Hero3D({ names }: { names: string[] }) {
  return <AgentWorld names={names} />;
}

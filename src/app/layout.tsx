import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

// Bricolage Grotesque for headlines (characterful, matches the playful logo), Geist for text,
// Geist Mono for terminals and labels.
const display = Bricolage_Grotesque({ variable: "--font-display", subsets: ["latin"] });
const geist = Geist({ variable: "--font-geist", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL("https://basivo.in"),
  title: "Basivo",
  description:
    "Open-source Claude Code plugins and developer tools by Mohamed Abu Basith, Generative AI Engineer.",
  openGraph: {
    title: "Basivo",
    description: "Open-source Claude Code plugins and developer tools.",
    url: "https://basivo.in",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#161b21",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable} ${geist.variable} ${geistMono.variable}`} suppressHydrationWarning>
      <head>
        {/* before the first paint: js-motion when the visitor allows motion, so the journey is laid
            out for the 3D world from the start instead of jumping */}
        <script
          dangerouslySetInnerHTML={{
            __html: "if(matchMedia('(prefers-reduced-motion: no-preference)').matches)document.documentElement.classList.add('js-motion')",
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}

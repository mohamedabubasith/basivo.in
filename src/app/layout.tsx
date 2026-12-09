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
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f3efe6" },
    { media: "(prefers-color-scheme: dark)", color: "#161512" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable} ${geist.variable} ${geistMono.variable}`} suppressHydrationWarning>
      <head>
        {/* before the first paint: the theme (saved choice, else the device setting), and js-motion when the
            visitor allows motion, so the hero's animated parts start hidden instead of flashing */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{var t=localStorage.getItem('basivo-theme');if(t!=='light'&&t!=='dark')t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';document.documentElement.dataset.theme=t}catch(e){}if(matchMedia('(prefers-reduced-motion: no-preference)').matches)document.documentElement.classList.add('js-motion')",
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}

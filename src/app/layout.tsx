import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

import { ThemeProvider } from "next-themes";
import { AttentionGrid } from "@/components/background/AttentionGrid";
import { ChatWidgetGate } from "@/components/ui/ChatWidgetGate";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { ScrollRefresher } from "@/components/motion/ScrollRefresher";

const sans = Geist({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const mono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Sefayet Alam — Software Engineer & AI Researcher",
  description:
    "Software engineer at Frontier Semiconductor Bangladesh and AI researcher (ICCIT 2026). Building AI systems, full-stack products and research-backed software.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${mono.variable} ${sans.variable}`}
    >
      <body
        suppressHydrationWarning
        className="min-h-screen bg-paper font-sans text-ink"
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem={false}
          disableTransitionOnChange
        >
          <SmoothScroll />
          <ScrollRefresher />

          {/* z-0: decorative background only */}
          <AttentionGrid />

          {/* z-10: page content */}
          <div className="layer-content">{children}</div>

          {/* z-50: fixed UI */}
          <div className="layer-chrome">
            <ChatWidgetGate />
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}

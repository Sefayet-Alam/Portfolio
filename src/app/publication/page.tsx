import type { Metadata } from "next";
import { AttentionGrid } from "@/components/background/AttentionGrid";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Publications } from "@/components/sections/Publications";
import { profile } from "@/lib/content";

export const metadata: Metadata = {
  title: "Research — Sefayet Alam",
  description: "Papers and manuscripts by Sefayet Alam, including MAGE-SBF (accepted at ICCIT 2026).",
};

export default function PublicationsPage() {
  return (
    <main className="min-h-screen w-full max-w-full overflow-x-clip">
      <AttentionGrid />
      <Header resumeHref={profile.links.resume} />
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <Publications />
      </div>
      <Footer />
    </main>
  );
}

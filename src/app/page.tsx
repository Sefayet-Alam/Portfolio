import { AttentionGrid } from "@/components/background/AttentionGrid";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Hero } from "@/components/sections/Hero";
import { About } from "@/components/sections/About";
import { Toolbox } from "@/components/sections/Toolbox";
import { Experience } from "@/components/sections/Experience";
import { Research } from "@/components/sections/Research";
import { Work } from "@/components/sections/Work";
import { Rest } from "@/components/sections/Rest";
import { profile } from "@/lib/content";

function Container({ children }: { children: React.ReactNode }) {
  return <div className="mx-auto max-w-6xl px-5 sm:px-6">{children}</div>;
}

export default function HomePage() {
  return (
    // overflow-x-clip keeps off-screen animation starts from causing a
    // horizontal scrollbar without breaking the sticky header.
    <main id="top" className="min-h-screen w-full max-w-full overflow-x-clip">
      <AttentionGrid />
      <Header resumeHref={profile.links.resume} />

      <Container>
        <Hero />
        <About />
      </Container>

      <Toolbox />

      <Container>
        <Experience />
        <Research />
        <Work />
        <Rest />
      </Container>

      <Footer />
    </main>
  );
}

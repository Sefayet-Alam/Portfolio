import { ResearchField } from "@/components/background/ResearchField";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Hero } from "@/components/sections/Hero";
import { About } from "@/components/sections/About";
import { Experience } from "@/components/sections/Experience";
import { Education } from "@/components/sections/Education";
import { Achievements } from "@/components/sections/Achievements";
import { Research } from "@/components/sections/Research";
import { Work } from "@/components/sections/Work";
import { Toolbox } from "@/components/sections/Toolbox";
import { Certificates } from "@/components/sections/Certificates";
import { profile } from "@/lib/content";

function Container({ children }: { children: React.ReactNode }) {
  return <div className="mx-auto max-w-6xl px-5 sm:px-6">{children}</div>;
}

/*
 * Page order follows what a recruiter checks first: who, where they worked,
 * where they studied, what they have won, what they have published, what
 * they have built, then tools and credentials.
 */
export default function HomePage() {
  return (
    // overflow-x-clip keeps off-screen animation starts from causing a
    // horizontal scrollbar without breaking the sticky header.
    <main id="top" className="min-h-screen w-full max-w-full overflow-x-clip">
      <ResearchField />
      <Header resumeHref={profile.links.resume} />

      <Container>
        <Hero />
        <About />
        <Experience />
        <Education />
        <Achievements />
        <Research />
        <Work />
      </Container>

      <Toolbox />

      <Container>
        <Certificates />
      </Container>

      <Footer />
    </main>
  );
}

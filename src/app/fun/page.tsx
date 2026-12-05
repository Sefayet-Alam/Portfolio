import type { Metadata } from "next";
import { SefOS } from "@/components/os/SefOS";

export const metadata: Metadata = {
  title: "SefOS — Sefayet Alam",
  description: "Sefayet Alam's portfolio as a small desktop: projects, experience, research, a photo gallery and a working terminal.",
};

export default function FunPage() {
  return <SefOS />;
}

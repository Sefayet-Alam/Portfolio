"use client";

import Image from "next/image";
import { useState } from "react";
import { Play } from "lucide-react";
import { youtubeId } from "@/lib/content";

type VideoFacadeProps = {
  url: string;
  poster: string;
  title: string;
  className?: string;
  autoplay?: boolean;
};

/**
 * Shows a poster until clicked, then loads a privacy-mode YouTube embed.
 * Nothing from YouTube loads before the click.
 */
export function VideoFacade({ url, poster, title, className, autoplay = true }: VideoFacadeProps) {
  const [playing, setPlaying] = useState(false);
  const id = youtubeId(url);

  if (playing && id) {
    return (
      <div className={`relative aspect-video w-full bg-black ${className ?? ""}`}>
        <iframe
          className="absolute inset-0 h-full w-full"
          src={`https://www.youtube-nocookie.com/embed/${id}?${autoplay ? "autoplay=1&" : ""}rel=0&modestbranding=1`}
          title={`${title} demo video`}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setPlaying(true)}
      aria-label={`Play ${title} demo video`}
      className={`group/video relative block aspect-video w-full overflow-hidden bg-paper-2 ${className ?? ""}`}
    >
      <Image
        src={poster}
        alt=""
        fill
        sizes="(max-width: 1024px) 100vw, 560px"
        className="object-cover object-top transition-transform duration-700 ease-out group-hover/video:scale-[1.04]"
      />
      <span className="absolute inset-0 bg-ink/10 transition-colors duration-300 group-hover/video:bg-ink/25" />
      <span className="absolute left-1/2 top-1/2 grid h-16 w-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 border-line bg-accent text-accent-ink shadow-[var(--shadow-hard-sm)] transition-transform duration-300 group-hover/video:scale-110">
        <Play size={22} className="translate-x-[1px]" fill="currentColor" />
      </span>
      <span className="absolute bottom-3 left-3 rounded-full border-2 border-line bg-card px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-ink">
        Watch demo
      </span>
    </button>
  );
}

"use client";

import { useEffect, useRef } from "react";

import { cn } from "@/lib/utils";

interface BrandVideoProps {
  src: string;
  poster: string;
  className?: string;
}

/**
 * Decorative brand loop. The animation only loads and plays while it is on
 * screen, and stays on the poster frame when the visitor prefers reduced
 * motion. The surrounding copy always carries the actual information.
 */
export function BrandVideo({ src, poster, className }: BrandVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;

        if (entry.isIntersecting) {
          void video.play().catch(() => {
            // Autoplay can be blocked (for example, iOS Low Power Mode).
            // The poster already communicates the same idea.
          });
          return;
        }

        video.pause();
      },
      { threshold: 0.3 }
    );

    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  return (
    <video
      ref={videoRef}
      src={src}
      poster={poster}
      muted
      loop
      playsInline
      preload="none"
      aria-hidden="true"
      tabIndex={-1}
      className={cn(
        "h-full w-full max-w-full object-cover mix-blend-screen",
        className
      )}
    />
  );
}

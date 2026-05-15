"use client";

import { X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { api } from "@/lib/api";
import type { StoryDetail } from "@/types";

type Props = { story: StoryDetail; onClose: () => void };

export function StoryViewer({ story, onClose }: Props) {
  const [index, setIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const slide = story.slides[index];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!slide) return;
    api.post(`/stories/${story.slug}/view/`, { slide_id: slide.id }).catch(() => {});

    setProgress(0);
    const duration = (slide.duration_seconds || 5) * 1000;
    const start = Date.now();
    intervalRef.current = setInterval(() => {
      const elapsed = Date.now() - start;
      const p = Math.min(elapsed / duration, 1);
      setProgress(p);
      if (p >= 1) {
        clearInterval(intervalRef.current!);
        next();
      }
    }, 50);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  const next = () => {
    if (index + 1 >= story.slides.length) onClose();
    else setIndex(index + 1);
  };
  const prev = () => setIndex((i) => Math.max(0, i - 1));

  if (!slide) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4">
      <div className="relative w-full max-w-md overflow-hidden rounded-xl bg-black">
        <div className="absolute left-2 right-2 top-2 z-10 flex gap-1">
          {story.slides.map((_, i) => (
            <div key={i} className="h-1 flex-1 overflow-hidden rounded-full bg-white/30">
              <div
                className="h-full bg-white"
                style={{
                  width: i < index ? "100%" : i === index ? `${progress * 100}%` : "0%",
                }}
              />
            </div>
          ))}
        </div>

        <button
          onClick={onClose}
          className="absolute right-2 top-4 z-10 rounded-full bg-black/40 p-1.5 text-white"
          aria-label="Close"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="relative aspect-[9/16] w-full">
          {slide.media_kind === "video" && slide.video ? (
            <video
              src={slide.video}
              autoPlay
              playsInline
              className="h-full w-full object-cover"
              onEnded={next}
            />
          ) : slide.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={slide.image} alt={slide.caption} className="h-full w-full object-cover" />
          ) : null}

          {(slide.caption || slide.cta_label) && (
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-4 text-white">
              {slide.caption && <p className="mb-2 text-sm">{slide.caption}</p>}
              {slide.cta_label && (slide.cta_url || slide.product_slug) && (
                <Link
                  href={slide.product_slug ? `/products/${slide.product_slug}` : slide.cta_url}
                  className="inline-block rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-ink-900"
                >
                  {slide.cta_label}
                </Link>
              )}
            </div>
          )}
        </div>

        <button className="absolute left-0 top-0 h-full w-1/3" onClick={prev} aria-label="Previous" />
        <button className="absolute right-0 top-0 h-full w-1/3" onClick={next} aria-label="Next" />
      </div>
    </div>
  );
}

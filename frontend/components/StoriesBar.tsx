"use client";

import { useQuery } from "@tanstack/react-query";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useState } from "react";

import { imgSrc } from "@/lib/image";
import { fetchStories, fetchStory } from "@/lib/queries";

// StoryViewer is a heavy fullscreen modal with image/video playback — only
// pulled into the bundle once a user actually opens a story.
const StoryViewer = dynamic(
  () => import("./StoryViewer").then((m) => m.StoryViewer),
  { ssr: false },
);

export function StoriesBar() {
  const { data } = useQuery({ queryKey: ["stories"], queryFn: fetchStories });
  const [activeSlug, setActiveSlug] = useState<string | null>(null);
  const stories = data?.results ?? [];

  const activeQuery = useQuery({
    queryKey: ["story", activeSlug],
    queryFn: () => fetchStory(activeSlug!),
    enabled: !!activeSlug,
  });

  if (stories.length === 0) return null;

  return (
    <>
      <section className="container-page py-5">
        <div className="scroll-row -mx-2 flex gap-5 overflow-x-auto px-2">
          {stories.map((s) => (
            <button
              key={s.id}
              onClick={() => setActiveSlug(s.slug)}
              className="group flex w-[84px] shrink-0 flex-col items-center gap-2"
            >
              <span className="relative rounded-full bg-story-ring p-[3px] transition group-hover:scale-105 group-hover:shadow-ring">
                <span className="block rounded-full bg-white p-[3px]">
                  <Image
                    src={imgSrc(s.cover)}
                    alt=""
                    width={74}
                    height={74}
                    sizes="74px"
                    quality={70}
                    className="h-[74px] w-[74px] rounded-full object-cover"
                  />
                </span>
              </span>
              <span className="line-clamp-1 text-center text-[11px] font-medium text-ink-800 group-hover:text-brand-700">
                {s.title}
              </span>
            </button>
          ))}
        </div>
      </section>

      {activeSlug && activeQuery.data && (
        <StoryViewer story={activeQuery.data} onClose={() => setActiveSlug(null)} />
      )}
    </>
  );
}

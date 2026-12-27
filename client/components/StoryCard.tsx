import Link from "next/link";
import { statusStyles } from "@/lib/styles";
import LinkPending from "@/components/LinkPending";
import type { Story } from "@/lib/types";

export default function StoryCard({ story }: { story: Story }) {
  const chapterLabel = story.chapterCount === 1 ? "Chapter" : "Chapters";

  return (
    <Link
      href={`/story/${story.slug}`}
      className="relative flex h-full flex-col rounded-xl border border-line bg-white p-5 transition duration-150 hover:border-accent hover:shadow-md active:shadow-sm motion-safe:hover:-translate-y-0.5 motion-safe:active:translate-y-0 motion-safe:active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
    >
      <div className="flex items-center justify-between">
        {story.genre ? (
          <span className="rounded bg-sand px-2 py-1 text-xs uppercase tracking-wide text-ink">
            {story.genre}
          </span>
        ) : (
          <span />
        )}
        <span
          className={`rounded-full px-2 py-1 text-xs capitalize ${statusStyles[story.status]}`}
        >
          {story.status}
        </span>
      </div>

      <h3 className="mt-4 flex-1 font-serif text-xl text-ink">{story.title}</h3>
      <p className="mt-3 text-sm text-ink/70">by {story.authorId.username}</p>

      <div className="border-t border-line pt-3 text-sm text-ink/60">
        {story.chapterCount} {chapterLabel}
      </div>
      <LinkPending className="rounded-xl" />
    </Link>
  );
}

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/authContext";
import { api } from "@/lib/api";
import { statusStyles } from "@/lib/styles";
import type { MyStory } from "@/lib/types";

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

export default function WritePage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [stories, setStories] = useState<MyStory[]>([]);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState("");

  // not logged in: send to login (only once we know auth has finished loading)
  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [loading, user, router]);

  // logged in: load this user's stories
  useEffect(() => {
    if (!user) return;
    api<MyStory[]>("/story/mine")
      .then(setStories)
      .catch((err) => setError(err.message))
      .finally(() => setFetching(false));
  }, [user]);

  if (loading || !user) return null;

  return (
    <main className="mx-auto max-w-4xl px-6 py-10">
      <div className="flex items-center justify-between">
        <h1 className="font-serif text-3xl text-ink">Your stories</h1>
        <Link
          href="/write/new"
          className="rounded-lg bg-brand px-4 py-2 text-white hover:opacity-90"
        >
          New story
        </Link>
      </div>

      {fetching ? (
        <p className="mt-8 text-ink/60">Loading your stories...</p>
      ) : error ? (
        <p className="mt-8 text-red-700">{error}</p>
      ) : stories.length === 0 ? (
        <div className="mt-12 text-center">
          <p className="text-ink/70">You haven&apos;t written anything yet.</p>
          <Link
            href="/write/new"
            className="mt-4 inline-block rounded-lg bg-brand px-5 py-2 text-white hover:opacity-90"
          >
            Write your first story
          </Link>
        </div>
      ) : (
        <ul className="mt-8 flex flex-col gap-4">
          {stories.map((story) => (
            <li
              key={story._id}
              className="flex items-center justify-between gap-4 rounded-xl border border-line bg-white p-5"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-3">
                  <h2 className="truncate font-serif text-xl text-ink">
                    {story.title}
                  </h2>
                  <span
                    className={`shrink-0 rounded-full px-2 py-1 text-xs capitalize ${statusStyles[story.status]}`}
                  >
                    {story.status}
                  </span>
                </div>
                <p className="mt-1 text-sm text-ink/60">
                  {story.chapterCount} published ·{" "}
                  {plural(story.draftCount, "draft")} · Updated{" "}
                  {formatDate(story.updatedAt)}
                </p>
              </div>
              <div className="flex shrink-0 gap-2">
                {story.status !== "draft" && (
                  <Link
                    href={`/story/${story.slug}`}
                    className="rounded-lg border border-line px-3 py-1.5 text-sm text-ink hover:bg-sand"
                  >
                    View
                  </Link>
                )}
                <Link
                  href={`/write/${story.slug}`}
                  className="rounded-lg border border-line px-3 py-1.5 text-sm text-ink hover:bg-sand"
                >
                  Edit
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/context/authContext";
import { api } from "@/lib/api";
import { statusStyles } from "@/lib/styles";
import StoryForm from "@/components/StoryForm";
import type { Chapter, StoryDetail, StoryInput } from "@/lib/types";

const chapterStatusStyles = {
  published: "bg-green-50 text-green-700",
  draft: statusStyles.draft,
};

export default function EditStoryPage() {
  const { slug } = useParams<{ slug: string }>();
  const { user, loading } = useAuth();
  const router = useRouter();

  const [story, setStory] = useState<StoryDetail | null>(null);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [fetching, setFetching] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [saved, setSaved] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [loading, user, router]);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;

    api<StoryDetail>(`/story/${slug}`)
      .then(async (s) => {
        const list = await api<Chapter[]>(`/chapter/story/${s._id}`);
        if (cancelled) return;
        setStory(s);
        setChapters(list);
        setLoadError("");
      })
      .catch((err) => {
        if (!cancelled) setLoadError(err.message);
      })
      .finally(() => {
        if (!cancelled) setFetching(false);
      });

    return () => {
      cancelled = true;
    };
  }, [user, slug]);

  if (loading || !user) return null;

  const handleSave = async (data: StoryInput) => {
    setSaved(false);
    const updated = await api<StoryDetail>(`/story/${slug}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
    setStory(updated);
    setSaved(true);
    // changing the title changes the slug, so follow it
    if (updated.slug !== slug) router.replace(`/write/${updated.slug}`);
  };

  const handleDelete = async () => {
    if (!story) return;
    const ok = window.confirm(
      `Delete "${story.title}" and all of its chapters? This can't be undone.`,
    );
    if (!ok) return;
    setDeleteError("");
    try {
      await api(`/story/${slug}`, { method: "DELETE" });
      router.push("/write");
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : "Could not delete");
    }
  };

  if (fetching) {
    return (
      <main className="mx-auto max-w-3xl px-6 py-10 text-ink/60">
        Loading...
      </main>
    );
  }

  if (loadError || !story) {
    return (
      <main className="mx-auto max-w-3xl px-6 py-10">
        <p className="text-red-700">{loadError || "Story not found"}</p>
        <Link
          href="/write"
          className="mt-4 inline-block text-brand hover:underline"
        >
          Back to your stories
        </Link>
      </main>
    );
  }

  if (story.authorId._id !== user.id) {
    return (
      <main className="mx-auto max-w-3xl px-6 py-10">
        <p className="text-ink/70">You can only edit your own stories.</p>
        <Link
          href="/write"
          className="mt-4 inline-block text-brand hover:underline"
        >
          Back to your stories
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-3xl px-6 py-10">
      <Link href="/write" className="text-sm text-ink/60 hover:text-brand">
        ← Your stories
      </Link>

      <div className="mt-4 flex items-center justify-between">
        <h1 className="font-serif text-3xl text-ink">Edit story</h1>
        {story.status !== "draft" && (
          <Link
            href={`/story/${story.slug}`}
            className="rounded-lg border border-line px-3 py-1.5 text-sm text-ink hover:bg-sand"
          >
            View public page
          </Link>
        )}
      </div>

      <div className="mt-6">
        <StoryForm
          key={story._id}
          story={story}
          onSubmit={handleSave}
          submitLabel="Save changes"
        />
        {saved && <p className="mt-3 text-sm text-green-700">Changes saved.</p>}
      </div>

      <div className="mt-12 flex items-center justify-between border-b border-line pb-2">
        <h2 className="font-serif text-2xl text-ink">Chapters</h2>
        <Link
          href={`/write/${story.slug}/chapter/new`}
          className="rounded-lg bg-brand px-4 py-2 text-sm text-white hover:opacity-90"
        >
          Add chapter
        </Link>
      </div>

      {chapters.length === 0 ? (
        <p className="mt-4 text-ink/60">No chapters yet. Add your first one.</p>
      ) : (
        <ul>
          {chapters.map((chapter) => (
            <li
              key={chapter._id}
              className="flex items-center justify-between gap-4 border-b border-line py-3"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="truncate text-ink">{chapter.title}</span>
                <span
                  className={`shrink-0 rounded-full px-2 py-1 text-xs capitalize ${chapterStatusStyles[chapter.status]}`}
                >
                  {chapter.status}
                </span>
              </div>
              <Link
                href={`/write/${story.slug}/chapter/${chapter._id}`}
                className="shrink-0 rounded-lg border border-line px-3 py-1.5 text-sm text-ink hover:bg-sand"
              >
                Edit
              </Link>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-16 rounded-xl border border-red-200 p-5">
        <h2 className="font-medium text-red-800">Danger zone</h2>
        <p className="mt-1 text-sm text-ink/70">
          Deleting a story also deletes every chapter in it.
        </p>
        {deleteError && (
          <p className="mt-2 text-sm text-red-700">{deleteError}</p>
        )}
        <button
          type="button"
          onClick={handleDelete}
          className="mt-3 rounded-lg border border-red-300 px-4 py-2 text-sm text-red-700 hover:bg-red-50"
        >
          Delete story
        </button>
      </div>
    </main>
  );
}

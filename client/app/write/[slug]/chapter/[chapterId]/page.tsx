"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/context/authContext";
import { api } from "@/lib/api";
import ChapterEditor from "@/components/ChapterEditor";
import type {
  ChapterInput,
  ChapterWithContent,
  StoryDetail,
} from "@/lib/types";

export default function NewChapterPage() {
  const { slug, chapterId } = useParams<{ slug: string; chapterId: string }>();
  const { user, loading } = useAuth();
  const router = useRouter();

  const [chapter, setChapter] = useState<ChapterWithContent | null>(null);
  const [story, setStory] = useState<StoryDetail | null>(null);
  const [fetching, setFetching] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [loading, user, router]);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    api<StoryDetail>(`/story/${slug}`).then(async (s) => {
      const c = await api<ChapterWithContent>(`/chapter/${chapterId}`);
      if (cancelled) return;
      if (c.storyId !== s._id) throw new Error("Chapter not found");
      setStory(s);
      setChapter(c);
    });
    return () => {
      cancelled = true;
    };
  }, [user, slug]);

  if (loading || !user) return null;

  const wrapper = "mx-auto max-w-3xl px-6 py-10";

  if (fetching)
    return <main className={`${wrapper} text-ink/60`}>Loading...</main>;

  if (loadError || !story) {
    return (
      <main className={wrapper}>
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
      <main className={wrapper}>
        <p className="text-ink/70">
          You can only add chapters to your own stories.
        </p>
      </main>
    );
  }

  const handleSave = async (data: ChapterInput) => {
    const updated = await api<ChapterWithContent>(`/chapter/${chapterId}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
    setChapter(updated);
    if (data.status === "published" && chapter?.status !== "published") {
      router.push(`/write/${slug}`); // first publish: back to the list
    }
  };

  return (
    <main className={wrapper}>
      <p className="text-sm text-ink/60">{story.title}</p>
      <h1 className="mb-6 font-serif text-3xl text-ink">New chapter</h1>
      <ChapterEditor backHref={`/write/${slug}`} onSave={handleSave} />
    </main>
  );
}

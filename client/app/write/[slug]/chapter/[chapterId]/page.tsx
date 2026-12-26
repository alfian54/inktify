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

export default function EditChapterPage() {
  const { slug, chapterId } = useParams<{ slug: string; chapterId: string }>();
  const { user, loading } = useAuth();
  const router = useRouter();

  const [chapter, setChapter] = useState<ChapterWithContent | null>(null);
  const [story, setStory] = useState<StoryDetail | null>(null);
  const [fetching, setFetching] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [loading, user, router]);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;

    api<StoryDetail>(`/story/${slug}`)
      .then(async (s) => {
        const c = await api<ChapterWithContent>(`/chapter/${chapterId}`);
        if (cancelled) return;
        if (c.storyId !== s._id) throw new Error("Chapter not found");
        setStory(s);
        setChapter(c);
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
  }, [user, slug, chapterId]);

  if (loading || !user) return null;

  const wrapper = "mx-auto max-w-3xl px-6 py-10";

  if (fetching)
    return <main className={`${wrapper} text-ink/60`}>Loading...</main>;

  if (loadError || !story || !chapter) {
    return (
      <main className={wrapper}>
        <p className="text-red-700">{loadError || "Chapter not found"}</p>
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
          You can only edit chapters of your own stories.
        </p>
      </main>
    );
  }

  const handleSave = async (data: ChapterInput) => {
    setSaved(false);
    const updated = await api<ChapterWithContent>(`/chapter/${chapterId}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
    const firstPublish =
      data.status === "published" && chapter.status !== "published";
    setChapter(updated);
    if (firstPublish) {
      router.push(`/write/${slug}`); // first publish: back to the chapter list
    } else {
      setSaved(true);
    }
  };

  return (
    <main className={wrapper}>
      <p className="text-sm text-ink/60">{story.title}</p>
      <h1 className="mb-6 font-serif text-3xl text-ink">Edit chapter</h1>
      {saved && <p className="mb-4 text-sm text-green-700">Changes saved.</p>}
      <ChapterEditor
        key={chapter._id}
        chapter={chapter}
        backHref={`/write/${slug}`}
        onSave={handleSave}
      />
    </main>
  );
}

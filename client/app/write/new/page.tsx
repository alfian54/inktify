"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/authContext";
import { api } from "@/lib/api";
import StoryForm from "@/components/StoryForm";
import type { StoryInput } from "@/lib/types";

export default function NewStoryPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [loading, user, router]);

  if (loading || !user) return null;

  const handleCreate = async (data: StoryInput) => {
    const created = await api<{ slug: string }>("/story", {
      method: "POST",
      body: JSON.stringify(data),
    });
    router.push(`/write/${created.slug}`);
  };

  return (
    <main className="mx-auto max-w-2xl px-6 py-10">
      <h1 className="font-serif text-3xl text-ink">New story</h1>
      <div className="mt-6">
        <StoryForm onSubmit={handleCreate} submitLabel="Create story" />
      </div>
    </main>
  );
}

"use client";

import { useState } from "react";
import Link from "next/link";
import { GENRES } from "@/lib/genres";
import type { StoryDetail, StoryInput } from "@/lib/types";

type Props = {
  story?: Pick<StoryDetail, "title" | "description" | "genre" | "status">;
  onSubmit: (data: StoryInput) => Promise<void>;
  submitLabel: string;
};

const STATUSES: { value: StoryInput["status"]; label: string }[] = [
  { value: "draft", label: "Draft (only you can see it)" },
  { value: "ongoing", label: "Ongoing" },
  { value: "completed", label: "Completed" },
];

const inputClass =
  "w-full rounded-lg border border-line bg-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-accent";

export default function StoryForm({ story, onSubmit, submitLabel }: Props) {
  const [title, setTitle] = useState(story?.title ?? "");
  const [description, setDescription] = useState(story?.description ?? "");
  const [genre, setGenre] = useState(story?.genre ?? "");
  const [status, setStatus] = useState<StoryInput["status"]>(
    story?.status ?? "draft",
  );
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await onSubmit({ title, description, genre, status });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-5 rounded-xl border border-line bg-white p-8"
    >
      <div>
        <label
          htmlFor="title"
          className="mb-1 block text-sm font-medium text-ink"
        >
          Title
        </label>
        <input
          id="title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={200}
          required
          className={inputClass}
        />
      </div>

      <div>
        <label
          htmlFor="description"
          className="mb-1 block text-sm font-medium text-ink"
        >
          Description
        </label>
        <textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          maxLength={500}
          rows={4}
          className={inputClass}
        />
        <p className="mt-1 text-right text-xs text-ink/50">
          {description.length}/500
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="genre"
            className="mb-1 block text-sm font-medium text-ink"
          >
            Genre
          </label>
          <select
            id="genre"
            value={genre}
            onChange={(e) => setGenre(e.target.value)}
            className={inputClass}
          >
            <option value="">No genre</option>
            {GENRES.map((g) => (
              <option key={g.value} value={g.value}>
                {g.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="status"
            className="mb-1 block text-sm font-medium text-ink"
          >
            Status
          </label>
          <select
            id="status"
            value={status}
            onChange={(e) => setStatus(e.target.value as StoryInput["status"])}
            className={inputClass}
          >
            {STATUSES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && <p className="text-sm text-red-700">{error}</p>}

      <div className="flex items-center gap-4">
        <button
          type="submit"
          disabled={submitting}
          className="rounded-lg bg-brand px-5 py-2 text-white hover:opacity-90 disabled:opacity-50"
        >
          {submitting ? "Saving..." : submitLabel}
        </button>
        <Link href="/write" className="text-sm text-ink/70 hover:text-brand">
          Cancel
        </Link>
      </div>
    </form>
  );
}

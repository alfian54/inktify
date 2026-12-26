"use client";

import { useState } from "react";
import Link from "next/link";
import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import type { Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { chapterStatusStyles } from "@/lib/styles";
import type { Chapter, ChapterInput } from "@/lib/types";

// Only enable what the server-side sanitizer allows (p, br, strong, em, s, h2, blockquote, hr)
const extensions = [
  StarterKit.configure({
    heading: { levels: [2] },
    bulletList: false,
    orderedList: false,
    listItem: false,
    listKeymap: false,
    code: false,
    codeBlock: false,
    underline: false,
    link: false,
  }),
];

const countWords = (text: string) =>
  text.trim().split(/\s+/).filter(Boolean).length;

function ToolbarButton({
  label,
  active,
  onClick,
  children,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      onClick={onClick}
      className={`rounded px-3 py-1.5 text-sm ${
        active ? "bg-sand font-semibold text-brand" : "text-ink hover:bg-sand"
      }`}
    >
      {children}
    </button>
  );
}

function Toolbar({ editor }: { editor: Editor }) {
  const state = useEditorState({
    editor,
    selector: ({ editor }) => ({
      bold: editor.isActive("bold"),
      italic: editor.isActive("italic"),
      strike: editor.isActive("strike"),
      heading: editor.isActive("heading", { level: 2 }),
      quote: editor.isActive("blockquote"),
    }),
  });

  const run = () => editor.chain().focus();

  return (
    <div className="flex flex-wrap items-center gap-1 border-b border-line px-3 py-2">
      <ToolbarButton
        label="Bold"
        active={state.bold}
        onClick={() => run().toggleBold().run()}
      >
        <span className="font-bold">B</span>
      </ToolbarButton>
      <ToolbarButton
        label="Italic"
        active={state.italic}
        onClick={() => run().toggleItalic().run()}
      >
        <span className="italic">I</span>
      </ToolbarButton>
      <ToolbarButton
        label="Strikethrough"
        active={state.strike}
        onClick={() => run().toggleStrike().run()}
      >
        <span className="line-through">S</span>
      </ToolbarButton>
      <span className="mx-1 h-5 w-px bg-line" />
      <ToolbarButton
        label="Heading"
        active={state.heading}
        onClick={() => run().toggleHeading({ level: 2 }).run()}
      >
        H
      </ToolbarButton>
      <ToolbarButton
        label="Quote"
        active={state.quote}
        onClick={() => run().toggleBlockquote().run()}
      >
        &ldquo;&rdquo;
      </ToolbarButton>
      <ToolbarButton
        label="Scene break"
        active={false}
        onClick={() => run().setHorizontalRule().run()}
      >
        &mdash;
      </ToolbarButton>
    </div>
  );
}

type Props = {
  chapter?: Pick<Chapter, "title" | "status"> & { content: string };
  backHref: string;
  onSave: (data: ChapterInput) => Promise<void>;
};

export default function ChapterEditor({ chapter, backHref, onSave }: Props) {
  const [title, setTitle] = useState(chapter?.title ?? "");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState<Chapter["status"] | null>(null);

  const editor = useEditor({
    extensions,
    content: chapter?.content ?? "",
    immediatelyRender: false, // avoids a hydration mismatch with Next's server rendering
    editorProps: {
      attributes: {
        // same classes as the reader page, so authors see what readers will see
        class:
          "chapter-content min-h-[400px] font-serif text-lg leading-8 text-ink focus:outline-none",
      },
    },
  });

  const stats = useEditorState({
    editor,
    selector: ({ editor }) => ({
      words: editor ? countWords(editor.getText()) : 0,
      empty: editor ? editor.isEmpty : true,
    }),
  });

  const isPublished = chapter?.status === "published";

  const save = async (status: Chapter["status"]) => {
    if (!editor) return;
    if (!title.trim()) return setError("Give your chapter a title.");
    if (editor.isEmpty) return setError("Write something before saving.");

    setError("");
    setSaving(status);
    try {
      await onSave({ title: title.trim(), content: editor.getHTML(), status });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSaving(null);
    }
  };

  const outlineBtn =
    "rounded-lg border border-line bg-white px-4 py-2 text-sm text-ink hover:bg-sand disabled:opacity-50";
  const primaryBtn =
    "rounded-lg bg-brand px-4 py-2 text-sm text-white hover:opacity-90 disabled:opacity-50";

  return (
    <div>
      <div className="flex items-center justify-between">
        <Link href={backHref} className="text-sm text-ink/60 hover:text-brand">
          ← Back to story
        </Link>
        <div className="flex items-center gap-3">
          {chapter && (
            <span
              className={`rounded-full px-2 py-1 text-xs capitalize ${chapterStatusStyles[chapter.status]}`}
            >
              {chapter.status}
            </span>
          )}
          <span className="text-sm text-ink/60">{stats?.words ?? 0} words</span>
        </div>
      </div>

      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        maxLength={200}
        placeholder="Chapter title"
        aria-label="Chapter title"
        className="mt-6 w-full border-b border-line bg-transparent pb-3 font-serif text-3xl text-ink placeholder:text-ink/30 focus:outline-none"
      />

      <div className="mt-6 rounded-xl border border-line bg-white">
        {editor && <Toolbar editor={editor} />}
        <div className="px-6 py-5">
          <EditorContent editor={editor} />
        </div>
      </div>

      {error && <p className="mt-4 text-sm text-red-700">{error}</p>}

      <div className="mt-6 flex items-center justify-end gap-3">
        {isPublished ? (
          <>
            <button
              type="button"
              onClick={() => save("draft")}
              disabled={saving !== null}
              className={outlineBtn}
            >
              {saving === "draft" ? "Saving..." : "Move to drafts"}
            </button>
            <button
              type="button"
              onClick={() => save("published")}
              disabled={saving !== null}
              className={primaryBtn}
            >
              {saving === "published" ? "Saving..." : "Save changes"}
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={() => save("draft")}
              disabled={saving !== null}
              className={outlineBtn}
            >
              {saving === "draft" ? "Saving..." : "Save draft"}
            </button>
            <button
              type="button"
              onClick={() => save("published")}
              disabled={saving !== null}
              className={primaryBtn}
            >
              {saving === "published" ? "Publishing..." : "Publish"}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

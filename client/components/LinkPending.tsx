"use client";

import { useLinkStatus } from "next/link";

export default function LinkPending({
  className = "",
}: {
  className?: string;
}) {
  const { pending } = useLinkStatus();

  return (
    <span
      aria-hidden
      className={`pointer-events-none absolute inset-0 flex items-center justify-center bg-white/70 transition-opacity duration-200 ${className} ${
        pending ? "opacity-100 delay-150" : "opacity-0"
      }`}
    >
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-brand border-t-transparent" />
    </span>
  );
}

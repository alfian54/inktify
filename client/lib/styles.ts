import type { Story } from "@/lib/types";

export const statusStyles: Record<Story["status"], string> = {
  ongoing: "bg-accent/25 text-brand",
  completed: "bg-green-50 text-green-700",
  draft: "bg-sand text-ink/70",
};

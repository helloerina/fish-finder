import { Bookmark, Compass, GraduationCap } from "lucide-react";

import { cn } from "@/lib/utils";

export type Tab = "explore" | "saved" | "learn";

const TABS = [
  { id: "saved", label: "Saved", icon: Bookmark },
  { id: "explore", label: "Explore", icon: Compass },
  { id: "learn", label: "Learn", icon: GraduationCap },
] as const;

export function TabBar({ value, onChange }: { value: Tab; onChange: (tab: Tab) => void }) {
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-20 flex border-t bg-background pb-[env(safe-area-inset-bottom)]">
      {TABS.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          type="button"
          onClick={() => onChange(id)}
          aria-current={value === id ? "page" : undefined}
          className={cn(
            "flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-xs",
            value === id ? "font-medium text-primary" : "text-muted-foreground",
          )}
        >
          <Icon className="size-5" aria-hidden />
          {label}
        </button>
      ))}
    </nav>
  );
}

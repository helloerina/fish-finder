import { ChevronLeft } from "lucide-react";

import { Button } from "@/components/ui/button";

/** Shared frame for a single guide: Back button and title. */
export function GuideShell({ title, onBack, children }: { title: string; onBack: () => void; children: React.ReactNode }) {
  return (
    <div>
      <Button variant="ghost" className="-ml-3" onClick={onBack}>
        <ChevronLeft /> Back
      </Button>
      <h1 className="mt-1 text-2xl font-semibold">{title}</h1>
      <div className="mt-4 space-y-4">{children}</div>
    </div>
  );
}

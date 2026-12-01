import { ExternalLink } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { FISH_ON_LINE_URL } from "@/features/spot/info";
import { GuideShell } from "./GuideShell";

const LINKS = [
  { label: "Get a fishing licence", href: "https://www.ontario.ca/fishing" },
  { label: "Ontario Fishing Regulations", href: "https://www.ontario.ca/FishingRegulations" },
  { label: "Check a lake on Fish ON-Line", href: FISH_ON_LINE_URL },
  { label: "Learn to Fish program", href: "https://www.ontario.ca/page/learn-fish-digital" },
  { label: "Free fishing days", href: "https://www.ontario.ca/page/free-family-fishing" },
];

/** Rules change by zone and lake, so this guide links to the official sources instead of repeating them. */
export function RulesGuide({ onBack }: { onBack: () => void }) {
  return (
    <GuideShell title="Rules and licences" onBack={onBack}>
      <Card className="bg-muted p-4 text-sm shadow-none">
        Rules change by zone and by lake, so we link to the official sources instead of repeating them. Always check before you go.
      </Card>
      <div className="flex flex-col gap-2.5">
        {LINKS.map(({ label, href }) => (
          <Button key={label} asChild variant="outline" size="lg" className="justify-between">
            <a href={href} target="_blank" rel="noreferrer">
              {label} <ExternalLink />
            </a>
          </Button>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">Opens ontario.ca in your browser.</p>
    </GuideShell>
  );
}

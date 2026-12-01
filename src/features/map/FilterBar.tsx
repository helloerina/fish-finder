import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import type { SpotFilter } from "@/types";

interface FilterBarProps {
  value: SpotFilter;
  onChange: (value: SpotFilter) => void;
}

export function FilterBar({ value, onChange }: FilterBarProps) {
  return (
    <ToggleGroup
      type="single"
      variant="outline"
      spacing={2}
      value={value}
      // Radix sends "" when the active item is tapped again; keep the current choice instead.
      onValueChange={(next) => next && onChange(next as SpotFilter)}
      aria-label="Filter fishing spots"
      className="max-w-full overflow-x-auto"
    >
      <ToggleGroupItem value="all" className="min-h-11 bg-background data-[state=on]:bg-primary data-[state=on]:text-primary-foreground">All spots</ToggleGroupItem>
      <ToggleGroupItem value="shore" className="min-h-11 bg-background data-[state=on]:bg-primary data-[state=on]:text-primary-foreground">From shore</ToggleGroupItem>
      <ToggleGroupItem value="boat" className="min-h-11 bg-background data-[state=on]:bg-primary data-[state=on]:text-primary-foreground">Boat launch</ToggleGroupItem>
    </ToggleGroup>
  );
}

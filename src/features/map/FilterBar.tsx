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
      value={value}
      // Radix sends "" when the active item is tapped again; keep the current choice instead.
      onValueChange={(next) => next && onChange(next as SpotFilter)}
      aria-label="Filter fishing spots"
    >
      <ToggleGroupItem value="all">All spots</ToggleGroupItem>
      <ToggleGroupItem value="shore">From shore</ToggleGroupItem>
      <ToggleGroupItem value="boat">Boat launch</ToggleGroupItem>
    </ToggleGroup>
  );
}

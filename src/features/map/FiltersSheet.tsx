import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Drawer, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle } from "@/components/ui/drawer";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { NO_FILTER, type SpotFilter, type SpotKind } from "@/types";

interface FiltersSheetProps {
  open: boolean;
  value: SpotFilter;
  /** How many spots the current choices leave on the map. */
  resultCount: number;
  onChange: (value: SpotFilter) => void;
  onClose: () => void;
}

const FEATURES = [
  { key: "parking", label: "Has parking" },
  { key: "free", label: "Free to use" },
  { key: "accessible", label: "Wheelchair accessible" },
] as const;

const itemClass = "min-h-11 data-[state=on]:bg-primary data-[state=on]:text-primary-foreground";

export function FiltersSheet({ open, value, resultCount, onChange, onClose }: FiltersSheetProps) {
  return (
    <Drawer open={open} onOpenChange={(next) => !next && onClose()}>
      <DrawerContent>
        <DrawerHeader className="group-data-[vaul-drawer-direction=bottom]/drawer-content:text-left">
          <DrawerTitle>Filters</DrawerTitle>
          <DrawerDescription className="sr-only">Narrow down the fishing spots shown</DrawerDescription>
        </DrawerHeader>

        <div className="space-y-5 px-4">
          <section>
            <h3 className="mb-2 text-sm font-semibold">Where you'll fish from</h3>
            <ToggleGroup
              type="single"
              variant="outline"
              spacing={2}
              value={value.kind}
              // Radix sends "" when the active item is tapped again; keep the current choice instead.
              onValueChange={(kind) => kind && onChange({ ...value, kind: kind as SpotKind })}
              aria-label="Where you'll fish from"
            >
              <ToggleGroupItem value="all" className={itemClass}>Anywhere</ToggleGroupItem>
              <ToggleGroupItem value="shore" className={itemClass}>From shore</ToggleGroupItem>
              <ToggleGroupItem value="boat" className={itemClass}>Boat launch</ToggleGroupItem>
            </ToggleGroup>
          </section>

          <section>
            <h3 className="mb-1 text-sm font-semibold">Good to have</h3>
            {FEATURES.map(({ key, label }) => (
              <label key={key} className="flex min-h-11 items-center gap-3 text-sm">
                <Checkbox checked={value[key]} onCheckedChange={(checked) => onChange({ ...value, [key]: checked === true })} />
                {label}
              </label>
            ))}
            <p className="mt-1 text-xs text-muted-foreground">Spots with unknown details are hidden when you pick one of these.</p>
          </section>
        </div>

        <DrawerFooter className="flex-row gap-2 pb-[calc(env(safe-area-inset-bottom)+1rem)]">
          <Button variant="outline" size="lg" className="flex-1" onClick={() => onChange(NO_FILTER)}>Clear</Button>
          <Button size="lg" className="flex-1" onClick={onClose}>Show {resultCount.toLocaleString()} spots</Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}

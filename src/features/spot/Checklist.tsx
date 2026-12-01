import { Checkbox } from "@/components/ui/checkbox";

const ITEMS = [
  "Fishing licence (if you're 18–64)",
  "Rod, hooks and bait",
  "Sunscreen, hat and water",
  "Life jacket if you're near deep water",
  "Tell someone where you're going",
];

export function Checklist() {
  return (
    <ul>
      {ITEMS.map((item) => (
        <li key={item}>
          <label className="flex min-h-11 items-center gap-3 text-base">
            <Checkbox />
            {item}
          </label>
        </li>
      ))}
    </ul>
  );
}

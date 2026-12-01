export interface RecentSearch {
  kind: "fish" | "lake" | "place";
  label: string;
  /** Lake id (for lakes) or coordinates (for places). */
  lakeId?: string;
  center?: [number, number];
}

const KEY = "fish-finder:recent-searches:v1";
const MAX = 5;

export function loadRecent(): RecentSearch[] {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as RecentSearch[]) : [];
  } catch {
    return [];
  }
}

export function addRecent(item: RecentSearch): void {
  try {
    const rest = loadRecent().filter((r) => !(r.kind === item.kind && r.label === item.label));
    localStorage.setItem(KEY, JSON.stringify([item, ...rest].slice(0, MAX)));
  } catch {
    // Storage can be blocked; recent searches are a nicety.
  }
}

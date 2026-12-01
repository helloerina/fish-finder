# Fish Finder — Design System

This file is the source of truth for how Fish Finder looks and behaves. Read it before adding or changing any screen.
The look is intentionally stock shadcn/ui neutral until the visual direction is chosen. Because everything
reads from tokens, restyling later means editing one file: `src/styles/globals.css`.

## Product principles
1. **Beginner first.** Plain words, no jargon. If a term needs explaining, explain it where it appears.
2. **Made for touch.** Phone and iPad, held outdoors. Every tappable thing is at least 44 px tall.
3. **Honest data.** Say where information comes from and how old it is. Never imply more certainty than the data has.
4. **Kid and parent together.** Anything a kid sees should make sense to read aloud; anything a parent needs (rules, safety) is easy to find.
5. **Never colour alone.** Meaning always comes with a text label.

## Stack
React + TypeScript, Vite, Tailwind CSS v4, shadcn/ui (`radix-ui`, `vaul`), Mapbox GL JS, lucide icons.

## Design tokens
Defined in `src/styles/globals.css` as CSS variables and exposed to Tailwind (`bg-primary`, `text-muted-foreground`…).
The base is shadcn/ui's standard **neutral** theme, deliberately unstyled until the visual direction is chosen.
Never hard-code a colour or radius in a component; use a token.

| Group | Tokens | Used for |
|---|---|---|
| Surfaces | `background`, `card`, `popover`, `muted`, `secondary`, `accent` | Page, panels, subtle fills |
| Text | `foreground`, `muted-foreground` | Body text, secondary/help text |
| Action | `primary`, `destructive` | Main actions; destructive actions |
| Lines | `border`, `input`, `ring` | Dividers, form outlines, focus ring |
| Shape | `radius` | Corner roundness (sm/md/lg/xl derive from it) |

Map pin colours are still plain values in `src/features/map/MapView.tsx` (Mapbox can't read CSS variables). Update them when the palette changes.
Dark mode tokens are not defined yet.

**Type:** system font for now. Body text is `text-sm` (14 px) as in stock shadcn; don't go smaller than `text-xs` for notes.
**Spacing:** Tailwind's 4 px scale.

## Components
Official shadcn/ui components (`new-york-v4` style), copied from the shadcn-ui/ui GitHub repo into `src/components/ui/`.
We own the copies. **Do not restyle them per screen** — change tokens, or change the component once for everyone.

| Component | Use it for | Notes |
|---|---|---|
| `Button` | Actions | Variants: `default`, `secondary`, `outline`, `ghost`, `link`, `destructive` |
| `Badge` | Labels and statuses | Stock variants only |
| `ToggleGroup` / `Toggle` | Pick one option, e.g. map filter | Use `variant="outline"` |
| `Checkbox` | Checklists | Put it inside a `label` row at least 44 px tall |
| `Drawer` (vaul) | Details that slide up from the bottom | Used non-modal so the map stays usable behind it |
| `Card`, `Separator` | Grouped lists and dividers | |

**Deliberate deviations from stock shadcn** (all small, all noted in the component file):
1. `Button` default / lg / icon sizes are 44 / 48 / 44 px tall instead of 36 / 40 / 36, for touch.
3. Rows and filter chips use `min-h-11` so every tap target is at least 44 px.

To add another component, copy it from `apps/v4/registry/new-york-v4/ui/` in github.com/shadcn-ui/ui (the shadcn CLI can't reach its registry from our build environment), replace the `cn` import with `@/lib/utils`, and install any new dependency.

## Patterns
- **Bottom sheet for details.** Tapping a map pin opens a `Drawer`. One sheet at a time.
- **Fish lists** show names only (`FishList`), from `public/data/species.json`. The app answers "what fish are recorded near here?", not "can I eat it?". Copy always says *recorded* and notes the source samples fish for testing, so a lake may have other species.
- **Explore** is the first screen. A search bar on the map opens a full-screen search (`src/features/search/`): recent searches and "Near you" suggestions when empty, then fish, lakes and towns as you type (towns via the Mapbox geocoder). Choosing a fish shows only the lakes and nearby access points that record it, with a chip to clear it. A location button sits beside the search bar (and "Use my current location" is the first row in search). A Filters button (shore/boat, parking, free, wheelchair accessible) and a Map/List toggle sit under it; the list is sorted by distance (`src/features/explore/`).
- **Explore landing**: the map with three suggested spot cards at the bottom (the closest spots to the middle of the map that have fish recorded nearby; they update when the map stops moving, and are frozen while a spot is open). Zoomed out past zoom 8 the cards are replaced by "Zoom in to see spots near you". One card shows at a time; swipe sideways for the others. Each card has a photo placeholder, name, distance from the visitor (only when location is on), kind, fish chips and Free/Fee. Tapping one opens the spot sheet. There are no Mapbox zoom buttons.
- Spot sheet (map pin) and **Spot details** (list row, Saved spot, shared link) show the same content (`SpotContent.tsx`): name with a bookmark (tap to save, tap again to remove) and Share beside it, facts, Directions (draws the driving route on the map via Mapbox Directions, with an "Open in Google Maps" link), all fish, and a Fish ON-Line link when no fish data exists. The details screen adds Back at the top left. The sheet has no close button and no overlay, so the map can still be moved while it is open. Love is only on the Saved tab (swipe right).
- Three tabs, Explore in the middle: Saved, Explore, Learn . The Learn skill level is stored on the device (`fish-finder:experience:v1`, `src/lib/profile.ts`); recent searches are stored too (`fish-finder:recent-searches:v1`).
- **"Nearby fish" copy** must say the fish come from the closest tested waters, not the exact spot.
- **Data age note** appears on any access-point detail: the data was last verified in 2015.

## Code conventions
- Features are folders under `src/features/<name>/`; shared primitives under `src/components/ui/`; pure logic under `src/lib/`; shared types in `src/types.ts`.
- Components are small and do one job. Data fetching lives in `src/lib/data.ts`, not inside components.
- Import with the `@/` alias. Run `npm run typecheck` before committing.
- Commit messages: short, present tense, explain *why* when it isn't obvious.

## Accessibility checklist
- Touch targets ≥ 44 px
- Text contrast meets WCAG AA (re-check after the colour direction changes)
- Every icon-only button has a text alternative (`sr-only`)
- Drawers have a title and can be dismissed by dragging down or pressing Escape
- Status is never communicated by colour alone

## Open decisions
- Final colour palette, typography and illustration style (pixel-art direction)
- Better "what lives here" source (Ontario Fish ON-Line species observations)
- Fish profiles, pixel-art branding
- Whether Mapbox markers should read tokens directly instead of mirrored hex values
- **Saved**: Save and Love store spots on the device (`fish-finder:saved:v1`, `src/lib/saved.ts`). Tabs are All and Loved; rows are separate cards. Swipe right to love, swipe left to delete, tap to open the details screen.
- **Share**: the Share action opens the phone share sheet (or copies the link) with `https://fish-finder-phi.vercel.app/?spot=<id>`, which opens that spot's details.
- **Learn** (`src/features/learn/`): the first visit asks skill level (Never fished / A few times / Comfortable) with "Start learning" or Skip; the choice is stored on the device (`fish-finder:experience:v1`). The hub shows "Your level" with Change, one featured guide under "Start here" (first trip for beginners, knots for "a few times", rules for comfortable) and the other guides under "More guides". Guides: first-trip checklist (ticks stored on the device, extra steps for beginners), basic knots (clinch and palomar, illustration placeholder), and Rules and licences, which links to ontario.ca instead of repeating rules. "Choosing a spot" and "Fish you might catch" are on the wireframe hub but not built yet.

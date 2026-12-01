# Fish Finder — Design System

This file is the source of truth for how Fish Finder looks and behaves. Read it before adding or changing any screen.
Visual styling (colour, type, illustration) is **placeholder** until the visual direction is chosen. Because everything
reads from tokens, restyling later means editing one file: `src/styles/globals.css`.

## Product principles
1. **Beginner first.** Plain words, no jargon. If a term needs explaining, explain it where it appears.
2. **Made for touch.** Phone and iPad, held outdoors. Every tappable thing is at least 44 px tall.
3. **Honest data.** Say where information comes from and how old it is. Never imply more certainty than the data has.
4. **Kid and parent together.** Anything a kid sees should make sense to read aloud; anything a parent needs (rules, safety) is easy to find.
5. **Never colour alone.** Status colours always come with a text label.

## Stack
React + TypeScript, Vite, Tailwind CSS v4, shadcn/ui (Radix primitives), Mapbox GL JS, lucide icons.

## Design tokens
Defined in `src/styles/globals.css` as CSS variables and exposed to Tailwind (`bg-primary`, `text-muted-foreground`…).
Never hard-code a colour or radius in a component; use a token.

| Group | Tokens | Used for |
|---|---|---|
| Surfaces | `background`, `card`, `muted`, `border` | Page, panels, subtle fills, dividers |
| Text | `foreground`, `muted-foreground` | Body text, secondary/help text |
| Brand | `primary`, `accent` | Main actions and headings; the single highlighted action per screen |
| Status | `status-good`, `status-limited`, `status-rare`, `status-avoid` | Eating advice. Always pair with a label |
| Map | `marker-shore`, `marker-boat`, `marker-lake` | Map pins (mirrored in `features/map/MapView.tsx` until Mapbox reads CSS variables) |
| Shape | `radius` | Corner roundness (sm/md/lg/xl derive from it) |

**Type:** system font for now. Body 16 px minimum. Headings are bold and use `text-primary`.
**Spacing:** Tailwind's 4 px scale. Panels use `p-5`; list rows use `py-2.5`.

## Components
All live in `src/components/ui/` (shadcn style: copied into the repo, owned by us).

| Component | Use it for | Notes |
|---|---|---|
| `Button` | Actions | Variants: `default`, `accent` (one per screen), `outline`, `ghost`. Sizes: `default`, `lg`, `icon` — all ≥ 44 px |
| `Badge` | Labels and statuses | Variants: `default`, `outline`, `good`, `limited`, `rare`, `avoid` |
| `ToggleGroup` | Pick one option, e.g. map filter | Looks like chips; one is always on |
| `Checkbox` | Checklists | 24 px box inside a ≥ 44 px row |
| `Sheet` | Details that slide up from the bottom | No dark overlay; the map stays usable behind it |

To add another shadcn component, copy its source from ui.shadcn.com into `src/components/ui/` and keep it token-based.

## Patterns
- **Bottom sheet for details.** Tapping a map pin opens a `Sheet`. One sheet at a time.
- **Eating advice** is shown as `Badge` with the status variant and a plain label: *Eat freely*, *Some limits*, *Eat rarely*, *Do not eat*. Mapping lives in `src/lib/fish.ts`.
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
- Sheets have a title and are closable by the close button and the Escape key
- Status is never communicated by colour alone

## Open decisions
- Final colour palette, typography and illustration style (pixel-art direction)
- Onboarding flow (age, shore or boat) — next feature
- Whether Mapbox markers should read tokens directly instead of mirrored hex values

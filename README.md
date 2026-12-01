# 🐟 Fish Finder

A beginner-friendly map of places to fish in Ontario, built on open data.

**Data:** Fishing Access Points and the Guide to Eating Ontario Fish (2026 edition), both from the Ontario Data Catalogue under the Open Government Licence – Ontario. Maps by Mapbox.

## Run it locally
```bash
npm install
cp .env.example .env.local   # then paste your Mapbox public token
npm run dev
```

## Scripts
| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run typecheck` | Check types |
| `npm run build` | Typecheck and build for production |

## Project layout
```
src/
  components/ui/   shadcn/ui components (official copies)
  features/map/    Map, layers and filter bar
  features/spot/   Spot details sheet, fish list, checklist
  lib/             Data loading, geo and fish-advice logic
  styles/          Design tokens (globals.css)
public/data/       Prepared GeoJSON/JSON data
```

See [DESIGN.md](./DESIGN.md) for the design system.

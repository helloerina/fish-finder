# Fish Finder

A beginner-friendly map of places to fish in Ontario, built on open data (Fishing Access Points + Guide to Eating Ontario Fish, 2026 edition).

## Run it locally
1. `npm install`
2. Copy `.env.example` to `.env.local` and add your Mapbox public token
3. `npm run dev`

## Data
- `public/data/access.geojson` — Fishing Access Points (Ontario open data, last validated 2015)
- `public/data/spots.geojson` + `species.json` — Fish Guide locations and advisories (general population)

Contains information licensed under the Open Government Licence – Ontario.

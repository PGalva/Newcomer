# 0012. Real map with MapLibre GL JS and OpenFreeMap tiles

- **Status:** Accepted
- **Date:** 2026-12-23
- **Deciders:** Pedro Barbosa

## Context

The Figma meetups screen (`244:493`) uses a hand-drawn, stylised map of West Vancouver with three pins. The product goal is a "totally user friendly" app, and the back end (next phase) will store events with coordinates.

## Options considered

1. **Static SVG as in Figma** — pixel-faithful and dependency-free, but no zoom/pan and only works for one city.
2. **Leaflet + raster tiles** — simple, popular, light; raster images look soft on high-density phone screens and are hard to restyle to the Figma palette.
3. **MapLibre GL JS + vector tiles (OpenFreeMap) via `react-map-gl`** — WebGL rendering with smooth zoom/rotate on phones, vector tiles that can be recoloured with the design tokens, no API key, no cookies.
4. **Mapbox / Google Maps** — polished, but require keys and billing, and lock the project to a vendor.

## Decision

**Option 3**, chosen by Pedro for a real, user-friendly map ("totalmente user friendly"), keeping the back end in mind.

- `src/config/map.ts` holds the style URL and the Figma palette. Changing provider = one line.
- `src/screens/meetups/MeetupsMap.tsx` is the **only** file that imports MapLibre. The screen passes events and receives `onSelect`.
- Pins use the hosts' photos, as in Figma; coordinates are `[lng, lat]` in the event data, ready to come from the API.
- If WebGL or the tile server fails, the component shows the stylised Figma map with a message, and the list in the bottom sheet still works.
- The route is **lazy-loaded**: the ~270 KB (gzipped) map library downloads only when the screen opens.

## Consequences

- Good: zoom, pan and any city; the back end only needs to return coordinates.
- Good: provider and library are isolated; swapping either touches one or two files.
- Cost: a heavy dependency (mitigated by code splitting) and WebGL required (mitigated by the fallback).
- Risk: OpenFreeMap's public instance is provided as-is and may change; the config line is the exit.
- The recolouring matches provider layer ids loosely; a custom style JSON would be more precise later.

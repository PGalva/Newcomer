/*
 * Map provider config (ADR 0012). Switching provider = changing MAP_STYLE_URL.
 * OpenFreeMap: free, no API key, no cookies; provided as-is by its maintainers.
 */
export const MAP_STYLE_URL = 'https://tiles.openfreemap.org/styles/positron'

/** Figma map palette (244:496), applied over the provider style on load */
export const MAP_COLORS = {
  land: '#ECEAE5',
  park: '#D4E9CF',
  water: '#86CBEF',
  majorRoad: '#FFB07A',
  minorRoad: '#FFFFFF',
}

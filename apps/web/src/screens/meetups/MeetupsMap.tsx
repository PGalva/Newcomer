import 'maplibre-gl/dist/maplibre-gl.css'
import { setWorkerUrl } from 'maplibre-gl'
// `?url`: Vite copies the file to the build and gives us its final URL
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url'
import { useRef, useState } from 'react'
import { Map, Marker, type MapRef } from 'react-map-gl/maplibre'
import { MAP_COLORS, MAP_STYLE_URL } from '@/config/map'
import { cn } from '@/lib/utils'
import type { MeetupEvent } from '@/api/events'

/*
 * MapLibre draws tiles in a Web Worker (a separate JS file running in parallel).
 * With a bundler, MapLibre can't guess where that file ends up, so we tell it.
 * Without this line the map never loads ("Worker failed to load").
 */
setWorkerUrl(maplibreWorkerUrl)

/*
 * The ONLY file that knows about MapLibre (ADR 0012). The screen passes
 * events and gets a callback when a pin is tapped; if we change map library
 * or provider, nothing outside this file changes.
 */
type MeetupsMapProps = {
  center: [number, number]
  events: MeetupEvent[]
  selectedId: string | null
  onSelect: (id: string) => void
}

export function MeetupsMap({ center, events, selectedId, onSelect }: MeetupsMapProps) {
  // If WebGL or the style can't load, show the stylised Figma map instead of a blank area
  const [failed, setFailed] = useState(false)
  // MapLibre also reports small errors (a missing tile or icon). Those must
  // NOT replace a working map: we only fall back on fatal errors before 'load'.
  const loaded = useRef(false)

  // Frame all events inside the visible strip: the top controls cover ~250px
  // and the bottom sheet ~350px, so the padding keeps pins out from under them.
  const lngs = events.map((e) => e.coordinates[0])
  const lats = events.map((e) => e.coordinates[1])
  const viewState =
    events.length > 1
      ? {
          bounds: [
            [Math.min(...lngs), Math.min(...lats)],
            [Math.max(...lngs), Math.max(...lats)],
          ] as [[number, number], [number, number]],
          fitBoundsOptions: { padding: { top: 290, bottom: 380, left: 50, right: 50 }, maxZoom: 14 },
        }
      : { longitude: events[0]?.coordinates[0] ?? center[0], latitude: events[0]?.coordinates[1] ?? center[1], zoom: 13 }

  if (failed) {
    return (
      <div className="absolute inset-0 bg-[#eceae5]">
        {/* Starts under the top controls (~250px) and fills the rest of the screen */}
        <img src="/images/map-westvan-fallback.jpg" alt="" className="absolute inset-x-0 top-[250px] bottom-0 h-auto w-full object-cover object-top" />
        <p role="status" className="absolute inset-x-5 top-[262px] flex items-center justify-between gap-3 rounded-tile bg-surface/90 py-1 pr-1 pl-3 text-caption text-ink-secondary">
          The live map can't load right now. Meetups are listed below.
          <button type="button" onClick={() => setFailed(false)} className="min-h-10 shrink-0 cursor-pointer rounded-full px-3 text-label-s text-link">
            Try again
          </button>
        </p>
      </div>
    )
  }

  return (
    <div className="absolute inset-0" aria-label="Map of meetups" role="region">
      <Map
        initialViewState={viewState}
        mapStyle={MAP_STYLE_URL}
        attributionControl={{ compact: true }}
        style={{ width: '100%', height: '100%' }}
        onLoad={(e) => {
          loaded.current = true
          recolor(e.target)
        }}
        onError={(e) => {
          console.warn('[MeetupsMap]', e.error?.message)
          // Errors tied to a data source or a tile are partial: the rest of the map still works
          const partial = 'sourceId' in e || 'tile' in e
          if (!loaded.current && !partial) setFailed(true)
        }}
      >
        {events.map((ev) => {
          const selected = ev.id === selectedId
          return (
            <Marker key={ev.id} longitude={ev.coordinates[0]} latitude={ev.coordinates[1]} anchor="bottom">
              <button
                type="button"
                onClick={() => onSelect(ev.id)}
                aria-label={`${ev.title}, ${ev.when} at ${ev.place}`}
                aria-pressed={selected}
                className="flex cursor-pointer flex-col items-center"
              >
                {ev.hostAvatar ? (
                  <img
                    src={ev.hostAvatar}
                    alt=""
                    className={cn(
                      'rounded-[12px] border-[3px] border-orange object-cover transition-all',
                      selected ? 'size-[46px] rounded-[14px] shadow-[0_4px_10px_rgba(255,138,61,0.45)]' : 'size-10',
                    )}
                  />
                ) : (
                  // No host photo: the first letter of the meetup, on the same orange frame
                  <span
                    aria-hidden="true"
                    className={cn(
                      'grid place-items-center rounded-[12px] border-[3px] border-orange bg-peach text-label-s text-peach-ink transition-all',
                      selected ? 'size-[46px] rounded-[14px] shadow-[0_4px_10px_rgba(255,138,61,0.45)]' : 'size-10',
                    )}
                  >
                    {ev.title[0]}
                  </span>
                )}
                <svg viewBox="0 0 12 8" className="h-2 w-3 fill-orange" aria-hidden="true">
                  <path d="M0 0h12L6 8z" />
                </svg>
              </button>
            </Marker>
          )
        })}
      </Map>
    </div>
  )
}

/** Paints the provider's layers with the Figma palette. Layer ids vary by style, so match loosely. */
function recolor(map: ReturnType<MapRef['getMap']>) {
  for (const layer of map.getStyle().layers ?? []) {
    const id = layer.id.toLowerCase()
    try {
      if (layer.type === 'background') map.setPaintProperty(layer.id, 'background-color', MAP_COLORS.land)
      else if (layer.type === 'fill' && id.includes('water')) map.setPaintProperty(layer.id, 'fill-color', MAP_COLORS.water)
      else if (layer.type === 'fill' && /park|wood|grass|forest|landcover/.test(id)) map.setPaintProperty(layer.id, 'fill-color', MAP_COLORS.park)
      else if (layer.type === 'line' && /motorway|trunk|primary/.test(id) && !id.includes('casing')) map.setPaintProperty(layer.id, 'line-color', MAP_COLORS.majorRoad)
      else if (layer.type === 'line' && /secondary|tertiary|minor|street|residential/.test(id) && !id.includes('casing')) map.setPaintProperty(layer.id, 'line-color', MAP_COLORS.minorRoad)
    } catch {
      /* a layer that can't take this property: keep the provider's colour */
    }
  }
}

import 'maplibre-gl/dist/maplibre-gl.css'
import { useState } from 'react'
import { Map, Marker, type MapRef } from 'react-map-gl/maplibre'
import { MAP_COLORS, MAP_STYLE_URL } from '@/config/map'
import { cn } from '@/lib/utils'
import type { MeetupEvent } from '@/mocks/events'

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
  // If WebGL or the tile server is unavailable, show the stylised Figma map instead of a blank area
  const [failed, setFailed] = useState(false)

  if (failed) {
    return (
      <div className="absolute inset-0 bg-[#eceae5]">
        {/* Starts under the top controls (~250px) and fills the rest of the screen */}
        <img src="/images/map-westvan-fallback.jpg" alt="" className="absolute inset-x-0 top-[250px] bottom-0 h-auto w-full object-cover object-top" />
        <p role="status" className="absolute inset-x-5 top-[262px] rounded-tile bg-surface/90 px-3 py-2 text-caption text-ink-secondary">
          The live map can't load right now. Meetups are listed below.
        </p>
      </div>
    )
  }

  return (
    <div className="absolute inset-0" aria-label="Map of meetups" role="region">
      <Map
        initialViewState={{ longitude: center[0], latitude: center[1], zoom: 12.6 }}
        mapStyle={MAP_STYLE_URL}
        attributionControl={{ compact: true }}
        style={{ width: '100%', height: '100%' }}
        onLoad={(e) => recolor(e.target)}
        onError={() => setFailed(true)}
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
                <img
                  src={ev.hostAvatar}
                  alt=""
                  className={cn(
                    'rounded-[12px] border-[3px] border-orange object-cover transition-all',
                    selected ? 'size-[46px] rounded-[14px] shadow-[0_4px_10px_rgba(255,138,61,0.45)]' : 'size-10',
                  )}
                />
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

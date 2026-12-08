import { CircleMarker, MapContainer, Polygon, Polyline, TileLayer, Tooltip } from 'react-leaflet'
import { SECTOR_LAYERS } from '../data/sectors'
import type { LatLng, Sector, Tone } from '../lib/types'
import { TONE_HEX } from './tone'

const toLL = (p: LatLng): [number, number] => [p.lat, p.lng]

export interface MapMarker {
  id: string
  position: LatLng
  tone: Tone
  label: string
  onClick?: () => void
}

/**
 * Mapa base con las capas del sector (contorno, quebrada, ruta segura y punto de encuentro).
 * `height` es una clase de Tailwind (por ejemplo "h-72" o "h-full").
 */
export function MapView({
  sector,
  center,
  zoom = 16,
  markers = [],
  showRoute = false,
  you,
  height = 'h-72',
}: {
  sector?: Sector | null
  center?: LatLng
  zoom?: number
  markers?: MapMarker[]
  showRoute?: boolean
  /** Ubicación del usuario, si la compartió. */
  you?: LatLng | null
  height?: string
}) {
  const layers = sector ? SECTOR_LAYERS[sector.id] : undefined
  const c = center ?? (sector ? { lat: sector.center_lat, lng: sector.center_lng } : { lat: -0.215, lng: -78.494 })
  return (
    <div className={`overflow-hidden rounded-xl border border-line ${height}`}>
      <MapContainer center={[c.lat, c.lng]} zoom={zoom} scrollWheelZoom className="h-full w-full">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {layers && (
          <>
            <Polygon
              positions={layers.boundary.map(toLL)}
              pathOptions={{ color: '#14532d', weight: 1.5, fillOpacity: 0.04 }}
            />
            <Polyline
              positions={layers.ravine.map(toLL)}
              pathOptions={{ color: '#b45309', weight: 4, dashArray: '6 6' }}
            >
              <Tooltip>Quebrada</Tooltip>
            </Polyline>
            {showRoute && (
              <Polyline
                positions={layers.safeRoute.map(toLL)}
                pathOptions={{ color: '#16a34a', weight: 6 }}
              >
                <Tooltip>Ruta segura</Tooltip>
              </Polyline>
            )}
          </>
        )}
        {sector && (
          <CircleMarker
            center={[sector.meeting_point_lat, sector.meeting_point_lng]}
            radius={10}
            pathOptions={{ color: '#ffffff', weight: 3, fillColor: '#16a34a', fillOpacity: 1 }}
          >
            <Tooltip permanent={showRoute} direction="top">
              Punto de encuentro: {sector.meeting_point_name}
            </Tooltip>
          </CircleMarker>
        )}
        {you && (
          <CircleMarker
            center={[you.lat, you.lng]}
            radius={8}
            pathOptions={{ color: '#ffffff', weight: 3, fillColor: '#2563eb', fillOpacity: 1 }}
          >
            <Tooltip>Tú</Tooltip>
          </CircleMarker>
        )}
        {markers.map((m) => (
          <CircleMarker
            key={m.id}
            center={[m.position.lat, m.position.lng]}
            radius={11}
            pathOptions={{ color: '#ffffff', weight: 3, fillColor: TONE_HEX[m.tone], fillOpacity: 1 }}
            eventHandlers={m.onClick ? { click: m.onClick } : undefined}
          >
            <Tooltip>{m.label}</Tooltip>
          </CircleMarker>
        ))}
      </MapContainer>
    </div>
  )
}

import { CircleMarker, MapContainer, Polyline, TileLayer, Tooltip } from 'react-leaflet'
import { SECTOR_LAYERS } from '../../data/sectors'
import type { Sector } from '../../lib/types'
import { MapView } from '../../ui'

export function SectorMap({ sector, marker, route = false }: {
  sector: Sector
  marker?: { lat: number; lng: number; label: string }
  route?: boolean
}) {
  const path = route ? SECTOR_LAYERS[sector.id]?.safeRoute : undefined
  const positions = path?.map(({ lat, lng }): [number, number] => [lat, lng])
  return (
    <div className="citizen-map" aria-label={path ? 'Mapa del trazado de demostración' : 'Mapa de calles del sector'} role="region">
      {positions?.length ? (
        <MapContainer bounds={positions} boundsOptions={{ padding: [35, 42], maxZoom: 17 }}
          className="h-64" scrollWheelZoom={false}>
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' />
          <Polyline positions={positions}
            pathOptions={{ color: 'var(--color-brand-700)', weight: 4, dashArray: '7 8' }}>
            <Tooltip>Trazado aproximado de demostración</Tooltip>
          </Polyline>
          <CircleMarker center={[sector.meeting_point_lat, sector.meeting_point_lng]} radius={6}
            pathOptions={{ color: 'var(--color-brand-700)', fillColor: 'var(--color-brand-50)', fillOpacity: 1 }}>
            <Tooltip>Punto referencial de demostración</Tooltip>
          </CircleMarker>
        </MapContainer>
      ) : (
        <MapView center={{ lat: sector.center_lat, lng: sector.center_lng }} zoom={16}
          markers={marker ? [{ id: 'incident', position: marker, label: marker.label, tone: 'danger' }] : []}
          height="citizen-map-viewport" />
      )}
    </div>
  )
}

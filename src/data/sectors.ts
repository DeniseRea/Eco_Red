// Capas fijas de cada sector piloto. Coordenadas APROXIMADAS para el demo:
// se reemplazan con el levantamiento real validado por la directiva barrial y bomberos.
import type { LatLng } from '../lib/types'

export interface SectorLayers {
  /** Contorno aproximado del sector. */
  boundary: LatLng[]
  /** Eje de la quebrada o ladera de riesgo. */
  ravine: LatLng[]
  /** Ruta segura validada hasta el punto de encuentro (el último punto es el punto de encuentro). */
  safeRoute: LatLng[]
}

export const SECTOR_LAYERS: Record<string, SectorLayers> = {
  'la-vicentina': {
    boundary: [
      { lat: -0.2112, lng: -78.4985 },
      { lat: -0.2112, lng: -78.4900 },
      { lat: -0.2190, lng: -78.4895 },
      { lat: -0.2195, lng: -78.4980 },
    ],
    ravine: [
      { lat: -0.2120, lng: -78.4975 },
      { lat: -0.2135, lng: -78.4960 },
      { lat: -0.2148, lng: -78.4958 },
      { lat: -0.2165, lng: -78.4948 },
      { lat: -0.2182, lng: -78.4945 },
    ],
    safeRoute: [
      { lat: -0.2150, lng: -78.4940 },
      { lat: -0.2154, lng: -78.4934 },
      { lat: -0.2159, lng: -78.4930 },
      { lat: -0.2163, lng: -78.4925 },
    ],
  },
  itchimbia: {
    boundary: [
      { lat: -0.2170, lng: -78.5060 },
      { lat: -0.2170, lng: -78.4975 },
      { lat: -0.2240, lng: -78.4975 },
      { lat: -0.2240, lng: -78.5060 },
    ],
    ravine: [
      { lat: -0.2185, lng: -78.5000 },
      { lat: -0.2205, lng: -78.4995 },
      { lat: -0.2225, lng: -78.4990 },
    ],
    safeRoute: [
      { lat: -0.2205, lng: -78.5010 },
      { lat: -0.2200, lng: -78.5020 },
      { lat: -0.2196, lng: -78.5030 },
    ],
  },
}

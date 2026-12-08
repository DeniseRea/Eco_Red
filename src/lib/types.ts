// Tipos de dominio, estados, etiquetas y textos fijos. Fuente única: no duplicar en componentes.
// Espejo del esquema en supabase/migrations/20261208000000_init.sql.

export type Role = 'vecino' | 'brigadista' | 'operador'
export type RiskLevel = 'bajo' | 'medio' | 'alto'
export type ReportKind = 'humo' | 'incendio' | 'vegetacion'
export type Track = 'emergencia' | 'preventivo'
export type ReportStatus =
  | 'pendiente'
  | 'confirmado'
  | 'controlado'
  | 'descartado'
  | 'validado'
  | 'programado'
  | 'resuelto'
export type Severity = 'moderada' | 'alta'
export type SafetyStatus = 'a_salvo' | 'necesito_ayuda'
export type VisitStatus = 'en_camino' | 'atendido'
export type Unsubscribe = () => void

export interface LatLng {
  lat: number
  lng: number
}

export interface Sector {
  id: string
  name: string
  center_lat: number
  center_lng: number
  meeting_point_name: string
  meeting_point_lat: number
  meeting_point_lng: number
  risk_level: RiskLevel
  updated_at: string
}

export interface Profile {
  id: string
  display_name: string
  phone: string | null
  role: Role
  sector_id: string | null
  address_ref: string | null
  has_vulnerable: boolean
  vulnerable_note: string | null
  consent_at: string | null
  created_at: string
}

export interface ProfileInput {
  display_name: string
  phone?: string | null
  role: Exclude<Role, 'operador'>
  sector_id: string
  address_ref?: string | null
  has_vulnerable: boolean
  vulnerable_note?: string | null
  /** Obligatorio si has_vulnerable es true. */
  consent: boolean
}

export interface Report {
  id: string
  created_by: string
  sector_id: string
  kind: ReportKind
  track: Track
  status: ReportStatus
  lat: number | null
  lng: number | null
  address_ref: string | null
  description: string | null
  photo_path: string | null
  reviewed_by: string | null
  reviewed_at: string | null
  created_at: string
  updated_at: string
}

export interface NewReport {
  kind: ReportKind
  /** GPS o null si el usuario escribe una referencia. Debe haber uno de los dos. */
  location: LatLng | null
  address_ref?: string | null
  description?: string | null
  photo?: File | null
}

export interface Alert {
  id: string
  report_id: string
  sector_id: string
  severity: Severity
  message: string
  active: boolean
  created_by: string
  created_at: string
  closed_at: string | null
}

export interface SafetyCheck {
  alert_id: string
  user_id: string
  status: SafetyStatus
  updated_at: string
}

/** Hogar con persona vulnerable, visible para brigadistas durante una alerta activa. */
export type Household = Pick<
  Profile,
  'id' | 'display_name' | 'phone' | 'address_ref' | 'vulnerable_note' | 'sector_id'
>

export interface BrigadeVisit {
  alert_id: string
  household_id: string
  brigadista_id: string
  status: VisitStatus
  updated_at: string
}

// ---------------------------------------------------------------------------
// Etiquetas y reglas
// ---------------------------------------------------------------------------

export const ROLE_LABEL: Record<Role, string> = {
  vecino: 'Vecino',
  brigadista: 'Brigadista',
  operador: 'Operador',
}

export const KIND_LABEL: Record<ReportKind, string> = {
  humo: 'Humo',
  incendio: 'Incendio activo',
  vegetacion: 'Vegetación seca / basura',
}

export const TRACK_OF: Record<ReportKind, Track> = {
  humo: 'emergencia',
  incendio: 'emergencia',
  vegetacion: 'preventivo',
}

export const STATUS_LABEL: Record<ReportStatus, string> = {
  pendiente: 'Pendiente de revisión',
  confirmado: 'Confirmado',
  controlado: 'Controlado',
  descartado: 'Descartado',
  validado: 'Validado',
  programado: 'Programado para minga',
  resuelto: 'Resuelto',
}

/** Tono de color del sistema de diseño para cada estado (ver docs/DESIGN.md). */
export type Tone = 'danger' | 'warn' | 'ok' | 'info' | 'neutral'

export const STATUS_TONE: Record<ReportStatus, Tone> = {
  pendiente: 'warn',
  confirmado: 'danger',
  controlado: 'ok',
  descartado: 'neutral',
  validado: 'info',
  programado: 'info',
  resuelto: 'ok',
}

/** Transiciones válidas. Espejo del trigger reports_check_transition. */
export const NEXT_STATUS: Record<Track, Partial<Record<ReportStatus, ReportStatus[]>>> = {
  emergencia: {
    pendiente: ['confirmado', 'descartado'],
    confirmado: ['controlado'],
  },
  preventivo: {
    pendiente: ['validado', 'descartado'],
    validado: ['programado', 'resuelto'],
    programado: ['resuelto'],
  },
}

export const RISK_LABEL: Record<RiskLevel, string> = {
  bajo: 'Riesgo bajo',
  medio: 'Riesgo medio',
  alto: 'Riesgo alto',
}

export const RISK_TONE: Record<RiskLevel, Tone> = {
  bajo: 'ok',
  medio: 'warn',
  alto: 'danger',
}

export const SEVERITY_LABEL: Record<Severity, string> = {
  moderada: 'Moderada',
  alta: 'Alta',
}

export const SAFETY_LABEL: Record<SafetyStatus, string> = {
  a_salvo: 'Estoy a salvo',
  necesito_ayuda: 'Necesito ayuda',
}

export const VISIT_LABEL: Record<VisitStatus, string> = {
  en_camino: 'En camino',
  atendido: 'Atendido',
}

/** Protocolo de seguridad mostrado en la alerta (docs/DESIGN.md). */
export const SAFETY_PROTOCOL: readonly string[] = [
  'Cierra puertas y ventanas para que no entre el humo.',
  'Cúbrete nariz y boca con un paño húmedo o mascarilla.',
  'Toma tu mochila de emergencia y ayuda a quien tenga movilidad reducida.',
  'Ve al punto de encuentro por la ruta segura.',
]

export const EMERGENCY_PHONE = '911'
export const EMERGENCY_NOTICE = 'Si hay riesgo para tu vida, llama al 911 ahora.'

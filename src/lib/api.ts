// Única puerta de acceso a datos. Firmas acordadas en docs/PLAN.md, sección 6.
// Ningún componente importa `supabase`: si falta algo, se agrega aquí.
import type { RealtimePostgresChangesPayload } from '@supabase/supabase-js'
import { supabase } from './supabase'
import { formatCoords, formatDateTime } from './geo'
import {
  KIND_LABEL,
  type Alert,
  type BrigadeVisit,
  type Household,
  type NewReport,
  type Profile,
  type ProfileInput,
  type Report,
  type ReportStatus,
  type RiskLevel,
  type SafetyCheck,
  type SafetyStatus,
  type Sector,
  type Severity,
  type Track,
  type Unsubscribe,
  type VisitStatus,
} from './types'

const PHOTO_BUCKET = 'report-photos'

function must<T>(res: { data: T | null; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message)
  if (res.data === null) throw new Error('Sin datos')
  return res.data
}

function check(res: { error: { message: string } | null }): void {
  if (res.error) throw new Error(res.error.message)
}

async function currentUserId(): Promise<string> {
  const { data } = await supabase.auth.getSession()
  const id = data.session?.user.id
  if (!id) throw new Error('No hay sesión activa')
  return id
}

/** Suscripción genérica a cambios de una tabla. Devuelve la función para cancelarla. */
function subscribe<T extends Record<string, unknown>>(
  table: string,
  filter: string | undefined,
  onChange: (row: T) => void,
): Unsubscribe {
  const channel = supabase
    .channel(`${table}:${filter ?? 'all'}:${crypto.randomUUID()}`)
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table, ...(filter ? { filter } : {}) },
      (payload: RealtimePostgresChangesPayload<T>) => {
        if (payload.eventType !== 'DELETE') onChange(payload.new as T)
      },
    )
    .subscribe()
  return () => {
    void supabase.removeChannel(channel)
  }
}

// ---------------------------------------------------------------------------
// Sesión y perfil
// ---------------------------------------------------------------------------

/** Vecinos y brigadistas: crea una sesión anónima si no existe. */
export async function ensureAnonSession(): Promise<void> {
  const { data } = await supabase.auth.getSession()
  if (data.session) return
  check(await supabase.auth.signInAnonymously())
}

export async function signInOperator(email: string, password: string): Promise<void> {
  check(await supabase.auth.signInWithPassword({ email, password }))
}

export async function signOut(): Promise<void> {
  check(await supabase.auth.signOut())
}

export async function getMyProfile(): Promise<Profile | null> {
  const { data } = await supabase.auth.getSession()
  const id = data.session?.user.id
  if (!id) return null
  const res = await supabase.from('profiles').select('*').eq('id', id).maybeSingle()
  check(res)
  return (res.data as Profile | null) ?? null
}

export async function saveMyProfile(input: ProfileInput): Promise<Profile> {
  if (input.has_vulnerable && !input.consent) {
    throw new Error('Para registrar a una persona vulnerable necesitamos tu consentimiento')
  }
  const id = await currentUserId()
  const row = {
    id,
    display_name: input.display_name.trim(),
    phone: input.phone?.trim() || null,
    role: input.role,
    sector_id: input.sector_id,
    address_ref: input.address_ref?.trim() || null,
    has_vulnerable: input.has_vulnerable,
    vulnerable_note: input.has_vulnerable ? input.vulnerable_note?.trim() || null : null,
    consent_at: input.consent ? new Date().toISOString() : null,
  }
  return must(await supabase.from('profiles').upsert(row).select('*').single()) as Profile
}

// ---------------------------------------------------------------------------
// Sectores
// ---------------------------------------------------------------------------

export async function listSectors(): Promise<Sector[]> {
  return must(await supabase.from('sectors').select('*').order('name')) as Sector[]
}

export async function getSector(id: string): Promise<Sector> {
  return must(await supabase.from('sectors').select('*').eq('id', id).single()) as Sector
}

/** Operador. */
export async function setSectorRisk(id: string, level: RiskLevel): Promise<void> {
  check(
    await supabase
      .from('sectors')
      .update({ risk_level: level, updated_at: new Date().toISOString() })
      .eq('id', id),
  )
}

export function subscribeSector(id: string, onChange: (s: Sector) => void): Unsubscribe {
  return subscribe<Sector & Record<string, unknown>>('sectors', `id=eq.${id}`, onChange)
}

// ---------------------------------------------------------------------------
// Reportes
// ---------------------------------------------------------------------------

/** Crea el reporte y sube la foto si viene. El sector sale del perfil del usuario. */
export async function createReport(input: NewReport): Promise<Report> {
  if (!input.location && !input.address_ref?.trim()) {
    throw new Error('Indica tu ubicación o escribe una referencia')
  }
  const userId = await currentUserId()
  const id = crypto.randomUUID()
  let photo_path: string | null = null
  if (input.photo) {
    const ext = input.photo.name.split('.').pop()?.toLowerCase() || 'jpg'
    photo_path = `${userId}/${id}.${ext}`
    check(
      await supabase.storage
        .from(PHOTO_BUCKET)
        .upload(photo_path, input.photo, { contentType: input.photo.type || 'image/jpeg' }),
    )
  }
  const row = {
    id,
    kind: input.kind,
    lat: input.location?.lat ?? null,
    lng: input.location?.lng ?? null,
    address_ref: input.address_ref?.trim() || null,
    description: input.description?.trim() || null,
    photo_path,
  }
  return must(await supabase.from('reports').insert(row).select('*').single()) as Report
}

export async function listMyReports(): Promise<Report[]> {
  const userId = await currentUserId()
  return must(
    await supabase
      .from('reports')
      .select('*')
      .eq('created_by', userId)
      .order('created_at', { ascending: false }),
  ) as Report[]
}

export async function getReport(id: string): Promise<Report> {
  return must(await supabase.from('reports').select('*').eq('id', id).single()) as Report
}

/** Operador. Más recientes primero. */
export async function listReports(filter?: { track?: Track; status?: ReportStatus[] }): Promise<Report[]> {
  let q = supabase.from('reports').select('*').order('created_at', { ascending: false }).limit(200)
  if (filter?.track) q = q.eq('track', filter.track)
  if (filter?.status?.length) q = q.in('status', filter.status)
  return must(await q) as Report[]
}

/** Operador. La base rechaza transiciones no permitidas (ver NEXT_STATUS). */
export async function setReportStatus(id: string, status: ReportStatus): Promise<void> {
  check(await supabase.from('reports').update({ status }).eq('id', id))
}

export function photoUrl(path: string | null): string | null {
  if (!path) return null
  return supabase.storage.from(PHOTO_BUCKET).getPublicUrl(path).data.publicUrl
}

/** Operador: todos los reportes. Vecino: solo los que RLS le deja ver. */
export function subscribeReports(onChange: (r: Report) => void): Unsubscribe {
  return subscribe<Report & Record<string, unknown>>('reports', undefined, onChange)
}

// ---------------------------------------------------------------------------
// Alertas
// ---------------------------------------------------------------------------

/** Operador. Confirma el reporte y crea la alerta del sector en una sola transacción. */
export async function confirmAndAlert(
  reportId: string,
  input: { severity: Severity; message: string },
): Promise<Alert> {
  return must(
    await supabase.rpc('confirm_and_alert', {
      p_report_id: reportId,
      p_severity: input.severity,
      p_message: input.message,
    }),
  ) as Alert
}

/** Operador. Cierra la alerta y pasa el reporte a "controlado". */
export async function closeAlert(alertId: string): Promise<void> {
  check(await supabase.rpc('close_alert', { p_alert_id: alertId }))
}

export async function getAlert(id: string): Promise<Alert> {
  return must(await supabase.from('alerts').select('*').eq('id', id).single()) as Alert
}

export async function getActiveAlert(sectorId: string): Promise<Alert | null> {
  const res = await supabase
    .from('alerts')
    .select('*')
    .eq('sector_id', sectorId)
    .eq('active', true)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle()
  check(res)
  return (res.data as Alert | null) ?? null
}

/** Operador. */
export async function listActiveAlerts(): Promise<Alert[]> {
  return must(
    await supabase.from('alerts').select('*').eq('active', true).order('created_at', { ascending: false }),
  ) as Alert[]
}

/** Llega una alerta nueva o cambia (por ejemplo, se cierra: active = false). */
export function subscribeSectorAlerts(sectorId: string, onChange: (a: Alert) => void): Unsubscribe {
  return subscribe<Alert & Record<string, unknown>>('alerts', `sector_id=eq.${sectorId}`, onChange)
}

// ---------------------------------------------------------------------------
// Estoy a salvo
// ---------------------------------------------------------------------------

export async function markSafety(alertId: string, status: SafetyStatus): Promise<void> {
  const userId = await currentUserId()
  check(
    await supabase
      .from('safety_checks')
      .upsert({ alert_id: alertId, user_id: userId, status, updated_at: new Date().toISOString() }),
  )
}

/** Vecino: su propio registro. Operador: todos. */
export async function listSafetyChecks(alertId: string): Promise<SafetyCheck[]> {
  return must(await supabase.from('safety_checks').select('*').eq('alert_id', alertId)) as SafetyCheck[]
}

export function subscribeSafetyChecks(alertId: string, onChange: (s: SafetyCheck) => void): Unsubscribe {
  return subscribe<SafetyCheck & Record<string, unknown>>('safety_checks', `alert_id=eq.${alertId}`, onChange)
}

/** Operador. Vecinos y brigadistas registrados en el sector. */
export async function countSectorResidents(sectorId: string): Promise<number> {
  const res = await supabase
    .from('profiles')
    .select('id', { count: 'exact', head: true })
    .eq('sector_id', sectorId)
    .in('role', ['vecino', 'brigadista'])
  check(res)
  return res.count ?? 0
}

/** Operador. Vecinos y brigadistas del sector, para ver quién falta por reportarse. */
export async function listSectorResidents(sectorId: string): Promise<Profile[]> {
  return must(
    await supabase
      .from('profiles')
      .select('*')
      .eq('sector_id', sectorId)
      .in('role', ['vecino', 'brigadista'])
      .order('display_name'),
  ) as Profile[]
}

// ---------------------------------------------------------------------------
// Brigada
// ---------------------------------------------------------------------------

/** Brigadista (solo durante una alerta activa en su sector) y operador. */
export async function listVulnerableHouseholds(sectorId: string): Promise<Household[]> {
  return must(
    await supabase
      .from('profiles')
      .select('id, display_name, phone, address_ref, vulnerable_note, sector_id')
      .eq('sector_id', sectorId)
      .eq('has_vulnerable', true)
      .order('display_name'),
  ) as Household[]
}

export async function setBrigadeVisit(alertId: string, householdId: string, status: VisitStatus): Promise<void> {
  const userId = await currentUserId()
  check(
    await supabase.from('brigade_visits').upsert({
      alert_id: alertId,
      household_id: householdId,
      brigadista_id: userId,
      status,
      updated_at: new Date().toISOString(),
    }),
  )
}

export async function listBrigadeVisits(alertId: string): Promise<BrigadeVisit[]> {
  return must(await supabase.from('brigade_visits').select('*').eq('alert_id', alertId)) as BrigadeVisit[]
}

export function subscribeBrigadeVisits(alertId: string, onChange: (v: BrigadeVisit) => void): Unsubscribe {
  return subscribe<BrigadeVisit & Record<string, unknown>>('brigade_visits', `alert_id=eq.${alertId}`, onChange)
}

// ---------------------------------------------------------------------------
// Ficha 911
// ---------------------------------------------------------------------------

/** Texto listo para dictar o pegar al llamar al ECU 911. */
export function buildEcu911Sheet(report: Report, sector: Sector): string {
  const where =
    report.lat !== null && report.lng !== null
      ? `Coordenadas: ${formatCoords({ lat: report.lat, lng: report.lng })}`
      : 'Coordenadas: no disponibles'
  const lines = [
    'FICHA ECOFÉNIX RED PARA ECU 911',
    `Tipo: ${KIND_LABEL[report.kind]} (${report.status === 'pendiente' ? 'sin verificar todavía' : 'verificado por la comunidad'})`,
    `Sector: ${sector.name}, Quito`,
    where,
    report.address_ref ? `Referencia: ${report.address_ref}` : null,
    report.description ? `Detalle: ${report.description}` : null,
    `Hora del reporte: ${formatDateTime(report.created_at)}`,
    `Punto de encuentro de evacuación: ${sector.meeting_point_name} (${formatCoords({
      lat: sector.meeting_point_lat,
      lng: sector.meeting_point_lng,
    })})`,
    report.photo_path ? `Foto: ${photoUrl(report.photo_path)}` : null,
  ]
  return lines.filter(Boolean).join('\n')
}

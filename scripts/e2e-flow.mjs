import { createClient } from '@supabase/supabase-js'
// Prueba del circuito completo contra el Supabase LOCAL (npx supabase start).
// Uso: npm run test:flow
import { execSync } from 'node:child_process'
const env = Object.fromEntries(execSync('npx supabase status -o env').toString().split('\n').filter(l => l.includes('=')).map(l => { const i = l.indexOf('='); return [l.slice(0, i), l.slice(i + 1).replace(/^"|"$/g, '')] }))
const URL = env.API_URL, ANON = env.ANON_KEY, SERVICE = env.SERVICE_ROLE_KEY, DB = env.DB_URL
const OP_EMAIL = `op-${Date.now()}@demo.ec`
const mk = () => createClient(URL, ANON, { auth: { persistSession: false } })
const ok = (c, m) => { if (!c) { console.error('FAIL', m); process.exit(1) } console.log('ok', m) }
const must = (r, m) => { if (r.error) { console.error('FAIL', m, r.error); process.exit(1) } return r.data }
const admin = createClient(URL, SERVICE, { auth: { persistSession: false } })
must(await admin.auth.admin.createUser({ email: OP_EMAIL, password: 'demo1234', email_confirm: true }), 'create op')
execSync(`psql ${DB} -c "select public.promote_to_operator('${OP_EMAIL}','Operador')"`)
const op = mk(); must(await op.auth.signInWithPassword({ email: OP_EMAIL, password: 'demo1234' }), 'op login')
const vec = mk(); must(await vec.auth.signInAnonymously(), 'vec anon')
const vid = (await vec.auth.getSession()).data.session.user.id
must(await vec.from('profiles').upsert({ id: vid, display_name: 'Mateo', role: 'vecino', sector_id: 'la-vicentina', has_vulnerable: true, vulnerable_note: 'Madre', consent_at: new Date().toISOString(), address_ref: 'Casa 1' }), 'vec profile')
const bri = mk(); must(await bri.auth.signInAnonymously(), 'bri anon')
const bid = (await bri.auth.getSession()).data.session.user.id
must(await bri.from('profiles').upsert({ id: bid, display_name: 'Brig', role: 'brigadista', sector_id: 'la-vicentina', has_vulnerable: false }), 'bri profile')
await new Promise(r=>setTimeout(r,1500))
// realtime listeners
const got = { opReport: null, vecAlert: null, opSafety: null }
const wait = (ms) => new Promise(r => setTimeout(r, ms))
const sub = (client, table, filter, key) => new Promise(res => client.channel(key+Math.random()).on('postgres_changes', { event: '*', schema: 'public', table, ...(filter?{filter}:{}) }, p => { console.log('evt', key, p.eventType, p.new?.id ?? ''); got[key] = p.new }).subscribe((s,e) => { console.log(key, s, e?.message??''); if (s === 'SUBSCRIBED') res() }))
await sub(op, 'reports', null, 'opReport')
await sub(vec, 'alerts', 'sector_id=eq.la-vicentina', 'vecAlert')
// report with photo
const rid = crypto.randomUUID()
must(await vec.storage.from('report-photos').upload(`${vid}/${rid}.jpg`, new Blob([new Uint8Array([255,216,255])], { type: 'image/jpeg' }), { contentType: 'image/jpeg' }), 'photo upload')
must(await vec.from('reports').insert({ id: rid, kind: 'humo', lat: -0.215, lng: -78.494, photo_path: `${vid}/${rid}.jpg` }), 'insert report')
await wait(5000); ok(got.opReport?.id === rid, 'operator got report via realtime')
const pub = op.storage.from('report-photos').getPublicUrl(`${vid}/${rid}.jpg`).data.publicUrl
ok((await fetch(pub)).status === 200, 'photo public url')
const alert = must(await op.rpc('confirm_and_alert', { p_report_id: rid, p_severity: 'alta', p_message: 'Humo confirmado' }), 'confirm_and_alert')
await wait(5000); ok(got.vecAlert?.id === alert.id, 'vecino got alert via realtime')
await sub(op, 'safety_checks', `alert_id=eq.${alert.id}`, 'opSafety')
must(await vec.from('safety_checks').upsert({ alert_id: alert.id, user_id: vid, status: 'a_salvo' }), 'safe')
await wait(5000); ok(got.opSafety?.user_id === vid, 'operator got safety via realtime')
const hh = must(await bri.from('profiles').select('id, display_name').eq('sector_id','la-vicentina').eq('has_vulnerable', true), 'brig households')
ok(hh.some(h => h.id === vid), 'brigadista sees the vulnerable household')
must(await bri.from('brigade_visits').upsert({ alert_id: alert.id, household_id: vid, brigadista_id: bid, status: 'en_camino' }), 'visit')
must(await bri.from('brigade_visits').upsert({ alert_id: alert.id, household_id: vid, brigadista_id: bid, status: 'atendido' }), 'visit upsert')
const cnt = await op.from('profiles').select('id', { count: 'exact', head: true }).eq('sector_id','la-vicentina').in('role',['vecino','brigadista'])
ok(cnt.count >= 2, 'operator counts residents')
must(await op.rpc('close_alert', { p_alert_id: alert.id }), 'close')
await wait(5000); ok(got.vecAlert?.active === false, 'vecino got alert closed via realtime')
const rep = must(await vec.from('reports').select('status').eq('id', rid).single(), 'vec reads own')
ok(rep.status === 'controlado', 'report controlado')
const bad = await vec.rpc('confirm_and_alert', { p_report_id: rid, p_severity: 'alta', p_message: 'x' })
ok(!!bad.error, 'vecino cannot confirm')
must(await op.from('sectors').update({ risk_level: 'bajo' }).eq('id','la-vicentina'), 'risk')
console.log('ALL PASSED'); process.exit(0)

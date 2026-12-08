// Textos de EcoFénix Red: protocolos, alertas y microcopy.
// Destino sugerido en el repo: src/lib/content.ts (carpeta de Claude; la consumen consola y PWA).
// Versión legible: CONTENIDO.md (misma carpeta). Si cambias un texto aquí, cámbialo allá.
//
// Reglas (docs/DESIGN.md): español ecuatoriano, tuteo, frases cortas, una acción por pantalla.
// Placeholders con {llave}; usa fill() para reemplazarlos.
// La plataforma NO sustituye a Bomberos ni al ECU 911: ningún texto pide combatir el fuego.

import type {
  ReportKind,
  ReportStatus,
  RiskLevel,
  SafetyStatus,
  Severity,
  VisitStatus,
} from './types'

/** Reemplaza {llave} por su valor. Las llaves sin valor quedan tal cual. */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  )
}

// ---------------------------------------------------------------------------
// Contactos de emergencia (verificados en gob.ec/ecu-911, diciembre 2026)
// ---------------------------------------------------------------------------

export interface EmergencyContact {
  id: string
  name: string
  /** Número para tel: o null si no es una llamada. */
  phone: string | null
  description: string
  /** Texto del botón. */
  action: string
}

export const EMERGENCY_CONTACTS: readonly EmergencyContact[] = [
  {
    id: 'ecu911',
    name: 'ECU 911',
    phone: '911',
    description:
      'Línea única de emergencias de Ecuador: bomberos, ambulancia y policía. Gratis, las 24 horas, incluso sin saldo.',
    action: 'Llamar al 911',
  },
  {
    id: 'ecu911-app',
    name: 'App ECU 911',
    phone: null,
    description:
      'App oficial del ECU 911. Regístrate una vez antes de una emergencia. Mantén presionado el botón 911 por 3 segundos y el ECU 911 te devuelve la llamada.',
    action: 'Cómo usar la app',
  },
]

/** Qué decir al llamar al 911 (las preguntas que hace el operador del ECU 911). */
export const CALL_911_GUIDE = {
  title: 'Al llamar al 911, di:',
  steps: [
    'Qué pasa: "Hay un incendio de vegetación" o "Sale mucho humo".',
    'Dónde: barrio, calle y una referencia cercana (escuela, tienda, parque).',
    'Tu nombre y si hay personas en peligro.',
  ],
  after: 'No cuelgues hasta que te lo digan. Mantén el teléfono cerca: el ECU 911 puede devolverte la llamada.',
} as const

// ---------------------------------------------------------------------------
// Protocolos por tipo de reporte
// ---------------------------------------------------------------------------

export interface Protocol {
  title: string
  /** Una línea: qué hacer primero. */
  lead: string
  /** Pasos numerados, en orden. Máximo 5. */
  steps: readonly string[]
  /** Lo que nunca se debe hacer. */
  avoid: readonly string[]
  /** Cuándo llamar al 911 sin esperar la validación de la comunidad. */
  call911When: string
}

/** Qué hacer al VER algo (pantalla Reportar, después de enviar). */
export const REPORTER_PROTOCOL: Record<ReportKind, Protocol> = {
  humo: {
    title: 'Viste humo',
    lead: 'Aléjate del humo y reporta desde un lugar seguro.',
    steps: [
      'Aléjate del humo hacia el lado de donde viene el viento. Nunca ladera arriba.',
      'Toma una foto solo si puedes hacerlo sin acercarte.',
      'Envía el reporte con tu ubicación.',
      'Avisa a tu familia y ten lista tu mochila de emergencia.',
      'Mantén el teléfono cerca: la comunidad revisará tu reporte en minutos.',
    ],
    avoid: [
      'No te acerques a ver de dónde sale.',
      'No compartas fotos ni rumores en grupos de WhatsApp antes de la confirmación.',
    ],
    call911When: 'Si ves llamas, si el humo se acerca a casas o si alguien está en peligro, llama al 911 ahora.',
  },
  incendio: {
    title: 'Incendio activo',
    lead: 'Llama al 911 primero. Luego envía el reporte.',
    steps: [
      'Llama al 911 y di qué pasa, dónde y una referencia cercana.',
      'Aléjate del fuego hacia el lado de donde viene el viento, ladera abajo o hacia los lados.',
      'Envía el reporte con foto y ubicación para alertar a tus vecinos.',
      'Avisa a quien esté cerca, sobre todo a adultos mayores y niños.',
      'Ve al punto de encuentro si el fuego avanza hacia las casas.',
    ],
    avoid: [
      'No intentes apagar el fuego. Eso lo hacen los bomberos.',
      'No subas por la ladera: el fuego sube más rápido que una persona.',
      'No bloquees la calle con tu vehículo: deja paso a los bomberos.',
    ],
    call911When: 'Siempre. Un incendio activo se llama al 911 antes de reportarlo aquí.',
  },
  vegetacion: {
    title: 'Vegetación seca o basura',
    lead: 'No es una emergencia. Tu reporte ayuda a evitar un incendio.',
    steps: [
      'Toma una foto donde se vea la acumulación.',
      'Envía el reporte con tu ubicación o una referencia.',
      'La directiva lo revisará y puede programar una minga de limpieza.',
      'Te avisaremos el estado en "Mis reportes".',
    ],
    avoid: [
      'No quemes la basura ni la maleza: es la causa más común de incendios y está sancionada.',
      'No entres a la quebrada solo para sacar la basura.',
    ],
    call911When: 'Si la vegetación ya está humeando o hay fuego, cambia el tipo a "Incendio activo" y llama al 911.',
  },
}

/** Qué hacer al RECIBIR una alerta confirmada (pantalla Alerta). Depende de la severidad. */
export const ALERT_PROTOCOL: Record<Severity, Protocol> = {
  moderada: {
    title: 'Prepárate y quédate atento',
    lead: 'Hay un incendio cerca. Aún no hay que evacuar.',
    steps: [
      'Cierra puertas y ventanas para que no entre el humo.',
      'Cúbrete nariz y boca con un paño húmedo o mascarilla.',
      'Ten lista tu mochila de emergencia, documentos y medicinas.',
      'Ubica a las personas mayores, niños y mascotas de tu casa.',
      'Si te piden evacuar, ve al punto de encuentro por la ruta segura.',
    ],
    avoid: [
      'No salgas a mirar el incendio.',
      'No llames al 911 solo para preguntar: deja la línea libre para emergencias.',
    ],
    call911When: 'Si el fuego llega a tu casa o alguien tiene dificultad para respirar, llama al 911.',
  },
  alta: {
    title: 'Evacúa ahora',
    lead: 'El incendio amenaza tu sector. Sal con calma por la ruta segura.',
    steps: [
      'Cierra la llave del gas y desconecta la luz si puedes hacerlo rápido.',
      'Cúbrete nariz y boca con un paño húmedo o mascarilla.',
      'Toma tu mochila de emergencia y ayuda a quien tenga movilidad reducida.',
      'Ve al punto de encuentro por la ruta segura. Camina, no corras.',
      'Al llegar, marca "Estoy a salvo".',
    ],
    avoid: [
      'No regreses a buscar objetos.',
      'No tomes atajos por la quebrada.',
      'No intentes apagar el fuego.',
    ],
    call911When: 'Si no puedes salir o alguien está atrapado, llama al 911 y marca "Necesito ayuda".',
  },
}

/** Protocolo del brigadista durante una alerta (pantalla Brigada). */
export const BRIGADE_PROTOCOL: Protocol = {
  title: 'Tu tarea como brigadista',
  lead: 'Acompaña a los hogares vulnerables al punto de encuentro. No combatas el fuego.',
  steps: [
    'Ponte el chaleco y lleva tu mascarilla y silbato.',
    'Marca "En camino" en el hogar que vas a atender.',
    'Avisa a la familia, ayúdala a salir y llévala al punto de encuentro.',
    'Toca la puerta de los vecinos sin teléfono que encuentres en la ruta.',
    'Marca "Atendido" cuando la familia esté en el punto de encuentro.',
  ],
  avoid: [
    'No te acerques al fuego ni entres a una casa con humo.',
    'No vayas solo si puedes ir en pareja.',
  ],
  call911When: 'Si alguien está herido, atrapado o no puede respirar, llama al 911 y avisa a la consola.',
}

/** Cuando el vecino marca "Necesito ayuda". */
export const NEED_HELP_GUIDANCE = {
  title: 'Pediste ayuda',
  body: 'La brigada y la consola ya saben que necesitas ayuda.',
  steps: [
    'Quédate en un cuarto con la puerta cerrada y lejos del humo.',
    'Ponte un paño húmedo en nariz y boca. Agáchate si hay humo: el aire limpio está abajo.',
    'Si el fuego o el humo entran, llama al 911.',
  ],
} as const

/** Después de que la alerta se cierra (incendio controlado). */
export const AFTER_ALERT_GUIDANCE = {
  title: 'Antes de volver a casa',
  steps: [
    'Espera a que la brigada o los bomberos digan que es seguro regresar.',
    'Al entrar, revisa si hay olor a gas antes de encender luces.',
    'Ventila tu casa cuando ya no haya humo afuera.',
    'Si tienes tos, ardor en los ojos o te falta el aire, busca atención médica.',
  ],
} as const

// ---------------------------------------------------------------------------
// Mensajes de alerta (alerts.message). La consola propone uno y el operador lo edita.
// Máximo 160 caracteres para que también sirvan como SMS en el futuro.
// ---------------------------------------------------------------------------

export const ALERT_MESSAGE_MAX = 160

type AlertKind = Exclude<ReportKind, 'vegetacion'>

/** Plantilla por tipo y severidad. Llaves: {sector}, {punto}. */
export const ALERT_MESSAGE_TEMPLATE: Record<AlertKind, Record<Severity, string>> = {
  humo: {
    moderada:
      'Humo confirmado cerca de {sector}. Cierra puertas y ventanas y ten lista tu mochila. Atento a nuevas indicaciones.',
    alta: 'Humo denso en {sector}. Evacúa por la ruta segura a {punto}. Ayuda a quien lo necesite.',
  },
  incendio: {
    moderada:
      'Incendio confirmado cerca de {sector}. Cierra puertas y ventanas y prepárate para evacuar a {punto}.',
    alta: 'Incendio en {sector}. Evacúa ahora por la ruta segura a {punto}. No regreses por tus cosas.',
  },
}

export function defaultAlertMessage(
  kind: AlertKind,
  severity: Severity,
  sectorName: string,
  meetingPointName: string,
): string {
  return fill(ALERT_MESSAGE_TEMPLATE[kind][severity], { sector: sectorName, punto: meetingPointName })
}

/** Título grande de la pantalla de alerta. Llave: {sector}. */
export const ALERT_TITLE: Record<AlertKind, string> = {
  humo: 'Humo confirmado en {sector}',
  incendio: 'Incendio confirmado en {sector}',
}

export const SEVERITY_HINT: Record<Severity, string> = {
  moderada: 'Prepárate. Aún no hay que evacuar.',
  alta: 'Evacúa ahora.',
}

/** Textos ligados a la alerta, fuera de la pantalla principal. */
export const ALERT_COPY = {
  banner: 'Alerta activa en tu sector. Toca para ver qué hacer.',
  confirmedAt: 'Confirmada a las {hora}',
  distance: 'A {distancia} de tu ubicación',
  distanceUnknown: 'Activa tu ubicación para ver la distancia',
  brigadeStatus: '{n} brigadistas en camino',
  routeTitle: 'Ruta segura al punto de encuentro',
  routeTo: 'Punto de encuentro: {punto}',
  openInMaps: 'Abrir en Google Maps',
  soundBlocked: 'Toca la pantalla para activar el sonido de alerta.',
  closedTitle: 'Incendio controlado',
  closedBody: 'La alerta en {sector} terminó. Sigue las indicaciones de la brigada antes de volver a casa.',
  safeDone: 'Marcaste que estás a salvo. Gracias.',
  safeUndo: 'Cambiar a "Necesito ayuda"',
  helpDone: 'Pediste ayuda. La brigada ya lo sabe.',
} as const

// ---------------------------------------------------------------------------
// Riesgo del día
// ---------------------------------------------------------------------------

export const RISK_MESSAGE: Record<RiskLevel, { title: string; body: string }> = {
  bajo: {
    title: 'Riesgo bajo',
    body: 'Buen día para reportar vegetación seca o basura en la quebrada.',
  },
  medio: {
    title: 'Riesgo medio',
    body: 'Hay viento o días secos. No quemes nada y revisa tu mochila de emergencia.',
  },
  alto: {
    title: 'Riesgo alto',
    body: 'Condiciones de incendio. No hagas fogatas ni quemas. Si ves humo, repórtalo ya.',
  },
}

// ---------------------------------------------------------------------------
// Estados del reporte: lo que el vecino lee en "Mis reportes"
// (la etiqueta corta sigue en STATUS_LABEL de types.ts)
// ---------------------------------------------------------------------------

export const STATUS_DESCRIPTION: Record<ReportStatus, string> = {
  pendiente: 'El equipo de monitoreo lo está revisando.',
  confirmado: 'Lo confirmamos y alertamos a tu sector.',
  controlado: 'La emergencia terminó.',
  descartado: 'Lo revisamos y no requiere acción. Gracias por reportar.',
  validado: 'Lo revisamos. Lo incluiremos en la próxima minga.',
  programado: 'Ya tiene fecha de minga de limpieza.',
  resuelto: 'El punto ya está limpio. Gracias por cuidar tu barrio.',
}

// ---------------------------------------------------------------------------
// Microcopy por pantalla
// ---------------------------------------------------------------------------

export const COPY = {
  common: {
    appName: 'EcoFénix Red',
    tagline: 'Tu barrio, alerta y a salvo',
    back: 'Volver',
    cancel: 'Cancelar',
    save: 'Guardar',
    retry: 'Reintentar',
    loading: 'Cargando…',
    offline: 'Sin conexión. Lo enviaremos cuando vuelva el internet.',
    genericError: 'Algo salió mal. Intenta de nuevo.',
    call911: 'Llamar al 911',
    emergencyNotice: 'Si hay riesgo para tu vida, llama al 911 ahora.',
    disclaimer:
      'EcoFénix Red avisa y organiza a la comunidad. No reemplaza al ECU 911 ni a los Bomberos.',
  },

  // /
  start: {
    title: 'EcoFénix Red',
    subtitle: 'Alerta temprana contra incendios para tu barrio.',
    citizen: 'Soy vecino o brigadista',
    operator: 'Soy operador',
  },

  // /app/registro
  register: {
    title: 'Únete a la red de tu barrio',
    intro: 'Así sabremos a quién avisar y a quién ayudar primero.',
    name: 'Tu nombre',
    namePlaceholder: 'Ej.: Mateo Andrade',
    phone: 'Teléfono (opcional)',
    phoneHint: 'Solo lo ve la brigada durante una emergencia.',
    sector: 'Tu sector',
    role: '¿Cómo participas?',
    roleVecino: 'Vecino: recibo alertas y reporto',
    roleBrigadista: 'Brigadista: además ayudo a evacuar a quien lo necesita',
    address: 'Referencia de tu casa',
    addressPlaceholder: 'Ej.: casa amarilla junto a la tienda, pasaje 3',
    vulnerable: 'En mi casa vive alguien que necesitaría ayuda para evacuar',
    vulnerableHint: 'Adulto mayor, persona con discapacidad, enfermedad o bebé.',
    vulnerableNote: '¿Qué ayuda necesitaría?',
    vulnerableNotePlaceholder: 'Ej.: mi mamá usa silla de ruedas',
    consent:
      'Acepto que la brigada de mi sector vea mi nombre, teléfono, referencia y esta nota solo durante una alerta, para ayudar a evacuar. Puedo borrarlo cuando quiera.',
    consentRequired: 'Para registrar a una persona vulnerable necesitamos tu consentimiento.',
    submit: 'Unirme',
    nameRequired: 'Escribe tu nombre.',
    sectorRequired: 'Elige tu sector.',
  },

  // /app
  home: {
    greeting: 'Hola, {nombre}',
    riskLabel: 'Riesgo de hoy en {sector}',
    report: 'Reportar',
    safeRoute: 'Ruta segura',
    myReports: 'Mis reportes',
    brigadeMode: 'Modo brigadista',
    noAlert: 'Sin alertas en tu sector.',
    meetingPoint: 'Punto de encuentro: {punto}',
  },

  // /app/reportar
  report: {
    title: '¿Qué ves?',
    kindHint: {
      humo: 'Columna de humo sin llamas a la vista',
      incendio: 'Llamas o fuego que avanza',
      vegetacion: 'Maleza seca, ramas o basura acumulada',
    } satisfies Record<ReportKind, string>,
    photo: 'Foto',
    photoAction: 'Tomar foto',
    photoHint: 'Sin acercarte. Una foto ayuda a confirmar más rápido.',
    photoChange: 'Cambiar foto',
    location: 'Ubicación',
    useGps: 'Usar mi ubicación',
    gpsLocating: 'Buscando tu ubicación…',
    gpsOk: 'Ubicación lista (± {metros} m)',
    gpsDenied: 'No pudimos usar tu ubicación. Escribe una referencia.',
    manualRef: 'Referencia del lugar',
    manualRefPlaceholder: 'Ej.: borde de la quebrada, detrás de la cancha',
    locationRequired: 'Usa tu ubicación o escribe una referencia.',
    description: 'Detalle (opcional)',
    descriptionPlaceholder: 'Ej.: humo blanco, el viento va hacia las casas',
    notice911: 'Ante una emergencia con riesgo para la vida, llama directamente al 911.',
    submit: 'Enviar reporte',
    sending: 'Enviando…',
    sentTitle: 'Reporte enviado',
    sentBody: 'Pendiente de revisión. Te avisaremos cuando lo revisen.',
    sentPreventive: 'Gracias. La directiva lo revisará para la próxima minga.',
    whatNow: 'Mientras tanto',
  },

  // /app/reportes
  myReports: {
    title: 'Mis reportes',
    empty: 'Aún no has enviado reportes.',
    emptyAction: 'Hacer un reporte',
    sentAt: 'Enviado el {fecha}',
  },

  // /app/alerta/:id
  alert: {
    protocolTitle: 'Qué hacer ahora',
    avoidTitle: 'No hagas esto',
    safe: 'Estoy a salvo',
    needHelp: 'Necesito ayuda',
    call911: 'Llamar al 911',
  },

  // /app/brigada
  brigade: {
    title: 'Modo brigadista',
    noAlert: 'No hay alerta activa. Revisa tu equipo y la ruta segura.',
    householdsTitle: 'Hogares que necesitan ayuda',
    householdsEmpty: 'No hay hogares vulnerables registrados en tu sector.',
    pending: 'Sin atender',
    call: 'Llamar',
    onTheWay: 'En camino',
    done: 'Atendido',
    takenBy: 'Lo atiende {nombre}',
    progress: '{atendidos} de {total} atendidos',
  },

  // /consola/login
  consoleLogin: {
    title: 'Centro de Monitoreo',
    email: 'Correo',
    password: 'Contraseña',
    submit: 'Entrar',
    error: 'Correo o contraseña incorrectos.',
    notOperator: 'Esta cuenta no es de operador.',
  },

  // /consola
  console: {
    nav: { monitor: 'Monitoreo', reports: 'Reportes', alerts: 'Alertas' },
    filterEmergency: 'Emergencia',
    filterPreventive: 'Preventivo',
    filterAll: 'Todos',
    inboxTitle: 'Bandeja',
    inboxEmpty: 'Sin reportes pendientes. Todo tranquilo.',
    newReport: 'Nuevo reporte de {tipo} en {sector}',
    riskTitle: 'Riesgo del día',
    riskSet: 'Riesgo actualizado a {nivel}. Los vecinos ya lo ven.',
    signOut: 'Salir',
  },

  // /consola/reportes/:id
  reportDetail: {
    title: 'Reporte de {tipo}',
    receivedAt: 'Recibido a las {hora} ({hace})',
    noPhoto: 'Sin foto',
    noLocation: 'Sin GPS. Referencia: {referencia}',
    verifyHint: 'Antes de alertar: revisa la foto, pide a un brigadista cercano que confirme o busca otros reportes en la zona.',
    confirmAndAlert: 'Confirmar y alertar al sector',
    severityLabel: 'Severidad',
    severityHelp: {
      moderada: 'Fuego o humo cerca, sin amenaza directa a casas. Los vecinos se preparan.',
      alta: 'El fuego amenaza casas o el humo es denso. Los vecinos evacúan.',
    } satisfies Record<Severity, string>,
    messageLabel: 'Mensaje para los vecinos',
    messageCounter: '{n} / 160',
    confirmDialogTitle: '¿Alertar a todo el sector {sector}?',
    confirmDialogBody: 'Todos los teléfonos del sector sonarán. Hazlo solo si verificaste el reporte.',
    confirmDialogYes: 'Sí, alertar',
    discard: 'Descartar',
    discardHint: 'Falsa alarma, duplicado o fuera del sector.',
    validate: 'Validar',
    schedule: 'Programar minga',
    resolve: 'Marcar como resuelto',
    sheetTitle: 'Ficha para el ECU 911',
    sheetCopy: 'Copiar ficha',
    sheetCopied: 'Ficha copiada',
    sheetCall: 'Llamar al 911',
  },

  // /consola/alertas y /consola/alertas/:id
  alertPanel: {
    listTitle: 'Alertas',
    active: 'Activas',
    recent: 'Recientes',
    empty: 'No hay alertas activas.',
    safe: 'A salvo',
    needHelp: 'Necesitan ayuda',
    missing: 'Faltan por responder',
    missingHint: 'Prioriza estos hogares para la brigada.',
    visitsTitle: 'Visitas de la brigada',
    close: 'Marcar como controlado',
    closeDialogTitle: '¿Cerrar la alerta?',
    closeDialogBody: 'Los vecinos verán que el incendio está controlado. Ciérrala solo cuando bomberos o la brigada lo confirmen.',
    closed: 'Alerta cerrada a las {hora}',
  },
} as const

export const SAFETY_DONE: Record<SafetyStatus, string> = {
  a_salvo: ALERT_COPY.safeDone,
  necesito_ayuda: ALERT_COPY.helpDone,
}

export const VISIT_HINT: Record<VisitStatus, string> = {
  en_camino: 'Vas hacia este hogar.',
  atendido: 'La familia está en el punto de encuentro.',
}

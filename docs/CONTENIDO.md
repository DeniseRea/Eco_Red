# EcoFénix Red: protocolos, alertas y textos de la app

Versión legible de `content.ts` (destino en el repo: `src/lib/content.ts`). Si cambias un texto, cámbialo en los dos archivos. Los textos entre llaves, como `{sector}`, se reemplazan en el código con `fill()`.

Criterio: la app avisa y organiza; nunca pide combatir el fuego (Documento Integral, sección 2). Frases cortas, tuteo, una acción por pantalla.

## 1. Contactos de emergencia

| Canal | Número | Para qué |
| --- | --- | --- |
| ECU 911 | 911 | Línea única de emergencias de Ecuador: bomberos, ambulancia y policía. Gratis, las 24 horas, incluso sin saldo. |
| App ECU 911 | App | App oficial del ECU 911. Regístrate una vez antes de una emergencia. Mantén presionado el botón 911 por 3 segundos y el ECU 911 te devuelve la llamada. |

Fuentes: [gob.ec, trámite de ECU 911](https://www.gob.ec/ecu-911/tramites/solicitud-atencion-emergencia-traves-diferentes-mecanismos-alerta) y [Extra, cómo alertar un incendio en Quito](https://www.extra.ec/noticia/quito/alertar-autoridades-incendio-quito-canales-emergencia-162585.html). El 911 es la única línea; la app no muestra otros números.

**Al llamar al 911, di:**

1. Qué pasa: "Hay un incendio de vegetación" o "Sale mucho humo".
2. Dónde: barrio, calle y una referencia cercana (escuela, tienda, parque).
3. Tu nombre y si hay personas en peligro.

No cuelgues hasta que te lo digan. Mantén el teléfono cerca: el ECU 911 puede devolverte la llamada.

## 2. Protocolos al ver algo (pantalla Reportar)

### Humo: Viste humo

**Aléjate del humo y reporta desde un lugar seguro.**

1. Aléjate del humo hacia el lado de donde viene el viento. Nunca ladera arriba.
2. Toma una foto solo si puedes hacerlo sin acercarte.
3. Envía el reporte con tu ubicación.
4. Avisa a tu familia y ten lista tu mochila de emergencia.
5. Mantén el teléfono cerca: la comunidad revisará tu reporte en minutos.

No hagas esto:

- No te acerques a ver de dónde sale.
- No compartas fotos ni rumores en grupos de WhatsApp antes de la confirmación.

**911:** Si ves llamas, si el humo se acerca a casas o si alguien está en peligro, llama al 911 ahora.

### Incendio activo

**Llama al 911 primero. Luego envía el reporte.**

1. Llama al 911 y di qué pasa, dónde y una referencia cercana.
2. Aléjate del fuego hacia el lado de donde viene el viento, ladera abajo o hacia los lados.
3. Envía el reporte con foto y ubicación para alertar a tus vecinos.
4. Avisa a quien esté cerca, sobre todo a adultos mayores y niños.
5. Ve al punto de encuentro si el fuego avanza hacia las casas.

No hagas esto:

- No intentes apagar el fuego. Eso lo hacen los bomberos.
- No subas por la ladera: el fuego sube más rápido que una persona.
- No bloquees la calle con tu vehículo: deja paso a los bomberos.

**911:** Siempre. Un incendio activo se llama al 911 antes de reportarlo aquí.

### Vegetación seca / basura: Vegetación seca o basura

**No es una emergencia. Tu reporte ayuda a evitar un incendio.**

1. Toma una foto donde se vea la acumulación.
2. Envía el reporte con tu ubicación o una referencia.
3. La directiva lo revisará y puede programar una minga de limpieza.
4. Te avisaremos el estado en "Mis reportes".

No hagas esto:

- No quemes la basura ni la maleza: es la causa más común de incendios y está sancionada.
- No entres a la quebrada solo para sacar la basura.

**911:** Si la vegetación ya está humeando o hay fuego, cambia el tipo a "Incendio activo" y llama al 911.

## 3. Protocolos al recibir una alerta (pantalla Alerta)

Se elige por la severidad que fija el operador. El protocolo fijo actual de `types.ts` (`SAFETY_PROTOCOL`) queda cubierto por estas dos versiones.

### Severidad moderada: Prepárate y quédate atento

**Hay un incendio cerca. Aún no hay que evacuar.**

1. Cierra puertas y ventanas para que no entre el humo.
2. Cúbrete nariz y boca con un paño húmedo o mascarilla.
3. Ten lista tu mochila de emergencia, documentos y medicinas.
4. Ubica a las personas mayores, niños y mascotas de tu casa.
5. Si te piden evacuar, ve al punto de encuentro por la ruta segura.

No hagas esto:

- No salgas a mirar el incendio.
- No llames al 911 solo para preguntar: deja la línea libre para emergencias.

**911:** Si el fuego llega a tu casa o alguien tiene dificultad para respirar, llama al 911.

### Severidad alta: Evacúa ahora

**El incendio amenaza tu sector. Sal con calma por la ruta segura.**

1. Cierra la llave del gas y desconecta la luz si puedes hacerlo rápido.
2. Cúbrete nariz y boca con un paño húmedo o mascarilla.
3. Toma tu mochila de emergencia y ayuda a quien tenga movilidad reducida.
4. Ve al punto de encuentro por la ruta segura. Camina, no corras.
5. Al llegar, marca "Estoy a salvo".

No hagas esto:

- No regreses a buscar objetos.
- No tomes atajos por la quebrada.
- No intentes apagar el fuego.

**911:** Si no puedes salir o alguien está atrapado, llama al 911 y marca "Necesito ayuda".

### Brigadista: Tu tarea como brigadista

**Acompaña a los hogares vulnerables al punto de encuentro. No combatas el fuego.**

1. Ponte el chaleco y lleva tu mascarilla y silbato.
2. Marca "En camino" en el hogar que vas a atender.
3. Avisa a la familia, ayúdala a salir y llévala al punto de encuentro.
4. Toca la puerta de los vecinos sin teléfono que encuentres en la ruta.
5. Marca "Atendido" cuando la familia esté en el punto de encuentro.

No hagas esto:

- No te acerques al fuego ni entres a una casa con humo.
- No vayas solo si puedes ir en pareja.

**911:** Si alguien está herido, atrapado o no puede respirar, llama al 911 y avisa a la consola.

### Pediste ayuda ("Necesito ayuda")

La brigada y la consola ya saben que necesitas ayuda.

1. Quédate en un cuarto con la puerta cerrada y lejos del humo.
2. Ponte un paño húmedo en nariz y boca. Agáchate si hay humo: el aire limpio está abajo.
3. Si el fuego o el humo entran, llama al 911.

### Antes de volver a casa (alerta cerrada)

1. Espera a que la brigada o los bomberos digan que es seguro regresar.
2. Al entrar, revisa si hay olor a gas antes de encender luces.
3. Ventila tu casa cuando ya no haya humo afuera.
4. Si tienes tos, ardor en los ojos o te falta el aire, busca atención médica.

## 4. Mensajes de alerta

La consola propone el mensaje con `defaultAlertMessage()` y el operador lo puede editar. Máximo 160 caracteres (listo para SMS en la fase 2).

| Tipo | Severidad | Título de la pantalla | Mensaje |
| --- | --- | --- | --- |
| Humo | Moderada | Humo confirmado en {sector} | Humo confirmado cerca de {sector}. Cierra puertas y ventanas y ten lista tu mochila. Atento a nuevas indicaciones. |
| Humo | Alta | Humo confirmado en {sector} | Humo denso en {sector}. Evacúa por la ruta segura a {punto}. Ayuda a quien lo necesite. |
| Incendio activo | Moderada | Incendio confirmado en {sector} | Incendio confirmado cerca de {sector}. Cierra puertas y ventanas y prepárate para evacuar a {punto}. |
| Incendio activo | Alta | Incendio confirmado en {sector} | Incendio en {sector}. Evacúa ahora por la ruta segura a {punto}. No regreses por tus cosas. |

Otros textos de alerta:

- `banner`: Alerta activa en tu sector. Toca para ver qué hacer.
- `confirmedAt`: Confirmada a las {hora}
- `distance`: A {distancia} de tu ubicación
- `distanceUnknown`: Activa tu ubicación para ver la distancia
- `brigadeStatus`: {n} brigadistas en camino
- `routeTitle`: Ruta segura al punto de encuentro
- `routeTo`: Punto de encuentro: {punto}
- `openInMaps`: Abrir en Google Maps
- `soundBlocked`: Toca la pantalla para activar el sonido de alerta.
- `closedTitle`: Incendio controlado
- `closedBody`: La alerta en {sector} terminó. Sigue las indicaciones de la brigada antes de volver a casa.
- `safeDone`: Marcaste que estás a salvo. Gracias.
- `safeUndo`: Cambiar a "Necesito ayuda"
- `helpDone`: Pediste ayuda. La brigada ya lo sabe.

## 5. Riesgo del día

| Nivel | Texto |
| --- | --- |
| Riesgo bajo | Buen día para reportar vegetación seca o basura en la quebrada. |
| Riesgo medio | Hay viento o días secos. No quemes nada y revisa tu mochila de emergencia. |
| Riesgo alto | Condiciones de incendio. No hagas fogatas ni quemas. Si ves humo, repórtalo ya. |

## 6. Estados en "Mis reportes"

| Estado | Etiqueta | Explicación para el vecino |
| --- | --- | --- |
| `pendiente` | Pendiente de revisión | El equipo de monitoreo lo está revisando. |
| `confirmado` | Confirmado | Lo confirmamos y alertamos a tu sector. |
| `controlado` | Controlado | La emergencia terminó. |
| `descartado` | Descartado | Lo revisamos y no requiere acción. Gracias por reportar. |
| `validado` | Validado | Lo revisamos. Lo incluiremos en la próxima minga. |
| `programado` | Programado para minga | Ya tiene fecha de minga de limpieza. |
| `resuelto` | Resuelto | El punto ya está limpio. Gracias por cuidar tu barrio. |

## 7. Textos por pantalla

### common

| Clave | Texto |
| --- | --- |
| `common.appName` | EcoFénix Red |
| `common.tagline` | Tu barrio, alerta y a salvo |
| `common.back` | Volver |
| `common.cancel` | Cancelar |
| `common.save` | Guardar |
| `common.retry` | Reintentar |
| `common.loading` | Cargando… |
| `common.offline` | Sin conexión. Lo enviaremos cuando vuelva el internet. |
| `common.genericError` | Algo salió mal. Intenta de nuevo. |
| `common.call911` | Llamar al 911 |
| `common.emergencyNotice` | Si hay riesgo para tu vida, llama al 911 ahora. |
| `common.disclaimer` | EcoFénix Red avisa y organiza a la comunidad. No reemplaza al ECU 911 ni a los Bomberos. |

### start

| Clave | Texto |
| --- | --- |
| `start.title` | EcoFénix Red |
| `start.subtitle` | Alerta temprana contra incendios para tu barrio. |
| `start.citizen` | Soy vecino o brigadista |
| `start.operator` | Soy operador |

### register

| Clave | Texto |
| --- | --- |
| `register.title` | Únete a la red de tu barrio |
| `register.intro` | Así sabremos a quién avisar y a quién ayudar primero. |
| `register.name` | Tu nombre |
| `register.namePlaceholder` | Ej.: Mateo Andrade |
| `register.phone` | Teléfono (opcional) |
| `register.phoneHint` | Solo lo ve la brigada durante una emergencia. |
| `register.sector` | Tu sector |
| `register.role` | ¿Cómo participas? |
| `register.roleVecino` | Vecino: recibo alertas y reporto |
| `register.roleBrigadista` | Brigadista: además ayudo a evacuar a quien lo necesita |
| `register.address` | Referencia de tu casa |
| `register.addressPlaceholder` | Ej.: casa amarilla junto a la tienda, pasaje 3 |
| `register.vulnerable` | En mi casa vive alguien que necesitaría ayuda para evacuar |
| `register.vulnerableHint` | Adulto mayor, persona con discapacidad, enfermedad o bebé. |
| `register.vulnerableNote` | ¿Qué ayuda necesitaría? |
| `register.vulnerableNotePlaceholder` | Ej.: mi mamá usa silla de ruedas |
| `register.consent` | Acepto que la brigada de mi sector vea mi nombre, teléfono, referencia y esta nota solo durante una alerta, para ayudar a evacuar. Puedo borrarlo cuando quiera. |
| `register.consentRequired` | Para registrar a una persona vulnerable necesitamos tu consentimiento. |
| `register.submit` | Unirme |
| `register.nameRequired` | Escribe tu nombre. |
| `register.sectorRequired` | Elige tu sector. |

### home

| Clave | Texto |
| --- | --- |
| `home.greeting` | Hola, {nombre} |
| `home.riskLabel` | Riesgo de hoy en {sector} |
| `home.report` | Reportar |
| `home.safeRoute` | Ruta segura |
| `home.myReports` | Mis reportes |
| `home.brigadeMode` | Modo brigadista |
| `home.noAlert` | Sin alertas en tu sector. |
| `home.meetingPoint` | Punto de encuentro: {punto} |

### report

| Clave | Texto |
| --- | --- |
| `report.title` | ¿Qué ves? |
| `report.kindHint.humo` | Columna de humo sin llamas a la vista |
| `report.kindHint.incendio` | Llamas o fuego que avanza |
| `report.kindHint.vegetacion` | Maleza seca, ramas o basura acumulada |
| `report.photo` | Foto |
| `report.photoAction` | Tomar foto |
| `report.photoHint` | Sin acercarte. Una foto ayuda a confirmar más rápido. |
| `report.photoChange` | Cambiar foto |
| `report.location` | Ubicación |
| `report.useGps` | Usar mi ubicación |
| `report.gpsLocating` | Buscando tu ubicación… |
| `report.gpsOk` | Ubicación lista (± {metros} m) |
| `report.gpsDenied` | No pudimos usar tu ubicación. Escribe una referencia. |
| `report.manualRef` | Referencia del lugar |
| `report.manualRefPlaceholder` | Ej.: borde de la quebrada, detrás de la cancha |
| `report.locationRequired` | Usa tu ubicación o escribe una referencia. |
| `report.description` | Detalle (opcional) |
| `report.descriptionPlaceholder` | Ej.: humo blanco, el viento va hacia las casas |
| `report.notice911` | Ante una emergencia con riesgo para la vida, llama directamente al 911. |
| `report.submit` | Enviar reporte |
| `report.sending` | Enviando… |
| `report.sentTitle` | Reporte enviado |
| `report.sentBody` | Pendiente de revisión. Te avisaremos cuando lo revisen. |
| `report.sentPreventive` | Gracias. La directiva lo revisará para la próxima minga. |
| `report.whatNow` | Mientras tanto |

### myReports

| Clave | Texto |
| --- | --- |
| `myReports.title` | Mis reportes |
| `myReports.empty` | Aún no has enviado reportes. |
| `myReports.emptyAction` | Hacer un reporte |
| `myReports.sentAt` | Enviado el {fecha} |

### alert

| Clave | Texto |
| --- | --- |
| `alert.protocolTitle` | Qué hacer ahora |
| `alert.avoidTitle` | No hagas esto |
| `alert.safe` | Estoy a salvo |
| `alert.needHelp` | Necesito ayuda |
| `alert.call911` | Llamar al 911 |

### brigade

| Clave | Texto |
| --- | --- |
| `brigade.title` | Modo brigadista |
| `brigade.noAlert` | No hay alerta activa. Revisa tu equipo y la ruta segura. |
| `brigade.householdsTitle` | Hogares que necesitan ayuda |
| `brigade.householdsEmpty` | No hay hogares vulnerables registrados en tu sector. |
| `brigade.pending` | Sin atender |
| `brigade.call` | Llamar |
| `brigade.onTheWay` | En camino |
| `brigade.done` | Atendido |
| `brigade.takenBy` | Lo atiende {nombre} |
| `brigade.progress` | {atendidos} de {total} atendidos |

### consoleLogin

| Clave | Texto |
| --- | --- |
| `consoleLogin.title` | Centro de Monitoreo |
| `consoleLogin.email` | Correo |
| `consoleLogin.password` | Contraseña |
| `consoleLogin.submit` | Entrar |
| `consoleLogin.error` | Correo o contraseña incorrectos. |
| `consoleLogin.notOperator` | Esta cuenta no es de operador. |

### console

| Clave | Texto |
| --- | --- |
| `console.nav.monitor` | Monitoreo |
| `console.nav.reports` | Reportes |
| `console.nav.alerts` | Alertas |
| `console.filterEmergency` | Emergencia |
| `console.filterPreventive` | Preventivo |
| `console.filterAll` | Todos |
| `console.inboxTitle` | Bandeja |
| `console.inboxEmpty` | Sin reportes pendientes. Todo tranquilo. |
| `console.newReport` | Nuevo reporte de {tipo} en {sector} |
| `console.riskTitle` | Riesgo del día |
| `console.riskSet` | Riesgo actualizado a {nivel}. Los vecinos ya lo ven. |
| `console.signOut` | Salir |

### reportDetail

| Clave | Texto |
| --- | --- |
| `reportDetail.title` | Reporte de {tipo} |
| `reportDetail.receivedAt` | Recibido a las {hora} ({hace}) |
| `reportDetail.noPhoto` | Sin foto |
| `reportDetail.noLocation` | Sin GPS. Referencia: {referencia} |
| `reportDetail.verifyHint` | Antes de alertar: revisa la foto, pide a un brigadista cercano que confirme o busca otros reportes en la zona. |
| `reportDetail.confirmAndAlert` | Confirmar y alertar al sector |
| `reportDetail.severityLabel` | Severidad |
| `reportDetail.severityHelp.moderada` | Fuego o humo cerca, sin amenaza directa a casas. Los vecinos se preparan. |
| `reportDetail.severityHelp.alta` | El fuego amenaza casas o el humo es denso. Los vecinos evacúan. |
| `reportDetail.messageLabel` | Mensaje para los vecinos |
| `reportDetail.messageCounter` | {n} / 160 |
| `reportDetail.confirmDialogTitle` | ¿Alertar a todo el sector {sector}? |
| `reportDetail.confirmDialogBody` | Todos los teléfonos del sector sonarán. Hazlo solo si verificaste el reporte. |
| `reportDetail.confirmDialogYes` | Sí, alertar |
| `reportDetail.discard` | Descartar |
| `reportDetail.discardHint` | Falsa alarma, duplicado o fuera del sector. |
| `reportDetail.validate` | Validar |
| `reportDetail.schedule` | Programar minga |
| `reportDetail.resolve` | Marcar como resuelto |
| `reportDetail.sheetTitle` | Ficha para el ECU 911 |
| `reportDetail.sheetCopy` | Copiar ficha |
| `reportDetail.sheetCopied` | Ficha copiada |
| `reportDetail.sheetCall` | Llamar al 911 |

### alertPanel

| Clave | Texto |
| --- | --- |
| `alertPanel.listTitle` | Alertas |
| `alertPanel.active` | Activas |
| `alertPanel.recent` | Recientes |
| `alertPanel.empty` | No hay alertas activas. |
| `alertPanel.safe` | A salvo |
| `alertPanel.needHelp` | Necesitan ayuda |
| `alertPanel.missing` | Faltan por responder |
| `alertPanel.missingHint` | Prioriza estos hogares para la brigada. |
| `alertPanel.visitsTitle` | Visitas de la brigada |
| `alertPanel.close` | Marcar como controlado |
| `alertPanel.closeDialogTitle` | ¿Cerrar la alerta? |
| `alertPanel.closeDialogBody` | Los vecinos verán que el incendio está controlado. Ciérrala solo cuando bomberos o la brigada lo confirmen. |
| `alertPanel.closed` | Alerta cerrada a las {hora} |


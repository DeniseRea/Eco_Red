# Demo grabada para el pitch de EcoFénix Red

**Duración objetivo: 6 minutos.** Grabación horizontal de pantalla, con la vista móvil de la app ciudadana y la consola de operación. El video sigue un solo reporte de humo en el sector piloto La Vicentina. El momento central es ver el cambio en las dos pantallas cuando la consola confirma la alerta y cuando el vecino responde.

## Guion

| Tiempo | Qué se ve | Qué contar |
| --- | --- | --- |
| 0:00–0:30 | Inicio ciudadano con La Vicentina, el riesgo del día y el mapa. | «Cuando alguien ve humo en el barrio, puede enviar un reporte desde el teléfono. La consola del sector recibe la información para revisarla». |
| 0:30–1:30 | Abrir «Hacer un reporte». Elegir «Humo», adjuntar una foto de prueba, añadir ubicación o referencia y enviar. Mostrar «Pendiente de revisión». | «El reporte llega con una foto y una ubicación. El vecino puede seguir su estado». |
| 1:30–2:45 | Pasar a la consola. Mostrar la llegada del mismo reporte, abrir el detalle y ejecutar «Confirmar y alertar al sector». | «El operador comprueba la información y decide si debe emitir una alerta al sector». |
| 2:45–3:45 | Volver a la app y mostrar la alerta recibida, el protocolo, el mapa y la acción «Llamar al 911». | «La alerta llega con las indicaciones de seguridad y permite responder desde el teléfono». La llamada se muestra en pantalla. |
| 3:45–4:45 | Pulsar «Estoy a salvo» y pasar a la consola para mostrar cómo se actualiza el estado del vecino. | «La consola recibe la confirmación y permite ver quién sigue pendiente de responder». |
| 4:45–5:30 | Pasar a una sesión de brigada, abrir un hogar de prueba y cambiar de «En camino» a «Atendido». | «La brigada puede coordinar el seguimiento de los hogares que autorizaron compartir sus datos». |
| 5:30–6:00 | Volver a la consola y marcar el incidente como controlado. Mostrar el cierre en la app. | «EcoFénix Red conecta el aviso vecinal, la confirmación del sector y el seguimiento de la respuesta». |

## Preparación y ensayo

- Usar un entorno local o de demostración aislado con cuentas de operador, vecino y brigadista. Preparar una foto, una ubicación y un hogar ficticios con consentimiento simulado. Rotular «Simulación» en la toma.
- Mantener la app ciudadana y la consola en sesiones de navegador separadas. Abrir la consola antes de enviar el reporte para grabar su llegada. Alternar entre vistas usando ventanas separadas y mostrar ambas en las dos transiciones principales.
- Ensayar primero las llegadas en tiempo real. El repositorio incluye `npm run test:flow` para Supabase local. Hacer además una pasada manual en el navegador con la app y la consola conectadas al mismo entorno. La revisión visual anterior usó respuestas simuladas.
- Mantener las indicaciones de emergencia tal como aparecen en la app. Si se abre el trazado de demostración, conservar visible su aviso de validación pendiente. La llamada al 911 queda como elemento de interfaz durante la grabación.
- Grabar en 1080p y comprobar la legibilidad de la vista móvil en la exportación. Cortar los tiempos de espera largos y conservar los instantes en que entran el reporte, la alerta y la confirmación.
- Si falla el ensayo de tiempo real, usar una toma marcada como simulación para mostrar ese tramo y describir lo que se ve con ese mismo alcance.

El recorrido parte del [guion funcional del MVP](PLAN.md#guion-del-demo-5-minutos-2-teléfonos--1-laptop) y del [diseño aprobado de la app ciudadana](DESIGN-APP-CIUDADANA.md).

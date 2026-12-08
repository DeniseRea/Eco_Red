# Diseño de la app ciudadana

Denise aprobó la iteración visual de Inicio, Reportar y Alerta como base para la app EcoFénix Red el 7 de diciembre de 2026. El diseño admite refinamientos posteriores.

- **Inicio.** La pantalla presenta el riesgo del día junto al mapa barrial. La ruta de demostración conserva el aviso de validación pendiente.
- **Reportar.** Las opciones usan botones de radio visibles. El formulario agrupa la ubicación, la referencia manual y la foto. «Hacer un reporte» y «Enviar reporte» se presentan solo con texto.
- **Alerta.** El rojo identifica la emergencia y la llamada al 911. El aviso, la respuesta y el protocolo tienen áreas propias. «Estoy a salvo» se presenta solo con texto.
- **Estilo común.** Azul profundo, superficies claras, iconos SVG locales en los controles que los requieren y foco visible al navegar con teclado. El pie fijo reserva su propio espacio.

La revisión con Playwright en Chrome cubrió 360, 390 y 1440 px. Usó teselas reales de OpenStreetMap y respuestas simuladas de Supabase. Las pruebas del flujo integrado con la consola y Supabase real quedan pendientes.

[Implementación revisada](https://github.com/DeniseRea/Eco_Red/commit/c86a39a13f8005dd28df47bba6e240c527639f6c)

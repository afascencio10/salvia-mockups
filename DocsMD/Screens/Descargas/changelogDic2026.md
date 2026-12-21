# Changelog — Descargas — diciembre 2026

## 2026-12-21 — Flujos lógicos, contrato de un descargable y tablas para construir el servidor

Se documenta la pantalla «Descargas» para que otra persona del equipo construya la funcionalidad a partir del prototipo, la especificación y los flujos. Lo central es **un solo flujo genérico para generar cualquier descargable** (E-16): crear el trabajo en la base, ponerlo en cola, escribir el CSV por lotes, medir el avance, avisar por correo y vencerlo. Cada descargable aporta solo dos funciones: la que trae los datos con los filtros aplicados y la que escribe esos datos en sus columnas.

### Archivos agregados

| Archivo | Qué es |
|---|---|
| `DocsMD/Screens/Descargas/descargas-index.md` | Entrada: navegación, resumen e inventario de eventos, rutas del servidor, mapa del prototipo al sistema real, elementos que existen solo en el prototipo y GAPS principales |
| `DocsMD/Screens/Descargas/Flujos/flow-E01…E06` | Pantalla «Descargas»: carga, elegir descargable, cambiar filtros o casillas, «Descargar» / «Descargar todo», cerrar la ventana de confirmación y confirmar |
| `DocsMD/Screens/Descargas/Flujos/flow-E07…E11` | Pantalla de progreso: carga con tres sub-flujos de consulta y de estados, temporizador del sondeo, «Actualizar ahora», visibilidad de la pestaña y «Descargar archivo» |
| `DocsMD/Screens/Descargas/Flujos/flow-E12…E13` | «Mis descargas»: carga y «Descargar» en una fila |
| `DocsMD/Screens/Descargas/Flujos/flow-E14…E15` | Servidor: catálogo y conteo |
| `DocsMD/Screens/Descargas/Flujos/flow-E16-…` | **Flujo principal.** Fase 1: validar, normalizar y crear el trabajo bajo bloqueo (máximo 3 en progreso). Fase 2: turno, corte de datos, escritura por lotes con las dos funciones del descargable, cierre del archivo, vencimiento y correo. Incluye el manejo de fallos y la limpieza |
| `DocsMD/Screens/Descargas/Flujos/flow-E17…E19` | Servidor: estado de un trabajo, entrega del archivo y lista de «Mis descargas» |
| `DocsMD/Screens/Descargas/Flujos/flow-E20…E21` | Sistema: tarea de vencimiento (cada hora) y arranque y apagado del servicio |
| `DocsMD/Screens/Descargas/contrato-descargable.md` | Interfaz `Descargable`: tres funciones de lectura (`CountRows`, `FetchBatch`, `Resumen`) y una de escritura (`BuildRows`), reglas F1–F15 y B1–B12, ejemplo completo del «Reporte» y 18 pruebas que debe pasar cada descargable |
| `DocsMD/Screens/Descargas/related-tables.md` | La tabla `salvia.download_job` (SQL propuesto, quién escribe y lee cada columna), la tabla de etiquetas y las tablas que lee cada uno de los 11 descargables |
| `DocsMD/Screens/Descargas/descargas-especificacion.md` | Copia de la especificación funcional v1.2 (ver abajo) |

### Cambios en la especificación (v1.2)

Se actualizó la especificación antes de copiarla, para que coincida con el prototipo y con los flujos:

- **Máximo en progreso:** 3 trabajos por persona (antes 2), como en el prototipo (DEF-10).
- **Aviso por correo** cuando el archivo queda listo: se guarda el destinatario en el trabajo y el envío no cambia el estado «listo» si falla (DEC-19, DEF-37, PEN-15).
- **Un solo recorrido para todos los descargables** (DEC-20, §5.6): lo común se escribe una vez y cada descargable aporta dos funciones.
- **Catálogo por API** (DEF-28): `GET /api/v1/descargas/catalogo` entrega los descargables, filtros, opciones, conteos y el cupo de la persona.
- **Validaciones del servidor** (DEF-38) y **sondeo de progreso** de 3 s con pausa en pestaña oculta y espera creciente ante fallos (DEF-39).
- **Riesgo R-08:** las credenciales del servidor de correo están escritas en el código de Salvia-KL y el certificado TLS no se verifica.
- **Apéndice H** (hechos verificados en el código y la base): fechas base nulables, `victim_contact` y `victim_case` sin `deleted_at`, intentos de contacto enlazados por **código** y no por id, `general_user_i_code` único, versión de PostgreSQL, arranque y apagado de `main.go` y planificador de tareas.

### Decisiones de documentación

- **Un flujo por evento.** Los controles que comparten manejador se documentan una vez («Descargar» y «Descargar todo»; «Actualizar ahora» y «Reintentar ahora»; los botones de página de «Mis descargas»).
- **Lo que existe solo en el prototipo no se documenta como funcionalidad** (nota de demostración, aviso «Descarga simulada», panel de demostración, historial de ejemplo, conteos estimados). Está listado en el índice.
- **Propuestas marcadas como tales.** Todo lo que el prototipo y la especificación no resuelven (por ejemplo, `Idempotency-Key`, paginación, texto de errores) queda en la tabla GAPS de su flujo.
- **Sin datos personales ni secretos.** Ningún documento incluye datos de personas atendidas ni valores de configuración del servidor de correo.

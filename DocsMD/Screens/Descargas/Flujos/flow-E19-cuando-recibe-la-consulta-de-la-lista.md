# E-19 · Cuando recibe la consulta de la lista

> El servidor entrega, por páginas, las solicitudes de la persona que pregunta, de la más
> reciente a la más antigua, con lo necesario para pintar la tabla de «Mis descargas» y cuántas
> descargas tiene en progreso.
>
> - Lo pide el front en [E-12](flow-E12-cuando-carga-mis-descargas.md).
> - Prototipo: la lista de trabajos que guarda `descargasTrabajos.js` en el navegador; la
>   plataforma la reemplaza por esta consulta.
> - Especificación: §3.3, §5.5, DEC-05, DEC-12, DEC-18, DEF-10, DEF-28.

```text
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🟢 EVENTO: Cuando recibe la consulta de la lista
   Tipo: API Endpoint
   Funciones: DownloadController.List() → DownloadService.List()
   Código: E-19
   Prerequisito: ninguno
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Disparado por: GET /api/v1/descargas?pagina={n}&por_pagina={n} (E-12).

Sistemas involucrados: base de datos (tabla salvia.download_job) y el disco de archivos (solo
para confirmar que existen los archivos de las filas «listo» de la página).

INPUT: {
  pagina:       número de página, desde 1 (por defecto 1)       → parámetro de la URL
  por_pagina:   filas por página (por defecto 20, máximo 100)   → parámetro de la URL
  Sesión: UserICode, CurrentRole
}

RESPUESTAS POSIBLES {
  200  {
    "items": [ {
        "id": "…", "estado": "en_cola | en_ejecucion | listo | fallido | expirado",
        "creadaEn": "2026-12-18T09:15:30-05:00", "venceEn": null,
        "registros": 1247, "tamanoBytes": 482113,          // solo «listo»; si no, null
        "solicitud": {
          "descargable": 1, "nombre": "Reporte", "formulario": null,
          "todo": false,
          "filtros": [ { "id": "D1-01", "etiqueta": "…", "texto": "…" } ],
          "casillas": [ "Incluir borradores" ],
          "nombreArchivo": "reporte_20261218_091530.csv"
        }
      } ],
    "total": 37, "pagina": 1, "porPagina": 20,
    "cupo": { "enProgreso": 1, "maximo": 3 }
  }
  400  { "error": "Parámetros de paginación inválidos." }
  401  { "error": "..." }
  500  { "error": "No se pudo cargar la lista." }
}
  Cabeceras de la respuesta: Cache-Control: no-store.
  Cada ítem lleva lo mismo que E-17 en `solicitud`, sin el avance ni las fechas de inicio y fin.

FLUJO

PASO 1 — Autenticar la sesión
  s := utils.GetCommonSession(sessions.Default(ctx).Get("userData"))
  SI no hay sesión válida:
    → Responder 401 y TERMINAR ejecución
  SI hay sesión:
    → CONTINÚA FLUJO GENERAL

PASO 2 — Verificar el permiso del rol
  utils.CheckPermission(salvia_config.PermissionsByRole, "data_downloads", s.CurrentRole, ctx)
  SI no lo tiene:
    → Responder 401 y TERMINAR ejecución
  SI lo tiene:
    → CONTINÚA FLUJO GENERAL

PASO 3 — Leer y validar la paginación
  pagina     := entero ≥ 1 (si falta: 1)
  porPagina  := entero entre 1 y 100 (si falta: 20)
  SI alguno no es un número o está fuera de rango:
    → Responder 400 { "error": "Parámetros de paginación inválidos." }
    → TERMINAR ejecución
  SI son válidos:
    → CONTINÚA FLUJO GENERAL

PASO 4 — Consultar las tres cosas de esta persona (siempre filtradas por requested_by)
  a) Filas de la página:
       SELECT … FROM salvia.download_job
        WHERE requested_by = {UserICode}
        ORDER BY requested_at DESC, id DESC
        LIMIT {porPagina} OFFSET {(pagina − 1) × porPagina}
  b) Total de solicitudes:
       SELECT count(*) FROM salvia.download_job WHERE requested_by = {UserICode}
  c) Descargas en progreso (cupo):
       SELECT count(*) FROM salvia.download_job
        WHERE requested_by = {UserICode} AND status IN ('en_cola','en_ejecucion')
  // Los tres usan el índice (requested_by, requested_at DESC) y el parcial de en progreso
  // (related-tables.md). OFFSET es aceptable aquí: una persona tiene pocas decenas de filas.

PASO 5 — Calcular el estado efectivo de cada fila
  Para cada fila de la página:
    SI status == 'listo' y (expires_at <= now() o el archivo no existe en disco):
      → estado := 'expirado'
    SI NO:
      → estado := status
  // Solo se mira el disco para las filas «listo» de esta página (como máximo 100).
  // No se escribe nada: la tarea de vencimiento (E-20) actualiza la base.

PASO 6 — Armar cada ítem
  registros, tamanoBytes := (rows_written, file_size_bytes) si estado == 'listo'; si no, null
  venceEn := expires_at si estado es 'listo' o 'expirado'; si no, null
  solicitud := igual que E-17 (PASO 8): nombre, formulario, todo, filtros, casillas, nombreArchivo

PASO 7 — Responder
  Responder 200 { "items": [...], "total": n, "pagina": p, "porPagina": pp, "cupo": {...} }
  // Una página más allá de la última devuelve items vacío y el total real; el front pide
  // entonces la última página (E-12, PASO 3).

→ FIN EJECUCIÓN ✓
```

## ⚠️ GAPS — Información pendiente

| Variable / decisión | Paso afectado |
| :--- | :--- |
| Tamaño de página y tope: la especificación solo dice «con paginación»; se propone 20 por defecto y 100 como máximo. | PASO 3 |
| El orden «más reciente primero» sale de `requested_at`; con dos solicitudes en el mismo instante desempata el id. | PASO 4 |
| Filtros o búsqueda en la lista (por descargable, estado o fecha): la v1 no los incluye; la lista de una persona es corta. | PASO 4 |
| Si una persona acumula cientos de solicitudes, el `OFFSET` se encarece; con el límite de 5 días de los archivos y el tope de 3 en progreso no se espera, pero se puede cambiar a paginación por cursor (`requested_at`, `id`). | PASO 4 |
| Revisar con el equipo de infraestructura si se verifica el disco por cada fila «listo» o solo la fecha. Propuesta: verificar el disco (es barato) para no mostrar «Descargar» en un archivo que ya no existe. | PASO 5 |

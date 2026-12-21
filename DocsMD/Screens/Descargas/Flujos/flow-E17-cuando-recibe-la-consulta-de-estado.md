# E-17 · Cuando recibe la consulta de estado

> El servidor responde en qué va una descarga: su estado, el avance y todo lo que la pantalla de
> progreso muestra. Lo pide el sondeo del front cada pocos segundos mientras la descarga está en
> cola o en ejecución, y una vez más al abrir la pantalla o al presionar «Descargar» en «Mis
> descargas». Solo responde si el trabajo es de quien pregunta.
>
> - Lo pide el front en el [sub-flujo A de E-07](flow-E07-cuando-carga-la-pantalla-de-progreso.md)
>   (y, por tanto, en E-08, E-09 y E-10) y en [E-13](flow-E13-cuando-presiona-descargar-en-una-fila.md).
> - Prototipo: `consultarDescarga(id)` en `descargasApi.js` (devuelve `{ status, descarga }`).
> - Especificación: §3.2, §5.1, §5.5, DEC-04, DEC-05, DEC-19, DEF-01, DEF-32, DEF-39.

```text
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🟢 EVENTO: Cuando recibe la consulta de estado
   Tipo: API Endpoint
   Funciones: DownloadController.Status() → DownloadService.Status()
   Código: E-17
   Prerequisito: ninguno (el trabajo existe si E-16 lo creó)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Disparado por: GET /api/v1/descargas/:id

Sistemas involucrados: base de datos (tabla salvia.download_job) y el disco de archivos
(solo para confirmar que el archivo existe cuando el trabajo está «listo»).

INPUT: {
  id:   identificador del trabajo (uuid)      → parte final de la URL
  Sesión: UserICode, CurrentRole
}

RESPUESTAS POSIBLES {
  200  {
    "id": "…", "estado": "en_cola | en_ejecucion | listo | fallido | expirado",
    "progreso": 0.42,                  // 0 a 1; nunca 1 antes de «listo» (tope 0,99)
    "registrosProcesados": 5000, "registrosTotales": 11900,
    "archivo": "reporte_20261218_091530.csv", "tamanoBytes": 482113,      // tamaño: solo «listo»
    "creadaEn": "2026-12-18T09:15:30-05:00", "iniciadaEn": null, "terminadaEn": null,
    "venceEn": null,                   // solo «listo» y «expirado»
    "correoNotificacion": "…",         // el correo de la cuenta, o null si no tiene
    "notificadaEn": null,              // cuándo se envió el aviso, o null
    "avisoEstado": "pendiente | enviado | fallido | sin_correo",
    "solicitud": {
      "descargable": 1, "nombre": "Reporte", "formulario": null,   // formulario: solo el 8
      "todo": false,
      "filtros": [ { "id": "D1-01", "etiqueta": "…", "texto": "18/11/2026 – 18/12/2026" } ],
      "casillas": [ "Incluir borradores" ],
      "registros": 11900, "nombreArchivo": "reporte_20261218_091530.csv"
    }
  }
  401  { "error": "..." }
  404  { "error": "No encontramos esta descarga." }
  500  { "error": "No se pudo consultar el estado." }
}
  Cabeceras de la respuesta: Cache-Control: no-store.
  Las fechas van en ISO 8601 con zona (-05:00): el servidor trabaja en America/Bogota.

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
    → Responder 401 y TERMINAR ejecución   (ver GAPS)
  SI lo tiene:
    → CONTINÚA FLUJO GENERAL

PASO 3 — Validar el identificador
  id, err := uuid.Parse(ctx.Param("id"))
  SI no es un uuid válido:
    → Responder 404 { "error": "No encontramos esta descarga." }
    // Mismo mensaje y mismo código que un trabajo ajeno: no se revela nada (DEC-05).
    → TERMINAR ejecución
  SI es válido:
    → CONTINÚA FLUJO GENERAL

PASO 4 — Buscar el trabajo de esta persona
  job := SELECT * FROM salvia.download_job WHERE id = {id} AND requested_by = {UserICode}
  // La comparación con requested_by va EN la consulta: un trabajo ajeno no se lee siquiera.
  SI no hay fila (no existe o es de otra persona):
    → Responder 404 { "error": "No encontramos esta descarga." }
    → TERMINAR ejecución
  SI hay fila:
    → CONTINÚA FLUJO GENERAL

PASO 5 — Calcular el estado efectivo (vencimiento al consultar)
  estado := job.status
  SI estado == 'listo':
    SI job.expires_at <= now()  o  el archivo job.file_path no existe en disco:
      → estado := 'expirado'
      // No se escribe nada aquí: la tarea de vencimiento (E-20) actualiza la fila. Así una
      // consulta nunca cambia datos y no hay carreras con la tarea ni con E-18.
    SI NO:
      → estado := 'listo'

PASO 6 — Calcular el avance
  SEGÚN estado:
    CASO 'en_cola':       progreso = 0
    CASO 'en_ejecucion':  progreso = SI expected_rows > 0: min(0,99, rows_written / expected_rows)
                                     SI NO: 0
    CASO 'listo':         progreso = 1
    DEFAULT (fallido, expirado): progreso = 0
  registrosProcesados := rows_written
  registrosTotales    := SI estado == 'listo' o 'expirado': rows_written SI NO: expected_rows
  // El total de una descarga en progreso es un estimado: es el conteo del momento de pedirla.

PASO 7 — Calcular el estado del aviso por correo
  SI notified_at no es NULL:                avisoEstado := 'enviado'
  SI NO, SI notification_error no es NULL:  avisoEstado := 'fallido'
  SI NO, SI notification_email es NULL:     avisoEstado := 'sin_correo'
  SI NO:                                    avisoEstado := 'pendiente'
  // El texto del error del correo NO sale hacia la pantalla.

PASO 8 — Armar la solicitud en lenguaje de la pantalla
  nombre      := nombre del descargable (de su definición, por download_key)
  formulario  := texto del tipo de formulario (por form_key), solo en el descargable 8
  filtros     := filters_summary (lista de { id, etiqueta, texto } que E-16 guardó al pedirla)
  casillas    := [ «Incluir borradores» si include_drafts; «Incluir datos de prueba» si include_test ]
  registros   := expected_rows       nombreArchivo := file_name

PASO 9 — Responder
  Responder 200 con el objeto de arriba.
  // No salen: file_path, error, requested_by, requested_role, scope, cutoff_at ni los contadores
  // de descargas. Solo lo que la pantalla muestra.
  → El front pinta el estado y decide si sigue consultando (E-07, sub-flujo A).

→ FIN EJECUCIÓN ✓
```

## ⚠️ GAPS — Información pendiente

| Variable / decisión | Paso afectado |
| :--- | :--- |
| Verificar el permiso en este endpoint: DEF-32 solo lo exige al descargar el archivo (E-18). Aquí se propone también, para que quien pierda el rol no siga viendo detalles. Si se prefiere solo la sesión y el dueño del trabajo, se quita el PASO 2. | PASO 2 |
| Carga: es el endpoint más llamado (cada pestaña abierta consulta cada 3 s). Es una lectura por llave primaria; si hace falta, se puede responder desde una caché de 1 s por trabajo. Con el grupo de 2 conexiones, esta lectura espera detrás de las consultas largas (R-04); los lotes cortos de E-16 lo mitigan. | PASO 4 |
| `progreso` por filas escritas sobre filas esperadas: si cambian los datos entre el conteo y la lectura, el total puede variar unas filas. El tope de 0,99 evita mostrar 100 % antes de «listo». | PASO 6 |
| Con la tabla de trabajos en otra base o sin `requested_by` indexado, la consulta se vuelve lenta; el índice está en `related-tables.md`. | PASO 4 |
| El texto de error técnico de un trabajo «fallido» no se muestra (queda en el registro). Si producto quiere una causa amigable («tardó demasiado», «el servicio se reinició»), se agrega un campo `motivo` con un código y no con el mensaje técnico. | PASO 9 |

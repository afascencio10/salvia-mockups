# E-18 · Cuando recibe la solicitud de entrega del archivo

> El servidor entrega el CSV al navegador. Es la única puerta al archivo: no hay una carpeta
> pública ni un enlace que se pueda adivinar. Solo lo entrega a quien lo pidió, con el permiso
> vigente, mientras el trabajo está «listo» y el archivo no ha vencido.
>
> - Lo dispara el front en [E-11](flow-E11-cuando-presiona-descargar-archivo.md) y
>   [E-13](flow-E13-cuando-presiona-descargar-en-una-fila.md), con un enlace de descarga.
> - Especificación: DEC-05, DEC-07 (ubicación del archivo), DEC-08 (5 días), DEC-17 (datos
>   personales), DEF-28, DEF-29 (permiso), DEF-32 (acceso por dirección).

```text
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🟢 EVENTO: Cuando recibe la solicitud de entrega del archivo
   Tipo: API Endpoint
   Funciones: DownloadController.File() → DownloadService.OpenFile()
   Código: E-18
   Prerequisito: E-16 terminó (estado «listo»)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Disparado por: GET /api/v1/descargas/:id/archivo (navegación de descarga desde E-11 o E-13).

Sistemas involucrados: base de datos (tabla salvia.download_job) y el disco de archivos
(DOWNLOAD_DIR).

INPUT: {
  id:   identificador del trabajo (uuid)      → parte media de la URL
  Sesión: UserICode, CurrentRole
  Cabecera Range (opcional): si el navegador reanuda una descarga interrumpida
}

RESPUESTAS POSIBLES {
  200  el archivo (o 206 con Range)
       Content-Type: text/csv; charset=utf-8
       Content-Disposition: attachment; filename="{file_name}"
       Cache-Control: no-store
       X-Content-Type-Options: nosniff
  401  { "error": "..." }
  404  { "error": "No encontramos esta descarga." }   no existe, o es de otra persona
  409  { "error": "El archivo todavía no está listo.", "codigo": "no_listo" }
       { "error": "La descarga no se pudo generar.",  "codigo": "fallido" }
  410  { "error": "El archivo ya no está disponible.", "codigo": "expirado" }
  500  { "error": "No se pudo entregar el archivo." }
}

FLUJO

PASO 1 — Autenticar la sesión
  s := utils.GetCommonSession(sessions.Default(ctx).Get("userData"))
  SI no hay sesión válida:
    → Responder 401 y TERMINAR ejecución
  SI hay sesión:
    → CONTINÚA FLUJO GENERAL

PASO 2 — Verificar el permiso del rol (otra vez, DEF-32)
  utils.CheckPermission(salvia_config.PermissionsByRole, "data_downloads", s.CurrentRole, ctx)
  // El archivo trae datos personales y sensibles (DEC-17): se vuelve a verificar al entregarlo,
  // aunque la persona ya lo hubiera pedido con otro rol.
  SI no lo tiene:
    → Responder 401 y TERMINAR ejecución
  SI lo tiene:
    → CONTINÚA FLUJO GENERAL

PASO 3 — Validar el identificador y buscar el trabajo de esta persona
  id, err := uuid.Parse(ctx.Param("id"))
  SI no es un uuid válido:
    → Responder 404 { "error": "No encontramos esta descarga." } y TERMINAR ejecución
  job := SELECT * FROM salvia.download_job WHERE id = {id} AND requested_by = {UserICode}
  SI no hay fila (no existe o es de otra persona):
    → Responder 404 { "error": "No encontramos esta descarga." } y TERMINAR ejecución
  SI hay fila:
    → CONTINÚA FLUJO GENERAL

PASO 4 — Según el estado del trabajo
  SEGÚN job.status:
    CASO 'en_cola' o 'en_ejecucion':
      → Responder 409 { "codigo": "no_listo", ... } y TERMINAR ejecución
    CASO 'fallido':
      → Responder 409 { "codigo": "fallido", ... } y TERMINAR ejecución
    CASO 'expirado':
      → Responder 410 { "codigo": "expirado", ... } y TERMINAR ejecución
    CASO 'listo':
      → CONTINÚA FLUJO GENERAL

PASO 5 — Verificar la vigencia
  SI job.expires_at <= now():
    → Responder 410 { "codigo": "expirado", ... }
    → TERMINAR ejecución   // la fila la actualiza la tarea de vencimiento (E-20)
  SI sigue vigente:
    → CONTINÚA FLUJO GENERAL

PASO 6 — Abrir el archivo de forma segura
  ruta := filepath.Clean(job.file_path)
  SI ruta no queda dentro de DOWNLOAD_DIR (comparación por prefijo con separador, y sin salir por
  enlaces simbólicos):
    → Registrar el incidente (id del trabajo, no la ruta completa)
    → Responder 500 { "error": "No se pudo entregar el archivo." }
    → TERMINAR ejecución
  f, err := os.Open(ruta)
  SI el archivo no existe (por ejemplo, se perdió con un reinicio del servidor, R-02):
    → UPDATE salvia.download_job SET status = 'expirado', file_path = NULL
       WHERE id = {id} AND status = 'listo'
    → Responder 410 { "codigo": "expirado", ... }
    → TERMINAR ejecución
  SI hay otro error de lectura:
    → Registrar el error y Responder 500
    → TERMINAR ejecución
  SI se abre:
    → CONTINÚA FLUJO GENERAL

PASO 7 — Contar la descarga
  UPDATE salvia.download_job
     SET download_count      = download_count + 1,
         first_downloaded_at = COALESCE(first_downloaded_at, now()),
         last_downloaded_at  = now()
   WHERE id = {id}
  // Se cuenta cuando empieza la entrega, no cuando termina (el servidor no sabe si el
  // navegador la guardó). Si esta escritura falla, se registra y la entrega SIGUE: contar no
  // puede impedir que la persona reciba su archivo.

PASO 8 — Entregar el archivo en flujo
  Cabeceras: Content-Type text/csv; charset=utf-8 · Content-Disposition attachment con
             file_name · Cache-Control no-store · X-Content-Type-Options nosniff
  http.ServeContent(ctx.Writer, ctx.Request, job.file_name, fi.ModTime(), f)
  // ServeContent envía el archivo en flujo (no lo carga a memoria), pone Content-Length y
  // atiende Range e If-Modified-Since. Se cierra f al terminar.
  // El archivo NO se borra al entregarlo: se puede bajar varias veces hasta que venza.

PASO 9 — Registrar
  Log técnico: id del trabajo, resultado y bytes enviados. Sin nombre de archivo con datos
  personales (file_name no los tiene) y sin el correo de la persona.

→ FIN EJECUCIÓN ✓
```

## ⚠️ GAPS — Información pendiente

| Variable / decisión | Paso afectado |
| :--- | :--- |
| Cómo ve la persona un error en la entrega (409, 410, 500): llega como respuesta del navegador y no como mensaje dentro de la pantalla (ver E-11). Propuesta: que la respuesta de error sea una página HTML mínima con el texto y un enlace a «Mis descargas» cuando el navegador la pide como documento (`Accept: text/html`). | PASO 4, 5 y 6 |
| Tiempos máximos del proxy o balanceador de carga para respuestas largas: un archivo grande en una conexión lenta puede tardar minutos; hay que alinear los tiempos de la infraestructura con eso. | PASO 8 |
| Límite de descargas simultáneas por persona o en total: la entrega no usa conexiones de la base, solo disco y ancho de banda; se deja sin límite en la v1. | PASO 8 |
| Auditoría: `download_count`, `first_downloaded_at` y `last_downloaded_at` quedan guardados, pero la v1 no tiene pantalla de auditoría (PEN-14). | PASO 7 |
| Protección contra fórmulas en celdas (PEN-13) se resuelve al escribir el CSV (E-16), no aquí. | — |
| Con varias instancias del servicio (R-03) el archivo vive en el disco de una sola; una petición que llega a otra instancia respondería 410 por error. La v1 asume una instancia (DEF-05, PEN-07). | PASO 6 |

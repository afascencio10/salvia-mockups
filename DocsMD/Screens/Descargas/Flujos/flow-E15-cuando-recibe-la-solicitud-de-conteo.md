# E-15 · Cuando recibe la solicitud de conteo

> El servidor cuenta cuántos registros tendría el archivo con los filtros que la persona tiene
> puestos, **sin crear nada**. Alimenta el «≈ N registros» de la barra de acciones y el número de
> la ventana de confirmación. Usa el mismo predicado que escribe el archivo (E-16), así que el
> número y las filas coinciden.
>
> - Lo piden el front en [E-02](flow-E02-cuando-selecciona-un-descargable.md) (al elegir el
>   descargable), [E-03](flow-E03-cuando-cambia-un-filtro-o-una-casilla.md) (en cada cambio de
>   filtro) y [E-04](flow-E04-cuando-presiona-descargar-o-descargar-todo.md) (al abrir la
>   confirmación).
> - Comparte con [E-16](flow-E16-cuando-recibe-la-solicitud-de-generar-un-descargable.md) la
>   validación (sub-flujo A), la normalización y `CountRows`.
> - Prototipo: `contarRegistros` en `descargasLogica.js` (estima con fracciones; la plataforma
>   cuenta de verdad).
> - Especificación: §3.1, DEF-11, DEF-28, DEF-38, DEF-39 (umbral).

```text
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🟢 EVENTO: Cuando recibe la solicitud de conteo
   Tipo: API Endpoint
   Funciones: DownloadController.Count() → DownloadService.Count()
   Código: E-15
   Prerequisito: ninguno (solo necesita sesión con permiso)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Disparado por: POST /api/v1/descargas/conteo (E-02, E-03 y E-04).

Sistemas involucrados: base de datos (esquema salvia). No escribe en la base ni en disco.

INPUT: {
  Cuerpo JSON: el mismo que E-16, sin nada propio de la creación:
    descargable:  id del descargable, 1 a 11
    todo:         true si la consulta es «Descargar todo»
    filtros:      { "<id del filtro>": valor, ... }
    casillas:     { "borradores": bool, "prueba": bool }
  Sesión: UserICode, CurrentRole
}

RESPUESTAS POSIBLES {
  200  { "registros": 1247, "grande": false,
         "cupo": { "enProgreso": 1, "maximo": 3 } }
  400  { "error": "Revisa los filtros.", "campos": { "D1-01": "Falta la fecha «Hasta»." } }
  401  { "error": "..." }
  500  { "error": "No se pudo contar." }
  504  { "error": "El conteo tardó demasiado. Ajusta los filtros e inténtalo de nuevo." }
}
  grande = registros > DOWNLOAD_LARGE_FILE_ROWS (10.000): el front muestra el aviso «archivo
  muy grande» en la ventana de confirmación. El prototipo usa «mayor que», igual que aquí.
  Cabeceras de la respuesta: Cache-Control: no-store.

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

PASO 3 — Leer el cuerpo y resolver el descargable
  ctx.ShouldBindJSON(&req)
  d, existe := descargas.Registry.Get(req.descargable)
  SI el JSON es inválido o el descargable no existe:
    → Responder 400 { "error": "Solicitud inválida." } y TERMINAR ejecución
  SI es válido:
    → CONTINÚA FLUJO GENERAL

PASO 4 — Validar los filtros (la misma validación que E-16)
  → Ver flujo: E-16 · SUB-FLUJO A «Validar la solicitud»
  SI hay errores:
    → Responder 400 { "error": "Revisa los filtros.", "campos": { ... } }
    → TERMINAR ejecución
  // El front no llama al conteo mientras la validación local falla (E-03); esta es la segunda
  // línea de defensa, porque el front puede estar desactualizado o ser otro cliente.
  SI no hay errores:
    → CONTINÚA FLUJO GENERAL

PASO 5 — Normalizar y armar la consulta
  consulta := NormalizarFiltros(def, req)      // igual que E-16, PASO 6
  // «Descargar todo» quita rango y filtros avanzados; los filtros inactivos se descartan.
  // Corte: vacío. El conteo es del instante (el archivo fijará el corte al arrancar).

PASO 6 — Contar con tiempo máximo
  ctxConteo := ctx.Request.Context() con tiempo máximo de 30 s
  // Si la persona cambia un filtro, el front cancela la petición anterior (E-03). El servidor
  // debe cortar la consulta a la base cuando el cliente se va, para no ocupar las 2 conexiones
  // del grupo con conteos que nadie va a ver.
  n, err := d.CountRows(ctxConteo, db, consulta)       // FUNCIÓN ESPECÍFICA 1, modo conteo

  SI el tiempo se agotó:
    → Responder 504 { "error": "El conteo tardó demasiado. ..." }
    → TERMINAR ejecución
  SI el cliente canceló:
    → No responder (la conexión ya se cerró) y TERMINAR ejecución
  SI hubo otro error:
    → Registrar el error técnico (sin filtros ni datos personales)
    → Responder 500 { "error": "No se pudo contar." }
    → TERMINAR ejecución
  SI fue bien:
    → CONTINÚA FLUJO GENERAL

PASO 7 — Armar la respuesta
  grande := n > DOWNLOAD_LARGE_FILE_ROWS
  cupo.enProgreso := SELECT count(*) FROM salvia.download_job
                      WHERE requested_by = {UserICode} AND status IN ('en_cola','en_ejecucion')
  cupo.maximo := DOWNLOAD_MAX_PER_USER
  Responder 200 { "registros": n, "grande": grande, "cupo": cupo }
  → El front pinta «≈ N registros» (E-02 y E-03) o la ventana de confirmación (E-04).

→ FIN EJECUCIÓN ✓
```

## ⚠️ GAPS — Información pendiente

| Variable / decisión | Paso afectado |
| :--- | :--- |
| Límite de uso: el front lo llama en cada cambio de filtro (con 400 ms de espera). Con un grupo de 2 conexiones, un conteo pesado compite con el ejecutor de archivos. Propuesta: máximo 2 conteos simultáneos en todo el servidor (los demás esperan hasta 5 s y reciben 429) y un conteo en curso por persona. | PASO 6 |
| Tiempo máximo del conteo (30 s): igual al de E-16; se confirma midiendo con la base real, sobre todo en el descargable 8 y en los filtros de existencia (EXISTS). | PASO 6 |
| Conteos exactos o aproximados: en filtros pesados se podría contar con `EXPLAIN` (estimado) cuando pasa de cierto tiempo y marcarlo como «aproximado». No está en la especificación; la propuesta es contar siempre exacto y recibir 504 si no alcanza. | PASO 6 |
| Umbral de «archivo grande»: prototipo «mayor que 10.000»; DEF-39 dice «desde 10.000». Se propone seguir al prototipo y que el servidor entregue `grande` ya calculado (así el front no repite la regla). | PASO 7 |
| El `cupo` viaja en esta respuesta para que la ventana de confirmación muestre «En progreso: X de 3» sin otra petición. | PASO 7 |

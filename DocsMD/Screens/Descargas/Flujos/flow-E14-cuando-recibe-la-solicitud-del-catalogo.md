# E-14 · Cuando recibe la solicitud del catálogo

> El servidor entrega todo lo que la pantalla «Descargas» necesita para pintarse: los 11
> descargables con su total y su rango de fechas, sus filtros con las opciones y cuántos
> registros tiene cada una, las listas de departamentos y municipios, y la configuración
> (máximo de descargas en progreso, vigencia, umbral de archivo grande y la fecha de hoy).
>
> - Lo pide el front en [E-01](flow-E01-cuando-carga-la-pantalla-descargas.md).
> - Se arma **desde la definición de cada descargable** ([contrato, §5](../contrato-descargable.md)):
>   la pantalla y la validación del servidor ([E-15](flow-E15-cuando-recibe-la-solicitud-de-conteo.md),
>   [E-16](flow-E16-cuando-recibe-la-solicitud-de-generar-un-descargable.md)) leen lo mismo y no
>   pueden discrepar.
> - Prototipo: `DESCARGABLES`, `FORMULARIOS_PSICOSOCIALES`, `FILTROS`, `DEPARTAMENTOS`,
>   `MUNICIPIOS` y las constantes de `descargasData.js`.
> - Especificación: §3.1, §5.5, DEC-13, DEF-28 (API) y DEF-29 (permiso).

```text
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🟢 EVENTO: Cuando recibe la solicitud del catálogo
   Tipo: API Endpoint
   Funciones: DownloadController.Catalog() → DownloadService.Catalog()
   Código: E-14
   Prerequisito: ninguno (lo pide el front en E-01 al cargar la pantalla)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Disparado por: GET /api/v1/descargas/catalogo, que envía el front en E-01.

Sistemas involucrados: base de datos (esquemas salvia y security) y la memoria del proceso
(caché del catálogo).

INPUT: {
  Sin cuerpo ni parámetros.
  Sesión (cookie → sessions.Default(ctx).Get("userData") → utils.GetCommonSession(...)):
    UserICode     → de quién se cuentan las descargas en progreso (cupo)
    CurrentRole   → rol activo: permiso y alcance de los datos
}

RESPUESTAS POSIBLES {
  200  {
    "generadoEn": "2026-12-18T09:00:00-05:00",       // cuándo se calcularon los conteos
    "config": { "maximoEnProgreso": 3, "vigenciaDias": 5, "umbralArchivoGrande": 10000,
                "hoy": "2026-12-18" },                // «hoy» en hora de Colombia
    "cupo":   { "enProgreso": 1, "maximo": 3 },
    "descargables": [ {
        "id": 1, "nombre": "Reporte", "descripcion": "…", "filaPor": "1 fila por reporte",
        "total": 3516,
        "sesiones": null,                  // solo el 8: todas las sesiones, con o sin formulario
        "fechaBase": "Fecha de creación del reporte",
        "rangoDatos": ["2025-03-02", "2026-12-16"],    // primera y última fecha base
        "archivo": "reporte",              // base del nombre del archivo (en el 8, ver formularios)
        "contieneDatosPersonales": true,
        "casilla": null,   // o { "clave": "borradores", "etiqueta": "Incluir borradores",
                           //     "registros": 120 }  → los que se excluyen por defecto
        "formularios": null,   // solo el 8: [ { "valor", "etiqueta", "registros", "archivo" } ]
        "filtros": [
          { "id": "D1-01", "etiqueta": "Fecha de creación del reporte", "obligatorio": true,
            "control": "rango" },
          { "id": "D1-02", "etiqueta": "Estado del reporte", "obligatorio": false,
            "control": "multi",
            "opciones": [ { "valor": "v", "etiqueta": "Válido", "registros": 1247,
                            "sinDato": false, "requiere": null } ] }
        ]
      }, … solo los descargables que el rol puede usar (hoy los 11) ],
    "divipola": { "departamentos": [ { "codigo": "05", "nombre": "Antioquia" } ],
                  "municipios": { "05": [ { "codigo": "05001", "nombre": "Medellín" } ] } }
  }
  401  { "error": "..." }   sin sesión, o el rol no tiene el permiso data_downloads
  503  { "error": "Las descargas no están disponibles por ahora." }   (E-21 no pudo preparar la función)
  500  { "error": "No se pudo cargar el catálogo." }
}

Lo que NO se envía: familia, sensibilidad, regla, columna, cobertura y entidad principal de cada
filtro o descargable. En el prototipo solo los muestra el modo de revisión y no hacen falta para
usar la pantalla.

Cabeceras de la respuesta: Cache-Control: no-store (lleva el cupo de la persona).

FLUJO

PASO 1 — Autenticar la sesión
  sessionID := sessions.Default(ctx).Get("userData")
  s := utils.GetCommonSession(sessionID)

  SI no hay sesión válida:
    → Responder 401 { "error": "..." }
    → TERMINAR ejecución

  SI hay sesión:
    → CONTINÚA FLUJO GENERAL

PASO 2 — Verificar el permiso del rol
  utils.CheckPermission(salvia_config.PermissionsByRole, "data_downloads", s.CurrentRole, ctx)
  // Permiso nuevo (DEF-29): roles ad y sv (DEC-13).

  SI el rol no tiene el permiso:
    → Responder 401 (convención de CheckPermission en Salvia-KL)
    → TERMINAR ejecución

  SI lo tiene:
    → CONTINÚA FLUJO GENERAL

PASO 3 — Verificar que la función está disponible
  SI descargas.Disponible == false (E-21: falta DOWNLOAD_DIR o la tabla del trabajo):
    → Responder 503 { "error": "Las descargas no están disponibles por ahora." }
    → TERMINAR ejecución

  SI es true:
    → CONTINÚA FLUJO GENERAL

PASO 4 — Resolver qué ve esta persona
  alcance := ResolverAlcance(s)       // hoy { tipo: "nacional" } para ad y sv (DEC-13)
  visibles := Registry.Listar(s.CurrentRole)

PASO 5 — Obtener el catálogo de datos (caché de memoria)
  clave := alcance.Tipo + departamentos
  SI hay una copia con menos de 5 minutos para esa clave:
    → catalogo := esa copia
    → Saltar al PASO 7

  SI NO:
    → Ver SUB-FLUJO A: Armar el catálogo (una sola vez a la vez: las demás peticiones esperan
      ese mismo cálculo y reciben su resultado)
    SI el cálculo falla:
      → SI hay una copia vieja: usarla (el catálogo cambia poco; se registra el error).
      → SI NO hay ninguna: Responder 500 { "error": "No se pudo cargar el catálogo." }
        y TERMINAR ejecución.

PASO 6 — Guardar la copia
  → catalogo.generadoEn = ahora; guardar en memoria con su alcance.
  // La copia NO incluye lo propio de la persona (cupo) ni la fecha de hoy.

PASO 7 — Agregar lo propio de la persona
  cupo.enProgreso := SELECT count(*) FROM salvia.download_job
                      WHERE requested_by = {UserICode} AND status IN ('en_cola','en_ejecucion')
  cupo.maximo     := DOWNLOAD_MAX_PER_USER
  config.hoy      := fecha actual en America/Bogota (AAAA-MM-DD)
  // «hoy» es lo que usa la validación de E-16 (sub-flujo A) para «no puede ser posterior a hoy».

PASO 8 — Responder
  Responder 200 con el catálogo, la config y el cupo.
  → El front pinta el paso 1 de la pantalla (E-01).

→ FIN EJECUCIÓN ✓


┌─────────────────────────────────────────────────────────────┐
│  SUB-FLUJO A: Armar el catálogo                              │
└─────────────────────────────────────────────────────────────┘
  Se ejecuta en serie (el grupo de conexiones es de 2). Cada consulta lleva su propio tiempo
  máximo (15 s). Todo sale de las definiciones; no hay una lista aparte que mantener.

  Para cada descargable d de «visibles»:
    A1. def := d.Definicion()
    A2. resumen := d.Resumen(ctx, db, alcance)       // FUNCIÓN 1 (contrato §3)
          → total      = resumen.Total
          → sesiones   = resumen.Sesiones  (solo el 8)
          → rangoDatos = [ resumen.Desde, resumen.Hasta ] como AAAA-MM-DD de Colombia
          // Es el total «Descargar todo»: con alcance, borrado lógico y casillas por defecto.
    A3. SI def.Casilla != nil:
          → registros = CountRows(todo, con la casilla) − CountRows(todo, sin la casilla)
          → casilla = { clave, etiqueta, registros }       // los que se excluyen por defecto
    A4. SI def.FormKeys no está vacío (solo el 8):
          → formularios = cada tipo con su cantidad de sesiones y ArchivoBase(formKey)
          → el filtro D8-02 lleva esos mismos tipos como opciones
    A5. Para cada filtro f de def.Filtros:
          → Tomar id, etiqueta, obligatorio y control.
          → SI f.Opciones != nil: opciones := f.Opciones(ctx, db, alcance)
              Cada opción trae valor (el código), etiqueta (texto en español), registros,
              sinDato («(Sin dato)») y requiere (la casilla que la habilita, o null).
          → Los filtros «rango» y «sino» no llevan opciones.
          → En «cascada», las opciones son los departamentos; los municipios salen de A7.
    A6. Armar el objeto del descargable con los campos de la respuesta.

  A7. DIVIPOLA (una vez para todo el catálogo; cambia casi nunca):
        SELECT de security.department, security.city y security.town
        → departamentos [{ codigo, nombre }] y municipios por departamento [{ codigo, nombre }]
  A8. SI alguna consulta falla o excede su tiempo:
        → Registrar el error (descargable, filtro y mensaje técnico, sin datos de personas)
        → Abandonar el cálculo y devolver el error al PASO 5.
        // Nunca se entrega un catálogo con conteos faltantes o en cero por error.
  → FIN SUB-FLUJO
```

## ⚠️ GAPS — Información pendiente

| Variable / decisión | Paso afectado |
| :--- | :--- |
| Vigencia de la copia (propuesta: 5 minutos) y si se calienta al arrancar el servicio (E-21). El prototipo muestra «medición del 16-dic-2026»; la plataforma entrega `generadoEn` y el front puede mostrar «Conteos al DD/MM/AAAA». | PASO 5 y 6 |
| Costo del cálculo: unas 100 consultas agrupadas (una por filtro con opciones) con el grupo de 2 conexiones. Medir con la base real; si pasa de unos segundos, calcular en segundo plano y servir siempre la copia anterior mientras se recalcula. | SUB-FLUJO A |
| Tamaño de la respuesta: unos 1.100 municipios más las opciones de todos los filtros. Propuesta: compresión gzip y, si pesa demasiado, cargar los municipios de un departamento solo cuando se elige. | A7 y PASO 8 |
| Conteos en «cascada»: el prototipo muestra un número de referencia por departamento y por municipio (casos). En la plataforma ese número depende del descargable y del filtro; propuesta: v1 con el conteo por departamento (de `Opciones`) y sin conteo por municipio. | A5 y A7 |
| Descargable 8: el prototipo escribe a mano «298 sesiones (232 con formulario)». Se cubre con `sesiones` y `total` (suma de los cuatro formularios). | A2 |
| `Resumen` se agregó al contrato como tercera función de lectura de cada descargable (solo para el catálogo). Si se prefiere no agregarla, el total sale de `CountRows` con «Descargar todo» y el rango se pide aparte. | A2 |
| Rol `en` (DEC-13): sumarlo es pasar un alcance por departamento; el catálogo se guarda en caché por alcance, así que no cambia. | PASO 4 y 5 |

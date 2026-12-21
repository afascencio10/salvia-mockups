# E-16 · Cuando recibe la solicitud de generar un descargable

> **Flujo principal de la pantalla «Descargas».** Es el recorrido único que siguen los 11
> descargables: validar, crear el trabajo en la base de datos, ejecutarlo en segundo plano,
> escribir el CSV en flujo, cerrar el trabajo y avisar por correo. Cada descargable aporta
> solo **dos funciones propias** (obtener sus datos aplicando los filtros y escribirlos en sus
> columnas); todo lo demás es compartido y se escribe una sola vez.
>
> - Decisiones que lo gobiernan: DEC-19, DEC-20, DEF-08, DEF-09, DEF-10, DEF-37 y DEF-38 de la
>   [especificación](../descargas-especificacion.md) (§5.3 y §5.6).
> - Contrato de las dos funciones propias y de la definición de cada descargable:
>   [contrato-descargable.md](../contrato-descargable.md).
> - Tabla del trabajo (`salvia.download_job`): [related-tables.md](../related-tables.md).
> - Lo dispara el front en [E-06](flow-E06-cuando-confirma-en-la-ventana-emergente.md); el
>   resultado lo ve la persona en [E-07](flow-E07-cuando-carga-la-pantalla-de-progreso.md) y
>   [E-08](flow-E08-cuando-vence-el-temporizador-de-consulta.md).

```text
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🟢 EVENTO: Cuando recibe la solicitud de generar un descargable
   Tipo: API Endpoint (fase 1) + Backend/Scheduled (fase 2, en segundo plano)
   Funciones: DownloadController.Create() → DownloadService.Request()    (fase 1)
              DownloadRunner.Run() → Pipeline.Execute()                  (fase 2)
   Código: E-16
   Prerequisito: E-06 (la persona confirmó en la ventana emergente)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Disparado por: POST /api/v1/descargas, que envía el front en E-06 al presionar
               «Confirmar y generar».

Sistemas involucrados: base de datos (esquema salvia), directorio de archivos del servidor
(DOWNLOAD_DIR), servidor de correo (utils.EMail).


INPUT: {
  Cuerpo JSON (lo arma el front en E-06; la forma es la del estado de la pantalla):
    descargable:  id del descargable, 1 a 11    → radio elegido en el paso 1
    todo:         true si se presionó «Descargar todo»   → botón de la barra de acciones
    filtros:      { "<id del filtro>": valor, ... }      → un valor por filtro del descargable
                    rango              { "desde": "AAAA-MM-DD", "hasta": "AAAA-MM-DD" }
                                       ("" = sin límite)
                    multi, busqueda    [ "valor", ... ]            ([] = sin restricción)
                    unica              "valor"                     ("" = sin elegir)
                    sino               "todos" | "si" | "no"
                    cascada            { "dep": "05", "muns": [ "05001", ... ] }
                                       (dep "" = sin restricción)
                  En el descargable 8 el tipo de formulario es el filtro D8-02 (unica, obligatorio).
    casillas:     { "borradores": bool, "prueba": bool } → «Incluir borradores» (D3) e
                                                           «Incluir datos de prueba» (D6)
  Sesión (cookie → sessions.Default(ctx).Get("userData") → utils.GetCommonSession(...)):
    UserICode     → quién pide (varchar 36); será requested_by
    CurrentRole   → rol activo; permiso y registro (requested_role)
    Emails        → correos de la cuenta; el primero es el destinatario del aviso (DEC-19)
  Petición:
    Host          → con él se arma el enlace de la página de progreso que va en el correo
}

Ejemplo de cuerpo (descargable 1 · Reporte):
  {
    "descargable": 1,
    "todo": false,
    "filtros": {
      "D1-01": { "desde": "2026-11-18", "hasta": "2026-12-18" },
      "D1-02": [ "v" ],
      "D1-03": "todos",
      "D1-04": []
    },
    "casillas": { "borradores": false, "prueba": false }
  }

El cuerpo NO trae el número de registros ni el nombre del archivo: el servidor los calcula
(el conteo que vio la persona en la ventana emergente es solo informativo).


RESPUESTAS POSIBLES DE LA FASE 1 {
  201  { "id": "<uuid>", "estado": "en_cola", "url": "/descargas/<uuid>" }
  400  { "error": "Revisa los filtros.", "campos": { "D1-01": "La fecha «Hasta» no puede ..." } }
  401  { "error": "..." }   sin sesión, o el rol no tiene el permiso data_downloads
  409  { "error": "Ya tienes 3 descargas en progreso. Espera a que termine alguna.",
         "codigo": "limite_alcanzado", "enProgreso": 3, "maximo": 3 }
  422  { "error": "No hay registros con estos filtros.", "codigo": "sin_registros" }
  500  { "error": "No se pudo crear la descarga." }   fallo inesperado; no se crea el trabajo
}


CONFIGURACIÓN (propuesta; los nombres se pueden cambiar) {
  DOWNLOAD_DIR                   directorio de los archivos (DEC-07)           sin valor por defecto
  DOWNLOAD_MAX_PER_USER          trabajos en progreso por persona (DEF-10)     3
  DOWNLOAD_MAX_CONCURRENT        trabajos ejecutándose a la vez en el servidor 1  (el pool de BD es de 2)
  DOWNLOAD_BATCH_SIZE            filas por lote                                1000
  DOWNLOAD_BATCH_TIMEOUT_SEC     tiempo máximo de la lectura de un lote        60
  DOWNLOAD_MAX_RUNTIME_MIN       tiempo máximo de un trabajo (DEF-10)          120
  DOWNLOAD_RETENTION_DAYS        vigencia del archivo (DEC-08)                 5
  DOWNLOAD_LARGE_FILE_ROWS       umbral del aviso «archivo muy grande»          10000
  DOWNLOAD_BATCH_PAUSE_MS        pausa entre lotes para no ahogar el pool      0
}


ESTADOS DEL TRABAJO (DEF-01) {
  (no existe) ──► en_cola ──► en_ejecucion ──► listo ──► expirado
                     │              │
                     └──────────────┴────────► fallido
  En progreso = en_cola + en_ejecucion. Cuentan para el máximo de 3 por persona.
}


QUÉ ES COMPARTIDO Y QUÉ ES PROPIO DE CADA DESCARGABLE {
  Compartido (se escribe una vez, en el paquete del recorrido):
    · autenticar, autorizar, validar filtros contra la definición, normalizar la solicitud
    · reservar el cupo por persona y crear el trabajo en la base de datos
    · cola en el proceso, turno global, reclamar el trabajo, corte de datos
    · archivo temporal con nombre aleatorio, BOM, encabezado, escritura CSV, renombrado
    · bucle de lotes, avance (rows_written), cierre, vencimiento (expires_at)
    · aviso por correo y registro de su resultado
    · manejo de errores, limpieza del archivo parcial, estado «fallido»
  Propio de cada descargable (ver contrato-descargable.md):
    · FUNCIÓN 1 — obtener los datos: CountRows() y FetchBatch() con los filtros aplicados
                  (y Resumen(), solo para el catálogo de E-14)
    · FUNCIÓN 2 — escribir las columnas: BuildRows() convierte cada registro en sus celdas
    · la definición (datos): nombre, filtros y opciones, casillas, columnas, base del archivo
}


━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  FASE 1 · SÍNCRONA (la petición HTTP; no espera a que exista el archivo)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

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
  // Permiso nuevo (DEF-29), asignado a los roles ad y sv en PermissionsByRole
  // (src/salvia/config/Menu.go). Los demás roles no lo tienen (DEC-13).

  SI el rol no tiene el permiso:
    → Responder 401 (convención de CheckPermission en Salvia-KL)
    → TERMINAR ejecución

  SI lo tiene:
    → CONTINÚA FLUJO GENERAL

PASO 3 — Leer el cuerpo de la petición
  ctx.ShouldBindJSON(&req)   // req = { descargable, todo, filtros, casillas }

  SI el JSON es inválido o faltan campos básicos:
    → Responder 400 { "error": "Solicitud inválida." }
    → TERMINAR ejecución

  SI es válido:
    → CONTINÚA FLUJO GENERAL

PASO 4 — Resolver el descargable en el registro
  d, existe := descargas.Registry.Get(req.descargable)
  def := d.Definicion()

  SI no existe (id fuera de 1..11 o no registrado):
    → Responder 400 { "error": "Descargable no válido." }
    → TERMINAR ejecución

  SI existe:
    → CONTINÚA FLUJO GENERAL

PASO 5 — Validar los filtros contra la definición del descargable (DEF-38)
  → Ver SUB-FLUJO A: Validar la solicitud

  SI el sub-flujo devuelve errores:
    → Responder 400 { "error": "Revisa los filtros.", "campos": { "<idFiltro>": "<mensaje>" } }
    → TERMINAR ejecución

  SI no hay errores:
    → CONTINÚA FLUJO GENERAL

PASO 6 — Normalizar la solicitud y armar la consulta
  consulta := Consulta{
    Descargable:   def.ID,
    FormKey:       req.filtros["D8-02"]  (solo descargable 8; si no, vacío),
    Filtros:       solo los filtros activos, ya tipados,
    IncluirBorradores: req.casillas.borradores,
    IncluirPrueba:     req.casillas.prueba,
    TodoElDescargable: req.todo,
    Alcance:       { tipo: "nacional" },     // parámetro de alcance (DEC-13); hoy ad y sv ven todo
    Corte:         vacío                     // se fija al iniciar la ejecución (PASO 13)
  }

  SI req.todo:
    → consulta.Filtros = {}   // «Descargar todo» quita el rango y los filtros avanzados (DEC-10)
    → se conservan las casillas y, en el descargable 8, el tipo de formulario (D8-02)

  SI NO:
    → Filtro activo = rango obligatorio (siempre) · rango opcional con desde o hasta ·
      lista no vacía · unica distinta de "" · sino distinto de "todos" · cascada con dep
    → Los filtros inactivos se descartan (no se guardan)

  filtrosResumen := ResumirFiltros(def, consulta)
    // [{ id, etiqueta, texto }] en lenguaje claro, p. ej.
    // { "id": "D1-01", "etiqueta": "Fecha de creación del reporte", "texto": "18/11/2026 – 18/12/2026" }
    // Es lo que luego muestran «Mis descargas» y la página de progreso.

PASO 7 — Contar los registros con los mismos filtros
  n, err := d.CountRows(ctxConTiempo(30 s), db, consulta)
  // FUNCIÓN ESPECÍFICA 1 en modo conteo. Usa el MISMO predicado que la lectura de lotes,
  // así el número que vio la persona y las filas del archivo coinciden (salvo cambios de datos).

  SI err != nil:
    → Registrar el error técnico en el log del servidor (sin filtros ni datos personales)
    → Responder 500 { "error": "No se pudo crear la descarga." }
    → TERMINAR ejecución

  SI n == 0:
    → Responder 422 { "error": "No hay registros con estos filtros.", "codigo": "sin_registros" }
    → No se crea ningún trabajo
    → TERMINAR ejecución

  SI n > 0:
    → expectedRows := n
    → CONTINÚA FLUJO GENERAL

PASO 8 — Reservar el cupo de la persona y crear el trabajo (una transacción)
  → Ver SUB-FLUJO B: Reservar cupo y crear el trabajo

  SI el sub-flujo devuelve «límite alcanzado»:
    → Responder 409 { "error": "Ya tienes 3 descargas en progreso. Espera a que termine alguna.",
                      "codigo": "limite_alcanzado", "enProgreso": 3, "maximo": 3 }
    → TERMINAR ejecución

  SI crea el trabajo:
    → job := fila insertada (id, estado «en_cola», requested_at)
    → CONTINÚA FLUJO GENERAL

PASO 9 — Encolar el trabajo para el ejecutor
  descargas.Runner.Enqueue(job.id)
  // Cola FIFO en memoria del proceso. No bloquea: solo agrega el id y despierta al despachador.
  // El trabajo ya está en la base de datos; si el proceso se cae antes de ejecutarlo, al
  // arrancar queda «fallido (interrumpido por reinicio)» (DEF-03, E-21).

PASO 10 — Responder a la persona
  Responder 201 { "id": job.id, "estado": "en_cola", "url": "/descargas/" + job.id }
  → El front redirige a /descargas/{id} (E-06) y empieza a consultar el estado (E-07, E-08).
  → FIN DE LA FASE 1. La petición HTTP termina aquí; el resto sigue en segundo plano.


━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  FASE 2 · EN SEGUNDO PLANO (el ejecutor; no depende de la petición ni de la sesión)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  El ejecutor (DownloadRunner) se crea y arranca una vez, cuando arranca el servicio (E-21).
  Tiene una cola FIFO de ids y un semáforo de DOWNLOAD_MAX_CONCURRENT turnos.

  Despachador (una goroutine):
    ↺ PARA SIEMPRE:
        id := cola.Pop()                 // bloquea hasta que haya un trabajo en cola
        turnos.Acquire()                 // bloquea hasta que haya un turno global libre
        go ejecutar(id)                  // una goroutine por trabajo; libera el turno al terminar

  Mientras un trabajo espera su turno sigue «en_cola» (la persona ve «Esperando turno…»).

PASO 11 — Reclamar el trabajo (de «en_cola» a «en_ejecucion»)
  UPDATE salvia.download_job
     SET status = 'en_ejecucion', started_at = now(), cutoff_at = now()
   WHERE id = {id} AND status = 'en_cola'
  RETURNING download_key, form_key, filters, include_drafts, include_test, download_all,
            scope, cutoff_at, file_name, expected_rows, notification_email, notification_url

  SI no afectó ninguna fila (el trabajo ya no está en cola):
    → Liberar el turno
    → TERMINAR ejecución del trabajo

  SI afectó una fila:
    → cutoff_at queda fijado: los registros creados después NO entran (DEF-09)
    → CONTINÚA FLUJO GENERAL

PASO 12 — Reconstruir la consulta desde el trabajo
  d := descargas.Registry.Get(job.download_key)
  consulta := Consulta{ ..., Filtros: tipar(job.filters), Corte: job.cutoff_at,
                        Alcance: job.scope, FormKey: job.form_key,
                        IncluirBorradores: job.include_drafts, IncluirPrueba: job.include_test }
  columnas := d.Definicion().Columnas(job.form_key)

  SI el descargable ya no está registrado o los filtros guardados no se pueden tipar:
    → Ir a SUB-FLUJO D: Fallo del trabajo  (error técnico: «descargable o filtros inválidos»)

  SI todo es válido:
    → CONTINÚA FLUJO GENERAL

PASO 13 — Preparar el archivo temporal
  dir := env DOWNLOAD_DIR
  os.MkdirAll(dir, 0700)
  nombreAleatorio := 16 bytes de crypto/rand en hexadecimal
  rutaFinal := dir + "/" + nombreAleatorio + ".csv"
  rutaTemporal := rutaFinal + ".part"
  f := os.OpenFile(rutaTemporal, O_CREATE|O_EXCL|O_WRONLY, 0600)
  w := csvwriter.New(f)      // escritor CSV compartido

  SI no se puede crear el directorio o el archivo:
    → Ir a SUB-FLUJO D: Fallo del trabajo

  SI se crea:
    → CONTINÚA FLUJO GENERAL

PASO 14 — Escribir el BOM y el encabezado
  w.WriteBOM()                                  // EF BB BF, una sola vez al inicio (§7)
  w.WriteRow(encabezados de columnas)           // una fila, una celda por columna del descargable

PASO 15 — Leer, convertir y escribir los lotes
  cursor := nil
  filasEscritas := 0

  ↺ MIENTRAS haya registros:

    L1. Leer el siguiente lote  — FUNCIÓN ESPECÍFICA 1
        lote, err := d.FetchBatch(ctxConTiempo(DOWNLOAD_BATCH_TIMEOUT_SEC), db, consulta,
                                  cursor, DOWNLOAD_BATCH_SIZE)
        // Aplica filtros, alcance, borrado lógico (deleted_at IS NULL), casillas, corte y el
        // orden por fecha base e identificador (paginación por llave). Es UNA consulta corta.

        SI err es transitorio (conexión cerrada, tiempo del pooler):
          → Reintentar hasta 2 veces (espera 1 s y 3 s) con el MISMO cursor; no duplica filas
          → SI sigue fallando: ir a SUB-FLUJO D

        SI err no es transitorio:
          → Ir a SUB-FLUJO D

    L2. SI len(lote.Registros) == 0:
          → SALIR del bucle

    L3. Convertir el lote en celdas  — FUNCIÓN ESPECÍFICA 2
        filas, err := d.BuildRows(ctxConTiempo(DOWNLOAD_BATCH_TIMEOUT_SEC), db, consulta, lote)
        // Textos en vez de códigos, Sí/No, fechas, listas, conteos de bloques repetidos.
        // Las tablas hijas y los puentes se resuelven POR LOTE (una consulta por tabla y lote).

        SI err:
          → Ir a SUB-FLUJO D
        SI len(filas) != len(lote.Registros) o alguna fila no tiene len(columnas) celdas:
          → Ir a SUB-FLUJO D  (error de programación del descargable; se detecta en el primer lote)

    L4. Escribir las filas en el archivo  — compartido
        w.WriteRows(filas)     // comillas, comas, CRLF, celdas vacías; PEN-13 si se decide
        SI error de disco (p. ej. disco lleno):
          → Ir a SUB-FLUJO D

    L5. Registrar el avance
        filasEscritas += len(filas)
        cursor = lote.Siguiente
        UPDATE salvia.download_job SET rows_written = {filasEscritas}
         WHERE id = {id} AND status = 'en_ejecucion'
        // La pantalla de progreso muestra filasEscritas / expected_rows (estimado, tope 99 %).

    L6. SI el contexto del trabajo venció (DOWNLOAD_MAX_RUNTIME_MIN) o el servicio se está apagando:
          → Ir a SUB-FLUJO D  (error: «tiempo máximo excedido» o «interrumpido por apagado»)

    L7. SI DOWNLOAD_BATCH_PAUSE_MS > 0:
          → Esperar ese tiempo (deja respirar al pool de 2 conexiones)

    L8. SI lote.Fin:
          → SALIR del bucle
        SI NO:
          → siguiente vuelta del bucle

PASO 16 — Cerrar el archivo
  w.Flush(); f.Sync(); f.Close()
  os.Rename(rutaTemporal, rutaFinal)       // nunca se puede descargar un archivo incompleto
  tamanoBytes := os.Stat(rutaFinal).Size()

  SI filasEscritas == 0:
    → El archivo queda solo con el BOM y el encabezado (los datos cambiaron entre el conteo
      y la lectura). El trabajo igual pasa a «listo».

  SI falla el renombrado o el Stat:
    → Ir a SUB-FLUJO D

PASO 17 — Marcar el trabajo como «listo»
  UPDATE salvia.download_job
     SET status = 'listo', rows_written = {filasEscritas}, file_path = {rutaFinal},
         file_size_bytes = {tamanoBytes}, finished_at = now(),
         expires_at = now() + make_interval(days => DOWNLOAD_RETENTION_DAYS)
   WHERE id = {id} AND status = 'en_ejecucion'

  SI no afectó ninguna fila (el estado cambió mientras corría; p. ej. se marcó «fallido»):
    → Borrar rutaFinal
    → Liberar el turno
    → TERMINAR ejecución del trabajo

  SI afectó una fila:
    → El trabajo ya es «listo»: la próxima consulta de estado lo muestra con «Descargar archivo»
    → CONTINÚA FLUJO GENERAL

PASO 18 — Liberar el turno global
  turnos.Release()
  // Antes de enviar el correo: un envío lento no debe retrasar al siguiente trabajo de la cola.

PASO 19 — Enviar el aviso por correo
  → Ver SUB-FLUJO C: Aviso por correo

PASO 20 — Registrar el cierre en el log técnico del servidor
  Log: id del trabajo, descargable, estado final, filasEscritas, duración, tamanoBytes.
  // Sin filtros, sin correo y sin datos de las personas atendidas.

→ FIN EJECUCIÓN ✓


━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  SUB-FLUJOS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

┌─────────────────────────────────────────────────────────────┐
│  SUB-FLUJO A: Validar la solicitud (DEF-38)                  │
└─────────────────────────────────────────────────────────────┘
  Es la misma validación que usa E-15 (conteo). Se escribe una vez, en el paquete compartido,
  y lee las reglas de la definición del descargable (def.Filtros).

  A1. SI req.filtros trae un id que no pertenece al descargable:
        → errores["<id>"] = "Filtro no válido."
  A2. SI req.todo:
        → Ignorar todos los filtros excepto el obligatorio de selección única (D8-02, solo en el
          descargable 8) y pasar directo a A7.
  A3. Para cada filtro de control «rango»:
        · formato AAAA-MM-DD válido en desde y hasta (o vacío)
        · SI es obligatorio y faltan ambas fechas → "Elige el rango de fechas: es obligatorio."
        · SI es obligatorio y falta «Desde»        → "Falta la fecha «Desde»."
        · SI es obligatorio y falta «Hasta»        → "Falta la fecha «Hasta»."
        · SI desde > hasta   → "La fecha «Desde» no puede ser posterior a «Hasta»."
        · SI hasta > hoy     → "La fecha «Hasta» no puede ser posterior a hoy (DD/MM/AAAA)."
        · SI desde > hoy     → "La fecha «Desde» no puede ser posterior a hoy (DD/MM/AAAA)."
        // «hoy» es la fecha de Colombia del servidor (America/Bogota), no la del navegador.
  A4. Para cada filtro «multi» o «busqueda»:
        · cada valor pertenece a las opciones del filtro (estáticas en la definición, o
          consultadas cuando la lista es dinámica, p. ej. las entidades)
        · SI la opción está ligada a una casilla («Borrador» exige «Incluir borradores»;
          «seed-rme» exige «Incluir datos de prueba») y la casilla está desmarcada
          → "La opción «<etiqueta>» requiere marcar «<casilla>»."
  A5. Para cada filtro «unica»:
        · el valor pertenece a las opciones
        · SI es obligatorio y está vacío → "Elige el tipo de formulario: es obligatorio y define
          el archivo."   (D8-02)
  A6. Para cada filtro «sino»: el valor es "todos", "si" o "no".
  A7. Para cada filtro «cascada»: dep existe en DIVIPOLA y cada municipio de muns pertenece a ese
        departamento.
  A8. Casillas: solo puede ir en true la casilla que el descargable declara (borradores en el 3,
        prueba en el 6). Otra casilla en true → errores["casillas"] = "Casilla no válida."
  A9. Devolver el mapa errores (vacío = solicitud válida).
  → FIN SUB-FLUJO → CONTINÚA FLUJO GENERAL

┌─────────────────────────────────────────────────────────────┐
│  SUB-FLUJO B: Reservar el cupo y crear el trabajo (una sola transacción)│
└─────────────────────────────────────────────────────────────┘
  B1. tx := db.Begin()
  B2. Serializar por persona, para que dos solicitudes simultáneas no pasen el máximo:
        SELECT pg_advisory_xact_lock(hashtextextended('download_job:' || {UserICode}, 0))
        // Con una sola instancia (DEF-05) basta también un mutex por persona en el proceso.
  B3. Contar los trabajos en progreso de la persona:
        SELECT count(*) FROM salvia.download_job
         WHERE requested_by = {UserICode} AND status IN ('en_cola', 'en_ejecucion')
  B4. SI el conteo >= DOWNLOAD_MAX_PER_USER (3):
        → tx.Rollback()
        → Devolver «límite alcanzado» con enProgreso y maximo
        → FIN SUB-FLUJO (el PASO 8 responde 409)
      SI NO:
        → CONTINÚA en B5
  B5. Armar los valores del trabajo:
        id                      = gen_random_uuid()
        requested_by            = s.UserICode
        requested_role          = s.CurrentRole
        scope                   = {"tipo": "nacional"}
        download_key            = def.ID
        form_key                = consulta.FormKey            (solo descargable 8)
        filters                 = consulta.Filtros en JSON    (sin D8-02; solo los activos)
        filters_summary         = filtrosResumen (JSON)
        include_drafts          = consulta.IncluirBorradores
        include_test            = consulta.IncluirPrueba
        download_all            = consulta.TodoElDescargable
        status                  = 'en_cola'
        expected_rows           = expectedRows
        contains_personal_data  = def.ContieneDatosPersonales   (true en los 11; DEC-17)
        file_name               = def.ArchivoBase(form_key) + "_" + AAAAMMDD_HHMMSS + ".csv"
                                  // fecha y hora de Colombia de este instante (DEF-26)
        notification_email      = primer elemento de s.Emails, o NULL si no tiene (DEF-37)
        notification_url        = security_config.ResolveAppDomain(ctx.Request.Host)
                                  + "/descargas/" + id
        requested_at            = now()
  B6. INSERT INTO salvia.download_job (...) VALUES (...) RETURNING id, requested_at
  B7. tx.Commit()
      SI el INSERT o el Commit fallan:
        → tx.Rollback(); registrar el error técnico; el PASO 8 responde 500
  → FIN SUB-FLUJO → CONTINÚA FLUJO GENERAL

┌─────────────────────────────────────────────────────────────┐
│  SUB-FLUJO C: Aviso por correo (DEC-19, DEF-37)               │
└─────────────────────────────────────────────────────────────┘
  Solo se ejecuta cuando el trabajo quedó en «listo». Nunca para «fallido» ni «expirado».

  C1. SI job.notification_email es NULL o vacío (la cuenta no tiene correo):
        → Registrar en el log «aviso omitido: cuenta sin correo» (sin la dirección)
        → FIN SUB-FLUJO  (la pantalla de progreso no muestra el bloque del correo)
      SI NO:
        → CONTINÚA en C2
  C2. Armar el mensaje (sin adjuntos, sin filtros, sin datos de las personas atendidas):
        Asunto:  "Tu archivo de «{nombre del descargable}» está listo"
        Cuerpo (HTML):
          · "El archivo que pediste en SALVIA ya está completo."
          · Descargable: {nombre}{ · tipo de formulario, si es el 8}
          · Disponible hasta: {DD/MM/AAAA}        // expires_at, hora de Colombia
          · Enlace «Ver y descargar el archivo» → {job.notification_url}
          · "Para descargarlo debes iniciar sesión en SALVIA. El archivo incluye datos personales y
            sensibles: guárdalo y compártelo solo según la política de protección de datos."
  C3. Enviar con el envío de correo que ya existe en Salvia-KL:
        utils.EMail{
          FromEMail:    security_config.EMAIL_SERVER_FROM_USER,    // el mismo remitente que usa
          FromName:     security_config.EMAIL_SERVER_FROM_NAME,    // el restablecimiento de contraseña
          To:           []string{ job.notification_email },
          // ServerHost, ServerPort, Username y UserPassword salen de las constantes
          // security_config.EMAIL_SERVER_HOST_* que ya usa ResetPasswordController.
          Subject:      asunto de C2,
          Body:         cuerpo de C2
        }.SendEMail()
        // PEN-15: las credenciales hoy están escritas en el código y el cliente no verifica el
        // certificado TLS. Antes de enviar desde esta funcionalidad deben pasar a variables de
        // entorno. Los valores NO se copian en este documento ni en ningún otro.
  C4. SI SendEMail() devuelve nil:
        UPDATE salvia.download_job SET notified_at = now() WHERE id = {id}
        // La pantalla de progreso muestra «Te enviamos el aviso … a {correo} el {fecha} a las {hora}».
      SI devuelve error:
        UPDATE salvia.download_job SET notification_error = {mensaje técnico, máx. 500 caracteres}
         WHERE id = {id}
        // El trabajo SIGUE en «listo»: el archivo se descarga desde la pantalla igual.
        // No se reintenta en la v1 (ver GAPS).
  → FIN SUB-FLUJO → CONTINÚA FLUJO GENERAL (PASO 20)

┌─────────────────────────────────────────────────────────────┐
│  SUB-FLUJO D: Fallo del trabajo                               │
└─────────────────────────────────────────────────────────────┘
  Entra aquí cualquier error de la fase 2, un pánico recuperado (recover) o el vencimiento del
  tiempo máximo del trabajo.

  D1. Registrar el error completo en el log del servidor, con el id del trabajo.
  D2. Cerrar el archivo y borrar rutaTemporal y rutaFinal si existen (se ignora «no existe»).
  D3. UPDATE salvia.download_job
         SET status = 'fallido', finished_at = now(), file_path = NULL,
             error = {detalle técnico, máx. 2000 caracteres}
       WHERE id = {id} AND status IN ('en_cola', 'en_ejecucion')
      // El detalle es técnico (mensaje del driver o del código). Nunca una fila de datos.
      // La persona ve «No se pudo generar el archivo»; el detalle solo queda en el registro.
  D4. NO se envía correo (DEF-37; PEN-15 pregunta si debe avisarse también cuando falla).
  D5. Liberar el turno global (si no se había liberado).
  → TERMINAR ejecución del trabajo. La persona ve «fallido» en su próxima consulta (E-17) y
    hace una solicitud nueva desde «Descargas» (DEC-18).

  Red de seguridad: ejecutar() va envuelto en defer recover() y en defer turnos.Release()
  (con sync.Once), de modo que un pánico o un return anticipado nunca dejan un turno tomado ni un
  trabajo «en_ejecucion» para siempre.
```

## ⚠️ GAPS — Información pendiente

| Variable / decisión | Paso afectado |
| :--- | :--- |
| Nombre exacto del permiso nuevo (propuesta `data_downloads`) y alta en `PermissionsByRole` para `ad` y `sv` (DEF-29). | PASO 2 |
| Valor de `DOWNLOAD_MAX_CONCURRENT`: se propone 1 porque el pool de la base es de 2 conexiones; hay que medirlo con la base real. | Fase 2, PASO 11 |
| Tamaño del lote (propuesta 1.000 filas) y tiempo máximo por lote: medir con el Registro F2 (153 columnas) y con el Seguimiento V.4 (respuestas en la tabla dinámica `answer`, R-07). | PASO 15 |
| Tiempo máximo de un trabajo («generoso», DEF-10): se propone 120 minutos. | PASO 15 (L6) |
| Directorio de los archivos y si el disco es persistente en el despliegue (Render parece efímero): PEN-07, DEC-07, R-02. | PASO 13 |
| Protección contra fórmulas en celdas de texto libre: PEN-13 (no se aplica hasta decidir). | PASO 15 (L4) |
| Servidor de correo: credenciales hoy en el código, certificado TLS sin verificar, destinatario si la cuenta tiene varios correos o ninguno, aviso también al fallar, límite de envíos: PEN-15, R-08. | SUB-FLUJO C |
| Texto exacto del correo (asunto, saludo, remitente) y si lleva el logo de la entidad: lo define producto. | SUB-FLUJO C |
| Reintento del envío del correo si falla (la v1 no reintenta; el error queda en `notification_error`). | SUB-FLUJO C (C4) |
| Idempotencia del POST: si la red se corta después de crear el trabajo, la persona podría reenviar y crear dos. Propuesta: cabecera `Idempotency-Key` generada al abrir la ventana emergente. No está en la especificación. | PASO 8 |
| Orden de la cola cuando hay varias personas: se propone FIFO global (por `requested_at`); no hay prioridades en la v1. | Fase 2 (despachador) |
| Qué hacer con más de una instancia del backend: el archivo local, la cola en memoria y E-21 suponen una sola instancia (DEF-05, PEN-07, R-03). | Fase 2 |
| Espacio máximo en disco del directorio de archivos (R-06): sin límite definido en la v1. | PASO 13 |
| Pausa entre lotes (`DOWNLOAD_BATCH_PAUSE_MS`): 0 por defecto; ajustar si la API se vuelve lenta mientras corre un trabajo. | PASO 15 (L7) |

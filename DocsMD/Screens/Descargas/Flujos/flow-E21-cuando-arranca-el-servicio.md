# E-21 · Cuando arranca el servicio

> Al arrancar Salvia-KL, la función de descargas se deja lista y consistente: lee su
> configuración, prepara la carpeta de archivos, registra los 11 descargables, cierra los
> trabajos que quedaron a medias por un reinicio, arranca el ejecutor, publica las rutas y
> activa la tarea de vencimiento. Al apagar, deja los trabajos en ejecución en un estado claro.
>
> - Dónde se hace: `src/main.go`, siguiendo el patrón que ya usa (repositorio → servicio →
>   controlador, `RegisterRoutes(api)`).
> - Especificación: DEC-07, DEC-20, DEF-03 (interrumpidos), DEF-05 (una sola instancia), DEF-08
>   (ejecución), PEN-07, R-02, R-03.

```text
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🟢 EVENTO: Cuando arranca el servicio
   Tipo: Lifecycle
   Función(es): main()  →  download.Init(gormDB, config)  y  download.Shutdown(ctx)
   Código: E-21
   Prerequisito: la base de datos está disponible y la migración de salvia.download_job se aplicó
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Disparado por: el arranque del proceso de Salvia-KL (y, para el apagado, SIGINT o SIGTERM).

Sistemas involucrados: variables de entorno, base de datos, disco (DOWNLOAD_DIR), el
planificador de tareas (utils.Load) y el servidor HTTP (gin).

INPUT: {
  Variables de entorno (nombres propuestos; ver la lista completa en E-16):
    DOWNLOAD_DIR (obligatoria), DOWNLOAD_MAX_PER_USER, DOWNLOAD_MAX_CONCURRENT,
    DOWNLOAD_BATCH_SIZE, DOWNLOAD_BATCH_TIMEOUT_SEC, DOWNLOAD_MAX_RUNTIME_MIN,
    DOWNLOAD_RETENTION_DAYS, DOWNLOAD_LARGE_FILE_ROWS, DOWNLOAD_BATCH_PAUSE_MS
  gormDB: la conexión a la base (la que main.go crea con internaldb.NewGormDB)
}

ARRANQUE

PASO 1 — Leer y validar la configuración
  Cada valor numérico se lee con su valor por defecto y se verifica su rango
  (por ejemplo, DOWNLOAD_MAX_PER_USER ≥ 1, DOWNLOAD_BATCH_SIZE entre 100 y 5.000).

  SI DOWNLOAD_DIR no está definida, o algún valor es inválido:
    → Registrar el error con el nombre de la variable (nunca su valor si es una ruta
      interna sensible)
    → descargas.Disponible = false
    → Saltar al PASO 8 (el resto de Salvia sigue funcionando; los endpoints de descargas
      responderán 503)

  SI todo es válido:
    → CONTINÚA FLUJO GENERAL

PASO 2 — Preparar la carpeta de archivos
  os.MkdirAll(DOWNLOAD_DIR, 0700)
  Crear y borrar un archivo de prueba dentro de la carpeta.

  SI no se puede crear la carpeta o escribir en ella:
    → Registrar el error; descargas.Disponible = false; Saltar al PASO 8
  SI se puede:
    → Registrar el espacio libre (advertencia si es poco, R-06)
    → CONTINÚA FLUJO GENERAL

PASO 3 — Verificar la tabla del trabajo
  SELECT 1 FROM salvia.download_job LIMIT 0
  SI la tabla no existe (migración sin aplicar):
    → Registrar el error; descargas.Disponible = false; Saltar al PASO 8
  SI existe:
    → CONTINÚA FLUJO GENERAL
  // La tabla se crea con una migración SQL (migrationsProd/AAAAMMDD_download_job.sql), no la
  // crea el arranque. Ver related-tables.md.

PASO 4 — Registrar los 11 descargables y validar sus definiciones
  Registry.Register(d01{}) … Registry.Register(d11{})
  Para cada uno se comprueba: ID único entre 1 y 11, nombre y base del archivo no vacías (solo
  letras minúsculas, números y guion bajo), ids de filtro únicos, un filtro obligatorio de rango,
  columnas con encabezado y, en el 8, cuatro tipos de formulario.
  SI una definición es inválida:
    → Registrar el error (id del descargable y qué falló)
    → Quitar ese descargable del registro (no sale en el catálogo ni se puede pedir)
    → Los demás siguen disponibles

PASO 5 — Recuperar lo que quedó a medias (DEF-03)
  // Se hace ANTES de arrancar el ejecutor: ningún trabajo de este proceso está corriendo.
  UPDATE salvia.download_job
     SET status = 'fallido', finished_at = now(),
         error = 'Interrumpido por reinicio del servicio'
   WHERE status IN ('en_cola', 'en_ejecucion')
  RETURNING id
  Borrar de DOWNLOAD_DIR todos los archivos «.part» (nadie los está escribiendo).
  Registrar cuántos trabajos se cerraron.
  // Con una sola instancia (DEF-05) esto es seguro. Con varias, cerraría trabajos ajenos que
  // siguen vivos: ver GAPS.

PASO 6 — Arrancar el ejecutor
  runner := NewRunner(db, pipeline, mailer, config)   // cola FIFO en memoria + semáforo de
                                                      // DOWNLOAD_MAX_CONCURRENT turnos
  go runner.Dispatch()                                // el despachador de E-16, fase 2

PASO 7 — Publicar las rutas y la tarea programada
  downloadCtrl := salvia_ctrl.NewDownloadController(downloadService)
  downloadCtrl.RegisterRoutes(api)       // las 6 rutas /api/v1/descargas… (E-14 a E-19)
  taskFuncs["ExpireDownloadFiles"] = expirer.Run
  // Debe quedar en el mapa ANTES de go utils.Load(taskFuncs); la entrada correspondiente va en
  // src/config/tasks.json. Ver E-20.
  → Calentar el catálogo en segundo plano (E-14, SUB-FLUJO A), sin bloquear el arranque.

PASO 8 — Registrar el resultado del arranque
  Log: «Descargas: disponibles» o «Descargas: NO disponibles (motivo)», cantidad de descargables
  registrados y de trabajos cerrados por el reinicio.

APAGADO ORDENADO (SIGINT o SIGTERM)

PASO 9 — Detener la entrada de trabajos nuevos
  runner.Stop()  → Enqueue() empieza a responder «apagándose»; E-16 contesta 503.

PASO 10 — Cerrar los trabajos que corren
  Cancelar el contexto de cada trabajo en ejecución con la causa «interrumpido por apagado».
  Cada uno ejecuta el sub-flujo D de E-16 (borra el .part, marca «fallido») y termina.
  Esperar hasta 10 s a que terminen.
  SI pasan los 10 s:
    → Dejar el resto como está: al arrancar de nuevo, el PASO 5 los marca «fallido».

PASO 11 — Seguir con el apagado que ya existe
  srv.Shutdown(ctx) → cerrar el grupo de GORM → cerrar el grupo legacy (commondb).
  // Se inserta el cierre del ejecutor justo antes de cerrar el grupo de GORM, porque los
  // trabajos aún necesitan la base para marcarse «fallido».

→ FIN EJECUCIÓN ✓
```

## ⚠️ GAPS — Información pendiente

| Variable / decisión | Paso afectado |
| :--- | :--- |
| Una sola instancia (DEF-05, PEN-07, R-03): el PASO 5 cierra todo lo que esté «en cola» o «en ejecución». Con más instancias hay que marcar cada trabajo con la instancia que lo ejecuta (columna `worker_id` y latido) y recuperar solo los de instancias caídas. | PASO 5 |
| Disco efímero (R-02): si el contenedor se recrea, DOWNLOAD_DIR se vacía y los trabajos «listo» quedan sin archivo; E-17, E-19 y E-20 lo detectan y los muestran como «expirado». Para que los archivos sobrevivan, DOWNLOAD_DIR debe ser un volumen persistente. | PASO 2 |
| Qué hacer si una definición es inválida: aquí se quita el descargable y se sigue; la alternativa es abortar el arranque. Se propone no tumbar Salvia por la función de descargas. | PASO 4 |
| `go utils.Load(taskFuncs)` se llama antes de crear la base en `main.go`; hay que mover esa llamada o armar el mapa después de crear `gormDB` (E-20). | PASO 7 |
| Tiempo de espera del apagado (10 s) igual al de `srv.Shutdown`; si se necesita más, hay que alinear el tiempo que da la infraestructura antes de forzar el cierre (por ejemplo, el periodo de gracia del orquestador). | PASO 10 |
| Dónde viven los valores de configuración: variables de entorno (propuesta) o `config/*.json` incrustado. Las credenciales del servidor de correo no se tocan aquí (R-08, PEN-15). | PASO 1 |

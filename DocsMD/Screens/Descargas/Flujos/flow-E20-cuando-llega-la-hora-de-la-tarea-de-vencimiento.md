# E-20 · Cuando llega la hora de la tarea de vencimiento

> Una tarea programada borra los archivos que pasaron de 5 días, marca esas descargas como
> «expirado» y deja la carpeta y la tabla en orden: archivos huérfanos, archivos que
> desaparecieron y trabajos que quedaron «en ejecución» sin que nadie los esté ejecutando.
>
> - Se registra en el planificador que ya existe en Salvia-KL (`utils.Load(taskFuncs)`) y se
>   activa en [E-21](flow-E21-cuando-arranca-el-servicio.md).
> - Especificación: DEC-08 (vigencia de 5 días), DEF-01 (estados), DEF-03 (interrumpidos),
>   DEF-14 (borrado lógico no aplica: aquí se borra el archivo, no la fila), R-02 (disco
>   efímero), R-06 (espacio en disco).

```text
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🟢 EVENTO: Cuando llega la hora de la tarea de vencimiento
   Tipo: Backend/Scheduled
   Función: DownloadExpirer.Run()                       (func() registrada en taskFuncs)
   Código: E-20
   Prerequisito: E-21 (la tarea se registra al arrancar el servicio)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Disparado por: el planificador de Salvia-KL (src/common/utils/TaskScheduler.go). Cada vez que
               vence el intervalo lanza la función en una goroutine nueva (executeTask).
               Entrada en src/config/tasks.json:
                 { "name": "Vencer archivos de descargas", "id": "ExpireDownloadFiles",
                   "schedule_type": "interval", "interval_seconds": 3600, "enabled": true }
               y, en src/main.go: taskFuncs["ExpireDownloadFiles"] = expirer.Run

Sistemas involucrados: base de datos (tabla salvia.download_job) y el disco (DOWNLOAD_DIR).

INPUT: {
  Sin parámetros. Usa la configuración: DOWNLOAD_DIR, DOWNLOAD_RETENTION_DAYS (5),
  DOWNLOAD_MAX_RUNTIME_MIN (120).
}

FLUJO

PASO 1 — Evitar que dos corridas se encimen
  // El planificador lanza una corrida nueva en cada intervalo aunque la anterior no haya
  // terminado.
  SI no se puede tomar el cerrojo de la tarea (mutex.TryLock() == false):
    → Registrar «corrida omitida: la anterior sigue en curso»
    → TERMINAR ejecución
  SI se toma:
    → CONTINÚA FLUJO GENERAL (el cerrojo se suelta al terminar, con defer)

PASO 2 — Vencer los archivos que cumplieron su vigencia
  ↺ HASTA 10 vueltas por corrida:
      filas := SELECT id, file_path FROM salvia.download_job
                WHERE status = 'listo' AND expires_at <= now()
                ORDER BY expires_at LIMIT 200
      SI no hay filas:
        → SALIR del bucle
      Para cada fila:
        a) SI file_path está dentro de DOWNLOAD_DIR: os.Remove(file_path)
             - Si el archivo ya no existe, no es un error.
             - Si falla por otra causa: registrar el error y dejar la fila como está (se
               reintenta en la próxima corrida).
        b) UPDATE salvia.download_job SET status = 'expirado', file_path = NULL
            WHERE id = {id} AND status = 'listo'
           // El filtro por estado evita pisar una fila que otro proceso cambió.
      SI vinieron menos de 200 filas:
        → SALIR del bucle

PASO 3 — Marcar como expirados los archivos que desaparecieron antes de tiempo (R-02)
  filas := SELECT id, file_path FROM salvia.download_job WHERE status = 'listo'
  Para cada fila:
    SI el archivo no existe en disco:
      → UPDATE … SET status = 'expirado', file_path = NULL WHERE id = {id} AND status = 'listo'
  // Pasa si se perdió el disco o se reinició el contenedor. El estado «expirado» le dice la
  // verdad a la persona: «El archivo ya no está disponible» (E-07).

PASO 4 — Cerrar los trabajos que quedaron colgados
  UPDATE salvia.download_job
     SET status = 'fallido', finished_at = now(),
         error = 'Tiempo máximo excedido (cerrado por la tarea de vencimiento)'
   WHERE status = 'en_ejecucion'
     AND started_at < now() - make_interval(mins => DOWNLOAD_MAX_RUNTIME_MIN + 10)
  UPDATE … SET status = 'fallido', finished_at = now(), error = 'Nunca arrancó'
   WHERE status = 'en_cola' AND requested_at < now() - interval '24 hours'
  // Red de seguridad: el ejecutor ya corta por tiempo máximo y E-21 limpia al arrancar. Esto
  // solo cubre una goroutine pegada o un proceso que murió sin pasar por E-21.

PASO 5 — Borrar lo que sobra en la carpeta
  existentes := nombres de archivo en DOWNLOAD_DIR
  vivos := SELECT file_path FROM salvia.download_job WHERE status = 'listo'
  Para cada archivo de la carpeta:
    SI termina en «.part» y tiene más de DOWNLOAD_MAX_RUNTIME_MIN + 10 minutos:
      → Borrarlo (quedó de un trabajo que ya no existe)
    SI termina en «.csv», no está en «vivos» y tiene más de 1 hora:
      → Borrarlo (huérfano; la hora de gracia cubre el instante entre renombrar el archivo y
        marcar el trabajo «listo» en E-16, pasos 16 y 17)
    SI NO:
      → Dejarlo
  // Los nombres son aleatorios (16 bytes en hexadecimal): ningún archivo se asocia a una
  // persona por su nombre.

PASO 6 — Registrar el resultado en el log técnico
  Log: cuántos vencieron, cuántos desaparecidos, cuántos trabajos cerrados, cuántos archivos
  huérfanos se borraron, bytes liberados y duración. Sin nombres de archivo, filtros ni correos.

→ FIN EJECUCIÓN ✓
```

## ⚠️ GAPS — Información pendiente

| Variable / decisión | Paso afectado |
| :--- | :--- |
| Frecuencia: se propone cada hora. Un archivo puede quedar hasta 1 hora más de los 5 días; para la persona no cambia nada, porque E-17, E-18 y E-19 calculan «expirado» por la fecha al consultar. | Disparado por |
| El planificador de Salvia-KL lee `tasks.json` desde los archivos incrustados (`ConfigAssets`): agregar la tarea exige reconstruir el servicio. Además, `go utils.Load(taskFuncs)` se invoca antes de crear la conexión a la base en `main.go`: la entrada debe agregarse a `taskFuncs` antes de ese `go`, con una función que tome la base de un objeto ya construido (o mover la llamada después de crear `gormDB`). | Disparado por |
| Con varias instancias (R-03) cada una correría la tarea: las actualizaciones son idempotentes (filtran por estado) y el borrado tolera archivos inexistentes, pero la limpieza de huérfanos solo vería su propio disco. | PASO 5 |
| Alerta por poco espacio en disco (R-06): fuera de alcance de esta tarea; se propone un registro de advertencia con el espacio libre de DOWNLOAD_DIR en cada corrida. | PASO 6 |
| Conservar o borrar las filas viejas de la tabla (los trabajos «expirado» y «fallido» antiguos): la v1 las conserva (sirven de historial en «Mis descargas»). Si crece, se define un archivado. | — |

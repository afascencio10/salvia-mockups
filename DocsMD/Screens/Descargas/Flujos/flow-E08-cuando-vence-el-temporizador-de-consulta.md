# E-08 · Cuando vence el temporizador de consulta

> El ciclo del sondeo: cada vez que termina una consulta y la descarga sigue en progreso, se arma
> un temporizador; al vencer, se consulta otra vez. También es el que gobierna la espera
> creciente cuando una consulta falla.
>
> - Prototipo: `programar(ms)` y `consultar()` dentro de `crearSondeo` (`sondeoDescarga.js`);
>   constantes `INTERVALO_CONSULTA_MS` y `ESPERAS_REINTENTO_MS` (`descargasSimulacion.js`).
> - La consulta y la publicación del resultado están en
>   [E-07, sub-flujo A](flow-E07-cuando-carga-la-pantalla-de-progreso.md).
> - Especificación: DEF-39 (reglas del sondeo), §3.2.

```text
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🟢 EVENTO: Cuando vence el temporizador de consulta
   Tipo: Lifecycle
   Función(es): consultar()         (llamada por el setTimeout que arma programar(ms))
   Código: E-08
   Prerequisito: E-07 (sondeo iniciado) y estado en_cola o en_ejecucion (o una consulta
                 anterior fallida)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Disparado por: el temporizador armado al terminar la consulta anterior. Su duración es:
    • 3 s mientras la descarga está en cola o en ejecución;
    • 3, 6, 12, 24 y 30 s, en ese orden, si las consultas anteriores fallan (después de la
      quinta falla seguida se repite 30 s). Una consulta exitosa vuelve a los 3 s.

INPUT: {
  id:          identificador del trabajo                    → URL (E-07)
  estado:      vivo, activo, enVuelo, pendiente, fallos     → estado interno del sondeo
  visibilidad: document.visibilityState                     → navegador
}

FRONTEND

PASO 1 — Verificar que el sondeo sigue vivo
  SI vivo == false (la persona ya salió de la pantalla):
    → No consultar.
    → TERMINAR ejecución

  SI vivo == true:
    → CONTINÚA FLUJO GENERAL

PASO 2 — Verificar la visibilidad de la pestaña
  SI la pestaña está oculta:
    → No consultar. Publicar { pausada: true, proxima: null }; el indicador muestra «En
      pausa…».
    → TERMINAR ejecución (E-10 retoma la consulta al volver a ser visible)

  SI la pestaña está visible:
    → CONTINÚA FLUJO GENERAL

PASO 3 — Verificar que no haya otra consulta en vuelo
  SI enVuelo == true:
    → pendiente = true; la consulta que está en vuelo, al terminar, lanza otra.
    → TERMINAR ejecución

  SI enVuelo == false:
    → CONTINÚA FLUJO GENERAL

PASO 4 — Consultar el estado y publicar el resultado
  GET /api/v1/descargas/{id}
  → Ver flujo: E-07 · SUB-FLUJO A «Consultar y publicar» (pasos A5 a A10)

PASO 5 — Resultado del ciclo
  SEGÚN la respuesta que procesó el sub-flujo A:
    CASO 200 con estado en_cola o en_ejecucion:
      → Se arma un nuevo temporizador de 3 s: el ciclo continúa.
    CASO 200 con estado listo, fallido o expirado:
      → No se arma temporizador: el ciclo termina. Se detiene el reloj de 1 s.
    CASO 404:
      → No se arma temporizador: el ciclo termina («No encontramos esta descarga»).
    CASO error de red o 5xx:
      → Se arma un temporizador con la espera creciente (3, 6, 12, 24, 30 s); se conservan los
        últimos datos mostrados.

→ FIN EJECUCIÓN ✓
```

## ⚠️ GAPS — Información pendiente

| Variable / decisión | Paso afectado |
| :--- | :--- |
| Valores del intervalo (3 s) y de las esperas por falla (3, 6, 12, 24, 30 s): vienen del prototipo y de DEF-39; falta confirmarlos con infraestructura. | Disparado por |
| Variación aleatoria (*jitter*) de unos cientos de milisegundos en cada temporizador para que muchas pestañas no consulten al mismo tiempo. No está en el prototipo ni en la especificación. | PASO 4 |
| Tiempo máximo de la petición (propuesta: 10 s): el prototipo no lo define. Una consulta que no responde mantendría al sondeo en vuelo indefinidamente. | PASO 4 |

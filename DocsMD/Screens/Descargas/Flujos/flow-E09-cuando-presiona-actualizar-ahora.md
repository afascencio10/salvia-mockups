# E-09 · Cuando presiona «Actualizar ahora»

> La persona no quiere esperar al próximo ciclo del sondeo y pide la consulta ya. El mismo
> manejador sirve para «Reintentar ahora», el botón que aparece cuando las consultas fallan.
>
> - Prototipo: `consultarYa()` en `crearSondeo` (`sondeoDescarga.js`); botones en
>   `IndicadorSondeo`, `AvisoSinConexion` y `ErrorDeCarga` (`DescargaProgreso.jsx`).
> - La consulta y la publicación del resultado son el
>   [sub-flujo A de E-07](flow-E07-cuando-carga-la-pantalla-de-progreso.md).
> - Especificación: DEF-39.

```text
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🟢 EVENTO: Cuando presiona «Actualizar ahora»
   Tipo: User Interaction
   Función(es): consultarYa()                         (prototipo: sondeoDescarga.js)
   Código: E-09
   Prerequisito: E-07 (sondeo iniciado)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Disparado por (los tres controles ejecutan lo mismo):
  a) «Actualizar ahora»  → indicador del sondeo; solo se ve si la descarga está en cola o en
                           ejecución y no hay fallos pendientes.
  b) «Reintentar ahora»  → aviso rojo «No pudimos actualizar el estado»; se ve cuando hay datos
                           en pantalla y las últimas consultas fallaron.
  c) «Reintentar ahora»  → pantalla «No pudimos consultar el estado de la descarga»; se ve
                           cuando la primera consulta falló y aún no hay datos.

INPUT: {
  id:         identificador del trabajo               → URL (E-07)
  consultando: hay una consulta en vuelo              → estado del sondeo
}

FRONTEND

PASO 1 — Ignorar el clic si no corresponde
  SI consultando == true:
    → El botón está deshabilitado: no se hace nada. (Una consulta a la vez.)
    → TERMINAR ejecución

  SI vivo == false (la persona ya salió de la pantalla):
    → No se hace nada.
    → TERMINAR ejecución

  SI consultando == false y vivo == true:
    → CONTINÚA FLUJO GENERAL

PASO 2 — Retomar el sondeo
  activo = true          // si el sondeo estaba esperando un reintento, vuelve al ritmo normal
  Arrancar el reloj de 1 s si estaba detenido.

PASO 3 — Consultar ya
  Cancelar el temporizador pendiente (el de 3 s o el del reintento con espera creciente).
  GET /api/v1/descargas/{id}
  → Ver flujo: E-07 · SUB-FLUJO A «Consultar y publicar» (pasos A2 a A10)
  // Mientras responde, el botón se deshabilita y el indicador dice «Consultando el estado…».

PASO 4 — Resultado
  SEGÚN la respuesta que procesó el sub-flujo A:
    CASO 200 con estado en_cola o en_ejecucion:
      → Se pinta lo nuevo, desaparece el aviso de «Sin conexión» (fallos = 0) y se arma el
        siguiente ciclo de 3 s. (E-08)
    CASO 200 con estado listo, fallido o expirado:
      → Se pinta el estado final; el sondeo se detiene.
    CASO 404:
      → Se pinta «No encontramos esta descarga»; el sondeo se detiene.
    CASO error de red o 5xx:
      → fallos += 1; se conservan los datos que había; el siguiente reintento usa la espera
        creciente (3, 6, 12, 24, 30 s). El botón vuelve a habilitarse.

→ FIN EJECUCIÓN ✓
```

## ⚠️ GAPS — Información pendiente

| Variable / decisión | Paso afectado |
| :--- | :--- |
| Límite de uso: un clic repetido con respuestas rápidas puede generar muchas consultas. El botón se deshabilita mientras consulta; falta decidir si hay un mínimo entre consultas manuales (propuesta: 1 s). | PASO 1 |
| El prototipo no muestra confirmación de «actualizado»; solo cambia «Última actualización: justo ahora». Se mantiene así. | PASO 4 |

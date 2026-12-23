# Accesos por Rol — Prototipo Salvia

Qué pantallas usa cada rol y si están enlazadas en el Sidebar o solo son accesibles por navegación interna (deep-link, ej. "Ver caso →", "Ver detalle →").

> **Importante:** este es un prototipo sin autenticación ni control de acceso real. El Sidebar muestra **todos** los ítems a cualquier persona que abra la app — no hay restricción real por rol. Este documento describe la **audiencia prevista** de cada pantalla según su diseño, no una regla que el código haga cumplir.

## Cómo leer la columna "Fuente"

| Marca | Significado |
|---|---|
| ✅ Código | Hay un selector "Rol (prototipo)" en la pantalla, o el rol está escrito literalmente en el texto de la UI (ej. "Vista supervisora"). |
| 📄 Doc previa | Confirmado en `PANTALLAS.md` o `PROTOTIPO_BARRERAS.md`. |
| 🔍 Inferido | Deducido del nombre, contenido o propósito de la pantalla — no hay una marca explícita en el código. |

---

## Roles identificados

| Rol | Descripción |
|---|---|
| **Supervisor** | Coordina el equipo de agentes, reasigna casos/seguimientos, aprueba gestiones. |
| **Administrador** | Administra la plataforma. Por ahora solo tiene la pantalla de Descargas (rol `ad` de la especificación de descargas). |
| **Agente de Seguimiento** | Ejecuta los seguimientos con la víctima, gestiona el caso día a día. |
| **Enlace Territorial** | Gestiona barreras y entidades en campo; reporta casos nuevos que encuentra en territorio. |
| **Entidad** | Usuario de una institución externa (Policía, Hospital, Fiscalía, etc.) referida en un caso. |
| **Agente de Notificaciones** | Revisa, radica y da seguimiento a la respuesta de oficios. |
| **Abogado** | Aprueba jurídicamente los oficios antes de radicarlos. |
| **Psicóloga / Trabajadora Social** | Equipo de atención psicosocial; ejecuta remisiones y sesiones. |
| **Agente de Medidas** | Gestiona remisiones de medidas de emergencia. |
| **Cruz Roja** | Otorga las medidas de emergencia ya aprobadas. |
| **Agente Integral** | Módulo de feminicidio: reporta posibles casos y diligencia la apertura oficial del caso (datos mínimos). |
| **Agente de Familiares** | Módulo de feminicidio: llama a la familia y diligencia, en paralelo, el registro del caso (13 secciones) y los seguimientos recurrentes. Un solo agente por caso. |
| **Supervisión de Familiares** | Módulo de feminicidio: valida las aperturas, asigna y reasigna los casos a los agentes de familiares y reabre casos cerrados. |

---

## Por rol

### Supervisor

| Pantalla | Ruta | En Sidebar | Fuente |
|---|---|---|---|
| Casos reportados | `/casos` | ✅ Sí | 🔍 Inferido |
| Detalle del Caso | `/casos/:casoId` | ❌ No (deep-link) | 🔍 Inferido |
| Detalle de Barrera | `/casos/:casoId/barreras/:barreraId` | ❌ No (deep-link) | 🔍 Inferido |
| Detalle de Entidad | `/casos/:casoId/entidades/:entidadId` | ❌ No (deep-link) | ✅ Código — selector de rol |
| Seguimientos Área | `/seguimientos-area` | ✅ Sí | ✅ Código — "Vista supervisora · Todos los agentes del equipo" |
| Remisiones Psicosocial | `/remisiones-psicosocial` | ✅ Sí | 📄 Doc previa (`PANTALLAS.md`) |
| Administrar Duplas | `/remisiones-psicosocial/duplas` | ❌ No (deep-link desde Remisiones Psicosocial) | 🔍 Inferido |
| Detalle Remisión Psicosocial | `/remisiones-psicosocial/:remisionId` | ❌ No (deep-link) | 🔍 Inferido |
| Remisiones Medidas | `/remisiones-medidas` | ✅ Sí | 📄 Doc previa (`PANTALLAS.md`) |
| Detalle Medida de Emergencia | `/medidas-emergencia/:medidaId` | ❌ No (deep-link) | ✅ Código — selector de rol |
| Descargas | `/descargas` | ✅ Sí | Especificación de descargas (solo Supervisor y Administrador) |
| Mis descargas | `/descargas/mis-descargas` | ❌ No (pestaña de Descargas) | Especificación de descargas |
| Seguimiento de una descarga | `/descargas/:trabajoId` | ❌ No (deep-link al confirmar) | Especificación de descargas |
| Reportes de feminicidio | `/feminicidio/reportes` | ✅ Sí (solo lectura) | 🔍 Inferido |
| Casos de feminicidio | `/feminicidio/casos` | ✅ Sí (solo lectura) | 🔍 Inferido |
| Detalle del caso de feminicidio | `/feminicidio/casos/:casoId` | ❌ No (deep-link) | 🔍 Inferido |

### Administrador

| Pantalla | Ruta | En Sidebar | Fuente |
|---|---|---|---|
| Descargas | `/descargas` | ✅ Sí | Especificación de descargas (solo Supervisor y Administrador) |
| Mis descargas | `/descargas/mis-descargas` | ❌ No (pestaña de Descargas) | Especificación de descargas |
| Seguimiento de una descarga | `/descargas/:trabajoId` | ❌ No (deep-link al confirmar) | Especificación de descargas |
| Casos de feminicidio | `/feminicidio/casos` | ✅ Sí (solo lectura) | 🔍 Inferido |
| Detalle del caso de feminicidio | `/feminicidio/casos/:casoId` | ❌ No (deep-link) | 🔍 Inferido |

### Agente de Seguimiento

| Pantalla | Ruta | En Sidebar | Fuente |
|---|---|---|---|
| Casos reportados | `/casos` | ✅ Sí | 🔍 Inferido |
| Detalle del Caso | `/casos/:casoId` | ❌ No (deep-link) | 🔍 Inferido |
| Detalle de Barrera | `/casos/:casoId/barreras/:barreraId` | ❌ No (deep-link) | 🔍 Inferido |
| Detalle de Entidad | `/casos/:casoId/entidades/:entidadId` | ❌ No (deep-link) | ✅ Código — selector de rol |
| Mis Seguimientos | `/mis-seguimientos` | ✅ Sí | 🔍 Inferido (sidebar muestra "Agente López") |
| Notificaciones Salvia | `/notificaciones-salvia` | ✅ Sí | ✅ Código — selector de rol (`ESTADOS_POR_ROL`) |
| Directorio de Entidades | `/directorio-entidades` | ✅ Sí | Pedido explícito de esta conversación |
| Detalle Medida de Emergencia | `/medidas-emergencia/:medidaId` | ❌ No (deep-link) | ✅ Código — selector de rol |

### Enlace Territorial

| Pantalla | Ruta | En Sidebar | Fuente |
|---|---|---|---|
| Reportar Caso | `/reportar-caso` | ✅ Sí | Pedido explícito de esta conversación |
| Detalle de Barrera | `/casos/:casoId/barreras/:barreraId` | ❌ No (deep-link) | Pedido explícito — "registrar gestión completada por iniciativa propia" |
| Detalle de Entidad | `/casos/:casoId/entidades/:entidadId` | ❌ No (deep-link) | ✅ Código — selector de rol |
| Mis Barreras | `/mis-barreras` | ✅ Sí | 📄 Doc previa — "pantalla exclusiva del Enlace Territorial" |
| Barreras Departamento | `/barreras-departamento` | ✅ Sí | Pedido explícito de esta conversación |
| Medidas Territorial | `/medidas-enlace-territorial` | ✅ Sí | 📄 Doc previa (`PANTALLAS.md`) |
| Detalle Medida de Emergencia | `/medidas-emergencia/:medidaId` | ❌ No (deep-link) | ✅ Código — selector de rol |
| Directorio de Entidades | `/directorio-entidades` | ✅ Sí | Pedido explícito de esta conversación |
| Reportar feminicidio | `/feminicidio/reportar` | ✅ Sí | 🔍 Inferido — reporta lo que encuentra en territorio |

### Entidad

| Pantalla | Ruta | En Sidebar | Fuente |
|---|---|---|---|
| Detalle de Entidad | `/casos/:casoId/entidades/:entidadId` | ❌ No (deep-link) | ✅ Código — selector de rol |
| Casos Entidad | `/casos-entidad` | ✅ Sí | Pedido explícito de esta conversación |
| Mis Tareas Entidad | `/mis-tareas-entidad` | ✅ Sí | Pedido explícito de esta conversación |

### Agente de Notificaciones

| Pantalla | Ruta | En Sidebar | Fuente |
|---|---|---|---|
| Notificaciones Salvia | `/notificaciones-salvia` | ✅ Sí | ✅ Código — selector de rol |

### Abogado

| Pantalla | Ruta | En Sidebar | Fuente |
|---|---|---|---|
| Notificaciones Salvia | `/notificaciones-salvia` | ✅ Sí | ✅ Código — selector de rol |

### Psicóloga / Trabajadora Social

| Pantalla | Ruta | En Sidebar | Fuente |
|---|---|---|---|
| Mis Remisiones Psicosocial | `/mis-remisiones-psicosocial` | ✅ Sí | 📄 Doc previa — "Mis Remisiones Psicosocial (Psicóloga)" |
| Calendario Psicosocial | `/calendario-psicosocial` | ✅ Sí | 🔍 Inferido |
| Detalle Remisión Psicosocial | `/remisiones-psicosocial/:remisionId` | ❌ No (deep-link) | 🔍 Inferido |

### Agente de Medidas

| Pantalla | Ruta | En Sidebar | Fuente |
|---|---|---|---|
| Mis Remisiones Medidas | `/mis-remisiones-medidas` | ✅ Sí | 📄 Doc previa — "Mis Remisiones Medidas (Agente Medidas)" |
| Detalle Medida de Emergencia | `/medidas-emergencia/:medidaId` | ❌ No (deep-link) | ✅ Código — selector de rol |

### Cruz Roja

| Pantalla | Ruta | En Sidebar | Fuente |
|---|---|---|---|
| Remisiones Medidas | `/remisiones-medidas` | ✅ Sí | 📄 Doc previa — "Remisiones Medidas (Supervisor + Cruz Roja)" |
| Detalle Medida de Emergencia | `/medidas-emergencia/:medidaId` | ❌ No (deep-link) | ✅ Código — selector de rol |

### Agente Integral (módulo de feminicidio)

| Pantalla | Ruta | En Sidebar | Fuente |
|---|---|---|---|
| Reportar feminicidio | `/feminicidio/reportar` | ✅ Sí | Notas del producto (N-02) — el reporte avisa de un posible caso |
| Reportes de feminicidio | `/feminicidio/reportes` | ✅ Sí | 🔍 Inferido — bandeja de reportes por registrar; desde aquí abre el caso o lo descarta |
| Apertura del caso | `/feminicidio/apertura/:reporteId` (también `/feminicidio/apertura` y `/feminicidio/apertura/corregir/:casoId`) | ❌ No (deep-link: «Abrir caso» o «Corregir») | Notas del producto (N-02) — "el formulario de registro lo llena el Agente Integral" |
| Casos de feminicidio | `/feminicidio/casos` | ✅ Sí (solo «Corregir» las aperturas devueltas) | 🔍 Inferido |
| Detalle del caso de feminicidio | `/feminicidio/casos/:casoId` | ❌ No (deep-link) | 🔍 Inferido — solo lectura |

### Supervisión de Familiares (módulo de feminicidio)

| Pantalla | Ruta | En Sidebar | Fuente |
|---|---|---|---|
| Casos de feminicidio | `/feminicidio/casos` | ✅ Sí | Pedido explícito — "después del registro hay una pantalla en la cual el supervisor asigna los casos"; Notas del producto (N-01, N-07: valida antes de asignar) |
| Reportes de feminicidio | `/feminicidio/reportes` | ✅ Sí (solo lectura) | 🔍 Inferido |
| Reportar feminicidio | `/feminicidio/reportar` | ✅ Sí | 🔍 Inferido |
| Detalle del caso de feminicidio | `/feminicidio/casos/:casoId` | ❌ No (deep-link) | Pedido explícito — trazabilidad de lo que pasa con el caso; solo lectura |
| Formulario de seguimiento (consulta) | `/feminicidio/casos/:casoId/seguimiento/:segId` | ❌ No (deep-link) | 🔍 Inferido — solo lectura |

### Agente de Familiares (módulo de feminicidio)

| Pantalla | Ruta | En Sidebar | Fuente |
|---|---|---|---|
| Mis casos de feminicidio | `/feminicidio/mis-casos` | ✅ Sí | Notas del producto (N-03) — lista de casos para los agentes de feminicidio |
| Detalle del caso de feminicidio | `/feminicidio/casos/:casoId` | ❌ No (deep-link) | Notas del producto (N-03, N-04) — secciones con modo edición; edita solo el agente asignado y dentro de una llamada (N-05, N-06) |
| Formulario de seguimiento | `/feminicidio/casos/:casoId/seguimiento` (y `/:segId` para consultar uno cerrado) | ❌ No (deep-link) | Notas del producto (N-05) — formulario repetitivo |

---

## Anexo — Todas las pantallas (vista cruzada)

21 pantallas están en el Sidebar; 11 son solo accesibles por navegación interna (pantallas de "Detalle", modales de pantalla completa, las pestañas de Descargas y los formularios del módulo de feminicidio).

| Pantalla | Ruta | En Sidebar |
|---|---|---|
| Casos reportados | `/casos` | ✅ |
| Reportar Caso | `/reportar-caso` | ✅ |
| Detalle del Caso | `/casos/:casoId` | ❌ |
| Detalle de Barrera | `/casos/:casoId/barreras/:barreraId` | ❌ |
| Detalle de Entidad | `/casos/:casoId/entidades/:entidadId` | ❌ |
| Seguimientos Área | `/seguimientos-area` | ✅ |
| Mis Seguimientos | `/mis-seguimientos` | ✅ |
| Notificaciones Salvia | `/notificaciones-salvia` | ✅ |
| Mis Barreras | `/mis-barreras` | ✅ |
| Barreras Departamento | `/barreras-departamento` | ✅ |
| Remisiones Psicosocial | `/remisiones-psicosocial` | ✅ |
| Administrar Duplas | `/remisiones-psicosocial/duplas` | ❌ |
| Mis Remisiones Psicosocial | `/mis-remisiones-psicosocial` | ✅ |
| Detalle Remisión Psicosocial | `/remisiones-psicosocial/:remisionId` | ❌ |
| Calendario Psicosocial | `/calendario-psicosocial` | ✅ |
| Remisiones Medidas | `/remisiones-medidas` | ✅ |
| Mis Remisiones Medidas | `/mis-remisiones-medidas` | ✅ |
| Medidas Territorial | `/medidas-enlace-territorial` | ✅ |
| Detalle Medida de Emergencia | `/medidas-emergencia/:medidaId` | ❌ |
| Casos Entidad | `/casos-entidad` | ✅ |
| Mis Tareas Entidad | `/mis-tareas-entidad` | ✅ |
| Directorio de Entidades | `/directorio-entidades` | ✅ |
| Descargas | `/descargas` | ✅ |
| Mis descargas | `/descargas/mis-descargas` | ❌ |
| Seguimiento de una descarga | `/descargas/:trabajoId` | ❌ |
| Reportar feminicidio | `/feminicidio/reportar` | ✅ |
| Reportes de feminicidio | `/feminicidio/reportes` | ✅ |
| Apertura del caso (feminicidio) | `/feminicidio/apertura/:reporteId` | ❌ |
| Casos de feminicidio | `/feminicidio/casos` | ✅ |
| Mis casos de feminicidio | `/feminicidio/mis-casos` | ✅ |
| Detalle del caso de feminicidio | `/feminicidio/casos/:casoId` | ❌ |
| Formulario de seguimiento (feminicidio) | `/feminicidio/casos/:casoId/seguimiento` | ❌ |

**Fuente de la lista:** `src/App.jsx` — `NAV_ITEMS` (sidebar) y `<Routes>` (todas las rutas registradas).

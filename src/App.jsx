import { useState } from "react";
import { Routes, Route, Navigate, NavLink, useNavigate, useParams, Outlet, useOutletContext } from "react-router-dom";
import TablaCasos from "./components/TablaCasos";
import DetalleCaso from "./components/DetalleCaso";
import MisSeguimientos from "./components/MisSeguimientos";
import SeguimientosArea from "./components/SeguimientosArea";
import NotificacionesSalvia from "./components/NotificacionesSalvia";
import MisBarreras from "./components/MisBarreras";
import MisTareas from "./components/MisTareas";
import DetalleBarrera from "./components/DetalleBarrera";
import RemisionesPsicosocial from "./components/RemisionesPsicosocial";
import AdministrarDuplas from "./components/AdministrarDuplas";
import MisRemisionesPsicosocial from "./components/MisRemisionesPsicosocial";
import DetalleRemisionPsicosocial from "./components/DetalleRemisionPsicosocial";
import CalendarioPsicosocial from "./components/CalendarioPsicosocial";
import RemisionesMedidas from "./components/RemisionesMedidas";
import MisRemisionesMedidas from "./components/MisRemisionesMedidas";
import MedidasEmergenciaEnlace from "./components/MedidasEmergenciaEnlace";
import DetalleMedidaEmergencia from "./components/DetalleMedidaEmergencia";
import DetalleEntidad from "./components/DetalleEntidad";
import BarrerasDepartamento from "./components/BarrerasDepartamento";
import CasosEntidad from "./components/CasosEntidad";
import CasosMecanismo from "./components/CasosMecanismo";
import MisTareasEntidad from "./components/MisTareasEntidad";
import ReportarCaso from "./components/ReportarCaso";
import FormRegistroCaso from "./components/FormRegistroCaso";
import RegistroSalvia from "./components/RegistroSalvia";
import DirectorioEntidades from "./components/DirectorioEntidades";
import DescargasLayout from "./components/descargas/DescargasLayout";
import Descargas from "./components/descargas/Descargas";
import MisDescargas from "./components/descargas/MisDescargas";
import DescargaProgreso from "./components/descargas/DescargaProgreso";
import { remisionesMedidas } from "./data/remisionesMedidasData";
import { casos } from "./data/casos";
import { detallesPorCaso, generarDetalleGenerico } from "./data/detalleCaso";
import { remisiones } from "./data/remisionesPsicosocialData";
import { entidadesPorCaso, generarEntidadesGenerico } from "./data/entidadesData";
import { lideresas } from "./data/lideresasData";
import { FeminicidioProvider } from "./context/FeminicidioContext";
import ReportarFeminicidio from "./components/feminicidio/ReportarFeminicidio";
import ReportesFeminicidio from "./components/feminicidio/ReportesFeminicidio";
import AperturaCaso from "./components/feminicidio/AperturaCaso";
import CasosFeminicidio from "./components/feminicidio/CasosFeminicidio";
import MisCasosFeminicidio from "./components/feminicidio/MisCasosFeminicidio";
import DetalleCasoFeminicidio from "./components/feminicidio/DetalleCasoFeminicidio";
import FormSeguimientoFeminicidio from "./components/feminicidio/FormSeguimientoFeminicidio";

const ROL_TODOS = "Todos";

const ROLES_SIDEBAR = [
  ROL_TODOS,
  "Supervisor",
  "Administrador",
  "Agente de Seguimiento",
  "Enlace Territorial",
  "Lideresa",
  "Equipo Técnico",
  "Entidad",
  "Mecanismo",
  "Agente de Notificaciones",
  "Abogado",
  "Psicóloga / Trabajadora Social",
  "Agente de Medidas",
  "Supervisión del Convenio",
  "Cruz Roja",
  // Módulo de familiares de víctimas de feminicidio
  "Agente Integral",
  "Agente de Familiares",
  "Supervisión de Familiares",
];

const NAV_ITEMS = [
  { to: "/casos",                 label: "Casos reportados",      icon: "⊞", roles: ["Supervisor", "Agente de Seguimiento"] },
  { to: "/casos-lideresa",             label: "Casos de mis departamentos",    icon: "🧭", roles: ["Lideresa"] },
  { to: "/registro-caso",              label: "Registro de Caso",              icon: "📝", roles: ["Supervisor", "Agente de Seguimiento"] },
  { to: "/registro-salvia",            label: "Registro SALVIA (nuevo)",       icon: "🧾", roles: ["Supervisor", "Agente de Seguimiento"] },
  { to: "/reportar-caso",              label: "Reportar Caso",                 icon: "🚩", roles: ["Enlace Territorial"] },
  { to: "/seguimientos-area",     label: "Seguimientos área",     icon: "📊", roles: ["Supervisor"] },
  { to: "/mis-seguimientos",      label: "Mis seguimientos",      icon: "📞", roles: ["Agente de Seguimiento"] },
  { to: "/mis-tareas",            label: "Mis Tareas",            icon: "✅", roles: ["Agente de Seguimiento", "Enlace Territorial"] },
  { to: "/notificaciones-salvia",      label: "Notificaciones Salvia",         icon: "🔔", roles: ["Agente de Seguimiento", "Agente de Notificaciones", "Abogado"] },
  { to: "/mis-barreras",               label: "Mis Barreras",                  icon: "🚧", roles: ["Enlace Territorial"] },
  { to: "/barreras-departamento",      label: "Barreras Departamento",         icon: "🏙️", roles: ["Enlace Territorial"] },
  { to: "/remisiones-psicosocial",     label: "Remisiones Psicosocial",        icon: "🧠", roles: ["Supervisor"] },
  { to: "/mis-remisiones-psicosocial", label: "Mis Remisiones Psicosocial",    icon: "🫂", roles: ["Psicóloga / Trabajadora Social"] },
  { to: "/calendario-psicosocial",     label: "Calendario Psicosocial",        icon: "📅", roles: ["Psicóloga / Trabajadora Social"] },
  { to: "/remisiones-medidas",         label: "Remisiones Medidas",            icon: "🛡️", roles: ["Supervisor", "Equipo Técnico", "Supervisión del Convenio", "Cruz Roja"] },
  { to: "/mis-remisiones-medidas",     label: "Mis Remisiones Medidas",        icon: "🗂️", roles: ["Agente de Medidas"] },
  { to: "/medidas-enlace-territorial", label: "Medidas Territorial",           icon: "🗺️", roles: ["Enlace Territorial"] },
  { to: "/casos-entidad",              label: "Casos Entidad",                 icon: "🏢", roles: ["Entidad"] },
  { to: "/casos-mecanismo",            label: "Casos Mecanismo",               icon: "⚖️", roles: ["Mecanismo"] },
  { to: "/mis-tareas-entidad",         label: "Mis Tareas Entidad",            icon: "📥", roles: ["Entidad"] },
  { to: "/directorio-entidades",       label: "Directorio de Entidades",       icon: "📍", roles: ["Enlace Territorial", "Agente de Seguimiento"] },
  { to: "/descargas",                  label: "Descargas",                     icon: "⬇️", roles: ["Supervisor", "Administrador"] },
  // Módulo de familiares de víctimas de feminicidio
  { to: "/feminicidio/reportar",       label: "Reportar feminicidio",          icon: "📣", roles: ["Agente Integral", "Supervisión de Familiares", "Enlace Territorial"] },
  { to: "/feminicidio/reportes",       label: "Reportes de feminicidio",       icon: "📨", roles: ["Agente Integral", "Supervisión de Familiares", "Supervisor"] },
  { to: "/feminicidio/casos",          label: "Casos de feminicidio",          icon: "🕊️", roles: ["Supervisión de Familiares", "Agente Integral", "Supervisor", "Administrador"] },
  { to: "/feminicidio/mis-casos",      label: "Mis casos de feminicidio",      icon: "🤝", roles: ["Agente de Familiares"] },
];

// ── Layout (sidebar + main) ──────────────────────────────────────────────────
function Layout() {
  const [sidebarAbierto, setSidebarAbierto] = useState(true);
  const [casosReportados, setCasosReportados] = useState([]);
  const [rolFiltro, setRolFiltro] = useState(ROL_TODOS);
  const SIDEBAR_W = sidebarAbierto ? "w-60" : "w-14";

  const itemsVisibles = rolFiltro === ROL_TODOS
    ? NAV_ITEMS
    : NAV_ITEMS.filter((item) => item.roles.includes(rolFiltro));

  return (
    <div className="min-h-screen bg-gray-50 font-sans">

      {/* Sidebar */}
      <aside className={`fixed top-0 left-0 h-full bg-white border-r border-gray-200 flex flex-col z-20 transition-all duration-200 ${SIDEBAR_W} overflow-hidden`}>

        {sidebarAbierto ? (
          <div className="flex items-center border-b border-gray-100 px-3 py-4 gap-2 flex-shrink-0">
            <div className="w-8 h-8 rounded-lg bg-violet-600 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">S</div>
            <div className="flex-1 min-w-0">
              <p className="font-bold text-gray-900 text-sm leading-tight truncate">Salvia</p>
              <p className="text-xs text-gray-400 truncate">Plataforma de protección</p>
            </div>
            <button
              onClick={() => setSidebarAbierto(false)}
              title="Contraer sidebar"
              className="flex-shrink-0 w-7 h-7 flex items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-700 transition-colors text-sm"
            >←</button>
          </div>
        ) : (
          <div className="flex justify-center border-b border-gray-100 py-4 flex-shrink-0">
            <button
              onClick={() => setSidebarAbierto(true)}
              title="Expandir sidebar"
              className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-700 transition-colors text-sm"
            >→</button>
          </div>
        )}

        {sidebarAbierto && (
          <div className="px-3 py-3 border-b border-gray-100 flex-shrink-0">
            <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wide mb-1">
              Filtrar por rol
            </label>
            <select
              value={rolFiltro}
              onChange={(e) => setRolFiltro(e.target.value)}
              className="w-full text-xs border border-gray-200 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white text-gray-700"
            >
              {ROLES_SIDEBAR.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
        )}

        <nav className="flex-1 px-2 py-3 space-y-0.5 overflow-y-auto">
          {itemsVisibles.length === 0 && (
            <p className="px-2.5 py-2 text-xs text-gray-400 italic">Este rol no tiene pantallas en el Sidebar.</p>
          )}
          {itemsVisibles.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              title={!sidebarAbierto ? item.label : undefined}
              className={({ isActive }) =>
                `w-full flex items-center gap-3 px-2.5 py-2 rounded-lg text-sm transition-colors ${
                  isActive ? "bg-violet-50 text-violet-700 font-semibold" : "text-gray-600 hover:bg-gray-50"
                }`
              }
            >
              <span className="text-base flex-shrink-0">{item.icon}</span>
              {sidebarAbierto && <span className="truncate">{item.label}</span>}
            </NavLink>
          ))}
        </nav>

        <div className={`border-t border-gray-100 px-2 py-3 flex-shrink-0 ${!sidebarAbierto ? "flex justify-center" : ""}`}>
          {sidebarAbierto ? (
            <div className="flex items-center gap-2 px-1">
              <div className="w-7 h-7 rounded-full bg-violet-100 flex items-center justify-center text-violet-700 text-xs font-bold flex-shrink-0">A</div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-gray-800 truncate">Agente López</p>
                <p className="text-xs text-gray-400 truncate">lopez@salvia.gov</p>
              </div>
            </div>
          ) : (
            <div title="Agente López" className="w-8 h-8 rounded-full bg-violet-100 flex items-center justify-center text-violet-700 text-xs font-bold">A</div>
          )}
        </div>
      </aside>

      <main className={`transition-all duration-200 p-8 ${sidebarAbierto ? "ml-60" : "ml-14"}`}>
        <Outlet context={{ casosReportados, setCasosReportados, rolFiltro, setRolFiltro }} />
      </main>
    </div>
  );
}

// ── Pages ────────────────────────────────────────────────────────────────────

function CasosPage() {
  const navigate = useNavigate();
  const { casosReportados } = useOutletContext();
  const todosCasos = [...casos, ...casosReportados];
  return (
    <>
      <div className="mb-6 bg-gray-50 rounded-2xl px-8 py-6 flex items-center justify-between">
        <h1 className="text-3xl font-bold text-violet-700">Lista de casos</h1>
        <button
          onClick={() => navigate("/reportar-caso")}
          className="flex items-center gap-2 bg-violet-600 hover:bg-violet-700 text-white text-sm font-semibold pl-5 pr-2 py-2 rounded-full transition-colors"
        >
          Crear Nuevo caso
          <span className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center text-base leading-none">+</span>
        </button>
      </div>
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
        <TablaCasos datos={todosCasos} onVerCaso={(caso) => navigate(`/casos/${caso.id}`)} />
      </div>
    </>
  );
}

function CasosLideresaPage() {
  const navigate = useNavigate();
  const { casosReportados } = useOutletContext();
  const [lideresa, setLideresa] = useState(lideresas[0]?.nombre ?? "");
  const departamentos = lideresas.find((l) => l.nombre === lideresa)?.departamentos ?? [];
  const todosCasos = [...casos, ...casosReportados];
  const casosDeLideresa = todosCasos.filter((c) => departamentos.includes(c.departamento));

  return (
    <>
      <div className="mb-6 bg-gray-50 rounded-2xl px-8 py-6 flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold text-violet-700">Casos de mis departamentos</h1>
          <p className="text-sm text-gray-500 mt-1">{departamentos.join(", ")}</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-400">Lideresa (prototipo):</span>
          <select
            value={lideresa}
            onChange={(e) => setLideresa(e.target.value)}
            className="text-sm border border-gray-200 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white"
          >
            {lideresas.map((l) => <option key={l.nombre} value={l.nombre}>{l.nombre}</option>)}
          </select>
        </div>
      </div>
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
        <TablaCasos datos={casosDeLideresa} onVerCaso={(caso) => navigate(`/casos/${caso.id}`)} />
      </div>
    </>
  );
}

function DetalleCasoPage() {
  const { casoId } = useParams();
  const navigate = useNavigate();
  const { casosReportados } = useOutletContext();
  const caso = [...casos, ...casosReportados].find((c) => c.id === casoId);

  if (!caso) return <p className="text-gray-500">Caso no encontrado.</p>;

  return (
    <DetalleCaso
      caso={caso}
      onVolver={() => navigate("/casos")}
      onVerDetalleBarrera={(barrera) => navigate(`/casos/${casoId}/barreras/${barrera.id}`)}
      onVerDetalleEntidad={(entidad) => navigate(`/casos/${casoId}/entidades/${entidad.id}`)}
    />
  );
}

function ReportarCasoPage() {
  const navigate = useNavigate();
  const { casosReportados, setCasosReportados } = useOutletContext();

  const handleGuardar = (datos) => {
    const nuevoCaso = {
      ...datos,
      id: `SAL-${String(casos.length + casosReportados.length + 1).padStart(3, "0")}`,
    };
    setCasosReportados((prev) => [...prev, nuevoCaso]);
    return nuevoCaso;
  };

  return (
    <ReportarCaso
      onGuardar={handleGuardar}
      onVerCaso={(casoId) => navigate(`/casos/${casoId}`)}
      onVolver={() => navigate(-1)}
    />
  );
}

function RegistroCasoPage() {
  const navigate = useNavigate();
  const { casosReportados, setCasosReportados } = useOutletContext();

  const handleGuardar = (datos) => {
    const nuevoCaso = {
      ...datos,
      id: `SAL-${String(casos.length + casosReportados.length + 1).padStart(3, "0")}`,
    };
    setCasosReportados((prev) => [...prev, nuevoCaso]);
    return nuevoCaso;
  };

  return (
    <FormRegistroCaso
      onGuardar={handleGuardar}
      onVerCaso={(casoId) => navigate(`/casos/${casoId}`)}
      onVolver={() => navigate("/casos")}
    />
  );
}

function DetalleBarreraPage() {
  const { casoId, barreraId } = useParams();
  const navigate = useNavigate();

  const caso = casos.find((c) => c.id === casoId);
  const detalle = detallesPorCaso[casoId] ?? (caso ? generarDetalleGenerico(caso) : null);
  const barrera = detalle?.derivaciones?.barreras?.find((b) => String(b.id) === barreraId);

  if (!caso || !barrera) return <p className="text-gray-500">Barrera no encontrada.</p>;

  return (
    <DetalleBarrera
      barrera={barrera}
      caso={caso}
      onVolver={() => navigate(`/casos/${casoId}`)}
    />
  );
}

function DetalleEntidadPage() {
  const { casoId, entidadId } = useParams();
  const navigate = useNavigate();

  const caso = casos.find((c) => c.id === casoId);
  const entidades = entidadesPorCaso[casoId] ?? generarEntidadesGenerico();
  const entidad = entidades.find((e) => String(e.id) === entidadId);

  if (!caso || !entidad) return <p className="text-gray-500">Entidad no encontrada.</p>;

  const detalleCasoData = detallesPorCaso[casoId] ?? generarDetalleGenerico(caso);

  return (
    <DetalleEntidad
      entidad={entidad}
      caso={caso}
      barreras={detalleCasoData.derivaciones.barreras}
      onVolver={() => navigate(`/casos/${casoId}`)}
      onVerDetalleBarrera={(barrera) => navigate(`/casos/${casoId}/barreras/${barrera.id}`)}
    />
  );
}

function MisBarrerasPage() {
  const navigate = useNavigate();
  return (
    <MisBarreras
      onVerCaso={(casoId) => navigate(`/casos/${casoId}`)}
      onVerBarrera={(barrera, casoId) => navigate(`/casos/${casoId}/barreras/${barrera.id}`)}
    />
  );
}

function MisTareasPage() {
  const navigate = useNavigate();
  return (
    <MisTareas
      onVerCaso={(casoId) => navigate(`/casos/${casoId}`)}
      onVerBarrera={(casoId, barreraId) => navigate(`/casos/${casoId}/barreras/${barreraId}`)}
    />
  );
}

function BarrerasDepartamentoPage() {
  const navigate = useNavigate();
  return (
    <BarrerasDepartamento
      onVerCaso={(casoId) => navigate(`/casos/${casoId}`)}
      onVerBarrera={(barrera, casoId) => navigate(`/casos/${casoId}/barreras/${barrera.id}`)}
    />
  );
}

function CasosEntidadPage() {
  const navigate = useNavigate();
  return (
    <CasosEntidad
      onVerCaso={(casoId) => navigate(`/casos/${casoId}`)}
      onVerDetalleEntidad={(entidad, casoId) => navigate(`/casos/${casoId}/entidades/${entidad.id}`)}
    />
  );
}

function CasosMecanismoPage() {
  const navigate = useNavigate();
  return (
    <CasosMecanismo
      onVerCaso={(casoId) => navigate(`/casos/${casoId}`)}
    />
  );
}

function MisTareasEntidadPage() {
  const navigate = useNavigate();
  return (
    <MisTareasEntidad
      onVerCaso={(casoId) => navigate(`/casos/${casoId}`)}
      onVerDetalleEntidad={(entidad, casoId) => navigate(`/casos/${casoId}/entidades/${entidad.id}`)}
    />
  );
}

function DetalleRemisionPsicosocialPage() {
  const { remisionId } = useParams();
  const navigate = useNavigate();
  const remision = remisiones.find((r) => r.id === remisionId);

  if (!remision) return <p className="text-gray-500">Remisión no encontrada.</p>;

  return (
    <DetalleRemisionPsicosocial
      remision={remision}
      onVolver={() => navigate(-1)}
    />
  );
}

function DetalleMedidaEmergenciaPage() {
  const { medidaId } = useParams();
  const navigate = useNavigate();
  const remision = remisionesMedidas.find((r) => r.id === medidaId);

  if (!remision) return <p className="text-gray-500">Remisión de medidas no encontrada.</p>;

  return (
    <DetalleMedidaEmergencia
      remision={remision}
      onVolver={() => navigate(-1)}
    />
  );
}

// ── App ──────────────────────────────────────────────────────────────────────

export default function App() {
  return (
    <FeminicidioProvider>
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Navigate to="/mis-seguimientos" replace />} />
        <Route path="/casos" element={<CasosPage />} />
        <Route path="/casos-lideresa" element={<CasosLideresaPage />} />
        <Route path="/reportar-caso" element={<ReportarCasoPage />} />
        <Route path="/registro-caso" element={<RegistroCasoPage />} />
        <Route path="/registro-salvia" element={<RegistroSalvia />} />
        <Route path="/casos/:casoId" element={<DetalleCasoPage />} />
        <Route path="/casos/:casoId/barreras/:barreraId" element={<DetalleBarreraPage />} />
        <Route path="/casos/:casoId/entidades/:entidadId" element={<DetalleEntidadPage />} />
        <Route path="/seguimientos-area" element={<SeguimientosArea />} />
        <Route path="/mis-seguimientos" element={<MisSeguimientos />} />
        <Route path="/notificaciones-salvia" element={<NotificacionesSalvia />} />
        <Route path="/mis-barreras" element={<MisBarrerasPage />} />
        <Route path="/mis-tareas" element={<MisTareasPage />} />
        <Route path="/barreras-departamento" element={<BarrerasDepartamentoPage />} />
        <Route path="/remisiones-psicosocial" element={<RemisionesPsicosocial />} />
        <Route path="/remisiones-psicosocial/duplas" element={<AdministrarDuplas />} />
        <Route path="/mis-remisiones-psicosocial" element={<MisRemisionesPsicosocial />} />
        <Route path="/remisiones-psicosocial/:remisionId" element={<DetalleRemisionPsicosocialPage />} />
        <Route path="/calendario-psicosocial" element={<CalendarioPsicosocial />} />
        <Route path="/remisiones-medidas" element={<RemisionesMedidas />} />
        <Route path="/mis-remisiones-medidas" element={<MisRemisionesMedidas />} />
        <Route path="/medidas-enlace-territorial" element={<MedidasEmergenciaEnlace />} />
        <Route path="/medidas-emergencia/:medidaId" element={<DetalleMedidaEmergenciaPage />} />
        <Route path="/casos-entidad" element={<CasosEntidadPage />} />
        <Route path="/casos-mecanismo" element={<CasosMecanismoPage />} />
        <Route path="/mis-tareas-entidad" element={<MisTareasEntidadPage />} />
        <Route path="/directorio-entidades" element={<DirectorioEntidades />} />
        <Route path="/descargas" element={<DescargasLayout />}>
          <Route index element={<Descargas />} />
          <Route path="mis-descargas" element={<MisDescargas />} />
          <Route path=":trabajoId" element={<DescargaProgreso />} />
        </Route>
        {/* Módulo de familiares de víctimas de feminicidio */}
        <Route path="/feminicidio" element={<Navigate to="/feminicidio/casos" replace />} />
        <Route path="/feminicidio/reportar" element={<ReportarFeminicidio />} />
        <Route path="/feminicidio/reportes" element={<ReportesFeminicidio />} />
        <Route path="/feminicidio/apertura" element={<AperturaCaso />} />
        <Route path="/feminicidio/apertura/corregir/:casoId" element={<AperturaCaso />} />
        <Route path="/feminicidio/apertura/:reporteId" element={<AperturaCaso />} />
        <Route path="/feminicidio/casos" element={<CasosFeminicidio />} />
        <Route path="/feminicidio/casos/:casoId" element={<DetalleCasoFeminicidio />} />
        <Route path="/feminicidio/casos/:casoId/seguimiento" element={<FormSeguimientoFeminicidio />} />
        <Route path="/feminicidio/casos/:casoId/seguimiento/:segId" element={<FormSeguimientoFeminicidio />} />
        <Route path="/feminicidio/mis-casos" element={<MisCasosFeminicidio />} />
        <Route path="*" element={<Navigate to="/mis-seguimientos" replace />} />
      </Route>
    </Routes>
    </FeminicidioProvider>
  );
}

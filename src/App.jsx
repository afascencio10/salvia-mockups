import { useState } from "react";
import { Routes, Route, Navigate, NavLink, useNavigate, useParams, Outlet } from "react-router-dom";
import TablaCasos from "./components/TablaCasos";
import DetalleCaso from "./components/DetalleCaso";
import MisSeguimientos from "./components/MisSeguimientos";
import SeguimientosArea from "./components/SeguimientosArea";
import NotificacionesSalvia from "./components/NotificacionesSalvia";
import MisBarreras from "./components/MisBarreras";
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
import { remisionesMedidas } from "./data/remisionesMedidasData";
import { casos } from "./data/casos";
import { detallesPorCaso, generarDetalleGenerico } from "./data/detalleCaso";
import { remisiones } from "./data/remisionesPsicosocialData";

const STATS = [
  { label: "Total casos",   getValue: (d) => d.length,                                                  color: "text-gray-800",   bg: "bg-white"     },
  { label: "Nivel crítico", getValue: (d) => d.filter((c) => c.nivelRiesgo === "Crítico").length,       color: "text-red-700",    bg: "bg-red-50"    },
  { label: "Nivel alto",    getValue: (d) => d.filter((c) => c.nivelRiesgo === "Alto").length,          color: "text-orange-700", bg: "bg-orange-50" },
  { label: "Casos activos", getValue: (d) => d.filter((c) => c.estadoCaso === "Activo").length,         color: "text-blue-700",   bg: "bg-blue-50"   },
];

const NAV_ITEMS = [
  { to: "/casos",                 label: "Casos reportados",      icon: "⊞" },
  { to: "/seguimientos-area",     label: "Seguimientos área",     icon: "📊" },
  { to: "/mis-seguimientos",      label: "Mis seguimientos",      icon: "📞" },
  { to: "/notificaciones-salvia",      label: "Notificaciones Salvia",         icon: "🔔" },
  { to: "/mis-barreras",               label: "Mis Barreras",                  icon: "🚧" },
  { to: "/remisiones-psicosocial",     label: "Remisiones Psicosocial",        icon: "🧠" },
  { to: "/mis-remisiones-psicosocial", label: "Mis Remisiones Psicosocial",    icon: "🫂" },
  { to: "/calendario-psicosocial",     label: "Calendario Psicosocial",        icon: "📅" },
  { to: "/remisiones-medidas",         label: "Remisiones Medidas",            icon: "🛡️" },
  { to: "/mis-remisiones-medidas",     label: "Mis Remisiones Medidas",        icon: "🗂️" },
  { to: "/medidas-enlace-territorial", label: "Medidas Territorial",           icon: "🗺️" },
];

// ── Layout (sidebar + main) ──────────────────────────────────────────────────
function Layout() {
  const [sidebarAbierto, setSidebarAbierto] = useState(true);
  const SIDEBAR_W = sidebarAbierto ? "w-60" : "w-14";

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

        <nav className="flex-1 px-2 py-3 space-y-0.5 overflow-y-auto">
          {NAV_ITEMS.map((item) => (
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
        <Outlet />
      </main>
    </div>
  );
}

// ── Pages ────────────────────────────────────────────────────────────────────

function CasosPage() {
  const navigate = useNavigate();
  return (
    <>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Casos reportados</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Registro de mujeres en situación de riesgo — actualizado al 30 de marzo 2026
          </p>
        </div>
        <button className="bg-violet-600 hover:bg-violet-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors">
          + Nuevo caso
        </button>
      </div>
      <div className="grid grid-cols-4 gap-4 mb-8">
        {STATS.map((stat) => (
          <div key={stat.label} className={`${stat.bg} border border-gray-200 rounded-xl px-5 py-4`}>
            <p className="text-xs text-gray-500 mb-1">{stat.label}</p>
            <p className={`text-3xl font-bold ${stat.color}`}>{stat.getValue(casos)}</p>
          </div>
        ))}
      </div>
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
        <TablaCasos datos={casos} onVerCaso={(caso) => navigate(`/casos/${caso.id}`)} />
      </div>
    </>
  );
}

function DetalleCasoPage() {
  const { casoId } = useParams();
  const navigate = useNavigate();
  const caso = casos.find((c) => c.id === casoId);

  if (!caso) return <p className="text-gray-500">Caso no encontrado.</p>;

  return (
    <DetalleCaso
      caso={caso}
      onVolver={() => navigate("/casos")}
      onVerDetalleBarrera={(barrera) => navigate(`/casos/${casoId}/barreras/${barrera.id}`)}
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

function MisBarrerasPage() {
  const navigate = useNavigate();
  return (
    <MisBarreras
      onVerCaso={(casoId) => navigate(`/casos/${casoId}`)}
      onVerBarrera={(barrera, casoId) => navigate(`/casos/${casoId}/barreras/${barrera.id}`)}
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
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Navigate to="/mis-seguimientos" replace />} />
        <Route path="/casos" element={<CasosPage />} />
        <Route path="/casos/:casoId" element={<DetalleCasoPage />} />
        <Route path="/casos/:casoId/barreras/:barreraId" element={<DetalleBarreraPage />} />
        <Route path="/seguimientos-area" element={<SeguimientosArea />} />
        <Route path="/mis-seguimientos" element={<MisSeguimientos />} />
        <Route path="/notificaciones-salvia" element={<NotificacionesSalvia />} />
        <Route path="/mis-barreras" element={<MisBarrerasPage />} />
        <Route path="/remisiones-psicosocial" element={<RemisionesPsicosocial />} />
        <Route path="/remisiones-psicosocial/duplas" element={<AdministrarDuplas />} />
        <Route path="/mis-remisiones-psicosocial" element={<MisRemisionesPsicosocial />} />
        <Route path="/remisiones-psicosocial/:remisionId" element={<DetalleRemisionPsicosocialPage />} />
        <Route path="/calendario-psicosocial" element={<CalendarioPsicosocial />} />
        <Route path="/remisiones-medidas" element={<RemisionesMedidas />} />
        <Route path="/mis-remisiones-medidas" element={<MisRemisionesMedidas />} />
        <Route path="/medidas-enlace-territorial" element={<MedidasEmergenciaEnlace />} />
        <Route path="/medidas-emergencia/:medidaId" element={<DetalleMedidaEmergenciaPage />} />
        <Route path="*" element={<Navigate to="/mis-seguimientos" replace />} />
      </Route>
    </Routes>
  );
}

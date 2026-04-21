import { useState } from "react";
import TablaCasos from "./components/TablaCasos";
import DetalleCaso from "./components/DetalleCaso";
import MisSeguimientos from "./components/MisSeguimientos";
import SeguimientosArea from "./components/SeguimientosArea";
import NotificacionesSalvia from "./components/NotificacionesSalvia";
import MisBarreras from "./components/MisBarreras";
import DetalleBarrera from "./components/DetalleBarrera";
import { casos } from "./data/casos";

const STATS = [
  { label: "Total casos",   getValue: (d) => d.length,                                                  color: "text-gray-800",   bg: "bg-white"     },
  { label: "Nivel crítico", getValue: (d) => d.filter((c) => c.nivelRiesgo === "Crítico").length,       color: "text-red-700",    bg: "bg-red-50"    },
  { label: "Nivel alto",    getValue: (d) => d.filter((c) => c.nivelRiesgo === "Alto").length,          color: "text-orange-700", bg: "bg-orange-50" },
  { label: "Casos activos", getValue: (d) => d.filter((c) => c.estadoCaso === "Activo").length,         color: "text-blue-700",   bg: "bg-blue-50"   },
];

const NAV_ITEMS = [
  { id: "casos",                  label: "Casos reportados",      icon: "⊞" },
  { id: "seguimientos-area",      label: "Seguimientos área",     icon: "📊" },
  { id: "mis-seguimientos",       label: "Mis seguimientos",      icon: "📞" },
  { id: "notificaciones-salvia",  label: "Notificaciones Salvia", icon: "🔔" },
  { id: "mis-barreras",          label: "Mis Barreras",          icon: "🚧" },
];

export default function App() {
  const [navTab, setNavTab] = useState("mis-seguimientos");
  const [casoSeleccionado, setCasoSeleccionado] = useState(null);
  const [barreraSeleccionada, setBarreraSeleccionada] = useState(null); // { barrera, caso }
  const [sidebarAbierto, setSidebarAbierto] = useState(true);

  const handleVerCaso       = (caso) => { setCasoSeleccionado(caso); setBarreraSeleccionada(null); };
  const handleVolver        = () => setCasoSeleccionado(null);
  const handleNavTab        = (id) => { setNavTab(id); setCasoSeleccionado(null); setBarreraSeleccionada(null); };
  const handleVerDetalleBarrera = ({ barrera, caso }) => setBarreraSeleccionada({ barrera, caso });
  const handleVolverDeBarrera   = () => setBarreraSeleccionada(null);

  const SIDEBAR_W = sidebarAbierto ? "w-60" : "w-14";

  return (
    <div className="min-h-screen bg-gray-50 font-sans">

      {/* ── Sidebar ── */}
      <aside className={`fixed top-0 left-0 h-full bg-white border-r border-gray-200 flex flex-col z-20 transition-all duration-200 ${SIDEBAR_W} overflow-hidden`}>

        {/* Logo + toggle */}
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
            >
              ←
            </button>
          </div>
        ) : (
          <div className="flex justify-center border-b border-gray-100 py-4 flex-shrink-0">
            <button
              onClick={() => setSidebarAbierto(true)}
              title="Expandir sidebar"
              className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-700 transition-colors text-sm"
            >
              →
            </button>
          </div>
        )}

        {/* Nav */}
        <nav className="flex-1 px-2 py-3 space-y-0.5 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const activo = navTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavTab(item.id)}
                title={!sidebarAbierto ? item.label : undefined}
                className={`w-full flex items-center gap-3 px-2.5 py-2 rounded-lg text-sm transition-colors ${
                  activo ? "bg-violet-50 text-violet-700 font-semibold" : "text-gray-600 hover:bg-gray-50"
                }`}
              >
                <span className="text-base flex-shrink-0">{item.icon}</span>
                {sidebarAbierto && <span className="truncate">{item.label}</span>}
              </button>
            );
          })}
        </nav>

        {/* Usuario */}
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

      {/* ── Main ── */}
      <main className={`transition-all duration-200 p-8 ${sidebarAbierto ? "ml-60" : "ml-14"}`}>

        {/* Vista: Detalle Barrera (overlay global) */}
        {barreraSeleccionada && (
          <DetalleBarrera
            barrera={barreraSeleccionada.barrera}
            caso={barreraSeleccionada.caso}
            onVolver={handleVolverDeBarrera}
          />
        )}

        {/* Vista: Notificaciones Salvia */}
        {!barreraSeleccionada && navTab === "notificaciones-salvia" && <NotificacionesSalvia />}

        {/* Vista: Mis Barreras */}
        {!barreraSeleccionada && navTab === "mis-barreras" && (
          <MisBarreras
            onVerCaso={(casoId) => {
              const caso = casos.find((c) => c.id === casoId);
              if (caso) { setCasoSeleccionado(caso); setNavTab("casos"); }
            }}
            onVerBarrera={(barrera, casoId) => {
              const caso = casos.find((c) => c.id === casoId);
              if (caso) handleVerDetalleBarrera({ barrera, caso });
            }}
          />
        )}

        {/* Vista: Mis seguimientos */}
        {!barreraSeleccionada && navTab === "mis-seguimientos" && <MisSeguimientos />}

        {/* Vista: Seguimientos área */}
        {!barreraSeleccionada && navTab === "seguimientos-area" && <SeguimientosArea />}

        {/* Vista: Casos reportados */}
        {!barreraSeleccionada && navTab === "casos" && (
          casoSeleccionado ? (
            <DetalleCaso
              caso={casoSeleccionado}
              onVolver={handleVolver}
              onVerDetalleBarrera={(barrera) => handleVerDetalleBarrera({ barrera, caso: casoSeleccionado })}
            />
          ) : (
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
                <TablaCasos datos={casos} onVerCaso={handleVerCaso} />
              </div>
            </>
          )
        )}

      </main>
    </div>
  );
}

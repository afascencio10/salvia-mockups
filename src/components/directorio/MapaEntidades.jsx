import { useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const COLOR_SECTOR = {
  "Salud": "#0891b2",
  "Justicia": "#9333ea",
  "Protección": "#ca8a04",
};
const COLOR_DESHABILITADA = "#9ca3af";

const CENTRO_COLOMBIA = [6.5, -75.5];
const ZOOM_INICIAL = 6;

function crearIcono(entidad) {
  const color = entidad.activa ? (COLOR_SECTOR[entidad.sector] ?? "#6b7280") : COLOR_DESHABILITADA;
  return L.divIcon({
    className: "",
    html: `<div style="
      width: 16px; height: 16px;
      background: ${color};
      border: 2px solid white;
      border-radius: 50% 50% 50% 0;
      transform: rotate(-45deg);
      box-shadow: 0 1px 4px rgba(0,0,0,0.45);
    "></div>`,
    iconSize: [16, 16],
    iconAnchor: [8, 16],
    popupAnchor: [0, -16],
  });
}

function RecentrarMapa({ entidad }) {
  const map = useMap();
  useEffect(() => {
    if (entidad) {
      map.flyTo([entidad.lat, entidad.lng], 13, { duration: 0.6 });
    }
  }, [entidad, map]);
  return null;
}

export default function MapaEntidades({ entidades, entidadSeleccionada, onSeleccionar, onEditar, onToggleActiva }) {
  return (
    <MapContainer
      center={CENTRO_COLOMBIA}
      zoom={ZOOM_INICIAL}
      scrollWheelZoom
      className="w-full h-full rounded-xl"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <RecentrarMapa entidad={entidadSeleccionada} />

      {entidades.map((entidad) => (
        <Marker
          key={entidad.id}
          position={[entidad.lat, entidad.lng]}
          icon={crearIcono(entidad)}
          eventHandlers={{ click: () => onSeleccionar?.(entidad) }}
        >
          <Popup>
            <div className="min-w-[200px] space-y-1.5">
              <p className="text-sm font-semibold text-gray-900">{entidad.nombre}</p>
              <p className="text-xs text-gray-500">{entidad.sector} · {entidad.ciudad}</p>
              <p className="text-xs text-gray-600">{entidad.direccion}</p>
              {!entidad.activa && (
                <p className="text-xs font-semibold text-gray-500">Deshabilitada</p>
              )}
              <div className="flex gap-2 pt-1.5">
                <button
                  onClick={() => onEditar?.(entidad)}
                  className="text-xs text-violet-600 hover:text-violet-800 font-medium transition-colors"
                >
                  Editar
                </button>
                <button
                  onClick={() => onToggleActiva?.(entidad)}
                  className="text-xs text-gray-500 hover:text-red-600 font-medium transition-colors"
                >
                  {entidad.activa ? "Deshabilitar" : "Habilitar"}
                </button>
              </div>
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}

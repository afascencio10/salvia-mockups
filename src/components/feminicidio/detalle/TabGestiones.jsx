// Gestiones del caso: ruta institucional, barreras, medidas de emergencia y acción simbólica.
// No tienen formulario propio: se actualizan desde el seguimiento (el módulo correspondiente arranca con lo ya registrado).
// Q-08: cómo se modelan estas gestiones «con ciclo propio» está abierto; aquí se muestra su estado actual consolidado.

import { useState } from "react";
import { Link } from "react-router-dom";
import { MODULOS_SEG, BLOQUE_BARRERAS, BLOQUE_ME } from "../../../data/feminicidio/logica.js";
import LecturaCampos from "../campos/LecturaCampos.jsx";
import { Aviso, Pastilla, Plegable, Tarjeta } from "../ui.jsx";
import { esVacio } from "../../../data/feminicidio/logica.js";

const TONO = {
  Superada: "emerald", "En gestión": "amber", "Pendiente de respuesta institucional": "sky", "No superada": "rose",
  Aprobada: "sky", "En proceso de implementación": "amber", Implementada: "emerald", Finalizada: "emerald", "No implementada": "rose",
};

function ItemGestion({ item, def, titulo, subtitulo }) {
  const [abierto, setAbierto] = useState(false);
  return (
    <li className="border border-gray-200 rounded-xl">
      <button onClick={() => setAbierto((a) => !a)} aria-expanded={abierto} className="w-full flex items-center gap-3 px-4 py-3 text-left">
        <span className="text-gray-400 text-xs w-3">{abierto ? "▾" : "▸"}</span>
        <span className="flex-1 min-w-0"><span className="block text-sm font-semibold text-gray-900 truncate">{titulo}</span>{subtitulo && <span className="block text-xs text-gray-500 truncate">{subtitulo}</span>}</span>
        {item.estado && <Pastilla tono={TONO[item.estado] || "gray"}>{item.estado}</Pastilla>}
      </button>
      {abierto && <div className="px-4 pb-4 pt-1 border-t border-gray-100"><div className="pt-3"><LecturaCampos campos={def.campos} valores={item} ocultarSinRespuesta /></div></div>}
    </li>
  );
}

export default function TabGestiones({ caso, onVerTrazabilidad }) {
  const g = caso.gestiones || {};
  const ruta = g.ruta || {};
  const accion = g.accionSimbolica || {};
  const gruposRuta = MODULOS_SEG[1].grupos.filter((gr) => gr.campos?.some((c) => !esVacio(ruta[c.id])));
  const gruposAS = MODULOS_SEG[4].grupos.filter((gr) => gr.campos?.some((c) => !esVacio(accion[c.id])));
  const sinNada = !gruposRuta.length && !(g.barreras || []).length && !(g.me || []).length && !gruposAS.length;

  return (
    <div className="space-y-5">
      <Aviso tono="gray">
        Las gestiones se actualizan desde el <Link className="underline" to={`/feminicidio/casos/${caso.id}/seguimiento`}>seguimiento</Link> y aquí se ve su estado más reciente.
        Cada cambio queda en la <button onClick={onVerTrazabilidad} className="underline">trazabilidad</button>.
      </Aviso>
      {sinNada && <p className="py-10 text-center text-sm text-gray-400">Todavía no hay gestiones registradas. Aparecen cuando se cierra el primer seguimiento.</p>}

      {(g.barreras || []).length > 0 && (
        <Tarjeta titulo={`Barreras de acceso · ${g.barreras.length}`} descripcion={`${g.barreras.filter((b) => b.estado !== "Superada").length} sin superar`}>
          <ul className="space-y-2">
            {g.barreras.map((b) => <ItemGestion key={b._id} item={b} def={BLOQUE_BARRERAS} titulo={`${b.sector || "Barrera"}${b.institucion ? ` · ${b.institucion}` : ""}`} subtitulo={(b.barreras || []).join(" · ")} />)}
          </ul>
        </Tarjeta>
      )}

      {(g.me || []).length > 0 && (
        <Tarjeta titulo={`Medidas de emergencia · ${g.me.length}`} descripcion={`${g.me.filter((m) => m.entregada !== "Sí").length} sin entrega completa`}>
          <ul className="space-y-2">
            {g.me.map((m) => <ItemGestion key={m._id} item={m} def={BLOQUE_ME} titulo={m.medida === "Otra medida definida (especifique)" ? m.medida_otra || m.medida : m.medida} subtitulo={m.entregada ? `Entrega: ${m.entregada}` : ""} />)}
          </ul>
        </Tarjeta>
      )}

      {gruposRuta.length > 0 && (
        <Tarjeta titulo="Ruta de atención institucional" descripcion="Entidades con las que la familia tiene o tuvo contacto, por sector (módulo 2 del seguimiento).">
          <div className="divide-y divide-gray-100 -my-2.5">
            {gruposRuta.map((gr) => {
              const [compuerta, ...resto] = gr.campos;
              const hayContacto = ruta[compuerta.id] === "Sí";
              return (
                <div key={gr.id || gr.titulo} className="grid sm:grid-cols-[13rem_1fr] gap-x-4 gap-y-1 py-2.5">
                  <p className="text-sm font-medium text-gray-800">{gr.titulo}</p>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {!hayContacto ? <span className="text-sm text-gray-400">Sin contacto</span> : resto.map((c) => {
                      const v = ruta[c.id];
                      if (esVacio(v)) return null;
                      return Array.isArray(v) ? v.map((x) => <Pastilla key={`${c.id}-${x}`} tono="violet">{x}</Pastilla>) : <span key={c.id} className="text-sm text-gray-700">{v}</span>;
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </Tarjeta>
      )}

      {gruposAS.length > 0 && (
        <Tarjeta titulo="Acción simbólica" descripcion="Medidas de reparación simbólica por momento (módulo 5 del seguimiento).">
          <div className="space-y-2">
            {gruposAS.map((gr, i) => (
              <div key={gr.id || gr.titulo}>
                {gr.momento && gr.momento !== gruposAS[i - 1]?.momento && <p className="text-[11px] font-bold uppercase tracking-wider text-violet-500 mt-3 mb-1.5">{gr.momento}</p>}
                <Plegable titulo={gr.titulo} resumen={`${gr.campos.filter((c) => !esVacio(accion[c.id])).length} de ${gr.campos.length} respondidas`}>
                  <LecturaCampos campos={gr.campos} valores={accion} ocultarSinRespuesta />
                </Plegable>
              </div>
            ))}
          </div>
        </Tarjeta>
      )}
    </div>
  );
}

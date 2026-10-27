import { useState } from "react";
import CabezoteRegistro from "./registro/CabezoteRegistro";
import FormularioRegistro from "./registro/FormularioRegistro";
import CierreRegistro from "./registro/CierreRegistro";
import ExpedienteVictima from "./registro/ExpedienteVictima";
import {
  MODULOS_TRIADA,
  CAMPOS_POR_MODULO,
  CAMPOS_TAMIZAJE_COMUNES,
  CAMPOS_TAMIZAJE_PAREJA,
  CAMPOS_TAMIZAJE_NO_PAREJA,
  NIVEL_RIESGO_LABELS,
  calcularNivelRiesgoRegistro,
  TIPOS_DOCUMENTO_COLOMBIANOS,
  TIPOS_DOCUMENTO_EXTRANJEROS,
} from "../data/registroSalviaSchema";

function ahoraTexto() {
  return new Date().toLocaleString("es-CO", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
}

function idCasoNuevo() {
  const d = new Date();
  const pad = (n, l = 2) => String(n).padStart(l, "0");
  return `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())}.${pad(Math.floor(Math.random() * 900 + 100), 3)}`;
}

function idRegistroNuevo(valores) {
  const abrev = { "Cédula de Ciudadanía": "CC", "Cédula de Extranjería": "CE", "Tarjeta de Identidad": "TI" };
  return `REG-${abrev[valores.tipo_documento] || "XX"}-${valores.numero_documento || Math.floor(Math.random() * 9000 + 1000)}`;
}

const AGENTE_SESION = "Agente López";

function estadoInicial() {
  return {
    step: "cabezote",
    modo: "nuevo",
    valores: {},
    registro: { idRegistro: null, estado: "Incompleto" },
    caso: { id: null, borradorId: null, estado: "Nuevo", creado: ahoraTexto(), canal: "Presencial", origenReporte: null },
    log: [],
  };
}

// Orquestador del flujo "Registro SALVIA" — réplica del prototipo de Registro
// en MockUps Andres/Mockup_Reportes_Registro (1).html (R1-R4, línea 669 en
// adelante): Cabezote de búsqueda → Formulario de Ingreso Registro por
// módulos → Cierre/Enrutamiento a Seguimiento → Expediente de víctima.
//
// Flujo nuevo e independiente del "Registro de Caso" ya existente en este
// prototipo (FormRegistroCaso.jsx) — no se modifica ese componente.
export default function RegistroSalvia() {
  const [sesion, setSesion] = useState(estadoInicial);

  const setValor = (id, val) => {
    setSesion((s) => ({ ...s, valores: { ...s.valores, [id]: val } }));
  };

  const agregarLog = (texto) => {
    setSesion((s) => ({ ...s, log: [{ ts: ahoraTexto(), agente: AGENTE_SESION, texto }, ...s.log] }));
  };

  // ── Acciones del Cabezote ──

  const iniciarNuevoRegistro = (busqueda) => {
    setSesion((s) => ({
      ...s,
      step: "registro",
      modo: "nuevo",
      valores: {
        ...s.valores,
        nombres: busqueda?.nombre?.split(" ")[0] || "",
        telefono: busqueda?.telefono || "",
        numero_documento: busqueda?.documento || "",
      },
      registro: { idRegistro: null, estado: "Incompleto" },
      caso: { id: null, borradorId: null, estado: "Nuevo", creado: ahoraTexto(), canal: "Presencial", origenReporte: null },
    }));
  };

  const actualizarCasoExistente = (registroExistente, casoExistente) => {
    setSesion((s) => ({
      ...s,
      step: "registro",
      modo: "actualizar",
      valores: {
        nombres: registroExistente.nombres,
        apellidos: registroExistente.apellidos,
        numero_documento: registroExistente.docNumero,
        tipo_documento: registroExistente.docTipo,
        telefono: registroExistente.telefono,
      },
      registro: { idRegistro: registroExistente.idRegistro, estado: registroExistente.estado },
      caso: { id: casoExistente.id, borradorId: null, estado: casoExistente.estado, creado: casoExistente.creado, canal: casoExistente.canal, origenReporte: casoExistente.origenReporte },
    }));
    agregarLog(`Apertura para actualizar Caso ${casoExistente.id} (misma tríada víctima-hecho-agresor).`);
  };

  const nuevoCasoEnRegistro = (registroExistente) => {
    setSesion((s) => ({
      ...s,
      step: "registro",
      modo: "nuevo",
      valores: {
        nombres: registroExistente.nombres,
        apellidos: registroExistente.apellidos,
        numero_documento: registroExistente.docNumero,
        tipo_documento: registroExistente.docTipo,
        telefono: registroExistente.telefono,
      },
      registro: { idRegistro: registroExistente.idRegistro, estado: registroExistente.estado },
      caso: { id: null, borradorId: null, estado: "Nuevo", creado: ahoraTexto(), canal: "Presencial", origenReporte: null },
    }));
    agregarLog(`Perfil de ${registroExistente.nombres} ${registroExistente.apellidos} arrastrado desde Registro ${registroExistente.idRegistro} — nueva tríada.`);
  };

  const retomarBorrador = (registroExistente, borrador) => {
    setSesion((s) => ({
      ...s,
      step: "registro",
      modo: "retomar",
      valores: { telefono: registroExistente.telefono },
      registro: { idRegistro: registroExistente.idRegistro, estado: registroExistente.estado },
      caso: { id: null, borradorId: borrador.borradorId, estado: "Borrador", creado: borrador.creado, canal: borrador.canal, origenReporte: null },
    }));
    agregarLog(`Borrador ${borrador.borradorId} retomado.`);
  };

  // ── Guardado / progreso del Formulario ──

  const campoRespondido = (valor) => (Array.isArray(valor) ? valor.length > 0 : valor !== "" && valor != null);

  // Nota: ningún campo C1 de los módulos de la tríada (CI/DP/HV/AG) depende de
  // un condicional — a diferencia de GS (p. ej. procesos_remision), por eso
  // aquí no hace falta resolver visibilidad como sí hace progreso() en
  // FormularioRegistro.jsx.
  const progresoC1 = (modId, valores) => {
    const campos = CAMPOS_POR_MODULO[modId] || [];
    const c1 = campos.filter((c) => c.req === "C1");
    const ok = c1.filter((c) => campoRespondido(valores[c.id])).length;
    return c1.length ? ok / c1.length : 1;
  };

  const triadaCompleta = (valores) => MODULOS_TRIADA.every((m) => progresoC1(m, valores) === 1);

  // Promueve Caso Nuevo → Borrador en el primer dato, y Borrador → Iniciado
  // cuando la tríada se completa — mismo patrón que `persistir()` en el mockup.
  const sincronizarEstados = (valoresNuevos) => {
    setSesion((s) => {
      let { registro, caso, log } = s;
      let nuevoLog = [];

      if (caso.estado === "Nuevo" && Object.values(valoresNuevos).some((v) => campoRespondido(v))) {
        caso = { ...caso, estado: "Borrador", borradorId: caso.borradorId || `${new Date().getFullYear()}.${String(Math.floor(Math.random() * 900 + 100))}` };
        nuevoLog.push({ ts: ahoraTexto(), agente: AGENTE_SESION, texto: `Caso pasó a Borrador ${caso.borradorId} (guardado automático del primer dato).` });
      }

      if (registro.estado !== "Completo" && valoresNuevos.nombres && valoresNuevos.numero_documento) {
        registro = { idRegistro: idRegistroNuevo(valoresNuevos), estado: "Completo" };
        nuevoLog.push({ ts: ahoraTexto(), agente: AGENTE_SESION, texto: `Registro de víctima completado: ${registro.idRegistro}.` });
      }

      if (caso.estado === "Borrador" && triadaCompleta(valoresNuevos)) {
        const nuevoId = caso.id || idCasoNuevo();
        caso = { ...caso, estado: "Iniciado", id: nuevoId };
        nuevoLog.push({ ts: ahoraTexto(), agente: AGENTE_SESION, texto: `Tríada completa: Caso ${nuevoId} Iniciado. Tamizaje y Gestión habilitados.` });
      }

      return { ...s, registro, caso, log: [...nuevoLog, ...log] };
    });
  };

  const handleChangeValor = (id, val) => {
    const nuevosValores = { ...sesion.valores, [id]: val };

    // Observación #14: Nacionalidad se auto-sugiere según el Tipo de
    // documento elegido (editable después, no es un bloqueo duro).
    if (id === "tipo_documento") {
      if (TIPOS_DOCUMENTO_COLOMBIANOS.includes(val)) {
        nuevosValores.nacionalidad = "Colombiana";
        setValor("nacionalidad", "Colombiana");
      } else if (TIPOS_DOCUMENTO_EXTRANJEROS.includes(val)) {
        nuevosValores.nacionalidad = "Extranjera";
        setValor("nacionalidad", "Extranjera");
      }
    }

    setValor(id, val);
    sincronizarEstados(nuevosValores);
  };

  const handleGuardarYSalir = () => {
    agregarLog("Llamada finalizada — guardado y disponible en el Cabezote.");
    setSesion((s) => ({ ...estadoInicial(), log: s.log }));
  };

  // Observación #1: Iniciado → Terminado al enrutar a Seguimiento (Cerrado
  // queda fuera de alcance — ocurre después, dentro del módulo Seguimiento).
  const handleFinalizar = () => {
    setSesion((s) => ({
      ...s,
      step: "cierre",
      caso: { ...s.caso, estado: "Terminado" },
      log: [{ ts: ahoraTexto(), agente: AGENTE_SESION, texto: `Caso ${s.caso.id} Terminado y enrutado al Módulo de Seguimiento.` }, ...s.log],
    }));
  };

  // Observación #16: botón de Alerta inminente — registra en el log, visible
  // desde cualquier módulo. Criterio de activación exacto queda pendiente.
  const handleAlertaInminente = () => {
    agregarLog("🚨 Alerta inminente activada por el agente — notificación inmediata a coordinación y equipo psicosocial.");
  };

  const irACabezote = () => setSesion((s) => ({ ...estadoInicial(), log: s.log }));
  const verExpediente = () => setSesion((s) => ({ ...s, step: "expediente" }));
  const volverDesdeExpediente = () => setSesion((s) => ({ ...s, step: ["Iniciado", "Terminado"].includes(sesion.caso.estado) ? "cierre" : "registro" }));

  // Datos derivados para el Cierre — mismos flags sintéticos que
  // FormularioRegistro.jsx (Observación #15: rama solo visible si alguna de
  // las 5 comunes fue "Sí").
  const esPareja = ["Pareja", "Expareja"].includes(sesion.valores.relacion_agresor);
  const algunaComunAfirmativaCierre = CAMPOS_TAMIZAJE_COMUNES.some((c) => sesion.valores[c.id] === true);
  const flagsTamizajeCierre = {
    tamizajeParejaAbierto: esPareja && algunaComunAfirmativaCierre,
    tamizajeNoParejaAbierto: !esPareja && algunaComunAfirmativaCierre,
  };
  const camposTamizaje = [...CAMPOS_TAMIZAJE_COMUNES, ...CAMPOS_TAMIZAJE_PAREJA, ...CAMPOS_TAMIZAJE_NO_PAREJA].filter(
    (c) => !c.condicional || flagsTamizajeCierre[c.condicional.campo] === c.condicional.valor
  );
  const puntaje = camposTamizaje.filter((c) => sesion.valores[c.id] === true).length;
  const nivelNum = puntaje > 0 ? calcularNivelRiesgoRegistro(puntaje, esPareja) : 0;
  const nivelLabel = nivelNum ? NIVEL_RIESGO_LABELS[nivelNum] : null;

  const actuaciones = [
    { accion: "Seguimiento telefónico", responsable: AGENTE_SESION, fecha: ahoraTexto(), estado: "Programada" },
    ...(sesion.valores.requiere_remision && sesion.valores.procesos_remision?.length
      ? sesion.valores.procesos_remision.map((p) => ({ accion: `Remisión a ${p}`, responsable: AGENTE_SESION, fecha: ahoraTexto(), estado: "Pendiente" }))
      : []),
  ];
  const bitacoraPrimeraEntrada = {
    ts: ahoraTexto(),
    agente: AGENTE_SESION,
    texto: sesion.valores.relato_hechos || "Caso iniciado desde el Formulario de Ingreso Registro.",
  };

  return (
    <>
      <div className="mb-6 bg-gray-50 rounded-2xl px-8 py-6">
        <h1 className="text-3xl font-bold text-violet-700">Registro SALVIA</h1>
        <p className="text-sm text-gray-500 mt-1">
          Formulario de Ingreso Registro de hechos de violencia (VBG y VPP) — búsqueda de duplicidad, registro por
          módulos, tamizaje de riesgo y expediente de víctima.
        </p>
      </div>

      {sesion.step === "cabezote" && (
        <CabezoteRegistro
          onNuevoRegistro={iniciarNuevoRegistro}
          onActualizarCaso={actualizarCasoExistente}
          onNuevoCasoEnRegistro={nuevoCasoEnRegistro}
          onRetomarBorrador={retomarBorrador}
        />
      )}

      {sesion.step === "registro" && (
        <FormularioRegistro
          valores={sesion.valores}
          onChange={handleChangeValor}
          caso={sesion.caso}
          registro={sesion.registro}
          modo={sesion.modo}
          onFinalizar={handleFinalizar}
          onGuardarYSalir={handleGuardarYSalir}
          onAlertaInminente={handleAlertaInminente}
        />
      )}

      {sesion.step === "cierre" && (
        <CierreRegistro
          registro={sesion.registro}
          caso={sesion.caso}
          nivelLabel={nivelLabel}
          puntaje={puntaje}
          actuaciones={actuaciones}
          bitacora={bitacoraPrimeraEntrada}
          remisiones={sesion.valores.requiere_remision ? sesion.valores.procesos_remision || [] : []}
          onVerExpediente={verExpediente}
          onIrCabezote={irACabezote}
        />
      )}

      {sesion.step === "expediente" && (
        <ExpedienteVictima
          registro={sesion.registro}
          caso={sesion.caso}
          valores={sesion.valores}
          log={sesion.log}
          onVolver={volverDesdeExpediente}
        />
      )}
    </>
  );
}

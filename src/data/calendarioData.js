// Sesiones programadas para poblar el calendario (junio 2026)
export const SESIONES_CALENDARIO = [
  // Alejandra Mora (psi-1)
  { id: 1,  remisionId: "REM-001", paciente: "María González",   docNumero: "1023456789", psicologaId: "psi-1", fecha: "2026-06-19", hora: "09:00", tipo: "Sesión 3",  estado: "Programada", nivelRiesgo: "Alto"    },
  { id: 2,  remisionId: "REM-004", paciente: "Lucía Vásquez",    docNumero: "1045678901", psicologaId: "psi-1", fecha: "2026-06-19", hora: "11:00", tipo: "Sesión 2",  estado: "Programada", nivelRiesgo: "Moderado" },
  { id: 3,  remisionId: "REM-001", paciente: "María González",   docNumero: "1023456789", psicologaId: "psi-1", fecha: "2026-06-05", hora: "09:00", tipo: "Sesión 2",  estado: "Realizada",  nivelRiesgo: "Alto"    },
  { id: 4,  remisionId: "REM-005", paciente: "Isabel Morales",   docNumero: "1056789012", psicologaId: "psi-1", fecha: "2026-06-24", hora: "10:00", tipo: "Sesión 1",  estado: "Programada", nivelRiesgo: "Crítico"  },
  { id: 5,  remisionId: "REM-006", paciente: "Patricia Ruiz",    docNumero: "1067890123", psicologaId: "psi-1", fecha: "2026-06-26", hora: "14:00", tipo: "Sesión 4",  estado: "Programada", nivelRiesgo: "Alto"    },
  { id: 6,  remisionId: "REM-004", paciente: "Lucía Vásquez",    docNumero: "1045678901", psicologaId: "psi-1", fecha: "2026-06-12", hora: "11:00", tipo: "Sesión 1",  estado: "Realizada",  nivelRiesgo: "Moderado" },

  // Catalina Ríos (psi-2)
  { id: 7,  remisionId: "REM-002", paciente: "Carmen Flores",    docNumero: "1098765432", psicologaId: "psi-2", fecha: "2026-06-10", hora: "16:00", tipo: "Sesión 1",  estado: "Realizada",  nivelRiesgo: "Crítico"  },
  { id: 8,  remisionId: "REM-002", paciente: "Carmen Flores",    docNumero: "1098765432", psicologaId: "psi-2", fecha: "2026-06-17", hora: "15:00", tipo: "Sesión 2",  estado: "Programada", nivelRiesgo: "Crítico"  },
  { id: 9,  remisionId: "REM-007", paciente: "Andrea Castro",    docNumero: "1078901234", psicologaId: "psi-2", fecha: "2026-06-20", hora: "10:00", tipo: "Sesión 1",  estado: "Programada", nivelRiesgo: "Alto"    },
  { id: 10, remisionId: "REM-007", paciente: "Andrea Castro",    docNumero: "1078901234", psicologaId: "psi-2", fecha: "2026-06-23", hora: "09:00", tipo: "Sesión 2",  estado: "Programada", nivelRiesgo: "Alto"    },

  // Sandra Muñoz (psi-3)
  { id: 11, remisionId: "REM-003", paciente: "Rosa Pérez",       docNumero: "1034567890", psicologaId: "psi-3", fecha: "2026-06-16", hora: "14:00", tipo: "Sesión 2",  estado: "Programada", nivelRiesgo: "Moderado" },
  { id: 12, remisionId: "REM-003", paciente: "Rosa Pérez",       docNumero: "1034567890", psicologaId: "psi-3", fecha: "2026-06-23", hora: "15:30", tipo: "Sesión 3",  estado: "Programada", nivelRiesgo: "Moderado" },

  // Daniela Herrera (psi-4)
  { id: 13, remisionId: "REM-008", paciente: "Gloria Mendoza",   docNumero: "1089012345", psicologaId: "psi-4", fecha: "2026-06-18", hora: "09:00", tipo: "Sesión 1",  estado: "Realizada",  nivelRiesgo: "Alto"    },
  { id: 14, remisionId: "REM-008", paciente: "Gloria Mendoza",   docNumero: "1089012345", psicologaId: "psi-4", fecha: "2026-06-25", hora: "09:00", tipo: "Sesión 2",  estado: "Programada", nivelRiesgo: "Alto"    },

  // Reunión grupal (supervisor)
  {
    id: 15,
    esReunion: true,
    tema: "Coordinación semanal de casos críticos",
    participantes: [
      { nombre: "Alejandra Mora",    rol: "Psicóloga" },
      { nombre: "Catalina Ríos",     rol: "Psicóloga" },
      { nombre: "Valentina Ospina",  rol: "Trab. Social" },
      { nombre: "Paola Nieto",       rol: "Trab. Social" },
    ],
    psicologaId: null,
    fecha: "2026-06-23",
    hora: "10:00",
    tipo: "Reunión grupal",
    estado: "Programada",
    nivelRiesgo: null,
  },
];

// Pacientes disponibles para autocompletar al programar sesión
export const PACIENTES_AUTOCOMPLETE = [
  { remisionId: "REM-001", paciente: "María González",   docNumero: "1023456789", nivelRiesgo: "Alto",    psicologaId: "psi-1" },
  { remisionId: "REM-002", paciente: "Carmen Flores",    docNumero: "1098765432", nivelRiesgo: "Crítico",  psicologaId: "psi-2" },
  { remisionId: "REM-003", paciente: "Rosa Pérez",       docNumero: "1034567890", nivelRiesgo: "Moderado", psicologaId: "psi-3" },
  { remisionId: "REM-004", paciente: "Lucía Vásquez",    docNumero: "1045678901", nivelRiesgo: "Moderado", psicologaId: "psi-1" },
  { remisionId: "REM-005", paciente: "Isabel Morales",   docNumero: "1056789012", nivelRiesgo: "Crítico",  psicologaId: "psi-1" },
  { remisionId: "REM-006", paciente: "Patricia Ruiz",    docNumero: "1067890123", nivelRiesgo: "Alto",    psicologaId: "psi-1" },
  { remisionId: "REM-007", paciente: "Andrea Castro",    docNumero: "1078901234", nivelRiesgo: "Alto",    psicologaId: "psi-2" },
  { remisionId: "REM-008", paciente: "Gloria Mendoza",   docNumero: "1089012345", nivelRiesgo: "Alto",    psicologaId: "psi-4" },
];

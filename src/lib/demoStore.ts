"use client";

import { useState, useEffect, useCallback } from "react";

export const INSTITUTIONAL_DRIVE_FOLDER_URL =
  "https://drive.google.com/drive/folders/1wuvzn9IcnGRx1P3TL1ETzvdNjvZi_mWu?usp=sharing";

export const FILIACION_COURSES = [
  "1RA SECCIÓN",
  "2DA SECCIÓN",
  "1RO PRIMARIA",
  "2DO PRIMARIA",
  "3RO PRIMARIA",
  "4TO PRIMARIA",
  "5TO PRIMARIA",
  "6TO PRIMARIA",
  "1RO SECUNDARIA",
  "2DO SECUNDARIA",
  "3RO SECUNDARIA",
  "4TO SECUNDARIA",
  "5TO SECUNDARIA",
  "6TO SECUNDARIA",
] as const;

export interface GradeDimension {
  ser: number | string;
  saber: number | string;
  hacer: number | string;
  auto: number | string;
  total: number | string;
}

export interface SubjectGrade {
  profesor: string;
  campo: string;
  area: string;
  t1: GradeDimension;
  t2: GradeDimension;
  t3: GradeDimension;
  final: number | string;
  estado: string;
}

export interface Student {
  id: string;
  student_username: string;
  parent_username: string;
  full_name: string;
  course: string;
  rude_code: string;
  english_level: string;
  parent_name: string;
  grades: Record<string, SubjectGrade>;
}

export interface TeacherAssignment {
  course: string;
  subject: string;
  teacher: string;
  drive_url: string;
  last_sync: string;
  students_count: number;
}

export interface TaskSubmission {
  submittedAt: string;
  note?: string;
}

export interface TaskItem {
  id: string;
  course: string;
  subject: string;
  teacher: string;
  title: string;
  description: string;
  dueDate: string;
  type: "TAREA" | "EXAMEN" | "EVENTO";
  createdAt: string;
  submittedBy: Record<string, TaskSubmission>;
}

export interface AnnouncementItem {
  id: string;
  title: string;
  content: string;
  date: string;
  priority: "ALTA" | "MEDIA" | "GENERAL";
  author: string;
  targetRole: "TODOS" | "PADRES" | "ESTUDIANTES" | "DOCENTES";
  active: boolean;
}

export interface DirectMessage {
  id: string;
  threadId: string;
  senderRole: "parent" | "teacher" | "student" | "admin" | "staff";
  senderName: string;
  recipientName: string;
  teacherName: string;
  course: string;
  text: string;
  timestamp: string;
  hasAlert: boolean;
  alertKeyword?: string;
}

export interface MeetInterview {
  id: string;
  teacherName: string;
  parentName: string;
  studentName: string;
  course: string;
  date: string;
  time: string;
  reason: string;
  status: "PROGRAMADA" | "COMPLETADA" | "CANCELADA";
  meetCode: string;
  meetLink: string;
  createdAt: string;
}

export interface SequencingRow {
  id: string;
  teacher: string;
  asignatura: string;
  grado: string;
  trimestre: "1T" | "2T" | "3T";
  mes: string;
  unidadTematica: string;
  contenidosDetallados: string;
  horasEstimadas: number;
  estado: "PLANIFICADO" | "EN PROGRESO" | "COMPLETADO";
}

export interface PlannedClassItem {
  id: string;
  teacher: string;
  course: string;
  subject: string;
  classNum: number;
  title: string;
  trimester: "1T" | "2T" | "3T";
  completed: boolean;
  completedAt?: string;
}

export interface FiliacionRecord {
  id: string;
  cursoNivel: string;
  numero: number;
  codigoRude: string;
  apellidoPaterno: string;
  apellidoMaterno: string;
  nombres: string;
  fechaNacimiento: string;
  edad: number;
  sexo: "F" | "M";
  numeroCarnet: string;
  expedido: string;
  direccionActual: string;
  nombreTutor: string;
  celularTutor: string;
  correoElectronico: string;
  observaciones: string;
}

export interface PdcTemplate {
  nroPdc: string;
  docente: string;
  distrito: string;
  unidadEducativa: string;
  director: string;
  materia: string;
  grado: string;
  mes: string;
  tema: string;
  perfilesSalida: string;
  objetivoHolistico: string;
  contenidos: string;
  practica: string;
  teoria: string;
  valoracion: string;
  produccion: string;
  materialVida: string;
  materialDigital: string;
  criterioSer: string;
  criterioSaber: string;
  criterioHacer: string;
  adaptacionCurricular: string;
  producto: string;
  competencia: string;
}

export interface PlanClaseTemplate {
  claseNro: string;
  docente: string;
  materia: string;
  grado: string;
  mes: string;
  tema: string;
  objetivo: string;
  competencia: string;
  capacidades: string;
  actitudesSer: string;
  indicadoresSaber: string;
  indicadoresHacer: string;
  faseInicio: string;
  faseAdquisicion: string;
  faseAplicacion: string;
  faseEvaluacion: string;
  recursos: string;
}

export interface DemoStoreData {
  students: Student[];
  assignments: TeacherAssignment[];
  tasks: TaskItem[];
  announcements: AnnouncementItem[];
  messages: DirectMessage[];
  interviews: MeetInterview[];
  sequencingRows: SequencingRow[];
  plannedClasses: PlannedClassItem[];
  filiacionRecords: FiliacionRecord[];
  alertKeywords: string[];
  pdcTemplate: PdcTemplate;
  planTemplate: PlanClaseTemplate;
  lastSync: string;
}

export const DEFAULT_ALERT_KEYWORDS = [
  "urgente",
  "queja",
  "reclamo",
  "problema",
  "falta",
];

export function checkSensitiveAlert(
  text: string,
  keywords: string[] = DEFAULT_ALERT_KEYWORDS
): { hasAlert: boolean; keyword?: string } {
  const lower = text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
  for (const rawWord of keywords) {
    const word = rawWord
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
    if (word && lower.includes(word)) {
      return { hasAlert: true, keyword: rawWord.trim().toUpperCase() };
    }
  }
  return { hasAlert: false };
}

function generateMeetRoomCode(): string {
  const chars = "abcdefghijklmnopqrstuvwxyz";
  const part1 = Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
  const part2 = Array.from({ length: 3 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
  return `fld-${part1}-${part2}`;
}

export const DEFAULT_SEQUENCING_ROWS: SequencingRow[] = [
  {
    id: "SEQ-1",
    teacher: "Lic. Ivan Ezequiel Mancilla Copa",
    asignatura: "Historia de Bolivia",
    grado: "1ro de Secundaria",
    trimestre: "1T",
    mes: "Febrero",
    unidadTematica: "Unidad 1: Fuentes Históricas y Memoria Andina",
    contenidosDetallados:
      "1. La historia como ciencia y clasificación de fuentes primarias/secundarias.\n2. Tradición oral andina y memoria viva.\n3. Método estratigráfico y sitios arqueológicos en Bolivia.",
    horasEstimadas: 12,
    estado: "COMPLETADO",
  },
  {
    id: "SEQ-2",
    teacher: "Lic. Ivan Ezequiel Mancilla Copa",
    asignatura: "Historia de Bolivia",
    grado: "1ro de Secundaria",
    trimestre: "2T",
    mes: "Mayo",
    unidadTematica: "Unidad 2: Culturas Prehispánicas y Tiwanaku",
    contenidosDetallados:
      "1. Culturas formativas: Wankarani y Chiripa.\n2. Civilización de Tiwanaku: arquitectura lítica y suka kollus.\n3. Señoríos aymaras y expansión incaica en el Qullasuyu.",
    horasEstimadas: 16,
    estado: "COMPLETADO",
  },
  {
    id: "SEQ-3",
    teacher: "Lic. Ivan Ezequiel Mancilla Copa",
    asignatura: "Historia de Bolivia",
    grado: "1ro de Secundaria",
    trimestre: "3T",
    mes: "Septiembre",
    unidadTematica: "Unidad 3: La Guerra del Pacífico y Soberanía Marítima",
    contenidosDetallados:
      "1. Antecedentes económicos del salitre y el guano en el Litoral.\n2. Invasión a Antofagasta y defensa heroica de Calama (Eduardo Abaroa).\n3. Campañas marítimas y terrestres.\n4. El Tratado de 1904 y el enclaustramiento boliviano.",
    horasEstimadas: 16,
    estado: "EN PROGRESO",
  },
  {
    id: "SEQ-4",
    teacher: "Lic. Ivan Ezequiel Mancilla Copa",
    asignatura: "Historia Universal",
    grado: "1ro de Secundaria",
    trimestre: "3T",
    mes: "Septiembre",
    unidadTematica: "Unidad 4: Edad Media, Feudalismo y Renacimiento Urbano",
    contenidosDetallados:
      "1. Transición de la Antigüedad al sistema feudal europeo.\n2. Pacto de vasallaje y sociedad estamental.\n3. La Iglesia medieval y las Cruzadas.\n4. Surgimiento de los burgos y arte románico/gótico.",
    horasEstimadas: 14,
    estado: "EN PROGRESO",
  },
  {
    id: "SEQ-5",
    teacher: "Lic. Ivan Ezequiel Mancilla Copa",
    asignatura: "Historia de Bolivia",
    grado: "2do de Secundaria",
    trimestre: "3T",
    mes: "Octubre",
    unidadTematica: "Unidad 5: Revolución Federal y Siglo XX en Bolivia",
    contenidosDetallados:
      "1. La Guerra Federal de 1899 y el traslado de la sede de gobierno.\n2. La era del estaño y los barones mineros.\n3. Antecedentes de la Guerra del Chaco.",
    horasEstimadas: 14,
    estado: "PLANIFICADO",
  },
  {
    id: "SEQ-6",
    teacher: "Lic. Ivan Ezequiel Mancilla Copa",
    asignatura: "Inglés (Nivel B1-A)",
    grado: "1ro de Secundaria",
    trimestre: "3T",
    mes: "Septiembre",
    unidadTematica: "Unit 6: Past Experiences & Travel Narratives",
    contenidosDetallados:
      "1. Past Simple vs. Past Continuous in storytelling.\n2. Present Perfect for life experiences (ever, never, already, yet).\n3. Travel vocabulary & oral presentation workshop.",
    horasEstimadas: 12,
    estado: "EN PROGRESO",
  },
];

const INITIAL_PLANNED_CLASSES: PlannedClassItem[] = [
  {
    id: "CLS-1",
    teacher: "Lic. Ivan Ezequiel Mancilla Copa",
    course: "1RO-SEC",
    subject: "HISTORIA DE BOLIVIA",
    classNum: 1,
    title: "Fuentes Históricas y Tradición Oral Andina",
    trimester: "1T",
    completed: true,
    completedAt: "2026-02-18",
  },
  {
    id: "CLS-2",
    teacher: "Lic. Ivan Ezequiel Mancilla Copa",
    course: "1RO-SEC",
    subject: "HISTORIA DE BOLIVIA",
    classNum: 2,
    title: "Civilización de Tiwanaku y Manejo de Pisos Ecológicos",
    trimester: "2T",
    completed: true,
    completedAt: "2026-05-14",
  },
  {
    id: "CLS-3",
    teacher: "Lic. Ivan Ezequiel Mancilla Copa",
    course: "1RO-SEC",
    subject: "HISTORIA DE BOLIVIA",
    classNum: 3,
    title: "Guerra del Pacífico: Invasión a Antofagasta y Calama",
    trimester: "3T",
    completed: true,
    completedAt: "2026-09-10",
  },
  {
    id: "CLS-4",
    teacher: "Lic. Ivan Ezequiel Mancilla Copa",
    course: "1RO-SEC",
    subject: "HISTORIA DE BOLIVIA",
    classNum: 4,
    title: "Análisis Jurídico del Tratado de 1904 y Soberanía Marítima",
    trimester: "3T",
    completed: false,
  },
  {
    id: "CLS-5",
    teacher: "Lic. Ivan Ezequiel Mancilla Copa",
    course: "1RO-SEC",
    subject: "HISTORIA UNIVERSAL",
    classNum: 1,
    title: "Caída del Imperio Romano e Inicio del Feudalismo",
    trimester: "2T",
    completed: true,
    completedAt: "2026-06-12",
  },
  {
    id: "CLS-6",
    teacher: "Lic. Ivan Ezequiel Mancilla Copa",
    course: "1RO-SEC",
    subject: "HISTORIA UNIVERSAL",
    classNum: 2,
    title: "Las Cruzadas y el Renacimiento Urbano Medieval",
    trimester: "3T",
    completed: true,
    completedAt: "2026-09-15",
  },
  {
    id: "CLS-7",
    teacher: "Lic. Ivan Ezequiel Mancilla Copa",
    course: "1RO-SEC",
    subject: "HISTORIA UNIVERSAL",
    classNum: 3,
    title: "Revolución Industrial y Nuevas Ideologías del Siglo XIX",
    trimester: "3T",
    completed: false,
  },
  {
    id: "CLS-8",
    teacher: "Lic. Ivan Ezequiel Mancilla Copa",
    course: "1RO-SEC",
    subject: "INGLÉS B1-A",
    classNum: 1,
    title: "Past Continuous & Narrative Connectors",
    trimester: "2T",
    completed: true,
    completedAt: "2026-08-20",
  },
  {
    id: "CLS-9",
    teacher: "Lic. Ivan Ezequiel Mancilla Copa",
    course: "1RO-SEC",
    subject: "INGLÉS B1-A",
    classNum: 2,
    title: "Present Perfect: Travel Diary Oral Practice",
    trimester: "3T",
    completed: true,
    completedAt: "2026-09-22",
  },
  {
    id: "CLS-10",
    teacher: "Lic. Ivan Ezequiel Mancilla Copa",
    course: "1RO-SEC",
    subject: "INGLÉS B1-A",
    classNum: 3,
    title: "Listening Comprehension & Cambridge B1 Mock Exam",
    trimester: "3T",
    completed: false,
  },
  {
    id: "CLS-11",
    teacher: "Lic. Ivan Ezequiel Mancilla Copa",
    course: "2DO-SEC",
    subject: "HISTORIA DE BOLIVIA",
    classNum: 1,
    title: "La Guerra Federal de 1899 y Sucre Capital",
    trimester: "2T",
    completed: true,
    completedAt: "2026-07-08",
  },
  {
    id: "CLS-12",
    teacher: "Lic. Ivan Ezequiel Mancilla Copa",
    course: "2DO-SEC",
    subject: "HISTORIA DE BOLIVIA",
    classNum: 2,
    title: "Economía del Estaño y Movimientos Obreros",
    trimester: "3T",
    completed: false,
  },
  {
    id: "CLS-13",
    teacher: "Prof. Senit Ariane Salinas",
    course: "1RO-SEC",
    subject: "MATEMATICA",
    classNum: 1,
    title: "Números Enteros y Operaciones Combinadas",
    trimester: "1T",
    completed: true,
    completedAt: "2026-03-10",
  },
  {
    id: "CLS-14",
    teacher: "Prof. Senit Ariane Salinas",
    course: "1RO-SEC",
    subject: "MATEMATICA",
    classNum: 2,
    title: "Álgebra Elemental y Ecuaciones de Primer Grado",
    trimester: "2T",
    completed: true,
    completedAt: "2026-06-24",
  },
  {
    id: "CLS-15",
    teacher: "Prof. Senit Ariane Salinas",
    course: "1RO-SEC",
    subject: "MATEMATICA",
    classNum: 3,
    title: "Geometría Plana, Perímetros y Áreas",
    trimester: "3T",
    completed: true,
    completedAt: "2026-10-05",
  },
  {
    id: "CLS-16",
    teacher: "Prof. Senit Ariane Salinas",
    course: "1RO-SEC",
    subject: "MATEMATICA",
    classNum: 4,
    title: "Estadística Descriptiva y Gráficos de Frecuencia",
    trimester: "3T",
    completed: false,
  },
  {
    id: "CLS-17",
    teacher: "Prof. Maria Elena Morales",
    course: "4TO-PRIM",
    subject: "COMUNICACION Y LENGUAJES",
    classNum: 1,
    title: "Comprensión Lectora de Leyendas Chuquisaqueñas",
    trimester: "1T",
    completed: true,
    completedAt: "2026-03-19",
  },
  {
    id: "CLS-18",
    teacher: "Prof. Maria Elena Morales",
    course: "4TO-PRIM",
    subject: "COMUNICACION Y LENGUAJES",
    classNum: 2,
    title: "Producción de Textos Narrativos y Ortografía",
    trimester: "2T",
    completed: true,
    completedAt: "2026-07-02",
  },
  {
    id: "CLS-19",
    teacher: "Prof. Maria Elena Morales",
    course: "4TO-PRIM",
    subject: "COMUNICACION Y LENGUAJES",
    classNum: 3,
    title: "Expresión Oral y Dramatización Escolar",
    trimester: "3T",
    completed: true,
    completedAt: "2026-10-14",
  },
];

const INITIAL_FILIACION: FiliacionRecord[] = [
  {
    id: "FIL-1",
    cursoNivel: "1RO SECUNDARIA",
    numero: 1,
    codigoRude: "80730012020261A",
    apellidoPaterno: "ALIAGA",
    apellidoMaterno: "RAMOS",
    nombres: "YUSUF ADEL",
    fechaNacimiento: "14/05/2014",
    edad: 12,
    sexo: "M",
    numeroCarnet: "10348921",
    expedido: "CH",
    direccionActual: "Av. Hernando Siles N° 845, Zona Central - Sucre",
    nombreTutor: "Ramos Mendoza Carolina",
    celularTutor: "72894510",
    correoElectronico: "familia.aliaga@fielding.edu.bo",
    observaciones: "Estudiante destacado en Historia e Inglés B1-A.",
  },
  {
    id: "FIL-2",
    cursoNivel: "1RO SECUNDARIA",
    numero: 2,
    codigoRude: "80730012020262B",
    apellidoPaterno: "ALBA",
    apellidoMaterno: "CANSECO",
    nombres: "LUCIANA",
    fechaNacimiento: "22/08/2014",
    edad: 12,
    sexo: "F",
    numeroCarnet: "10351204",
    expedido: "CH",
    direccionActual: "Calle Loa N° 312, Zona San Roque - Sucre",
    nombreTutor: "Alba Torres Roberto",
    celularTutor: "71148209",
    correoElectronico: "familia.alba@fielding.edu.bo",
    observaciones: "Cuadro de Honor • Beca excelencia.",
  },
  {
    id: "FIL-3",
    cursoNivel: "1RO SECUNDARIA",
    numero: 3,
    codigoRude: "80730012020263C",
    apellidoPaterno: "BENAVIDES",
    apellidoMaterno: "CASTRO",
    nombres: "MATEO",
    fechaNacimiento: "03/11/2013",
    edad: 13,
    sexo: "M",
    numeroCarnet: "10339817",
    expedido: "CH",
    direccionActual: "Calle Junín N° 540, Zona Parque Bolívar - Sucre",
    nombreTutor: "Castro Velasco Patricia",
    celularTutor: "75432198",
    correoElectronico: "familia.benavides@fielding.edu.bo",
    observaciones: "En plan de reforzamiento en Matemática.",
  },
  {
    id: "FIL-4",
    cursoNivel: "2DO SECUNDARIA",
    numero: 1,
    codigoRude: "80730012020264D",
    apellidoPaterno: "CONDORI",
    apellidoMaterno: "FLORES",
    nombres: "CAMILA",
    fechaNacimiento: "19/02/2013",
    edad: 13,
    sexo: "F",
    numeroCarnet: "10294410",
    expedido: "CH",
    direccionActual: "Av. Jaime Mendoza N° 1220 - Sucre",
    nombreTutor: "Condori Mamani Sergio",
    celularTutor: "76123045",
    correoElectronico: "familia.condori@fielding.edu.bo",
    observaciones: "Representante estudiantil del curso.",
  },
  {
    id: "FIL-5",
    cursoNivel: "2DO SECUNDARIA",
    numero: 2,
    codigoRude: "80730012020265E",
    apellidoPaterno: "GUTIERREZ",
    apellidoMaterno: "MENDOZA",
    nombres: "LUCAS",
    fechaNacimiento: "11/07/2013",
    edad: 13,
    sexo: "M",
    numeroCarnet: "10298732",
    expedido: "CH",
    direccionActual: "Calle Aniceto Arce N° 215 - Sucre",
    nombreTutor: "Mendoza Quispe Claudia",
    celularTutor: "73409811",
    correoElectronico: "familia.gutierrez@fielding.edu.bo",
    observaciones: "Ninguna.",
  },
  {
    id: "FIL-6",
    cursoNivel: "4TO PRIMARIA",
    numero: 1,
    codigoRude: "80730012020266F",
    apellidoPaterno: "FLORES",
    apellidoMaterno: "VARGAS",
    nombres: "SOFIA",
    fechaNacimiento: "28/03/2017",
    edad: 9,
    sexo: "F",
    numeroCarnet: "11402190",
    expedido: "CH",
    direccionActual: "Urb. Garcilazo Calle 4 N° 18 - Sucre",
    nombreTutor: "Vargas Paredes Mariana",
    celularTutor: "72870123",
    correoElectronico: "familia.flores@fielding.edu.bo",
    observaciones: "Autorización médica actualizada.",
  },
  {
    id: "FIL-7",
    cursoNivel: "1RA SECCIÓN",
    numero: 1,
    codigoRude: "80730012026001K",
    apellidoPaterno: "SALAZAR",
    apellidoMaterno: "ORTIZ",
    nombres: "VALENTINA",
    fechaNacimiento: "09/06/2022",
    edad: 4,
    sexo: "F",
    numeroCarnet: "13980412",
    expedido: "CH",
    direccionActual: "Av. Las Américas N° 410 - Sucre",
    nombreTutor: "Ortiz Morales Andrea",
    celularTutor: "78651204",
    correoElectronico: "familia.salazar@fielding.edu.bo",
    observaciones: "Alergia leve a frutos secos.",
  },
];

const INITIAL_PDC: PdcTemplate = {
  nroPdc: "07/2026",
  docente: "Lic. Ivan Ezequiel Mancilla Copa",
  distrito: "Sucre",
  unidadEducativa: "Unidad Educativa Fielding Bolivia",
  director: "Ing. José Mariano Pinaya",
  materia: "Historia de Bolivia",
  grado: "1ro de Secundaria",
  mes: "Septiembre",
  tema: "La Guerra del Pacífico: Antecedentes, Tratado de 1904 e Impacto Territorial",
  perfilesSalida:
    "Analiza críticamente los procesos históricos, territoriales y sociales del siglo XIX en Bolivia, valorando la soberanía marítima y expresando argumentos fundamentados en debates colectivos.",
  objetivoHolistico:
    "Fortalecemos la identidad patriótica y el pensamiento reflexivo (SER), mediante el análisis documental y cartográfico de la Guerra del Pacífico (SABER), elaborando mapas temáticos y ensayos argumentativos (HACER), para consolidar el compromiso soberano en nuestra comunidad (DECIDIR).",
  contenidos:
    "1. Causas económicas y geopolíticas del conflicto del Litoral (el salitre y el guano).\n2. Invasión a Antofagasta y defensa de Calama (Eduardo Abaroa).\n3. Campañas marítimas y terrestres.\n4. El Tratado de 1904 y el enclaustramiento boliviano.",
  practica:
    "• Observación de mapas históricos de 1879 y testimonios epistolares de la época.\n• Lluvia de ideas guiada sobre el significado de la salida soberana al mar.",
  teoria:
    "• Exposición dialogada sobre la influencia de las empresas británicas y chilenas en el salitre.\n• Análisis del marco jurídico del Tratado de 1904 y la mediterraneidad.",
  valoracion:
    "• Reflexión ética sobre el heroísmo ciudadano y el valor de los recursos naturales estratégicos.\n• Debate grupal sobre la resolución pacífica de controversias internacionales.",
  produccion:
    "• Elaboración de un mapa cartográfico comparativo de pérdidas territoriales.\n• Redacción de un micro-ensayo argumentativo sobre la reintegración marítima.",
  materialVida: "Periódicos históricos, testimonios locales, archivo documental familiar.",
  materialDigital: "Plataforma Fielding App, proyector multimedia, Google Earth histórico, videos educativos.",
  criterioSer: "Manifiesta respeto por los héroes patrios y muestra empatía cívica.",
  criterioSaber: "Identifica con precisión las fechas, tratados y causas de la pérdida del Litoral.",
  criterioHacer: "Redacta ensayos con rigor metodológico y traza mapas cartográficos detallados.",
  adaptacionCurricular: "Uso de infografías visuales de alto contraste y glosario de términos históricos.",
  producto: "Panel mural interactivo y dossier de ensayos estudiantiles sobre el Litoral.",
  competencia: "Pensamiento histórico, análisis crítico y expresión escrita formal.",
};

const INITIAL_PLAN: PlanClaseTemplate = {
  claseNro: "24",
  docente: "Lic. Ivan Ezequiel Mancilla Copa",
  materia: "Historia de Bolivia",
  grado: "1ro de Secundaria",
  mes: "Septiembre",
  tema: "La Guerra del Pacífico: Antecedentes, Tratado de 1904 e Impacto Territorial",
  objetivo:
    "Desarrollar capacidades de análisis crítico respecto a la invasión del 14 de febrero de 1879 y la defensa heroica del Topáter.",
  competencia: "Argumenta con base en evidencias primarias y secundarias sobre la soberanía territorial.",
  capacidades: "Comprensión lectora de tratados, interpretación de mapas geopolíticos y formulación de hipótesis.",
  actitudesSer: "Responsabilidad cívica, escucha activa y respeto a las opiniones divergentes.",
  indicadoresSaber: "Diferencia las fases del conflicto bélico y ubica las batallas clave en la línea cronológica.",
  indicadoresHacer: "Construye una línea de tiempo secuencial y expone sus conclusiones con rigor histórico.",
  faseInicio:
    "Activación de conocimientos previos mediante la proyección del mapa de Bolivia de 1825. Pregunta dinamizadora: ¿Por qué era vital el puerto de Cobija y Antofagasta?",
  faseAdquisicion:
    "Lectura guiada de partes de guerra y análisis de la proclamación de Eduardo Abaroa. Explicación del impuesto de los 10 centavos y la mediación peruana.",
  faseAplicacion:
    "Trabajo en parejas para completar la matriz causa-efecto del enclaustramiento y elaboración de una ficha técnica de los héroes de Calama.",
  faseEvaluacion:
    "Ronda de preguntas orales metacognitivas y entrega de la línea de tiempo evaluada bajo rúbrica (Saber 45 / Hacer 40).",
  recursos: "Pizarra interactiva, fotocopias de documentos desclasificados, marcadores y cuadernos de apuntes.",
};

const INITIAL_STORE: DemoStoreData = {
  lastSync: "Hoy 14:32",
  alertKeywords: [...DEFAULT_ALERT_KEYWORDS],
  pdcTemplate: INITIAL_PDC,
  planTemplate: INITIAL_PLAN,
  sequencingRows: DEFAULT_SEQUENCING_ROWS,
  plannedClasses: INITIAL_PLANNED_CLASSES,
  filiacionRecords: INITIAL_FILIACION,
  students: [
    {
      id: "STU-1",
      student_username: "est_aliaga.ramos",
      parent_username: "fam_aliaga.ramos",
      full_name: "ALIAGA RAMOS YUSUF ADEL",
      course: "1RO-SEC",
      rude_code: "80730012020261A",
      english_level: "B1-A",
      parent_name: "Familia Aliaga Ramos",
      grades: {
        "HISTORIA DE BOLIVIA": {
          profesor: "Lic. Ivan Ezequiel Mancilla Copa",
          campo: "COMUNIDAD Y SOCIEDAD",
          area: "CIENCIAS SOCIALES",
          t1: { ser: 10, saber: 42, hacer: 38, auto: 5, total: 95 },
          t2: { ser: 10, saber: 40, hacer: 37, auto: 5, total: 92 },
          t3: { ser: 9, saber: 43, hacer: 39, auto: 5, total: 96 },
          final: 94,
          estado: "APROBADO",
        },
        "HISTORIA UNIVERSAL": {
          profesor: "Lic. Ivan Ezequiel Mancilla Copa",
          campo: "COMUNIDAD Y SOCIEDAD",
          area: "CIENCIAS SOCIALES",
          t1: { ser: 10, saber: 40, hacer: 38, auto: 5, total: 93 },
          t2: { ser: 10, saber: 42, hacer: 35, auto: 5, total: 92 },
          t3: { ser: 10, saber: 41, hacer: 38, auto: 5, total: 94 },
          final: 93,
          estado: "APROBADO",
        },
        "LENGUA EXTRANJERA": {
          profesor: "Lic. Ivan Ezequiel Mancilla Copa",
          campo: "COMUNIDAD Y SOCIEDAD",
          area: "COMUNICACIÓN Y LENGUAJES",
          t1: { ser: 10, saber: 42, hacer: 37, auto: 5, total: 94 },
          t2: { ser: 9, saber: 38, hacer: 36, auto: 4, total: 87 },
          t3: { ser: 10, saber: 44, hacer: 38, auto: 5, total: 97 },
          final: 93,
          estado: "APROBADO",
        },
        MATEMATICA: {
          profesor: "Prof. Senit Ariane Salinas",
          campo: "CIENCIA TECNOLOGÍA Y PRODUCCIÓN",
          area: "MATEMÁTICA",
          t1: { ser: 10, saber: 45, hacer: 40, auto: 5, total: 100 },
          t2: { ser: 10, saber: 44, hacer: 39, auto: 5, total: 98 },
          t3: { ser: 10, saber: 45, hacer: 40, auto: 5, total: 100 },
          final: 99,
          estado: "APROBADO",
        },
        LITERATURA: {
          profesor: "Prof. Jorge Antonio Arrázola",
          campo: "COMUNIDAD Y SOCIEDAD",
          area: "COMUNICACIÓN Y LENGUAJES",
          t1: { ser: 10, saber: 44, hacer: 38, auto: 5, total: 97 },
          t2: { ser: 9, saber: 37, hacer: 36, auto: 5, total: 87 },
          t3: { ser: 10, saber: 41, hacer: 38, auto: 5, total: 94 },
          final: 93,
          estado: "APROBADO",
        },
        BIOLOGIA: {
          profesor: "Prof. Rocio Jhessica Calvimontes",
          campo: "VIDA TIERRA TERRITORIO",
          area: "CIENCIAS NATURALES",
          t1: { ser: 10, saber: 38, hacer: 33, auto: 5, total: 86 },
          t2: { ser: 9, saber: 35, hacer: 32, auto: 4, total: 80 },
          t3: { ser: 10, saber: 40, hacer: 37, auto: 5, total: 92 },
          final: 86,
          estado: "APROBADO",
        },
        "FISICA - QUIMICA": {
          profesor: "Prof. Lynda Alejandra López",
          campo: "VIDA TIERRA TERRITORIO",
          area: "CIENCIAS NATURALES",
          t1: { ser: 10, saber: 43, hacer: 40, auto: 4, total: 97 },
          t2: { ser: 10, saber: 41, hacer: 39, auto: 5, total: 95 },
          t3: { ser: 10, saber: 42, hacer: 40, auto: 5, total: 97 },
          final: 96,
          estado: "APROBADO",
        },
        "EDUCACION FISICA": {
          profesor: "Prof. Sharon Lia Rollano",
          campo: "COMUNIDAD Y SOCIEDAD",
          area: "EDUCACIÓN FÍSICA Y DEPORTES",
          t1: { ser: 9, saber: 34, hacer: 34, auto: 5, total: 82 },
          t2: { ser: 9, saber: 35, hacer: 35, auto: 5, total: 84 },
          t3: { ser: 10, saber: 38, hacer: 38, auto: 5, total: 91 },
          final: 86,
          estado: "APROBADO",
        },
        "ARTES PLASTICAS": {
          profesor: "Prof. Daniela Palenque",
          campo: "COMUNIDAD Y SOCIEDAD",
          area: "ARTES PLÁSTICAS Y VISUALES",
          t1: { ser: 10, saber: 44, hacer: 38, auto: 5, total: 97 },
          t2: { ser: 10, saber: 41, hacer: 36, auto: 5, total: 92 },
          t3: { ser: 10, saber: 43, hacer: 39, auto: 5, total: 97 },
          final: 95,
          estado: "APROBADO",
        },
        "EDUCACION MUSICAL": {
          profesor: "Prof. Saul Flores",
          campo: "COMUNIDAD Y SOCIEDAD",
          area: "EDUCACIÓN MUSICAL",
          t1: { ser: 10, saber: 39, hacer: 36, auto: 4, total: 89 },
          t2: { ser: 10, saber: 40, hacer: 35, auto: 4, total: 89 },
          t3: { ser: 10, saber: 42, hacer: 38, auto: 5, total: 95 },
          final: 91,
          estado: "APROBADO",
        },
        "VALORES Y RELIGIONES": {
          profesor: "Prof. Lorena Arancibia",
          campo: "COSMOS Y PENSAMIENTOS",
          area: "VALORES, ESPIRITUALIDAD Y RELIGIONES",
          t1: { ser: 10, saber: 43, hacer: 39, auto: 5, total: 97 },
          t2: { ser: 10, saber: 42, hacer: 38, auto: 5, total: 95 },
          t3: { ser: 10, saber: 44, hacer: 40, auto: 5, total: 99 },
          final: 97,
          estado: "APROBADO",
        },
      },
    },
    {
      id: "STU-2",
      student_username: "est_alba.luciana",
      parent_username: "fam_alba.luciana",
      full_name: "ALBA CANSECO LUCIANA",
      course: "1RO-SEC",
      rude_code: "80730012020262B",
      english_level: "B1-A",
      parent_name: "Familia Alba Canseco",
      grades: {
        "HISTORIA DE BOLIVIA": {
          profesor: "Lic. Ivan Ezequiel Mancilla Copa",
          campo: "COMUNIDAD Y SOCIEDAD",
          area: "CIENCIAS SOCIALES",
          t1: { ser: 10, saber: 44, hacer: 40, auto: 5, total: 99 },
          t2: { ser: 10, saber: 45, hacer: 39, auto: 5, total: 99 },
          t3: { ser: 10, saber: 45, hacer: 40, auto: 5, total: 100 },
          final: 99,
          estado: "APROBADO",
        },
        "HISTORIA UNIVERSAL": {
          profesor: "Lic. Ivan Ezequiel Mancilla Copa",
          campo: "COMUNIDAD Y SOCIEDAD",
          area: "CIENCIAS SOCIALES",
          t1: { ser: 10, saber: 43, hacer: 39, auto: 5, total: 97 },
          t2: { ser: 10, saber: 44, hacer: 38, auto: 5, total: 97 },
          t3: { ser: 10, saber: 44, hacer: 40, auto: 5, total: 99 },
          final: 98,
          estado: "APROBADO",
        },
        MATEMATICA: {
          profesor: "Prof. Senit Ariane Salinas",
          campo: "CIENCIA TECNOLOGÍA Y PRODUCCIÓN",
          area: "MATEMÁTICA",
          t1: { ser: 10, saber: 45, hacer: 40, auto: 5, total: 100 },
          t2: { ser: 10, saber: 44, hacer: 40, auto: 5, total: 99 },
          t3: { ser: 10, saber: 45, hacer: 40, auto: 5, total: 100 },
          final: 100,
          estado: "APROBADO",
        },
        "LENGUA EXTRANJERA": {
          profesor: "Lic. Ivan Ezequiel Mancilla Copa",
          campo: "COMUNIDAD Y SOCIEDAD",
          area: "COMUNICACIÓN Y LENGUAJES",
          t1: { ser: 10, saber: 43, hacer: 39, auto: 5, total: 97 },
          t2: { ser: 10, saber: 44, hacer: 39, auto: 5, total: 98 },
          t3: { ser: 10, saber: 45, hacer: 40, auto: 5, total: 100 },
          final: 98,
          estado: "APROBADO",
        },
        BIOLOGIA: {
          profesor: "Prof. Rocio Jhessica Calvimontes",
          campo: "VIDA TIERRA TERRITORIO",
          area: "CIENCIAS NATURALES",
          t1: { ser: 10, saber: 42, hacer: 38, auto: 5, total: 95 },
          t2: { ser: 10, saber: 43, hacer: 38, auto: 5, total: 96 },
          t3: { ser: 10, saber: 44, hacer: 39, auto: 5, total: 98 },
          final: 96,
          estado: "APROBADO",
        },
        "VALORES Y RELIGIONES": {
          profesor: "Prof. Lorena Arancibia",
          campo: "COSMOS Y PENSAMIENTOS",
          area: "VALORES, ESPIRITUALIDAD Y RELIGIONES",
          t1: { ser: 10, saber: 44, hacer: 39, auto: 5, total: 98 },
          t2: { ser: 10, saber: 44, hacer: 39, auto: 5, total: 98 },
          t3: { ser: 10, saber: 45, hacer: 40, auto: 5, total: 100 },
          final: 99,
          estado: "APROBADO",
        },
      },
    },
    {
      id: "STU-3",
      student_username: "est_benavides.mateo",
      parent_username: "fam_benavides.mateo",
      full_name: "BENAVIDES CASTRO MATEO",
      course: "1RO-SEC",
      rude_code: "80730012020263C",
      english_level: "A2-B",
      parent_name: "Familia Benavides Castro",
      grades: {
        "HISTORIA DE BOLIVIA": {
          profesor: "Lic. Ivan Ezequiel Mancilla Copa",
          campo: "COMUNIDAD Y SOCIEDAD",
          area: "CIENCIAS SOCIALES",
          t1: { ser: 7, saber: 25, hacer: 24, auto: 3, total: 59 },
          t2: { ser: 8, saber: 28, hacer: 26, auto: 3, total: 65 },
          t3: { ser: 7, saber: 27, hacer: 25, auto: 3, total: 62 },
          final: 62,
          estado: "APROBADO",
        },
        "HISTORIA UNIVERSAL": {
          profesor: "Lic. Ivan Ezequiel Mancilla Copa",
          campo: "COMUNIDAD Y SOCIEDAD",
          area: "CIENCIAS SOCIALES",
          t1: { ser: 7, saber: 22, hacer: 21, auto: 3, total: 53 },
          t2: { ser: 7, saber: 24, hacer: 22, auto: 3, total: 56 },
          t3: { ser: 8, saber: 25, hacer: 24, auto: 3, total: 60 },
          final: 56,
          estado: "APROBADO",
        },
        MATEMATICA: {
          profesor: "Prof. Senit Ariane Salinas",
          campo: "CIENCIA TECNOLOGÍA Y PRODUCCIÓN",
          area: "MATEMÁTICA",
          t1: { ser: 6, saber: 20, hacer: 18, auto: 2, total: 46 },
          t2: { ser: 6, saber: 21, hacer: 19, auto: 2, total: 48 },
          t3: { ser: 7, saber: 20, hacer: 19, auto: 3, total: 49 },
          final: 48,
          estado: "REPROBADO",
        },
        BIOLOGIA: {
          profesor: "Prof. Rocio Jhessica Calvimontes",
          campo: "VIDA TIERRA TERRITORIO",
          area: "CIENCIAS NATURALES",
          t1: { ser: 8, saber: 27, hacer: 25, auto: 3, total: 63 },
          t2: { ser: 8, saber: 28, hacer: 26, auto: 3, total: 65 },
          t3: { ser: 8, saber: 29, hacer: 26, auto: 4, total: 67 },
          final: 65,
          estado: "APROBADO",
        },
        "VALORES Y RELIGIONES": {
          profesor: "Prof. Lorena Arancibia",
          campo: "COSMOS Y PENSAMIENTOS",
          area: "VALORES, ESPIRITUALIDAD Y RELIGIONES",
          t1: { ser: 8, saber: 30, hacer: 28, auto: 4, total: 70 },
          t2: { ser: 8, saber: 31, hacer: 29, auto: 4, total: 72 },
          t3: { ser: 9, saber: 32, hacer: 30, auto: 4, total: 75 },
          final: 72,
          estado: "APROBADO",
        },
      },
    },
    {
      id: "STU-4",
      student_username: "est_condori.camila",
      parent_username: "fam_condori.camila",
      full_name: "CONDORI FLORES CAMILA",
      course: "2DO-SEC",
      rude_code: "80730012020264D",
      english_level: "B1-B",
      parent_name: "Familia Condori Flores",
      grades: {
        "HISTORIA DE BOLIVIA": {
          profesor: "Lic. Ivan Ezequiel Mancilla Copa",
          campo: "COMUNIDAD Y SOCIEDAD",
          area: "CIENCIAS SOCIALES",
          t1: { ser: 10, saber: 44, hacer: 39, auto: 5, total: 98 },
          t2: { ser: 10, saber: 43, hacer: 38, auto: 5, total: 96 },
          t3: { ser: 10, saber: 45, hacer: 40, auto: 5, total: 100 },
          final: 98,
          estado: "APROBADO",
        },
        MATEMATICA: {
          profesor: "Prof. Senit Ariane Salinas",
          campo: "CIENCIA TECNOLOGÍA Y PRODUCCIÓN",
          area: "MATEMÁTICA",
          t1: { ser: 10, saber: 43, hacer: 38, auto: 5, total: 96 },
          t2: { ser: 10, saber: 42, hacer: 38, auto: 5, total: 95 },
          t3: { ser: 10, saber: 44, hacer: 39, auto: 5, total: 98 },
          final: 96,
          estado: "APROBADO",
        },
        BIOLOGIA: {
          profesor: "Prof. Rocio Jhessica Calvimontes",
          campo: "VIDA TIERRA TERRITORIO",
          area: "CIENCIAS NATURALES",
          t1: { ser: 10, saber: 41, hacer: 37, auto: 5, total: 93 },
          t2: { ser: 10, saber: 42, hacer: 38, auto: 5, total: 95 },
          t3: { ser: 10, saber: 43, hacer: 38, auto: 5, total: 96 },
          final: 95,
          estado: "APROBADO",
        },
        "VALORES Y RELIGIONES": {
          profesor: "Prof. Lorena Arancibia",
          campo: "COSMOS Y PENSAMIENTOS",
          area: "VALORES, ESPIRITUALIDAD Y RELIGIONES",
          t1: { ser: 10, saber: 43, hacer: 38, auto: 5, total: 96 },
          t2: { ser: 10, saber: 44, hacer: 39, auto: 5, total: 98 },
          t3: { ser: 10, saber: 44, hacer: 39, auto: 5, total: 98 },
          final: 97,
          estado: "APROBADO",
        },
      },
    },
    {
      id: "STU-5",
      student_username: "est_gutierrez.lucas",
      parent_username: "fam_gutierrez.lucas",
      full_name: "GUTIERREZ MENDOZA LUCAS",
      course: "2DO-SEC",
      rude_code: "80730012020265E",
      english_level: "A2-A",
      parent_name: "Familia Gutierrez Mendoza",
      grades: {
        "HISTORIA DE BOLIVIA": {
          profesor: "Lic. Ivan Ezequiel Mancilla Copa",
          campo: "COMUNIDAD Y SOCIEDAD",
          area: "CIENCIAS SOCIALES",
          t1: { ser: 8, saber: 32, hacer: 30, auto: 4, total: 74 },
          t2: { ser: 8, saber: 33, hacer: 31, auto: 4, total: 76 },
          t3: { ser: 9, saber: 34, hacer: 32, auto: 4, total: 79 },
          final: 76,
          estado: "APROBADO",
        },
        MATEMATICA: {
          profesor: "Prof. Senit Ariane Salinas",
          campo: "CIENCIA TECNOLOGÍA Y PRODUCCIÓN",
          area: "MATEMÁTICA",
          t1: { ser: 8, saber: 30, hacer: 28, auto: 4, total: 70 },
          t2: { ser: 8, saber: 32, hacer: 30, auto: 4, total: 74 },
          t3: { ser: 9, saber: 33, hacer: 31, auto: 4, total: 77 },
          final: 74,
          estado: "APROBADO",
        },
        BIOLOGIA: {
          profesor: "Prof. Rocio Jhessica Calvimontes",
          campo: "VIDA TIERRA TERRITORIO",
          area: "CIENCIAS NATURALES",
          t1: { ser: 9, saber: 34, hacer: 31, auto: 4, total: 78 },
          t2: { ser: 9, saber: 35, hacer: 32, auto: 4, total: 80 },
          t3: { ser: 9, saber: 36, hacer: 33, auto: 4, total: 82 },
          final: 80,
          estado: "APROBADO",
        },
        "VALORES Y RELIGIONES": {
          profesor: "Prof. Lorena Arancibia",
          campo: "COSMOS Y PENSAMIENTOS",
          area: "VALORES, ESPIRITUALIDAD Y RELIGIONES",
          t1: { ser: 9, saber: 36, hacer: 33, auto: 4, total: 82 },
          t2: { ser: 9, saber: 37, hacer: 34, auto: 4, total: 84 },
          t3: { ser: 9, saber: 38, hacer: 35, auto: 5, total: 87 },
          final: 84,
          estado: "APROBADO",
        },
      },
    },
    {
      id: "STU-6",
      student_username: "est_flores.sofia",
      parent_username: "fam_flores.sofia",
      full_name: "FLORES VARGAS SOFIA",
      course: "4TO-PRIM",
      rude_code: "80730012020266F",
      english_level: "STARTERS-2",
      parent_name: "Familia Flores Vargas",
      grades: {
        "COMUNICACION Y LENGUAJES": {
          profesor: "Prof. Maria Elena Morales",
          campo: "COMUNIDAD Y SOCIEDAD",
          area: "COMUNICACIÓN Y LENGUAJES",
          t1: { ser: 10, saber: 45, hacer: 40, auto: 5, total: 100 },
          t2: { ser: 10, saber: 44, hacer: 39, auto: 5, total: 98 },
          t3: { ser: 10, saber: 45, hacer: 40, auto: 5, total: 100 },
          final: 99,
          estado: "APROBADO",
        },
        MATEMATICA: {
          profesor: "Prof. Maria Elena Morales",
          campo: "CIENCIA TECNOLOGÍA Y PRODUCCIÓN",
          area: "MATEMÁTICA",
          t1: { ser: 10, saber: 43, hacer: 39, auto: 5, total: 97 },
          t2: { ser: 10, saber: 44, hacer: 39, auto: 5, total: 98 },
          t3: { ser: 10, saber: 45, hacer: 40, auto: 5, total: 100 },
          final: 98,
          estado: "APROBADO",
        },
        "CIENCIAS NATURALES": {
          profesor: "Prof. Maria Elena Morales",
          campo: "VIDA TIERRA TERRITORIO",
          area: "CIENCIAS NATURALES",
          t1: { ser: 10, saber: 43, hacer: 38, auto: 5, total: 96 },
          t2: { ser: 10, saber: 43, hacer: 39, auto: 5, total: 97 },
          t3: { ser: 10, saber: 44, hacer: 39, auto: 5, total: 98 },
          final: 97,
          estado: "APROBADO",
        },
        "VALORES Y RELIGIONES": {
          profesor: "Prof. Lorena Arancibia",
          campo: "COSMOS Y PENSAMIENTOS",
          area: "VALORES, ESPIRITUALIDAD Y RELIGIONES",
          t1: { ser: 10, saber: 44, hacer: 39, auto: 5, total: 98 },
          t2: { ser: 10, saber: 44, hacer: 39, auto: 5, total: 98 },
          t3: { ser: 10, saber: 45, hacer: 40, auto: 5, total: 100 },
          final: 99,
          estado: "APROBADO",
        },
      },
    },
    {
      id: "STU-7",
      student_username: "est_perez.alejandro",
      parent_username: "fam_perez.alejandro",
      full_name: "PEREZ GOMEZ ALEJANDRO",
      course: "4TO-PRIM",
      rude_code: "80730012020267G",
      english_level: "STARTERS-1",
      parent_name: "Familia Perez Gomez",
      grades: {
        "COMUNICACION Y LENGUAJES": {
          profesor: "Prof. Maria Elena Morales",
          campo: "COMUNIDAD Y SOCIEDAD",
          area: "COMUNICACIÓN Y LENGUAJES",
          t1: { ser: 8, saber: 34, hacer: 32, auto: 4, total: 78 },
          t2: { ser: 8, saber: 35, hacer: 33, auto: 4, total: 80 },
          t3: { ser: 9, saber: 36, hacer: 34, auto: 4, total: 83 },
          final: 80,
          estado: "APROBADO",
        },
        MATEMATICA: {
          profesor: "Prof. Maria Elena Morales",
          campo: "CIENCIA TECNOLOGÍA Y PRODUCCIÓN",
          area: "MATEMÁTICA",
          t1: { ser: 8, saber: 33, hacer: 31, auto: 4, total: 76 },
          t2: { ser: 9, saber: 35, hacer: 32, auto: 4, total: 80 },
          t3: { ser: 9, saber: 37, hacer: 34, auto: 5, total: 85 },
          final: 80,
          estado: "APROBADO",
        },
        "CIENCIAS NATURALES": {
          profesor: "Prof. Maria Elena Morales",
          campo: "VIDA TIERRA TERRITORIO",
          area: "CIENCIAS NATURALES",
          t1: { ser: 9, saber: 36, hacer: 33, auto: 4, total: 82 },
          t2: { ser: 9, saber: 37, hacer: 34, auto: 4, total: 84 },
          t3: { ser: 9, saber: 38, hacer: 35, auto: 5, total: 87 },
          final: 84,
          estado: "APROBADO",
        },
        "VALORES Y RELIGIONES": {
          profesor: "Prof. Lorena Arancibia",
          campo: "COSMOS Y PENSAMIENTOS",
          area: "VALORES, ESPIRITUALIDAD Y RELIGIONES",
          t1: { ser: 9, saber: 38, hacer: 35, auto: 5, total: 87 },
          t2: { ser: 9, saber: 39, hacer: 36, auto: 5, total: 89 },
          t3: { ser: 10, saber: 40, hacer: 37, auto: 5, total: 92 },
          final: 89,
          estado: "APROBADO",
        },
      },
    },
  ],
  assignments: [
    {
      course: "1RO-SEC",
      subject: "HISTORIA UNIVERSAL",
      teacher: "Lic. Ivan Ezequiel Mancilla Copa",
      drive_url: "https://docs.google.com/spreadsheets/d/1historia_univ_1sec_fielding/edit",
      last_sync: "Hoy 14:32 (hace 18 min)",
      students_count: 28,
    },
    {
      course: "2DO-SEC",
      subject: "HISTORIA DE BOLIVIA",
      teacher: "Lic. Ivan Ezequiel Mancilla Copa",
      drive_url: "https://docs.google.com/spreadsheets/d/1historia_bolivia_2sec_fielding/edit",
      last_sync: "Hoy 14:15 (hace 35 min)",
      students_count: 26,
    },
    {
      course: "1RO-SEC",
      subject: "INGLÉS B1-A",
      teacher: "Lic. Ivan Ezequiel Mancilla Copa",
      drive_url: "https://docs.google.com/spreadsheets/d/1ingles_b1a_fielding/edit",
      last_sync: "Hoy 11:20 (hace 3 h)",
      students_count: 24,
    },
    {
      course: "1RO-SEC",
      subject: "HISTORIA DE BOLIVIA",
      teacher: "Lic. Ivan Ezequiel Mancilla Copa",
      drive_url: "https://docs.google.com/spreadsheets/d/1historia_bolivia_1sec_fielding/edit",
      last_sync: "Ayer 18:40",
      students_count: 28,
    },
  ],
  tasks: [
    {
      id: "TSK-101",
      course: "1RO-SEC",
      subject: "HISTORIA DE BOLIVIA",
      teacher: "Lic. Ivan Ezequiel Mancilla Copa",
      title: "Ensayo Histórico: Causas y Efectos de la Guerra del Pacífico",
      description:
        "Análisis de 3 páginas sobre el impacto territorial y económico en Bolivia. Evalúa SABER y HACER.",
      dueDate: "2026-12-08",
      type: "TAREA",
      createdAt: "2026-11-20",
      submittedBy: {
        "STU-2": { submittedAt: "2026-11-27", note: "Entregado en carpeta y digital" },
      },
    },
    {
      id: "TSK-105",
      course: "1RO-SEC",
      subject: "HISTORIA DE BOLIVIA",
      teacher: "Lic. Ivan Ezequiel Mancilla Copa",
      title: "Mapa Cartográfico Comparativo del Litoral 1879",
      description: "Elaboración de mapa temático con leyenda histórica en papel milimetrado.",
      dueDate: "2026-11-24",
      type: "TAREA",
      createdAt: "2026-11-12",
      submittedBy: {
        "STU-1": { submittedAt: "2026-11-23", note: "Presentado en aula" },
        "STU-2": { submittedAt: "2026-11-22", note: "Presentado en aula" },
      },
    },
    {
      id: "TSK-106",
      course: "1RO-SEC",
      subject: "HISTORIA DE BOLIVIA",
      teacher: "Lic. Ivan Ezequiel Mancilla Copa",
      title: "Control de Lectura: Tratado de 1904",
      description: "Cuestionario de 10 preguntas sobre fuentes primarias del archivo nacional.",
      dueDate: "2026-11-26",
      type: "EXAMEN",
      createdAt: "2026-11-15",
      submittedBy: {
        "STU-1": { submittedAt: "2026-11-26", note: "Evaluado presencialmente" },
        "STU-2": { submittedAt: "2026-11-26", note: "Evaluado presencialmente" },
      },
    },
    {
      id: "TSK-102",
      course: "1RO-SEC",
      subject: "HISTORIA UNIVERSAL",
      teacher: "Lic. Ivan Ezequiel Mancilla Copa",
      title: "Evaluación Escrita: La Revolución Industrial y Nuevas Ideologías",
      description:
        "Examen presencial de 45 puntos cubriendo fases I y II de la Revolución Industrial.",
      dueDate: "2026-12-06",
      type: "EXAMEN",
      createdAt: "2026-11-21",
      submittedBy: {},
    },
    {
      id: "TSK-107",
      course: "1RO-SEC",
      subject: "HISTORIA UNIVERSAL",
      teacher: "Lic. Ivan Ezequiel Mancilla Copa",
      title: "Diagrama Piramidal de la Sociedad Feudal",
      description: "Infografía sobre obligaciones del vasallaje y estamentos medievales.",
      dueDate: "2026-11-21",
      type: "TAREA",
      createdAt: "2026-11-10",
      submittedBy: {
        "STU-1": { submittedAt: "2026-11-20", note: "Entregado con excelencia" },
      },
    },
    {
      id: "TSK-103",
      course: "1RO-SEC",
      subject: "LENGUA EXTRANJERA",
      teacher: "Lic. Ivan Ezequiel Mancilla Copa",
      title: "Oral Presentation: Past Experiences and Travel Diary",
      description:
        "Presentación en parejas de 4 minutos utilizando Past Continuous y Present Perfect.",
      dueDate: "2026-12-09",
      type: "TAREA",
      createdAt: "2026-11-22",
      submittedBy: {},
    },
    {
      id: "TSK-108",
      course: "1RO-SEC",
      subject: "LENGUA EXTRANJERA",
      teacher: "Lic. Ivan Ezequiel Mancilla Copa",
      title: "Workbook Unit 6: Reading & Grammar Practice",
      description: "Páginas 42 a 45 del texto oficial Cambridge B1.",
      dueDate: "2026-11-25",
      type: "TAREA",
      createdAt: "2026-11-14",
      submittedBy: {
        "STU-1": { submittedAt: "2026-11-25", note: "Revisado y sellado" },
      },
    },
    {
      id: "TSK-109",
      course: "1RO-SEC",
      subject: "MATEMATICA",
      teacher: "Prof. Senit Ariane Salinas",
      title: "Práctico N° 9: Ecuaciones de Primer Grado",
      description: "Resolución de 20 problemas aplicados de álgebra elemental.",
      dueDate: "2026-11-22",
      type: "TAREA",
      createdAt: "2026-11-11",
      submittedBy: {
        "STU-1": { submittedAt: "2026-11-21", note: "100% resuelto" },
      },
    },
    {
      id: "TSK-110",
      course: "1RO-SEC",
      subject: "MATEMATICA",
      teacher: "Prof. Senit Ariane Salinas",
      title: "Guía de Ejercicios: Áreas y Perímetros",
      description: "Ejercicios de geometría plana con construcciones en escuadra.",
      dueDate: "2026-11-29",
      type: "TAREA",
      createdAt: "2026-11-18",
      submittedBy: {
        "STU-1": { submittedAt: "2026-11-28", note: "Entregado puntualmente" },
      },
    },
    {
      id: "TSK-111",
      course: "1RO-SEC",
      subject: "BIOLOGIA",
      teacher: "Prof. Rocio Jhessica Calvimontes",
      title: "Informe de Laboratorio: Célula Vegetal y Animal",
      description: "Dibujos de observación al microscopio y conclusiones.",
      dueDate: "2026-12-07",
      type: "TAREA",
      createdAt: "2026-11-23",
      submittedBy: {},
    },
    {
      id: "TSK-112",
      course: "1RO-SEC",
      subject: "LITERATURA",
      teacher: "Prof. Jorge Antonio Arrázola",
      title: "Reseña Crítica: Cuentos Bolivianos Contemporáneos",
      description: "Lectura y análisis de estructura narrativa en 2 planas.",
      dueDate: "2026-11-27",
      type: "TAREA",
      createdAt: "2026-11-16",
      submittedBy: {
        "STU-1": { submittedAt: "2026-11-26", note: "Aprobado" },
      },
    },
    {
      id: "TSK-104",
      course: "1RO-SEC",
      subject: "INSTITUCIONAL",
      teacher: "Dirección General - Fielding",
      title: "Feria de Ciencia, Tecnología y Producción Fielding 2026",
      description:
        "Presentación de stands interactivos en el coliseo central. Asistencia con uniforme de gala.",
      dueDate: "2026-12-05",
      type: "EVENTO",
      createdAt: "2026-11-19",
      submittedBy: {},
    },
  ],
  announcements: [
    {
      id: "ANN-1",
      title: "Cierre Trimestral y Actualización de Calificaciones en Plataforma",
      content:
        "Se informa a la comunidad educativa que las calificaciones del tercer trimestre y promedios anuales se encuentran disponibles para consulta en tiempo real desde la plataforma Fielding App.",
      date: "23 Nov 2026",
      priority: "ALTA",
      author: "Dirección General - Ing. José Mariano Pinaya",
      targetRole: "TODOS",
      active: true,
    },
    {
      id: "ANN-2",
      title: "Actualización de Datos de Filiación Estudiantil — Gestión 2027",
      content:
        "Secretaría Administrativa solicita a los padres de familia verificar sus números de celular y correos electrónicos actualizados para la gestión 2027.",
      date: "28 Nov 2026",
      priority: "MEDIA",
      author: "Personal Administrativo • Secretaría Fielding",
      targetRole: "PADRES",
      active: true,
    },
    {
      id: "ANN-3",
      title: "Capacitación Docente en Cuadro de Secuencialización y PDCs 2027",
      content:
        "Reunión técnica presencial para todo el cuerpo docente este viernes a las 16:00 en la sala audiovisual.",
      date: "20 Nov 2026",
      priority: "GENERAL",
      author: "Dirección Académica",
      targetRole: "DOCENTES",
      active: true,
    },
    {
      id: "ANN-4",
      title: "Entrega Final de Carpetas y Prácticos de 3er Trimestre",
      content:
        "Estimados estudiantes, revisen su barra de cumplimiento por asignatura para regularizar entregas pendientes antes del cierre oficial.",
      date: "29 Nov 2026",
      priority: "ALTA",
      author: "Personal Administrativo • Secretaría Fielding",
      targetRole: "ESTUDIANTES",
      active: true,
    },
  ],
  messages: [
    {
      id: "MSG-1",
      threadId: "TH-ALIAGA-MANCILLA",
      senderRole: "parent",
      senderName: "Familia Aliaga Ramos",
      recipientName: "Lic. Ivan Ezequiel Mancilla Copa",
      teacherName: "Lic. Ivan Ezequiel Mancilla Copa",
      course: "1RO-SEC",
      text: "Buenas tardes Lic. Mancilla, quisiéramos saber si Yusuf presentó el avance de su ensayo de Historia de Bolivia.",
      timestamp: "Ayer 15:30",
      hasAlert: false,
    },
    {
      id: "MSG-2",
      threadId: "TH-ALIAGA-MANCILLA",
      senderRole: "teacher",
      senderName: "Lic. Ivan Ezequiel Mancilla Copa",
      recipientName: "Familia Aliaga Ramos",
      teacherName: "Lic. Ivan Ezequiel Mancilla Copa",
      course: "1RO-SEC",
      text: "Buenas tardes estimada familia Aliaga. Sí, Yusuf presentó un excelente esquema de fuentes primarias. Va muy bien en el desglose de Saber y Hacer.",
      timestamp: "Ayer 16:10",
      hasAlert: false,
    },
    {
      id: "MSG-3",
      threadId: "TH-BENAVIDES-MANCILLA",
      senderRole: "parent",
      senderName: "Familia Benavides Castro",
      recipientName: "Lic. Ivan Ezequiel Mancilla Copa",
      teacherName: "Lic. Ivan Ezequiel Mancilla Copa",
      course: "1RO-SEC",
      text: "Profesor, tenemos una queja urgente sobre la falta de tiempo en el último examen de Mateo.",
      timestamp: "Hoy 09:15",
      hasAlert: true,
      alertKeyword: "URGENTE",
    },
    {
      id: "MSG-4",
      threadId: "TH-FLORES-MORALES",
      senderRole: "parent",
      senderName: "Familia Flores Vargas",
      recipientName: "Prof. Maria Elena Morales",
      teacherName: "Prof. Maria Elena Morales",
      course: "4TO-PRIM",
      text: "Buen día profesora María Elena, confirmamos que Sofía llevará los materiales para la feria de ciencias.",
      timestamp: "Hoy 10:12",
      hasAlert: false,
    },
    {
      id: "MSG-5",
      threadId: "TH-ALIAGA-STAFF",
      senderRole: "parent",
      senderName: "Familia Aliaga Ramos",
      recipientName: "Personal Administrativo",
      teacherName: "Personal Administrativo (Secretaría)",
      course: "1RO-SEC",
      text: "Buenos días Secretaría, deseamos confirmar si el certificado de filiación de Yusuf ya está actualizado para la gestión 2027.",
      timestamp: "Hoy 10:30",
      hasAlert: false,
    },
    {
      id: "MSG-6",
      threadId: "TH-ALIAGA-STAFF",
      senderRole: "staff",
      senderName: "Personal Administrativo",
      recipientName: "Familia Aliaga Ramos",
      teacherName: "Personal Administrativo (Secretaría)",
      course: "1RO-SEC",
      text: "Buen día Familia Aliaga. Confirmado, el registro de filiación y RUDE de Yusuf se encuentran completos y verificados en Secretaría.",
      timestamp: "Hoy 10:42",
      hasAlert: false,
    },
  ],
  interviews: [
    {
      id: "MEET-1",
      teacherName: "Lic. Ivan Ezequiel Mancilla Copa",
      parentName: "Familia Aliaga Ramos",
      studentName: "Aliaga Ramos Yusuf Adel",
      course: "1RO-SEC",
      date: "2026-11-26",
      time: "16:30",
      reason: "Seguimiento pedagógico y proyección a olimpiadas de historia",
      status: "PROGRAMADA",
      meetCode: "meet.google.com/fld-educ-dem",
      meetLink: "https://meet.google.com/new",
      createdAt: "2026-11-22",
    },
    {
      id: "MEET-2",
      teacherName: "Lic. Ivan Ezequiel Mancilla Copa",
      parentName: "Familia Benavides Castro",
      studentName: "Benavides Castro Mateo",
      course: "1RO-SEC",
      date: "2026-11-27",
      time: "17:15",
      reason: "Plan de reforzamiento y nivelación de competencias",
      status: "PROGRAMADA",
      meetCode: "meet.google.com/fld-matv-ref",
      meetLink: "https://meet.google.com/new",
      createdAt: "2026-11-23",
    },
    {
      id: "MEET-3",
      teacherName: "Prof. Maria Elena Morales",
      parentName: "Familia Flores Vargas",
      studentName: "Flores Vargas Sofia",
      course: "4TO-PRIM",
      date: "2026-11-24",
      time: "15:00",
      reason: "Revisión de cuadernos y cuadro de honor",
      status: "COMPLETADA",
      meetCode: "meet.google.com/fld-prim-sof",
      meetLink: "https://meet.google.com/new",
      createdAt: "2026-11-18",
    },
  ],
};

const STORAGE_KEY = "fielding_demo_store_v4";

export function getStoredData(): DemoStoreData {
  if (typeof window === "undefined") return INITIAL_STORE;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_STORE));
      return INITIAL_STORE;
    }
    const parsed = JSON.parse(raw) as Partial<DemoStoreData>;
    return {
      ...INITIAL_STORE,
      ...parsed,
      alertKeywords: parsed.alertKeywords || INITIAL_STORE.alertKeywords,
      pdcTemplate: parsed.pdcTemplate || INITIAL_STORE.pdcTemplate,
      planTemplate: parsed.planTemplate || INITIAL_STORE.planTemplate,
      sequencingRows: parsed.sequencingRows || INITIAL_STORE.sequencingRows,
      plannedClasses: parsed.plannedClasses || INITIAL_STORE.plannedClasses,
      filiacionRecords: parsed.filiacionRecords || INITIAL_STORE.filiacionRecords,
    };
  } catch (e) {
    console.error("Error reading fielding_demo_store:", e);
    return INITIAL_STORE;
  }
}

export function saveStoredData(data: DemoStoreData): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    window.dispatchEvent(new CustomEvent("fielding_store_updated"));
  } catch (e) {
    console.error("Error saving fielding_demo_store:", e);
  }
}

export function useDemoStore() {
  const [data, setData] = useState<DemoStoreData>(INITIAL_STORE);
  const [mounted, setMounted] = useState(false);

  const reload = useCallback(() => {
    setData(getStoredData());
  }, []);

  useEffect(() => {
    setMounted(true);
    reload();

    const handleCustom = () => reload();
    const handleStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) reload();
    };

    window.addEventListener("fielding_store_updated", handleCustom);
    window.addEventListener("storage", handleStorage);

    return () => {
      window.removeEventListener("fielding_store_updated", handleCustom);
      window.removeEventListener("storage", handleStorage);
    };
  }, [reload]);

  const addMessage = useCallback(
    (
      msg: Omit<
        DirectMessage,
        "id" | "timestamp" | "hasAlert" | "alertKeyword" | "teacherName"
      > & { teacherName?: string }
    ) => {
      const current = getStoredData();
      const alertInfo = checkSensitiveAlert(msg.text, current.alertKeywords);
      const inferredTeacher =
        msg.teacherName ||
        (msg.senderRole === "teacher" || msg.senderRole === "staff"
          ? msg.senderName
          : msg.recipientName);
      const newMsg: DirectMessage = {
        ...msg,
        teacherName: inferredTeacher,
        id: "MSG-" + Date.now(),
        timestamp:
          "Hoy " +
          new Date().toLocaleTimeString("es-BO", { hour: "2-digit", minute: "2-digit" }),
        hasAlert: alertInfo.hasAlert,
        alertKeyword: alertInfo.keyword,
      };
      saveStoredData({
        ...current,
        messages: [...current.messages, newMsg],
      });
      return newMsg;
    },
    []
  );

  const addAlertKeyword = useCallback((keyword: string) => {
    const clean = keyword.trim().toLowerCase();
    if (!clean) return;
    const current = getStoredData();
    if (current.alertKeywords.includes(clean)) return;
    const nextKeywords = [...current.alertKeywords, clean];
    const updatedMessages = current.messages.map((m) => {
      const alertInfo = checkSensitiveAlert(m.text, nextKeywords);
      return { ...m, hasAlert: alertInfo.hasAlert, alertKeyword: alertInfo.keyword };
    });
    saveStoredData({
      ...current,
      alertKeywords: nextKeywords,
      messages: updatedMessages,
    });
  }, []);

  const removeAlertKeyword = useCallback((keyword: string) => {
    const current = getStoredData();
    const nextKeywords = current.alertKeywords.filter((k) => k !== keyword);
    const updatedMessages = current.messages.map((m) => {
      const alertInfo = checkSensitiveAlert(m.text, nextKeywords);
      return { ...m, hasAlert: alertInfo.hasAlert, alertKeyword: alertInfo.keyword };
    });
    saveStoredData({
      ...current,
      alertKeywords: nextKeywords,
      messages: updatedMessages,
    });
  }, []);

  const addTask = useCallback((task: Omit<TaskItem, "id" | "createdAt" | "submittedBy">) => {
    const current = getStoredData();
    const newTask: TaskItem = {
      ...task,
      id: "TSK-" + Date.now(),
      createdAt: new Date().toISOString().split("T")[0],
      submittedBy: {},
    };
    saveStoredData({
      ...current,
      tasks: [newTask, ...current.tasks],
    });
    return newTask;
  }, []);

  const toggleTaskSubmission = useCallback(
    (taskId: string, studentId: string, note = "Entrega registrada en Fielding App") => {
      const current = getStoredData();
      const today = new Date().toISOString().split("T")[0];
      saveStoredData({
        ...current,
        tasks: current.tasks.map((t) => {
          if (t.id !== taskId) return t;
          const nextMap = { ...(t.submittedBy || {}) };
          if (nextMap[studentId]) {
            delete nextMap[studentId];
          } else {
            nextMap[studentId] = { submittedAt: today, note };
          }
          return { ...t, submittedBy: nextMap };
        }),
      });
    },
    []
  );

  const addMeetInterview = useCallback(
    (meet: Omit<MeetInterview, "id" | "createdAt" | "status" | "meetLink" | "meetCode">) => {
      const current = getStoredData();
      const roomCode = generateMeetRoomCode();
      const newMeet: MeetInterview = {
        ...meet,
        id: "MEET-" + Date.now(),
        createdAt: new Date().toISOString().split("T")[0],
        status: "PROGRAMADA",
        meetCode: `meet.google.com/${roomCode}`,
        meetLink: "https://meet.google.com/new",
      };
      saveStoredData({
        ...current,
        interviews: [newMeet, ...current.interviews],
      });
      return newMeet;
    },
    []
  );

  const updateMeetStatus = useCallback(
    (id: string, status: "PROGRAMADA" | "COMPLETADA" | "CANCELADA") => {
      const current = getStoredData();
      saveStoredData({
        ...current,
        interviews: current.interviews.map((m) => (m.id === id ? { ...m, status } : m)),
      });
    },
    []
  );

  const addAnnouncement = useCallback((ann: Omit<AnnouncementItem, "id" | "date" | "active">) => {
    const current = getStoredData();
    const now = new Date();
    const dateStr = now.toLocaleDateString("es-BO", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
    const newAnn: AnnouncementItem = {
      ...ann,
      id: "ANN-" + Date.now(),
      date: dateStr,
      active: true,
    };
    saveStoredData({
      ...current,
      announcements: [newAnn, ...current.announcements],
    });
    return newAnn;
  }, []);

  const deleteAnnouncement = useCallback((id: string) => {
    const current = getStoredData();
    saveStoredData({
      ...current,
      announcements: current.announcements.filter((a) => a.id !== id),
    });
  }, []);

  const syncDrive = useCallback((courseSubject?: string) => {
    const current = getStoredData();
    const nowStr =
      "Hoy " +
      new Date().toLocaleTimeString("es-BO", { hour: "2-digit", minute: "2-digit" }) +
      " (en vivo)";
    saveStoredData({
      ...current,
      lastSync: nowStr,
      assignments: current.assignments.map((a) => {
        if (!courseSubject || `${a.course} ${a.subject}` === courseSubject) {
          return { ...a, last_sync: nowStr };
        }
        return a;
      }),
    });
  }, []);

  const updatePdcTemplate = useCallback((patch: Partial<PdcTemplate>) => {
    const current = getStoredData();
    saveStoredData({
      ...current,
      pdcTemplate: { ...current.pdcTemplate, ...patch },
    });
  }, []);

  const updatePlanTemplate = useCallback((patch: Partial<PlanClaseTemplate>) => {
    const current = getStoredData();
    saveStoredData({
      ...current,
      planTemplate: { ...current.planTemplate, ...patch },
    });
  }, []);

  const addSequencingRow = useCallback((row: Omit<SequencingRow, "id">) => {
    const current = getStoredData();
    const newRow: SequencingRow = {
      ...row,
      id: "SEQ-" + Date.now(),
    };
    saveStoredData({
      ...current,
      sequencingRows: [...current.sequencingRows, newRow],
    });
    return newRow;
  }, []);

  const updateSequencingRow = useCallback((id: string, patch: Partial<SequencingRow>) => {
    const current = getStoredData();
    saveStoredData({
      ...current,
      sequencingRows: current.sequencingRows.map((r) => (r.id === id ? { ...r, ...patch } : r)),
    });
  }, []);

  const deleteSequencingRow = useCallback((id: string) => {
    const current = getStoredData();
    saveStoredData({
      ...current,
      sequencingRows: current.sequencingRows.filter((r) => r.id !== id),
    });
  }, []);

  const loadDefaultSequencingTemplate = useCallback(() => {
    const current = getStoredData();
    saveStoredData({
      ...current,
      sequencingRows: [...DEFAULT_SEQUENCING_ROWS],
    });
  }, []);

  const toggleClassCompleted = useCallback((classId: string) => {
    const current = getStoredData();
    const today = new Date().toISOString().split("T")[0];
    saveStoredData({
      ...current,
      plannedClasses: current.plannedClasses.map((c) => {
        if (c.id !== classId) return c;
        const nextCompleted = !c.completed;
        return {
          ...c,
          completed: nextCompleted,
          completedAt: nextCompleted ? today : undefined,
        };
      }),
    });
  }, []);

  const addPlannedClass = useCallback(
    (cls: Omit<PlannedClassItem, "id" | "completed" | "completedAt">) => {
      const current = getStoredData();
      const newCls: PlannedClassItem = {
        ...cls,
        id: "CLS-" + Date.now(),
        completed: false,
      };
      saveStoredData({
        ...current,
        plannedClasses: [...current.plannedClasses, newCls],
      });
      return newCls;
    },
    []
  );

  const addFiliacionRecord = useCallback((rec: Omit<FiliacionRecord, "id">) => {
    const current = getStoredData();
    const newRec: FiliacionRecord = {
      ...rec,
      id: "FIL-" + Date.now(),
    };
    saveStoredData({
      ...current,
      filiacionRecords: [...current.filiacionRecords, newRec],
    });
    return newRec;
  }, []);

  const updateFiliacionRecord = useCallback((id: string, patch: Partial<FiliacionRecord>) => {
    const current = getStoredData();
    saveStoredData({
      ...current,
      filiacionRecords: current.filiacionRecords.map((r) =>
        r.id === id ? { ...r, ...patch } : r
      ),
    });
  }, []);

  const deleteFiliacionRecord = useCallback((id: string) => {
    const current = getStoredData();
    saveStoredData({
      ...current,
      filiacionRecords: current.filiacionRecords.filter((r) => r.id !== id),
    });
  }, []);

  const resetToDefault = useCallback(() => {
    saveStoredData(INITIAL_STORE);
  }, []);

  return {
    mounted,
    data,
    students: data.students,
    assignments: data.assignments,
    tasks: data.tasks,
    announcements: data.announcements,
    messages: data.messages,
    interviews: data.interviews,
    sequencingRows: data.sequencingRows,
    plannedClasses: data.plannedClasses,
    filiacionRecords: data.filiacionRecords,
    alertKeywords: data.alertKeywords,
    pdcTemplate: data.pdcTemplate,
    planTemplate: data.planTemplate,
    lastSync: data.lastSync,
    addMessage,
    addAlertKeyword,
    removeAlertKeyword,
    addTask,
    toggleTaskSubmission,
    addMeetInterview,
    updateMeetStatus,
    addAnnouncement,
    deleteAnnouncement,
    syncDrive,
    updatePdcTemplate,
    updatePlanTemplate,
    addSequencingRow,
    updateSequencingRow,
    deleteSequencingRow,
    loadDefaultSequencingTemplate,
    toggleClassCompleted,
    addPlannedClass,
    addFiliacionRecord,
    updateFiliacionRecord,
    deleteFiliacionRecord,
    resetToDefault,
  };
}

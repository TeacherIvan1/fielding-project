"use client";

import React, { useState, useMemo } from "react";
import {
  FileText,
  BookOpen,
  Printer,
  Sparkles,
  CheckCircle2,
  Loader2,
  PlusCircle,
  Trash2,
  RotateCcw,
  Table2,
  ArrowRight,
  Database,
  Check,
  Clock,
} from "lucide-react";
import { useDemoStore, SequencingRow } from "@/lib/demoStore";
import FieldingLogo from "@/components/FieldingLogo";

const SUBJECT_OPTIONS = [
  "Historia de Bolivia",
  "Historia Universal",
  "Inglés (Nivel B1-A)",
  "Ciencias Sociales",
  "Lenguaje y Comunicación",
  "Matemática",
];

const GRADE_OPTIONS = [
  "1ro de Secundaria",
  "2do de Secundaria",
  "3ro de Secundaria",
  "4to de Secundaria",
  "4to de Primaria",
];

const MONTH_OPTIONS = [
  "Febrero",
  "Marzo",
  "Abril",
  "Mayo",
  "Junio",
  "Julio",
  "Agosto",
  "Septiembre",
  "Octubre",
  "Noviembre",
];

function normalizeCourseTag(grado: string): string {
  const g = grado.toLowerCase();
  if (g.includes("1ro") && g.includes("sec")) return "1RO-SEC";
  if (g.includes("2do") && g.includes("sec")) return "2DO-SEC";
  if (g.includes("3ro") && g.includes("sec")) return "3RO-SEC";
  if (g.includes("4to") && g.includes("sec")) return "4TO-SEC";
  if (g.includes("4to") && g.includes("prim")) return "4TO-PRIM";
  return "1RO-SEC";
}

function normalizeSubjectKey(materia: string): string {
  const m = materia
    .toUpperCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
  if (m.includes("INGLES") || m.includes("EXTRAN")) return "INGLÉS B1-A";
  if (m.includes("BOLIVIA")) return "HISTORIA DE BOLIVIA";
  if (m.includes("UNIVERSAL")) return "HISTORIA UNIVERSAL";
  if (m.includes("MATEMATICA")) return "MATEMATICA";
  return m;
}

function monthToTrimester(mes: string): "1T" | "2T" | "3T" {
  if (["Febrero", "Marzo", "Abril"].includes(mes)) return "1T";
  if (["Mayo", "Junio", "Julio", "Agosto"].includes(mes)) return "2T";
  return "3T";
}

interface SequencingMatrixProps {
  onGenerateFromRow?: (row: SequencingRow) => void;
}

export function SequencingMatrix({ onGenerateFromRow }: SequencingMatrixProps) {
  const {
    sequencingRows,
    addSequencingRow,
    updateSequencingRow,
    deleteSequencingRow,
    loadDefaultSequencingTemplate,
  } = useDemoStore();

  const [subjectFilter, setSubjectFilter] = useState<string>("ALL");
  const [gradeFilter, setGradeFilter] = useState<string>("ALL");
  const [trimesterFilter, setTrimesterFilter] = useState<string>("ALL");
  const [feedback, setFeedback] = useState<string | null>(null);

  const filteredRows = useMemo(() => {
    return sequencingRows.filter((r) => {
      if (subjectFilter !== "ALL" && r.asignatura !== subjectFilter) return false;
      if (gradeFilter !== "ALL" && r.grado !== gradeFilter) return false;
      if (trimesterFilter !== "ALL" && r.trimestre !== trimesterFilter) return false;
      return true;
    });
  }, [sequencingRows, subjectFilter, gradeFilter, trimesterFilter]);

  const handleAddRow = () => {
    addSequencingRow({
      teacher: "Lic. Ivan Ezequiel Mancilla Copa",
      asignatura: subjectFilter === "ALL" ? "Historia de Bolivia" : subjectFilter,
      grado: gradeFilter === "ALL" ? "1ro de Secundaria" : gradeFilter,
      trimestre: trimesterFilter === "ALL" ? "3T" : (trimesterFilter as "1T" | "2T" | "3T"),
      mes: "Septiembre",
      unidadTematica: "Nueva Unidad Temática",
      contenidosDetallados: "1. Tema introductorio.\n2. Desarrollo práctico y evaluación.",
      horasEstimadas: 8,
      estado: "PLANIFICADO",
    });
    setFeedback("Fila añadida y guardada automáticamente en el Cuadro de Secuencialización.");
    setTimeout(() => setFeedback(null), 3000);
  };

  const handleResetTemplate = () => {
    loadDefaultSequencingTemplate();
    setFeedback("Plantilla base institucional cargada y persistida.");
    setTimeout(() => setFeedback(null), 3000);
  };

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-[#C8CDD2]/70 shadow-2xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-heading text-base sm:text-lg font-extrabold text-[#1b4e23] flex items-center gap-2">
              <Table2 className="w-5 h-5 text-[#266b31]" />
              <span>Cuadro de Secuencialización de Contenidos (Plan Anual)</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Edita en línea los contenidos anuales por trimestre y mes; luego utilízalos como fuente directa para generar PDCs y Planes de Clase.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleResetTemplate}
              className="flex items-center gap-1.5 bg-[#FAFAF0] hover:bg-slate-100 text-slate-700 border border-[#C8CDD2] font-bold px-3.5 py-2 rounded-full text-xs transition-all cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Cargar Plantilla Base</span>
            </button>
            <button
              type="button"
              onClick={handleAddRow}
              className="flex items-center gap-1.5 bg-[#266b31] hover:bg-[#1b4e23] text-white font-bold px-4 py-2 rounded-full text-xs shadow-xs transition-all cursor-pointer"
            >
              <PlusCircle className="w-4 h-4 text-[#d6a427]" />
              <span>+ Añadir Fila</span>
            </button>
          </div>
        </div>

        {feedback && (
          <div className="p-3 bg-[#dcfce7] border border-[#9ac29d] rounded-2xl text-xs text-[#15803d] font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>{feedback}</span>
          </div>
        )}

        {/* Filtros de Cuadro */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs pt-2 border-t border-slate-100">
          <select
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            className="bg-[#FAFAF0] border border-[#C8CDD2] rounded-full px-3.5 py-2 font-bold text-slate-700"
          >
            <option value="ALL">Todas las Asignaturas</option>
            {SUBJECT_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <select
            value={gradeFilter}
            onChange={(e) => setGradeFilter(e.target.value)}
            className="bg-[#FAFAF0] border border-[#C8CDD2] rounded-full px-3.5 py-2 font-bold text-slate-700"
          >
            <option value="ALL">Todos los Grados</option>
            {GRADE_OPTIONS.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>

          <select
            value={trimesterFilter}
            onChange={(e) => setTrimesterFilter(e.target.value)}
            className="bg-[#FAFAF0] border border-[#C8CDD2] rounded-full px-3.5 py-2 font-bold text-slate-700"
          >
            <option value="ALL">Todos los Trimestres</option>
            <option value="1T">1er Trimestre (1T)</option>
            <option value="2T">2do Trimestre (2T)</option>
            <option value="3T">3er Trimestre (3T)</option>
          </select>
        </div>
      </div>

      {/* Tabla Editable en Línea */}
      <div className="bg-white rounded-3xl border border-[#C8CDD2]/70 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1060px] text-xs text-left border-collapse">
            <thead>
              <tr className="bg-[#1b4e23] text-white font-bold uppercase text-[10px] tracking-wider">
                <th className="p-3 w-[13%]">Asignatura</th>
                <th className="p-3 w-[12%]">Grado / Nivel</th>
                <th className="p-3 w-[7%]">Trim.</th>
                <th className="p-3 w-[9%]">Mes</th>
                <th className="p-3 w-[17%]">Unidad Temática / Eje</th>
                <th className="p-3 w-[23%]">Contenidos Detallados</th>
                <th className="p-3 w-[7%] text-center">Horas</th>
                <th className="p-3 w-[12%]">Estado / Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredRows.map((row) => (
                <tr key={row.id} className="hover:bg-[#FAFAF0]/60 align-top">
                  <td className="p-2.5">
                    <select
                      value={row.asignatura}
                      onChange={(e) => updateSequencingRow(row.id, { asignatura: e.target.value })}
                      className="w-full bg-[#FAFAF0] border border-[#C8CDD2] rounded-xl p-1.5 text-[11px] font-bold text-slate-800"
                    >
                      {SUBJECT_OPTIONS.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="p-2.5">
                    <select
                      value={row.grado}
                      onChange={(e) => updateSequencingRow(row.id, { grado: e.target.value })}
                      className="w-full bg-[#FAFAF0] border border-[#C8CDD2] rounded-xl p-1.5 text-[11px] font-semibold text-slate-700"
                    >
                      {GRADE_OPTIONS.map((g) => (
                        <option key={g} value={g}>
                          {g}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="p-2.5">
                    <select
                      value={row.trimestre}
                      onChange={(e) =>
                        updateSequencingRow(row.id, {
                          trimestre: e.target.value as "1T" | "2T" | "3T",
                        })
                      }
                      className="w-full bg-[#FAFAF0] border border-[#C8CDD2] rounded-xl p-1.5 text-[11px] font-black text-[#266b31]"
                    >
                      <option value="1T">1T</option>
                      <option value="2T">2T</option>
                      <option value="3T">3T</option>
                    </select>
                  </td>
                  <td className="p-2.5">
                    <select
                      value={row.mes}
                      onChange={(e) => updateSequencingRow(row.id, { mes: e.target.value })}
                      className="w-full bg-[#FAFAF0] border border-[#C8CDD2] rounded-xl p-1.5 text-[11px] font-semibold text-slate-700"
                    >
                      {MONTH_OPTIONS.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="p-2.5">
                    <textarea
                      rows={3}
                      value={row.unidadTematica}
                      onChange={(e) =>
                        updateSequencingRow(row.id, { unidadTematica: e.target.value })
                      }
                      className="w-full bg-[#FAFAF0] border border-[#C8CDD2]/80 rounded-xl p-2 text-[11px] font-bold text-slate-800 resize-y focus:outline-none focus:ring-1 focus:ring-[#266b31]"
                    />
                  </td>
                  <td className="p-2.5">
                    <textarea
                      rows={3}
                      value={row.contenidosDetallados}
                      onChange={(e) =>
                        updateSequencingRow(row.id, { contenidosDetallados: e.target.value })
                      }
                      className="w-full bg-[#FAFAF0] border border-[#C8CDD2]/80 rounded-xl p-2 text-[11px] text-slate-700 resize-y focus:outline-none focus:ring-1 focus:ring-[#266b31]"
                    />
                  </td>
                  <td className="p-2.5 text-center">
                    <input
                      type="number"
                      min={1}
                      max={80}
                      value={row.horasEstimadas}
                      onChange={(e) =>
                        updateSequencingRow(row.id, {
                          horasEstimadas: Number(e.target.value) || 0,
                        })
                      }
                      className="w-16 text-center bg-[#FAFAF0] border border-[#C8CDD2] rounded-xl p-1.5 text-[11px] font-black tabular-nums text-slate-800"
                    />
                  </td>
                  <td className="p-2.5 space-y-2">
                    <select
                      value={row.estado}
                      onChange={(e) =>
                        updateSequencingRow(row.id, {
                          estado: e.target.value as "PLANIFICADO" | "EN PROGRESO" | "COMPLETADO",
                        })
                      }
                      className={`w-full rounded-full px-2.5 py-1 text-[10px] font-black border ${
                        row.estado === "COMPLETADO"
                          ? "bg-[#dcfce7] text-[#15803d] border-[#9ac29d]"
                          : row.estado === "EN PROGRESO"
                          ? "bg-[#fef3c7] text-[#b45309] border-amber-300"
                          : "bg-slate-100 text-slate-700 border-[#C8CDD2]"
                      }`}
                    >
                      <option value="PLANIFICADO">PLANIFICADO</option>
                      <option value="EN PROGRESO">EN PROGRESO</option>
                      <option value="COMPLETADO">COMPLETADO</option>
                    </select>

                    <div className="flex items-center justify-between gap-1">
                      {onGenerateFromRow && (
                        <button
                          type="button"
                          onClick={() => onGenerateFromRow(row)}
                          className="inline-flex items-center gap-1 text-[10px] font-black text-[#266b31] hover:underline cursor-pointer"
                          title="Enviar al Generador PDC / Plan"
                        >
                          <span>Generar</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => deleteSequencingRow(row.id)}
                        className="p-1 text-slate-400 hover:text-red-600 rounded-lg transition-colors cursor-pointer ml-auto"
                        title="Eliminar fila"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredRows.length === 0 && (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-xs text-slate-500">
                    No hay unidades registradas con estos filtros. Usa &ldquo;+ Añadir Fila&rdquo; o cambia los filtros.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default function TeacherCurriculumHub() {
  const {
    pdcTemplate,
    planTemplate,
    sequencingRows,
    plannedClasses,
    updatePdcTemplate,
    updatePlanTemplate,
    toggleClassCompleted,
  } = useDemoStore();

  const [activeMode, setActiveMode] = useState<"pdc" | "planes">("pdc");
  const [dataSource, setDataSource] = useState<"cuadro" | "manual">("cuadro");

  const activeDoc = activeMode === "pdc" ? pdcTemplate : planTemplate;
  const materia = activeDoc.materia;
  const grado = activeDoc.grado;
  const mes = activeDoc.mes;
  const tema = activeDoc.tema;

  const setFilter = (field: "materia" | "grado" | "mes" | "tema", value: string) => {
    updatePdcTemplate({ [field]: value });
    updatePlanTemplate({ [field]: value });
  };

  const [isGenerating, setIsGenerating] = useState(false);
  const [generationStep, setGenerationStep] = useState("");
  const [aiGenerated, setAiGenerated] = useState<string | null>(null);

  // Filas coincidentes en el Cuadro de Secuencialización
  const targetTrimestre = monthToTrimester(mes);
  const matchingSequencingRows = useMemo(() => {
    const exactMonth = sequencingRows.filter(
      (r) =>
        r.asignatura.toLowerCase() === materia.toLowerCase() &&
        r.grado.toLowerCase() === grado.toLowerCase() &&
        r.mes.toLowerCase() === mes.toLowerCase()
    );
    if (exactMonth.length > 0) return exactMonth;
    const sameTrim = sequencingRows.filter(
      (r) =>
        r.asignatura.toLowerCase() === materia.toLowerCase() &&
        r.grado.toLowerCase() === grado.toLowerCase() &&
        r.trimestre === targetTrimestre
    );
    if (sameTrim.length > 0) return sameTrim;
    return sequencingRows.filter((r) => r.asignatura.toLowerCase() === materia.toLowerCase());
  }, [sequencingRows, materia, grado, mes, targetTrimestre]);

  // Clases planificadas de la asignatura/curso actual para barra de progreso
  const targetCourseTag = normalizeCourseTag(grado);
  const targetSubjectKey = normalizeSubjectKey(materia);
  const matchingClasses = useMemo(() => {
    return plannedClasses.filter(
      (c) =>
        c.course === targetCourseTag &&
        normalizeSubjectKey(c.subject) === targetSubjectKey
    );
  }, [plannedClasses, targetCourseTag, targetSubjectKey]);

  const completedCount = matchingClasses.filter((c) => c.completed).length;
  const totalClassCount = matchingClasses.length;
  const progressPct = totalClassCount > 0 ? Math.round((completedCount / totalClassCount) * 100) : 0;

  const handleGenerateDocument = () => {
    setIsGenerating(true);
    setAiGenerated(null);

    if (dataSource === "cuadro") {
      setGenerationStep(
        "1/2 Consultando Cuadro de Secuencialización de Contenidos para " +
          materia +
          " (" +
          grado +
          ")..."
      );
      setTimeout(() => {
        setGenerationStep(
          "2/2 Poblando contenidos, objetivo holístico, secuencia didáctica y producto..."
        );
      }, 450);

      setTimeout(() => {
        setIsGenerating(false);
        const sourceRow = matchingSequencingRows[0];
        if (!sourceRow) {
          setAiGenerated(
            `No se halló una fila en el Cuadro de Secuencialización para ${materia}. Añade una en la pestaña "Cuadro de Secuencialización" o usa "Plantilla Manual / IA Demo".`
          );
          return;
        }

        const extractedTema = sourceRow.unidadTematica;
        const extractedContents = sourceRow.contenidosDetallados;

        setFilter("tema", extractedTema);

        if (activeMode === "pdc") {
          updatePdcTemplate({
            materia: sourceRow.asignatura,
            grado: sourceRow.grado,
            mes: sourceRow.mes,
            tema: extractedTema,
            nroPdc: `0${sourceRow.trimestre.replace("T", "")}/2026`,
            contenidos: extractedContents,
            objetivoHolistico: `Fortalecemos la responsabilidad crítica y el respeto comunitario (SER), comprendiendo los contenidos de "${extractedTema}" (${sourceRow.trimestre} - ${sourceRow.mes}) en ${sourceRow.asignatura} (SABER), mediante actividades guiadas durante ${sourceRow.horasEstimadas} horas pedagógicas y análisis práctico (HACER), para aplicar estos aprendizajes en la vida escolar cotidiana (DECIDIR).`,
            practica: `• Activación de saberes previos en aula en torno a: ${extractedTema}.\n• Lectura exploratoria y preguntas problematizadoras sobre los ejes secuenciados.`,
            teoria: `• Desarrollo conceptual y sistematización de:\n${extractedContents}`,
            valoracion: `• Reflexión grupal sobre la relevancia ética y formativa de ${extractedTema} en nuestra comunidad educativa.`,
            produccion: `• Presentación de carpeta/dossier práctico y evidencia evaluable correspondiente a ${extractedTema} (${sourceRow.horasEstimadas} sesiones).`,
            producto: `Producto integral de unidad: Síntesis aplicada y dossier evaluativo de "${extractedTema}".`,
            perfilesSalida: `Integra y explica los contenidos planificados en ${extractedTema} (${sourceRow.trimestre}) con autonomía y pensamiento crítico.`,
          });
        } else {
          updatePlanTemplate({
            materia: sourceRow.asignatura,
            grado: sourceRow.grado,
            mes: sourceRow.mes,
            tema: extractedTema,
            objetivo: `Desarrollar las competencias propuestas en el Cuadro de Secuencialización (${sourceRow.trimestre} • ${sourceRow.mes}) sobre "${extractedTema}".`,
            competencia: `Domina y aplica los contenidos clave de ${extractedTema} en ${sourceRow.asignatura}.`,
            faseInicio: `Activación diagnóstica vinculada a ${extractedTema} y socialización del propósito de clase (10 min).`,
            faseAdquisicion: `Abordaje guiado de los contenidos del Cuadro:\n${extractedContents} (25 min).`,
            faseAplicacion: `Taller práctico en equipos aplicando los contenidos desarrollados de ${extractedTema} (35 min).`,
            faseEvaluacion: `Verificación formativa (Ser 10 / Saber 45 / Hacer 40) y registro de avance en plataforma (10 min).`,
          });
        }

        setAiGenerated(
          `Documento poblado directamente desde el Cuadro de Secuencialización (${sourceRow.unidadTematica} • ${sourceRow.trimestre} / ${sourceRow.mes}). Todos los campos siguen siendo editables.`
        );
      }, 900);
      return;
    }

    // Modo Manual / IA Demo
    setGenerationStep("1/3 Analizando lineamientos curriculares del SEP Bolivia...");
    setTimeout(() => {
      setGenerationStep("2/3 Articulando objetivo holístico con dimensiones SER, SABER, HACER, DECIDIR...");
    }, 400);
    setTimeout(() => {
      setGenerationStep("3/3 Estructurando orientaciones metodológicas, recursos y criterios...");
    }, 800);

    setTimeout(() => {
      setIsGenerating(false);
      const isEnglish =
        materia.toLowerCase().includes("inglés") || materia.toLowerCase().includes("ingles");

      if (activeMode === "pdc") {
        updatePdcTemplate({
          nroPdc: `0${Math.floor(Math.random() * 8) + 1}/2026`,
          perfilesSalida: isEnglish
            ? `Comprende y produce textos orales y escritos en inglés nivel MCER sobre "${tema}", interactuando con fluidez en situaciones comunicativas reales (${grado}).`
            : `Demuestra dominio analítico y crítico sobre "${tema}" en ${materia} (${grado}), aplicando el enfoque sociocomunitario productivo.`,
          objetivoHolistico: isEnglish
            ? `Fortalecemos la empatía intercultural y confianza expresiva (SER), apropiándonos de estructuras gramaticales y vocabulario clave en torno a "${tema}" (SABER), mediante diálogos guiados, role-plays y redacción creativa (HACER), para comunicarnos de forma efectiva en contextos globales (DECIDIR).`
            : `Fortalecemos la conciencia crítica y comunitaria (SER), investigando a profundidad los aspectos fundamentales de "${tema}" (SABER), mediante la producción colaborativa de informes, mapas y esquemas explicativos (HACER), para transformar la realidad social de nuestro entorno escolar (DECIDIR).`,
          contenidos: isEnglish
            ? `1. Core Vocabulary & Contextual Expressions: ${tema}.\n2. Functional Grammar Structures in real-life dialogues.\n3. Listening & Reading comprehension workshop.\n4. Guided Speaking & Written production task.`
            : `1. Marco introductorio y conceptualización de ${tema}.\n2. Análisis de antecedentes, causas y contextos clave.\n3. Impacto y relevancia contemporánea en Bolivia y el mundo.\n4. Propuestas y conclusiones reflexivas del estudiantado.`,
          practica: isEnglish
            ? `• Warm-up comunicativo con tarjetas visuales y audio auténtico sobre "${tema}".\n• Lluvia de ideas en parejas activando vocabulario previo.`
            : `• Observación directa y diálogo comunitario problematizador sobre "${tema}".\n• Recuperación de saberes locales y formulación de hipótesis en equipo.`,
          teoria: isEnglish
            ? `• Sistematización guiada de reglas gramaticales y pronunciación en pizarra interactiva.\n• Análisis comparativo de modelos textuales auténticos.`
            : `• Conceptualización teórica sustentada en fuentes bibliográficas oficiales del SEP.\n• Sistematización colectiva de conceptos clave y cuadros comparativos.`,
          valoracion: `• Reflexión ética sobre el impacto personal, cultural y social de "${tema}".\n• Autoevaluación y coevaluación del trabajo colaborativo en aula.`,
          produccion: isEnglish
            ? `• Presentación oral grabada / diálogo escenificado y redacción de dossier ilustrado sobre "${tema}".`
            : `• Elaboración de producto final tangible: ensayo estructurado, infografía o panel mural sobre "${tema}".`,
          materialVida: "Experiencias cotidianas, artículos de prensa local y archivo comunitario.",
          materialDigital: "Fielding App, proyector multimedia, audios interactivos y recursos Google Workspace.",
          criterioSer: `Demuestra respeto, puntualidad y responsabilidad ética al debatir sobre "${tema}".`,
          criterioSaber: `Explica con precisión conceptual los fundamentos y estructura de "${tema}" en ${materia}.`,
          criterioHacer: `Produce evidencias prácticas originales aplicando metodologías activas y rigor formal.`,
          adaptacionCurricular: "Apoyos visuales escalonados, glosario ilustrado y tiempos flexibles de producción.",
          producto: `Portafolio temático y presentación demostrativa sobre "${tema}" (${mes} 2026).`,
          competencia: `Análisis crítico, resolución colaborativa y comunicación efectiva en ${materia}.`,
        });
      } else {
        updatePlanTemplate({
          claseNro: `${Math.floor(Math.random() * 20) + 10}`,
          objetivo: `Desarrollar el razonamiento reflexivo y práctico en ${materia} (${grado}) a través del estudio aplicado de "${tema}".`,
          competencia: `Aplica estrategias metodológicas activas para comprender, debatir y resolver consignas vinculadas a "${tema}".`,
          capacidades: `Comprensión analítica, síntesis visual, argumentación oral y trabajo colaborativo en ${materia}.`,
          actitudesSer: "Escucha activa, respeto por las ideas diversas, solidaridad y responsabilidad en el aula.",
          indicadoresSaber: `Identifica y relaciona los conceptos esenciales de "${tema}" con ejemplos contextualizados.`,
          indicadoresHacer: `Elabora una síntesis estructurada y expone sus hallazgos cumpliendo la rúbrica de clase.`,
          faseInicio: `Activación de conocimientos previos sobre "${tema}" mediante dinámica de preguntas detonantes y estímulo visual en pizarra (10 min).`,
          faseAdquisicion: `Exposición dialogada y lectura guiada de fuentes clave profundizando los conceptos centrales de "${tema}" (25 min).`,
          faseAplicacion: `Taller de producción práctica en equipos: resolución de guía de análisis y elaboración de organizador gráfico (35 min).`,
          faseEvaluacion: `Cierre metacognitivo, socialización de conclusiones y registro en cuaderno pedagógico (SER 10 / SABER 45 / HACER 40) (10 min).`,
          recursos: "Pizarra interactiva, fichas de trabajo impreso, plataforma Fielding App, cuadernos y marcadores.",
        });
      }
      setAiGenerated(
        "¡Documento pedagógico generado con IA y guardado automáticamente! Todos los campos son editables antes de imprimir."
      );
    }, 1200);
  };

  const handlePrint = () => {
    document.body.dataset.printMode = "curriculum";
    const cleanup = () => {
      delete document.body.dataset.printMode;
      window.removeEventListener("afterprint", cleanup);
    };
    window.addEventListener("afterprint", cleanup);
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* PANEL SUPERIOR DE CONTROLES (Oculto en Impresión) */}
      <div className="no-print bg-white rounded-3xl p-5 sm:p-6 border border-[#C8CDD2]/70 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="flex flex-wrap items-center gap-2 bg-[#FAFAF0] p-1.5 rounded-full border border-[#C8CDD2]/60">
            <button
              onClick={() => setActiveMode("pdc")}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                activeMode === "pdc"
                  ? "bg-[#266b31] text-white shadow-sm"
                  : "text-slate-600 hover:text-slate-900 hover:bg-white"
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>PDC Mensual</span>
            </button>
            <button
              onClick={() => setActiveMode("planes")}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                activeMode === "planes"
                  ? "bg-[#266b31] text-white shadow-sm"
                  : "text-slate-600 hover:text-slate-900 hover:bg-white"
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>Plan de Clase</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={handleGenerateDocument}
              disabled={isGenerating}
              className="flex items-center gap-2 bg-[#d6a427] hover:bg-[#c19220] text-[#1b4e23] font-black px-4 py-2.5 rounded-full text-xs sm:text-sm shadow-sm transition-all active:scale-95 disabled:opacity-50 cursor-pointer"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Procesando...</span>
                </>
              ) : dataSource === "cuadro" ? (
                <>
                  <Database className="w-4 h-4" />
                  <span>Generar desde Cuadro de Secuencialización</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Generar con IA (Plantilla)</span>
                </>
              )}
            </button>

            <button
              onClick={handlePrint}
              className="flex items-center gap-2 bg-[#266b31] hover:bg-[#1b4e23] text-white font-bold px-4 py-2.5 rounded-full text-xs sm:text-sm shadow-sm transition-all active:scale-95 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Imprimir Formato Carta</span>
            </button>
          </div>
        </div>

        {/* Selector Explícito de Fuente de Datos */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-[#FAFAF0] p-3.5 rounded-2xl border border-[#C8CDD2]/70 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-extrabold text-[#1b4e23] uppercase text-[11px]">
              Fuente de Datos:
            </span>
            <button
              type="button"
              onClick={() => setDataSource("cuadro")}
              className={`px-3.5 py-1.5 rounded-full font-bold transition-all cursor-pointer border ${
                dataSource === "cuadro"
                  ? "bg-[#266b31] text-white border-[#266b31]"
                  : "bg-white text-slate-600 border-[#C8CDD2]"
              }`}
            >
              Generar desde Cuadro de Secuencialización
            </button>
            <button
              type="button"
              onClick={() => setDataSource("manual")}
              className={`px-3.5 py-1.5 rounded-full font-bold transition-all cursor-pointer border ${
                dataSource === "manual"
                  ? "bg-[#1b4e23] text-white border-[#1b4e23]"
                  : "bg-white text-slate-600 border-[#C8CDD2]"
              }`}
            >
              Plantilla Manual / IA Demo
            </button>
          </div>

          <span className="text-[11px] font-semibold text-slate-600">
            {matchingSequencingRows.length} unidad(es) hallada(s) en Cuadro para {materia} ({targetTrimestre})
          </span>
        </div>

        {/* Feedback visual durante generación */}
        {isGenerating && (
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-center gap-3 text-xs text-amber-900 font-semibold animate-pulse">
            <Loader2 className="w-4 h-4 animate-spin text-[#d6a427]" />
            <span>{generationStep}</span>
          </div>
        )}

        {aiGenerated && !isGenerating && (
          <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-between text-xs text-emerald-800">
            <div className="flex items-center gap-2 font-medium">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              <span>{aiGenerated}</span>
            </div>
            <button
              onClick={() => setAiGenerated(null)}
              className="text-[11px] text-emerald-700 underline font-semibold cursor-pointer ml-3"
            >
              Ocultar
            </button>
          </div>
        )}

        {/* Filtros por Asignatura, Grado, Mes y Tema */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1">Asignatura</label>
            <select
              value={materia}
              onChange={(e) => setFilter("materia", e.target.value)}
              className="w-full bg-[#FAFAF0] border border-slate-300 rounded-lg p-2 font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#266b31]"
            >
              {SUBJECT_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Grado / Año</label>
            <select
              value={grado}
              onChange={(e) => setFilter("grado", e.target.value)}
              className="w-full bg-[#FAFAF0] border border-slate-300 rounded-lg p-2 font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#266b31]"
            >
              {GRADE_OPTIONS.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">
              Mes ({targetTrimestre})
            </label>
            <select
              value={mes}
              onChange={(e) => setFilter("mes", e.target.value)}
              className="w-full bg-[#FAFAF0] border border-slate-300 rounded-lg p-2 font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#266b31]"
            >
              {MONTH_OPTIONS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Tema Curricular</label>
            <input
              type="text"
              value={tema}
              onChange={(e) => setFilter("tema", e.target.value)}
              placeholder="Ej: La Guerra del Pacífico..."
              className="w-full bg-[#FAFAF0] border border-slate-300 rounded-lg p-2 font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#266b31]"
            />
          </div>
        </div>

        {/* BARRA DE PROGRESO Y CONTROL DE CLASES COMPLETADAS EN PLAN DE CLASE */}
        {activeMode === "planes" && (
          <div className="pt-3 border-t border-slate-100 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div>
                <span className="font-heading font-extrabold text-[#1b4e23]">
                  Avance Curricular — {materia} ({targetCourseTag})
                </span>
                <p className="text-[11px] text-slate-500">
                  Marca cada clase impartida; Dirección visualiza este porcentaje en tiempo real.
                </p>
              </div>
              <span className="font-heading font-black text-sm tabular-nums text-[#266b31] bg-[#dcfce7] px-3 py-1 rounded-full">
                {completedCount} / {totalClassCount} clases ({progressPct}%)
              </span>
            </div>

            <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#266b31] rounded-full transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            {matchingClasses.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {matchingClasses.map((cls) => (
                  <div
                    key={cls.id}
                    className={`p-3 rounded-2xl border flex items-center justify-between gap-3 text-xs ${
                      cls.completed
                        ? "bg-[#dcfce7]/40 border-[#9ac29d]"
                        : "bg-[#FAFAF0] border-[#C8CDD2]/70"
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-black bg-white border border-[#C8CDD2] px-2 py-0.5 rounded-full">
                          Clase {cls.classNum} • {cls.trimester}
                        </span>
                        {cls.completed && cls.completedAt && (
                          <span className="text-[10px] font-bold text-[#15803d]">
                            Completada ({cls.completedAt})
                          </span>
                        )}
                      </div>
                      <p className="font-bold text-slate-900 truncate mt-1">{cls.title}</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleClassCompleted(cls.id)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold flex-shrink-0 transition-all cursor-pointer ${
                        cls.completed
                          ? "bg-[#266b31] text-white"
                          : "bg-white text-slate-700 border border-[#C8CDD2] hover:border-[#266b31]"
                      }`}
                    >
                      {cls.completed ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Completada</span>
                        </>
                      ) : (
                        <>
                          <Clock className="w-3.5 h-3.5" />
                          <span>Marcar clase como Completada</span>
                        </>
                      )}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* DOCUMENTO PEDAGÓGICO FORMATEADO PARA IMPRESIÓN CARTA */}
      <div
        id="curriculum-print-container"
        className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm text-slate-900 space-y-5"
      >
        {/* MEMBRETE INSTITUCIONAL OFICIAL */}
        <div className="flex items-center justify-between border-b-2 border-[#266b31] pb-4">
          <div className="flex items-center gap-4">
            <FieldingLogo variant="emblem" size="lg" framed frameShape="rounded" className="flex-shrink-0" />
            <div>
              <h1 className="text-xl font-black text-[#266b31] tracking-wide uppercase">
                UNIDAD EDUCATIVA FIELDING BOLIVIA
              </h1>
              <p className="text-xs font-bold text-slate-600">
                SISTEMA EDUCATIVO PLURINACIONAL • VICEMINISTERIO DE EDUCACIÓN REGULAR
              </p>
              <p className="text-[11px] text-slate-500">
                Distrito Educativo Sucre • Departamento de Chuquisaca
              </p>
            </div>
          </div>
          <div className="text-right">
            <span className="inline-block bg-[#d6a427]/20 text-[#1b4e23] font-black text-xs px-2.5 py-1 rounded">
              GESTIÓN 2026
            </span>
            <p className="text-xs font-bold text-slate-700 mt-1">
              {activeMode === "pdc" ? "PLAN DE DESARROLLO CURRICULAR" : "PLAN DE CLASE DIARIO"}
            </p>
            <p className="text-[10px] text-slate-500">Documento Técnico Pedagógico</p>
          </div>
        </div>

        {/* MODO PDC MENSUAL */}
        {activeMode === "pdc" && (
          <div className="space-y-4 text-xs">
            <div className="text-center">
              <h2 className="text-base font-black tracking-wide text-slate-900 uppercase underline decoration-[#266b31] decoration-2">
                PLAN DE DESARROLLO CURRICULAR N° {pdcTemplate.nroPdc}
              </h2>
            </div>

            {/* TABLA REFERENCIAL */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-[#FAFAF0] p-3 rounded-lg border border-slate-200 text-[11px]">
              <div>
                <span className="font-bold text-slate-500 block">Distrito Educativo:</span>
                <span className="font-semibold text-slate-800">{pdcTemplate.distrito}</span>
              </div>
              <div>
                <span className="font-bold text-slate-500 block">Maestro/a Encargado:</span>
                <span className="font-bold text-[#266b31]">{pdcTemplate.docente}</span>
              </div>
              <div>
                <span className="font-bold text-slate-500 block">Asignatura:</span>
                <span className="font-bold text-slate-800">{materia}</span>
              </div>
              <div>
                <span className="font-bold text-slate-500 block">Año de Escolaridad:</span>
                <span className="font-bold text-slate-800">{grado}</span>
              </div>
              <div>
                <span className="font-bold text-slate-500 block">Unidad Educativa:</span>
                <span className="font-semibold text-slate-800">{pdcTemplate.unidadEducativa}</span>
              </div>
              <div>
                <span className="font-bold text-slate-500 block">Mes:</span>
                <span className="font-semibold text-slate-800">{mes} 2026</span>
              </div>
              <div>
                <span className="font-bold text-slate-500 block">Director/a:</span>
                <span className="font-semibold text-slate-800">{pdcTemplate.director}</span>
              </div>
              <div>
                <span className="font-bold text-slate-500 block">Nivel Educativo:</span>
                <span className="font-semibold text-slate-800">
                  {grado.includes("Primaria") ? "Primaria Vocacional" : "Secundaria Productiva"}
                </span>
              </div>
            </div>

            {/* PERFILES DE SALIDA Y OBJETIVO HOLÍSTICO */}
            <div className="border border-slate-800 rounded overflow-hidden">
              <div className="p-2.5 bg-slate-100 border-b border-slate-800 flex flex-col gap-1">
                <span className="font-black text-slate-900 uppercase text-[10px]">
                  PERFILES DE SALIDA:
                </span>
                <textarea
                  rows={2}
                  value={pdcTemplate.perfilesSalida}
                  onChange={(e) => updatePdcTemplate({ perfilesSalida: e.target.value })}
                  className="print:hidden w-full bg-transparent font-medium text-slate-800 border-none resize-y focus:outline-none focus:ring-1 focus:ring-[#266b31] rounded p-1 text-xs"
                />
                <p className="hidden print:block whitespace-pre-wrap font-medium text-slate-800 text-xs">
                  {pdcTemplate.perfilesSalida}
                </p>
              </div>
              <div className="p-2.5 bg-white flex flex-col gap-1">
                <span className="font-black text-[#266b31] uppercase text-[10px]">
                  OBJETIVO HOLÍSTICO:
                </span>
                <textarea
                  rows={3}
                  value={pdcTemplate.objetivoHolistico}
                  onChange={(e) => updatePdcTemplate({ objetivoHolistico: e.target.value })}
                  className="print:hidden w-full bg-transparent font-medium text-slate-800 border-none resize-y focus:outline-none focus:ring-1 focus:ring-[#266b31] rounded p-1 text-xs leading-relaxed"
                />
                <p className="hidden print:block whitespace-pre-wrap font-medium text-slate-800 text-xs leading-relaxed">
                  {pdcTemplate.objetivoHolistico}
                </p>
              </div>
            </div>

            {/* MATRIZ DE 4 COLUMNAS OFICIALES */}
            <div className="border border-slate-800 rounded overflow-hidden">
              <div className="grid grid-cols-12 bg-[#1b4e23] text-white font-bold text-[10px] uppercase text-center">
                <div className="col-span-3 p-2 border-r border-white/20">CONTENIDOS A DESARROLLAR</div>
                <div className="col-span-4 p-2 border-r border-white/20">
                  ORIENTACIONES METODOLÓGICAS
                </div>
                <div className="col-span-2 p-2 border-r border-white/20">RECURSOS</div>
                <div className="col-span-3 p-2">CRITERIOS DE EVALUACIÓN</div>
              </div>

              <div className="grid grid-cols-12 text-slate-800 divide-x divide-slate-800 bg-white">
                <div className="col-span-3 p-2.5">
                  <textarea
                    rows={12}
                    value={pdcTemplate.contenidos}
                    onChange={(e) => updatePdcTemplate({ contenidos: e.target.value })}
                    className="print:hidden w-full h-full bg-transparent border-none resize-none focus:outline-none text-xs leading-relaxed"
                  />
                  <p className="hidden print:block whitespace-pre-wrap text-[11px] leading-relaxed">
                    {pdcTemplate.contenidos}
                  </p>
                </div>

                <div className="col-span-4 p-2.5 space-y-2 text-[11px]">
                  {(
                    [
                      { key: "practica", label: "PRÁCTICA:" },
                      { key: "teoria", label: "TEORÍA:" },
                      { key: "valoracion", label: "VALORACIÓN:" },
                      { key: "produccion", label: "PRODUCCIÓN:" },
                    ] as const
                  ).map((item) => (
                    <div key={item.key}>
                      <span className="font-black text-slate-900 block text-[10px]">
                        {item.label}
                      </span>
                      <textarea
                        rows={2}
                        value={pdcTemplate[item.key]}
                        onChange={(e) => updatePdcTemplate({ [item.key]: e.target.value })}
                        className="print:hidden w-full bg-transparent border-none resize-y focus:outline-none text-[11px]"
                      />
                      <p className="hidden print:block whitespace-pre-wrap text-[10px]">
                        {pdcTemplate[item.key]}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="col-span-2 p-2.5 space-y-2 text-[11px]">
                  <div>
                    <span className="font-black text-slate-900 block text-[10px]">
                      MATERIALES DE LA VIDA:
                    </span>
                    <textarea
                      rows={4}
                      value={pdcTemplate.materialVida}
                      onChange={(e) => updatePdcTemplate({ materialVida: e.target.value })}
                      className="print:hidden w-full bg-transparent border-none resize-y focus:outline-none text-[11px]"
                    />
                    <p className="hidden print:block whitespace-pre-wrap text-[10px]">
                      {pdcTemplate.materialVida}
                    </p>
                  </div>
                  <div>
                    <span className="font-black text-slate-900 block text-[10px]">
                      ANALÓGICOS / DIGITALES:
                    </span>
                    <textarea
                      rows={4}
                      value={pdcTemplate.materialDigital}
                      onChange={(e) => updatePdcTemplate({ materialDigital: e.target.value })}
                      className="print:hidden w-full bg-transparent border-none resize-y focus:outline-none text-[11px]"
                    />
                    <p className="hidden print:block whitespace-pre-wrap text-[10px]">
                      {pdcTemplate.materialDigital}
                    </p>
                  </div>
                </div>

                <div className="col-span-3 p-2.5 space-y-2 text-[11px]">
                  <div>
                    <span className="font-black text-emerald-800 block text-[10px]">
                      SER (10 pts):
                    </span>
                    <textarea
                      rows={2}
                      value={pdcTemplate.criterioSer}
                      onChange={(e) => updatePdcTemplate({ criterioSer: e.target.value })}
                      className="print:hidden w-full bg-transparent border-none resize-y focus:outline-none text-[11px]"
                    />
                    <p className="hidden print:block whitespace-pre-wrap text-[10px]">
                      {pdcTemplate.criterioSer}
                    </p>
                  </div>
                  <div>
                    <span className="font-black text-blue-800 block text-[10px]">
                      SABER (45 pts):
                    </span>
                    <textarea
                      rows={3}
                      value={pdcTemplate.criterioSaber}
                      onChange={(e) => updatePdcTemplate({ criterioSaber: e.target.value })}
                      className="print:hidden w-full bg-transparent border-none resize-y focus:outline-none text-[11px]"
                    />
                    <p className="hidden print:block whitespace-pre-wrap text-[10px]">
                      {pdcTemplate.criterioSaber}
                    </p>
                  </div>
                  <div>
                    <span className="font-black text-amber-800 block text-[10px]">
                      HACER (40 pts):
                    </span>
                    <textarea
                      rows={3}
                      value={pdcTemplate.criterioHacer}
                      onChange={(e) => updatePdcTemplate({ criterioHacer: e.target.value })}
                      className="print:hidden w-full bg-transparent border-none resize-y focus:outline-none text-[11px]"
                    />
                    <p className="hidden print:block whitespace-pre-wrap text-[10px]">
                      {pdcTemplate.criterioHacer}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* TABLA INFERIOR */}
            <div className="grid grid-cols-3 border border-slate-800 rounded divide-x divide-slate-800 text-[11px] bg-slate-50">
              <div className="p-2">
                <span className="font-black text-slate-900 block uppercase text-[10px]">
                  ADAPTACIÓN CURRICULAR:
                </span>
                <textarea
                  rows={2}
                  value={pdcTemplate.adaptacionCurricular}
                  onChange={(e) => updatePdcTemplate({ adaptacionCurricular: e.target.value })}
                  className="print:hidden w-full bg-transparent border-none resize-y focus:outline-none text-[11px]"
                />
                <p className="hidden print:block whitespace-pre-wrap text-[10px]">
                  {pdcTemplate.adaptacionCurricular}
                </p>
              </div>
              <div className="p-2">
                <span className="font-black text-slate-900 block uppercase text-[10px]">
                  PRODUCTO:
                </span>
                <textarea
                  rows={2}
                  value={pdcTemplate.producto}
                  onChange={(e) => updatePdcTemplate({ producto: e.target.value })}
                  className="print:hidden w-full bg-transparent border-none resize-y focus:outline-none text-[11px]"
                />
                <p className="hidden print:block whitespace-pre-wrap text-[10px]">
                  {pdcTemplate.producto}
                </p>
              </div>
              <div className="p-2">
                <span className="font-black text-slate-900 block uppercase text-[10px]">
                  COMPETENCIA:
                </span>
                <textarea
                  rows={2}
                  value={pdcTemplate.competencia}
                  onChange={(e) => updatePdcTemplate({ competencia: e.target.value })}
                  className="print:hidden w-full bg-transparent border-none resize-y focus:outline-none text-[11px]"
                />
                <p className="hidden print:block whitespace-pre-wrap text-[10px]">
                  {pdcTemplate.competencia}
                </p>
              </div>
            </div>

            {/* PIE DE PÁGINA Y FIRMAS */}
            <div className="pt-6">
              <p className="italic text-right text-slate-600 text-[10px] mb-8">
                Sucre,{" "}
                {new Date().toLocaleDateString("es-BO", {
                  day: "2-digit",
                  month: "long",
                  year: "numeric",
                })}
              </p>
              <div className="grid grid-cols-2 gap-16 text-center text-xs">
                <div className="border-t border-slate-500 pt-1">
                  <p className="font-bold text-slate-800">{pdcTemplate.docente}</p>
                  <p className="text-[10px] text-slate-500">FIRMA MAESTRO(A)</p>
                </div>
                <div className="border-t border-slate-500 pt-1">
                  <p className="font-bold text-slate-800">{pdcTemplate.director}</p>
                  <p className="text-[10px] text-slate-500">FIRMA DIRECTOR GENERAL</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* MODO PLAN DE CLASE */}
        {activeMode === "planes" && (
          <div className="space-y-4 text-xs">
            <div className="text-center">
              <h2 className="text-base font-black tracking-wide text-slate-900 uppercase underline decoration-[#266b31] decoration-2">
                PLAN DE CLASE N° {planTemplate.claseNro} - {materia.toUpperCase()}
              </h2>
            </div>

            {/* BLOQUE I: DATOS Y COMPETENCIAS */}
            <div className="border border-slate-800 rounded p-3 bg-[#FAFAF0] space-y-2.5">
              <span className="font-black text-slate-900 uppercase text-[11px] block border-b border-slate-300 pb-1">
                I. DATOS INFORMATIVOS Y COMPETENCIAS
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                <div>
                  <span className="font-bold text-slate-500 block">Docente:</span>
                  <span className="font-bold text-[#266b31]">{planTemplate.docente}</span>
                </div>
                <div>
                  <span className="font-bold text-slate-500 block">Grado / Nivel:</span>
                  <span className="font-semibold text-slate-800">{grado}</span>
                </div>
                <div>
                  <span className="font-bold text-slate-500 block">Mes:</span>
                  <span className="font-semibold text-slate-800">{mes}</span>
                </div>
                <div>
                  <span className="font-bold text-slate-500 block">Clase N°:</span>
                  <span className="font-bold text-slate-800">{planTemplate.claseNro}</span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div>
                  <span className="font-black text-[#266b31] block text-[10px]">
                    OBJETIVO HOLÍSTICO:
                  </span>
                  <textarea
                    rows={2}
                    value={planTemplate.objetivo}
                    onChange={(e) => updatePlanTemplate({ objetivo: e.target.value })}
                    className="print:hidden w-full bg-white border border-slate-300 rounded p-1.5 text-xs focus:ring-1 focus:ring-[#266b31]"
                  />
                  <p className="hidden print:block whitespace-pre-wrap text-[11px] bg-white p-1 rounded">
                    {planTemplate.objetivo}
                  </p>
                </div>
                <div>
                  <span className="font-black text-slate-800 block text-[10px]">COMPETENCIA:</span>
                  <textarea
                    rows={2}
                    value={planTemplate.competencia}
                    onChange={(e) => updatePlanTemplate({ competencia: e.target.value })}
                    className="print:hidden w-full bg-white border border-slate-300 rounded p-1.5 text-xs focus:ring-1 focus:ring-[#266b31]"
                  />
                  <p className="hidden print:block whitespace-pre-wrap text-[11px] bg-white p-1 rounded">
                    {planTemplate.competencia}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div>
                  <span className="font-black text-slate-800 block text-[10px]">CAPACIDADES:</span>
                  <textarea
                    rows={2}
                    value={planTemplate.capacidades}
                    onChange={(e) => updatePlanTemplate({ capacidades: e.target.value })}
                    className="print:hidden w-full bg-white border border-slate-300 rounded p-1.5 text-xs focus:ring-1 focus:ring-[#266b31]"
                  />
                  <p className="hidden print:block whitespace-pre-wrap text-[11px] bg-white p-1 rounded">
                    {planTemplate.capacidades}
                  </p>
                </div>
                <div>
                  <span className="font-black text-emerald-800 block text-[10px]">
                    ACTITUDES Y VALORES (SER - 10 pts):
                  </span>
                  <textarea
                    rows={2}
                    value={planTemplate.actitudesSer}
                    onChange={(e) => updatePlanTemplate({ actitudesSer: e.target.value })}
                    className="print:hidden w-full bg-white border border-slate-300 rounded p-1.5 text-xs focus:ring-1 focus:ring-[#266b31]"
                  />
                  <p className="hidden print:block whitespace-pre-wrap text-[11px] bg-white p-1 rounded">
                    {planTemplate.actitudesSer}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div>
                  <span className="font-black text-blue-800 block text-[10px]">
                    CRITERIOS SABER (45 pts):
                  </span>
                  <textarea
                    rows={2}
                    value={planTemplate.indicadoresSaber}
                    onChange={(e) => updatePlanTemplate({ indicadoresSaber: e.target.value })}
                    className="print:hidden w-full bg-white border border-slate-300 rounded p-1.5 text-xs focus:ring-1 focus:ring-[#266b31]"
                  />
                  <p className="hidden print:block whitespace-pre-wrap text-[11px] bg-white p-1 rounded">
                    {planTemplate.indicadoresSaber}
                  </p>
                </div>
                <div>
                  <span className="font-black text-amber-800 block text-[10px]">
                    CRITERIOS HACER (40 pts):
                  </span>
                  <textarea
                    rows={2}
                    value={planTemplate.indicadoresHacer}
                    onChange={(e) => updatePlanTemplate({ indicadoresHacer: e.target.value })}
                    className="print:hidden w-full bg-white border border-slate-300 rounded p-1.5 text-xs focus:ring-1 focus:ring-[#266b31]"
                  />
                  <p className="hidden print:block whitespace-pre-wrap text-[11px] bg-white p-1 rounded">
                    {planTemplate.indicadoresHacer}
                  </p>
                </div>
              </div>
            </div>

            {/* BLOQUE II: SECUENCIA DIDÁCTICA */}
            <div className="border border-slate-800 rounded overflow-hidden">
              <div className="bg-[#1b4e23] text-white font-bold text-[10px] uppercase p-2">
                II. SECUENCIA DIDÁCTICA ({tema.toUpperCase()})
              </div>

              <div className="divide-y divide-slate-800 bg-white text-[11px]">
                {(
                  [
                    { key: "faseInicio", label: "1. INICIO (10 min):" },
                    { key: "faseAdquisicion", label: "2. ADQUISICIÓN (25 min):" },
                    { key: "faseAplicacion", label: "3. APLICACIÓN (35 min):" },
                    { key: "faseEvaluacion", label: "4. EVALUACIÓN (10 min):" },
                  ] as const
                ).map((fase) => (
                  <div key={fase.key} className="grid grid-cols-12 p-2.5 gap-2">
                    <div className="col-span-3 font-bold text-[#1b4e23] uppercase text-[10px]">
                      {fase.label}
                    </div>
                    <div className="col-span-9">
                      <textarea
                        rows={2}
                        value={planTemplate[fase.key]}
                        onChange={(e) => updatePlanTemplate({ [fase.key]: e.target.value })}
                        className="print:hidden w-full bg-transparent border-none resize-y focus:outline-none text-[11px]"
                      />
                      <p className="hidden print:block whitespace-pre-wrap text-[11px]">
                        {planTemplate[fase.key]}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* RECURSOS */}
            <div className="p-2.5 border border-slate-800 rounded bg-slate-50 text-[11px]">
              <span className="font-bold text-slate-900 block uppercase text-[10px]">
                RECURSOS Y MATERIALES:
              </span>
              <input
                type="text"
                value={planTemplate.recursos}
                onChange={(e) => updatePlanTemplate({ recursos: e.target.value })}
                className="print:hidden w-full bg-transparent border-none focus:outline-none text-[11px] font-medium text-slate-800"
              />
              <p className="hidden print:block text-[11px] font-medium text-slate-800">
                {planTemplate.recursos}
              </p>
            </div>

            {/* FIRMA DOCENTE */}
            <div className="pt-6">
              <div className="max-w-xs mx-auto border-t border-slate-500 pt-1 text-center">
                <p className="font-bold text-slate-800 text-xs">{planTemplate.docente}</p>
                <p className="text-[10px] text-slate-500">DOCENTE DE ÁREA</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

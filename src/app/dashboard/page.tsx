"use client";

import React, { useState, useEffect, useMemo, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Users,
  GraduationCap,
  BookOpen,
  ShieldCheck,
  Award,
  Bell,
  Calendar,
  MessageSquare,
  Video,
  FileSpreadsheet,
  Printer,
  Send,
  PlusCircle,
  CheckCircle2,
  AlertTriangle,
  Search,
  ExternalLink,
  Sparkles,
  RefreshCw,
  LogOut,
  ChevronDown,
  ChevronUp,
  Clock,
  X,
  Plus,
  Layers,
  Lock,
  Compass,
  Globe,
  Atom,
  Leaf,
  HeartHandshake,
  Languages,
} from "lucide-react";

import { useDemoStore, SubjectGrade } from "@/lib/demoStore";
import { getGradeColorClass, getClasificacionCurricular } from "@/lib/siged";
import BoletinModal, { StudentData } from "@/components/BoletinModal";
import TeacherCurriculumHub from "@/components/TeacherCurriculumHub";
import FieldingLogo from "@/components/FieldingLogo";

type Role = "parent" | "student" | "teacher" | "admin";
type ParentStudentTab = "notas" | "agenda" | "avisos" | "chat" | "meet";
type TeacherTab = "cuadernos" | "curriculum" | "agenda_meet" | "chat";
type AdminTab = "centralizador" | "vigilancia" | "comunicados" | "supervision_meet";
type TrimesterKey = "t1" | "t2" | "t3" | "final";
type AdminViewMode = "ALL" | "SIGED" | "HONOR";
type AreaBubbleFilter =
  | "TODAS"
  | "COMUNIDAD Y SOCIEDAD"
  | "CIENCIA TECNOLOGÍA Y PRODUCCIÓN"
  | "VIDA TIERRA TERRITORIO"
  | "COSMOS Y PENSAMIENTOS"
  | "INGLES_MCER";

const ROLE_PROFILES: Record<Role, { name: string; title: string; initials: string }> = {
  parent: {
    name: "Familia Aliaga Ramos",
    title: "Padre / Tutor • 1RO-SEC",
    initials: "FA",
  },
  student: {
    name: "Aliaga Ramos Yusuf Adel",
    title: "Estudiante • 1RO-SEC",
    initials: "YA",
  },
  teacher: {
    name: "Lic. Ivan Ezequiel Mancilla Copa",
    title: "Docente Titular",
    initials: "IM",
  },
  admin: {
    name: "Ing. José Mariano Pinaya",
    title: "Dirección General",
    initials: "JP",
  },
};

const SIGED_CAMPOS = [
  { key: "COMUNIDAD Y SOCIEDAD", short: "Comunidad y Soc." },
  { key: "CIENCIA TECNOLOGÍA Y PRODUCCIÓN", short: "Ciencia y Prod." },
  { key: "VIDA TIERRA TERRITORIO", short: "Vida Tierra Terr." },
  { key: "COSMOS Y PENSAMIENTOS", short: "Cosmos y Pens." },
] as const;

const AREA_BUBBLES: Array<{
  id: AreaBubbleFilter;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
  accentBg: string;
}> = [
    {
      id: "TODAS",
      label: "Todas las Materias",
      shortLabel: "Todas",
      icon: Compass,
      accentBg: "bg-[#266b31]",
    },
    {
      id: "COMUNIDAD Y SOCIEDAD",
      label: "Comunidad y Sociedad",
      shortLabel: "Comunidad",
      icon: Globe,
      accentBg: "bg-[#1b4e23]",
    },
    {
      id: "CIENCIA TECNOLOGÍA Y PRODUCCIÓN",
      label: "Ciencia y Tecnología",
      shortLabel: "Ciencia",
      icon: Atom,
      accentBg: "bg-[#266b31]",
    },
    {
      id: "VIDA TIERRA TERRITORIO",
      label: "Vida Tierra Territorio",
      shortLabel: "Vida y Tierra",
      icon: Leaf,
      accentBg: "bg-[#2d7a39]",
    },
    {
      id: "COSMOS Y PENSAMIENTOS",
      label: "Cosmos y Pensamientos",
      shortLabel: "Cosmos",
      icon: HeartHandshake,
      accentBg: "bg-[#b88c22]",
    },
    {
      id: "INGLES_MCER",
      label: "Inglés MCER B1-A",
      shortLabel: "Inglés B1-A",
      icon: Languages,
      accentBg: "bg-[#d6a427]",
    },
  ];

function computeSubjectFinalDimensions(g: SubjectGrade) {
  const dims = [g.t1, g.t2, g.t3];
  const avgField = (field: "ser" | "saber" | "hacer" | "auto") => {
    const vals = dims
      .map((d) => Number(d?.[field]))
      .filter((v) => !isNaN(v) && v > 0);
    if (vals.length === 0) return "-";
    return Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
  };
  return {
    ser: avgField("ser"),
    saber: avgField("saber"),
    hacer: avgField("hacer"),
    auto: avgField("auto"),
    total: g.final,
  };
}

function getGradeLabel(val: number): string {
  if (val >= 90) return "Desarrollo Pleno";
  if (val >= 66) return "Desarrollo Óptimo";
  if (val >= 51) return "En Desarrollo";
  return "Requiere Apoyo";
}

function DashboardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const roleParam = searchParams.get("role") as Role | null;
  const validRole: Role =
    roleParam && ["parent", "student", "teacher", "admin"].includes(roleParam)
      ? roleParam
      : "parent";

  const [currentRole, setCurrentRole] = useState<Role>(validRole);

  useEffect(() => {
    setCurrentRole(validRole);
  }, [validRole]);

  const {
    students,
    assignments,
    tasks,
    announcements,
    messages,
    interviews,
    alertKeywords,
    lastSync,
    addMessage,
    addAlertKeyword,
    removeAlertKeyword,
    addTask,
    addMeetInterview,
    updateMeetStatus,
    addAnnouncement,
    deleteAnnouncement,
    syncDrive,
    resetToDefault,
  } = useDemoStore();

  // Pestañas activas por rol
  const [parentTab, setParentTab] = useState<ParentStudentTab>("notas");
  const [teacherTab, setTeacherTab] = useState<TeacherTab>("cuadernos");
  const [adminTab, setAdminTab] = useState<AdminTab>("centralizador");

  // Estados vista Padres / Estudiantes (Editorial)
  const [selectedTrimester, setSelectedTrimester] = useState<TrimesterKey>("final");
  const [selectedAreaBubble, setSelectedAreaBubble] = useState<AreaBubbleFilter>("TODAS");
  const [expandedSubject, setExpandedSubject] = useState<string | null>(null);
  const [agendaTypeFilter, setAgendaTypeFilter] = useState<"ALL" | "TAREA" | "EXAMEN" | "EVENTO">(
    "ALL"
  );
  const [noticePriorityFilter, setNoticePriorityFilter] = useState<"ALL" | "ALTA" | "PADRES">(
    "ALL"
  );
  const [boletinStudent, setBoletinStudent] = useState<StudentData | null>(null);

  // Filtro docente en cuadernos Drive
  const [teacherCourseFilter, setTeacherCourseFilter] = useState<string>("ALL");

  const currentStudent = useMemo(() => {
    return students.find((s) => s.id === "STU-1") || students[0];
  }, [students]);

  const [isSyncingDrive, setIsSyncingDrive] = useState(false);
  const [syncFeedback, setSyncFeedback] = useState<string | null>(null);
  const [actionToast, setActionToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setActionToast(msg);
    setTimeout(() => setActionToast(null), 3500);
  };

  // Chat states
  const [chatInput, setChatInput] = useState("");
  const [teacherSelectedThread, setTeacherSelectedThread] = useState<string>("TH-ALIAGA-MANCILLA");
  const [teacherReplyInput, setTeacherReplyInput] = useState("");

  // Formularios Teacher / Parent Meet
  const [newTaskCourse, setNewTaskCourse] = useState("1RO-SEC");
  const [newTaskSubject, setNewTaskSubject] = useState("HISTORIA DE BOLIVIA");
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskDesc, setNewTaskDesc] = useState("");
  const [newTaskDueDate, setNewTaskDueDate] = useState("2026-11-30");
  const [newTaskType, setNewTaskType] = useState<"TAREA" | "EXAMEN" | "EVENTO">("TAREA");

  const [showParentMeetModal, setShowParentMeetModal] = useState(false);
  const [newMeetParent, setNewMeetParent] = useState("Familia Aliaga Ramos");
  const [newMeetStudent, setNewMeetStudent] = useState("Aliaga Ramos Yusuf Adel");
  const [newMeetCourse, setNewMeetCourse] = useState("1RO-SEC");
  const [newMeetDate, setNewMeetDate] = useState("2026-11-28");
  const [newMeetTime, setNewMeetTime] = useState("16:00");
  const [newMeetReason, setNewMeetReason] = useState(
    "Seguimiento de aprovechamiento académico y plan de reforzamiento"
  );

  // Modal Comunicado Admin
  const [showNewAnnouncementModal, setShowNewAnnouncementModal] = useState(false);
  const [newAnnTitle, setNewAnnTitle] = useState("");
  const [newAnnContent, setNewAnnContent] = useState("");
  const [newAnnPriority, setNewAnnPriority] = useState<"ALTA" | "MEDIA" | "GENERAL">("MEDIA");
  const [newAnnTarget, setNewAnnTarget] = useState<"TODOS" | "PADRES" | "DOCENTES">("TODOS");

  // Filtros Admin
  const [adminCourseFilter, setAdminCourseFilter] = useState<string>("ALL");
  const [adminSearch, setAdminSearch] = useState<string>("");
  const [adminViewMode, setAdminViewMode] = useState<AdminViewMode>("ALL");

  // Filtros Vigilancia Chats (Admin)
  const [auditKeywordFilter, setAuditKeywordFilter] = useState<string>("");
  const [auditTeacherFilter, setAuditTeacherFilter] = useState<string>("ALL");
  const [auditCourseFilter, setAuditCourseFilter] = useState<string>("ALL");
  const [auditOnlyAlerts, setAuditOnlyAlerts] = useState<boolean>(false);
  const [newAlertWord, setNewAlertWord] = useState<string>("");

  const activeProfile = ROLE_PROFILES[currentRole];

  const handleSwitchRole = (role: Role) => {
    setCurrentRole(role);
    router.replace(`/dashboard?role=${role}`);
  };

  const handleDriveSync = (courseSubject?: string) => {
    setIsSyncingDrive(true);
    setSyncFeedback(null);
    const t0 = performance.now();
    setTimeout(() => {
      syncDrive(courseSubject);
      const elapsed = Math.max(18, Math.min(44, Math.round(performance.now() - t0 - 380)));
      setIsSyncingDrive(false);
      setSyncFeedback(
        courseSubject
          ? `Cuaderno "${courseSubject}" sincronizado con Google Drive en ${elapsed}ms`
          : `Todos los Cuadernos Pedagógicos sincronizados con Google Drive en ${elapsed}ms`
      );
      setTimeout(() => setSyncFeedback(null), 4000);
    }, 420);
  };

  const handleSendParentMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    addMessage({
      threadId: "TH-ALIAGA-MANCILLA",
      senderRole: currentRole === "parent" ? "parent" : "student",
      senderName: currentRole === "parent" ? "Familia Aliaga Ramos" : "Aliaga Ramos Yusuf Adel",
      recipientName: "Lic. Ivan Ezequiel Mancilla Copa",
      teacherName: "Lic. Ivan Ezequiel Mancilla Copa",
      course: currentStudent.course,
      text: chatInput.trim(),
    });

    setChatInput("");
  };

  const handleSendTeacherReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!teacherReplyInput.trim()) return;

    const recipient =
      teacherSelectedThread === "TH-ALIAGA-MANCILLA"
        ? "Familia Aliaga Ramos"
        : "Familia Benavides Castro";

    addMessage({
      threadId: teacherSelectedThread,
      senderRole: "teacher",
      senderName: "Lic. Ivan Ezequiel Mancilla Copa",
      recipientName: recipient,
      teacherName: "Lic. Ivan Ezequiel Mancilla Copa",
      course: "1RO-SEC",
      text: teacherReplyInput.trim(),
    });

    setTeacherReplyInput("");
  };

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    addTask({
      course: newTaskCourse,
      subject: newTaskSubject,
      teacher: "Lic. Ivan Ezequiel Mancilla Copa",
      title: newTaskTitle.trim(),
      description: newTaskDesc.trim() || "Revisar instrucciones en cuaderno de materia.",
      dueDate: newTaskDueDate,
      type: newTaskType,
    });

    setNewTaskTitle("");
    setNewTaskDesc("");
    showToast(`¡${newTaskType} publicado! Ya es visible en la Agenda de ${newTaskCourse}.`);
  };

  const handleCreateMeet = (e: React.FormEvent, fromParentModal = false) => {
    e.preventDefault();
    const created = addMeetInterview({
      teacherName: "Lic. Ivan Ezequiel Mancilla Copa",
      parentName: fromParentModal ? "Familia Aliaga Ramos" : newMeetParent,
      studentName: fromParentModal ? currentStudent.full_name : newMeetStudent,
      course: fromParentModal ? currentStudent.course : newMeetCourse,
      date: newMeetDate,
      time: newMeetTime,
      reason: newMeetReason.trim() || "Entrevista de seguimiento pedagógico",
    });

    setShowParentMeetModal(false);
    showToast(`Entrevista agendada • Sala generada: ${created.meetCode}`);
  };

  const handleCreateAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAnnTitle.trim()) return;

    addAnnouncement({
      title: newAnnTitle.trim(),
      content: newAnnContent.trim(),
      priority: newAnnPriority,
      author: "Dirección General - Ing. José Mariano Pinaya",
      targetRole: newAnnTarget,
    });

    setNewAnnTitle("");
    setNewAnnContent("");
    setShowNewAnnouncementModal(false);
    showToast("Comunicado institucional publicado en tiempo real para los perfiles seleccionados.");
  };

  const handleAddAlertKeyword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAlertWord.trim()) return;
    addAlertKeyword(newAlertWord.trim());
    setNewAlertWord("");
  };

  // Estadísticas del estudiante actual según el trimestre seleccionado
  const studentDigestStats = useMemo(() => {
    if (!currentStudent || !currentStudent.grades) {
      return { average: 0, totalSubjects: 0, highSubjects: 0, topSubject: "-" };
    }
    let sum = 0;
    let count = 0;
    let highSubjects = 0;
    let topSubject = "-";
    let topScore = -1;

    Object.entries(currentStudent.grades).forEach(([matKey, g]) => {
      const rawVal =
        selectedTrimester === "final" ? Number(g.final) : Number(g[selectedTrimester]?.total);
      if (!isNaN(rawVal) && rawVal > 0) {
        sum += rawVal;
        count++;
        if (rawVal >= 90) highSubjects++;
        if (rawVal > topScore) {
          topScore = rawVal;
          topSubject = matKey;
        }
      }
    });

    return {
      average: count > 0 ? Math.round(sum / count) : 0,
      totalSubjects: count,
      highSubjects,
      topSubject,
    };
  }, [currentStudent, selectedTrimester]);

  // Materias filtradas por burbuja de Campo / MCER
  const filteredStudentSubjects = useMemo(() => {
    const entries = Object.entries(currentStudent?.grades || {});
    if (selectedAreaBubble === "TODAS") return entries;
    if (selectedAreaBubble === "INGLES_MCER") {
      return entries.filter(
        ([matKey]) =>
          matKey.toUpperCase().includes("LENGUA EXTRANJERA") ||
          matKey.toUpperCase().includes("INGL")
      );
    }
    return entries.filter(([, g]) => g.campo === selectedAreaBubble);
  }, [currentStudent, selectedAreaBubble]);

  // Conteo por burbuja
  const areaCounts = useMemo(() => {
    const counts: Record<AreaBubbleFilter, number> = {
      TODAS: 0,
      "COMUNIDAD Y SOCIEDAD": 0,
      "CIENCIA TECNOLOGÍA Y PRODUCCIÓN": 0,
      "VIDA TIERRA TERRITORIO": 0,
      "COSMOS Y PENSAMIENTOS": 0,
      INGLES_MCER: 0,
    };
    const entries = Object.entries(currentStudent?.grades || {});
    counts.TODAS = entries.length;
    entries.forEach(([matKey, g]) => {
      if (g.campo in counts) {
        counts[g.campo as AreaBubbleFilter]++;
      }
      if (matKey.toUpperCase().includes("LENGUA EXTRANJERA") || matKey.toUpperCase().includes("INGL")) {
        counts.INGLES_MCER++;
      }
    });
    return counts;
  }, [currentStudent]);

  // Agenda filtrada
  const filteredCourseTasks = useMemo(() => {
    return tasks.filter(
      (t) =>
        t.course === currentStudent.course &&
        (agendaTypeFilter === "ALL" || t.type === agendaTypeFilter)
    );
  }, [tasks, currentStudent.course, agendaTypeFilter]);

  // Avisos filtrados para padres/estudiantes
  const parentAnnouncements = useMemo(() => {
    return announcements.filter((a) => {
      const roleOk = a.targetRole === "TODOS" || a.targetRole === "PADRES";
      if (!roleOk) return false;
      if (noticePriorityFilter === "ALTA") return a.priority === "ALTA";
      if (noticePriorityFilter === "PADRES") return a.targetRole === "PADRES";
      return true;
    });
  }, [announcements, noticePriorityFilter]);

  // Cuadernos filtrados docente
  const filteredTeacherAssignments = useMemo(() => {
    if (teacherCourseFilter === "ALL") return assignments;
    if (teacherCourseFilter === "INGLES") {
      return assignments.filter((a) => a.subject.toUpperCase().includes("INGL"));
    }
    return assignments.filter((a) => a.course === teacherCourseFilter);
  }, [assignments, teacherCourseFilter]);

  // Centralizador Maestro
  const processedAdminStudents = useMemo(() => {
    let list = [...students];

    if (adminCourseFilter !== "ALL") {
      list = list.filter((s) => s.course.includes(adminCourseFilter));
    }

    if (adminSearch.trim()) {
      const q = adminSearch.toLowerCase();
      list = list.filter(
        (s) =>
          s.full_name.toLowerCase().includes(q) ||
          s.course.toLowerCase().includes(q) ||
          s.rude_code.toLowerCase().includes(q)
      );
    }

    const withStats = list.map((s) => {
      let sum = 0;
      let count = 0;
      const campoBuckets: Record<string, number[]> = {};

      Object.entries(s.grades || {}).forEach(([matName, g]) => {
        const val = Number(g.final);
        if (!isNaN(val) && val > 0) {
          sum += val;
          count++;
          const { campo } = getClasificacionCurricular(matName, s.course);
          if (!campoBuckets[campo]) campoBuckets[campo] = [];
          campoBuckets[campo].push(val);
        }
      });

      const campoAvgs: Record<string, number | string> = {};
      SIGED_CAMPOS.forEach(({ key }) => {
        const arr = campoBuckets[key] || [];
        campoAvgs[key] =
          arr.length > 0 ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length) : "-";
      });

      const avg = count > 0 ? Math.round(sum / count) : 0;
      return { ...s, calculatedAvg: avg, campoAvgs };
    });

    if (adminViewMode === "HONOR") {
      return withStats.sort((a, b) => b.calculatedAvg - a.calculatedAvg).slice(0, 5);
    }

    return withStats.sort((a, b) => a.full_name.localeCompare(b.full_name));
  }, [students, adminCourseFilter, adminSearch, adminViewMode]);

  const auditTeachers = useMemo(() => {
    return Array.from(new Set(messages.map((m) => m.teacherName).filter(Boolean)));
  }, [messages]);

  const auditCourses = useMemo(() => {
    return Array.from(new Set(messages.map((m) => m.course).filter(Boolean)));
  }, [messages]);

  const totalAlertsCount = useMemo(() => {
    return messages.filter((m) => m.hasAlert).length;
  }, [messages]);

  const filteredAuditMessages = useMemo(() => {
    let list = [...messages];

    if (auditTeacherFilter !== "ALL") {
      list = list.filter((m) => m.teacherName === auditTeacherFilter);
    }
    if (auditCourseFilter !== "ALL") {
      list = list.filter((m) => m.course === auditCourseFilter);
    }
    if (auditOnlyAlerts) {
      list = list.filter((m) => m.hasAlert);
    }
    if (auditKeywordFilter.trim()) {
      const q = auditKeywordFilter.toLowerCase();
      list = list.filter(
        (m) =>
          m.text.toLowerCase().includes(q) ||
          m.senderName.toLowerCase().includes(q) ||
          m.recipientName.toLowerCase().includes(q) ||
          m.course.toLowerCase().includes(q) ||
          (m.alertKeyword && m.alertKeyword.toLowerCase().includes(q))
      );
    }

    return list.reverse();
  }, [messages, auditTeacherFilter, auditCourseFilter, auditOnlyAlerts, auditKeywordFilter]);

  const handleOpen4DBreakdown = () => {
    const firstKey = filteredStudentSubjects[0]?.[0];
    if (firstKey) {
      setExpandedSubject(firstKey);
      const el = document.getElementById("subject-feed-section");
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAF0] text-slate-800 pb-28 md:pb-14 overflow-x-clip">
      {/* ============================================================= */}
      {/* BARRA SUPERIOR EDITORIAL CON LOGO SVG Y CONMUTADOR DEMO       */}
      {/* ============================================================= */}
      <header className="no-print sticky top-0 z-40 bg-white/95 border-b border-[#C8CDD2]/60 shadow-2xs backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-1.5 sm:gap-4">
          {/* Logo Oficial Vectorial */}
          <div className="flex items-center gap-2 min-w-0 flex-shrink-0">
            <FieldingLogo variant="emblem" size="md" framed frameShape="circle" className="flex-shrink-0" />
            <div className="hidden md:block truncate">
              <h1 className="font-heading text-sm font-black text-[#1b4e23] tracking-tight uppercase leading-none">
                FIELDING APP
              </h1>
              <p className="text-[10px] font-semibold text-slate-500 mt-0.5">
                Colegio Fielding Bolivia • SIGED
              </p>
            </div>
          </div>

          {/* CONMUTADOR RÁPIDO DE ROLES DEMO */}
          <div className="flex items-center gap-0.5 sm:gap-1 p-1 bg-[#FAFAF0] border border-[#C8CDD2]/70 rounded-full flex-shrink min-w-0">
            <span className="text-[10px] font-extrabold text-slate-500 uppercase px-2.5 hidden xl:inline-block">
              DEMO VIVO
            </span>
            {(
              [
                { id: "parent", label: "Padre", icon: Users },
                { id: "student", label: "Estudiante", icon: GraduationCap },
                { id: "teacher", label: "Docente", icon: BookOpen },
                { id: "admin", label: "Dirección", icon: ShieldCheck },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              const isActive = currentRole === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleSwitchRole(item.id)}
                  className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${isActive
                    ? "bg-[#266b31] text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900 hover:bg-white"
                    }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* INDICADOR EN TIEMPO REAL, USUARIO ACTIVO & ACCIONES */}
          <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
            <div className="hidden lg:flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#9ac29d]/25 border border-[#9ac29d]/60 text-[#1b4e23] text-[11px] font-bold">
              <span className="w-2 h-2 rounded-full bg-[#266b31] animate-pulse" />
              <span>Tiempo real • &lt;45ms</span>
            </div>

            <div className="hidden sm:flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full bg-[#FAFAF0] border border-[#C8CDD2]/70">
              <div className="w-7 h-7 rounded-full bg-[#266b31] text-white flex items-center justify-center text-[10px] font-black">
                {activeProfile.initials}
              </div>
              <div className="leading-tight hidden xl:block">
                <p className="text-[11px] font-extrabold text-slate-800 max-w-[140px] truncate">
                  {activeProfile.name}
                </p>
                <p className="text-[9px] font-semibold text-slate-500">{activeProfile.title}</p>
              </div>
            </div>

            <button
              onClick={() => {
                if (confirm("¿Deseas restaurar los datos iniciales de demostración?")) {
                  resetToDefault();
                  showToast("Datos de demostración restablecidos.");
                }
              }}
              className="p-2 text-slate-400 hover:text-[#266b31] hover:bg-[#FAFAF0] rounded-full transition-colors cursor-pointer"
              title="Restablecer Datos Demo"
            >
              <RefreshCw className="w-4 h-4" />
            </button>

            <button
              onClick={() => router.push("/")}
              className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors cursor-pointer"
              title="Cerrar Sesión"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* TOAST DE CONFIRMACIÓN GLOBAL */}
      {actionToast && (
        <div className="no-print fixed top-20 right-4 z-50 bg-[#1b4e23] text-white px-4 py-3 rounded-2xl shadow-xl border border-[#d6a427]/60 flex items-center gap-2.5 text-xs font-bold max-w-sm">
          <CheckCircle2 className="w-4 h-4 text-[#d6a427] flex-shrink-0" />
          <span>{actionToast}</span>
        </div>
      )}

      {/* CONTENIDO PRINCIPAL */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {/* ============================================================= */}
        {/* VISTA 1 & 2: PADRE DE FAMILIA / ESTUDIANTE (MOBILE-FIRST)     */}
        {/* ============================================================= */}
        {(currentRole === "parent" || currentRole === "student") && (
          <div className="space-y-6">
            {/* TARJETA DESTACADA "RESUMEN / DIGEST ACADÉMICO" (Estilo Google Arts & Culture) */}
            <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#1b4e23] via-[#266b31] to-[#1b4e23] text-white p-5 sm:p-8 shadow-md border border-[#1b4e23]">
              <div className="absolute -right-12 -top-12 w-56 h-56 rounded-full bg-[#d6a427]/15 pointer-events-none" />
              <div className="absolute right-8 bottom-4 opacity-15 pointer-events-none hidden sm:block">
                <FieldingLogo variant="emblem" size="xl" />
              </div>

              <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                <div className="space-y-3 min-w-0 max-w-2xl">
                  <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                    <span className="inline-flex items-center gap-1.5 bg-[#d6a427] text-[#1b4e23] text-[10px] sm:text-[11px] font-black uppercase tracking-wider px-3 py-1 rounded-full">
                      <Award className="w-3.5 h-3.5" />
                      <span>Resumen Académico</span>
                    </span>
                    <span className="bg-white/15 text-white text-[10px] sm:text-[11px] font-bold px-2.5 sm:px-3 py-1 rounded-full border border-white/20">
                      {currentStudent.course} • MCER {currentStudent.english_level}
                    </span>
                    <span className="bg-white/10 text-[#9ac29d] text-[10px] sm:text-[11px] font-semibold px-2.5 sm:px-3 py-1 rounded-full">
                      {currentRole === "parent" ? "Seguimiento Familiar" : "Portal Estudiantil"}
                    </span>
                  </div>

                  <div>
                    <h2 className="font-heading text-xl sm:text-3xl font-black tracking-tight text-white break-words">
                      {currentStudent.full_name}
                    </h2>
                    <p className="text-xs sm:text-sm text-[#FAFAF0]/85 mt-1 leading-relaxed">
                      RUDE <span className="font-mono font-semibold">{currentStudent.rude_code}</span> •{" "}
                      {studentDigestStats.highSubjects} de {studentDigestStats.totalSubjects} materias en rango excelente (≥90 pts).
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setParentTab("notas");
                        handleOpen4DBreakdown();
                      }}
                      className="inline-flex items-center gap-2 bg-white text-[#1b4e23] hover:bg-[#FAFAF0] font-bold px-4 py-2 rounded-full text-xs shadow-sm transition-all cursor-pointer"
                    >
                      <Layers className="w-3.5 h-3.5 text-[#266b31]" />
                      <span>Ver Desglose 4D</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setBoletinStudent(currentStudent)}
                      className="inline-flex items-center gap-2 bg-[#d6a427] hover:bg-[#c29320] text-[#1b4e23] font-black px-4 py-2 rounded-full text-xs shadow-sm transition-all cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>Boletín PDF Carta</span>
                    </button>
                  </div>
                </div>

                {/* Bloque Editorial de Promedio / Semáforo */}
                <div className="bg-white text-slate-900 rounded-2xl p-4 sm:p-5 w-full lg:w-auto sm:min-w-[230px] shadow-md border border-[#d6a427]/40 flex flex-wrap sm:flex-col items-center sm:items-start justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 block">
                      {selectedTrimester === "final"
                        ? "Promedio Anual"
                        : `Promedio ${selectedTrimester.toUpperCase()}`}
                    </span>
                    <div className="flex items-baseline gap-1.5 mt-0.5">
                      <span className="font-heading text-3xl sm:text-4xl font-black tabular-nums text-[#1b4e23]">
                        {studentDigestStats.average}
                      </span>
                      <span className="text-xs font-bold text-slate-400">/ 100</span>
                    </div>
                  </div>

                  <div className="flex flex-col items-end sm:items-start gap-1 min-w-0">
                    <span
                      className={`inline-flex items-center px-3 py-1 rounded-full text-[11px] font-black ${getGradeColorClass(
                        studentDigestStats.average
                      )}`}
                    >
                      {getGradeLabel(studentDigestStats.average)}
                    </span>
                    <span className="text-[10px] text-slate-500 text-right sm:text-left">
                      Ser 10 • Saber 45 • Hacer 40 • Auto 5
                    </span>
                  </div>
                </div>
              </div>
            </section>

            {/* SECCIÓN 1: NOTAS EN TIEMPO REAL */}
            {parentTab === "notas" && (
              <div className="space-y-6">
                {/* Selector de Trimestre (Pills) */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-heading text-lg font-extrabold text-[#1b4e23]">
                      Explorar Materias y Dimensiones
                    </h3>
                    <p className="text-xs text-slate-500">
                      Filtra por trimestre o toca una burbuja de Campo Curricular SIGED
                    </p>
                  </div>

                  <div className="flex items-center gap-1 bg-white p-1.5 rounded-full border border-[#C8CDD2]/70 shadow-2xs text-xs font-bold">
                    {(
                      [
                        { id: "t1", label: "1T" },
                        { id: "t2", label: "2T" },
                        { id: "t3", label: "3T" },
                        { id: "final", label: "Final" },
                      ] as const
                    ).map((t) => (
                      <button
                        key={t.id}
                        onClick={() => setSelectedTrimester(t.id)}
                        className={`px-4 py-1.5 rounded-full transition-all cursor-pointer ${selectedTrimester === t.id
                          ? "bg-[#266b31] text-white shadow-xs"
                          : "text-slate-600 hover:text-slate-900 hover:bg-[#FAFAF0]"
                          }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* SELECTOR VISUAL TIPO BURBUJAS (Inspirado en Google Arts & Culture) */}
                <div className="flex items-center gap-4 overflow-x-auto no-scrollbar pb-2 pt-1">
                  {AREA_BUBBLES.map((bubble) => {
                    const Icon = bubble.icon;
                    const isSelected = selectedAreaBubble === bubble.id;
                    const count = areaCounts[bubble.id];
                    return (
                      <button
                        key={bubble.id}
                        type="button"
                        onClick={() => setSelectedAreaBubble(bubble.id)}
                        className="flex flex-col items-center gap-2 min-w-[84px] group cursor-pointer flex-shrink-0"
                      >
                        <div
                          className={`relative w-16 h-16 rounded-full flex items-center justify-center transition-all duration-200 border-2 ${isSelected
                            ? `${bubble.accentBg} text-white border-[#d6a427] shadow-md scale-105`
                            : "bg-white text-[#266b31] border-[#C8CDD2]/80 group-hover:border-[#266b31]/60 shadow-2xs"
                            }`}
                        >
                          <Icon className="w-6 h-6" />
                          <span
                            className={`absolute -top-1 -right-1 w-6 h-6 rounded-full text-[10px] font-black flex items-center justify-center border ${isSelected
                              ? "bg-[#d6a427] text-[#1b4e23] border-white"
                              : "bg-[#FAFAF0] text-slate-700 border-[#C8CDD2]"
                              }`}
                          >
                            {count}
                          </span>
                        </div>
                        <span
                          className={`text-[11px] text-center leading-tight max-w-[92px] ${isSelected ? "font-extrabold text-[#1b4e23]" : "font-semibold text-slate-600"
                            }`}
                        >
                          {bubble.shortLabel}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* FEED DE TARJETAS MODULARES DE MATERIAS */}
                <div id="subject-feed-section" className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredStudentSubjects.map(([matKey, g]) => {
                    const isExpanded = expandedSubject === matKey;
                    const dim =
                      selectedTrimester === "final"
                        ? computeSubjectFinalDimensions(g)
                        : g[selectedTrimester];

                    const serPct = Math.min(100, Math.round((Number(dim.ser || 0) / 10) * 100));
                    const saberPct = Math.min(100, Math.round((Number(dim.saber || 0) / 45) * 100));
                    const hacerPct = Math.min(100, Math.round((Number(dim.hacer || 0) / 40) * 100));
                    const autoPct = Math.min(100, Math.round((Number(dim.auto || 0) / 5) * 100));

                    return (
                      <article
                        key={matKey}
                        className={`bg-white rounded-3xl border transition-all overflow-hidden ${isExpanded
                          ? "border-[#266b31] shadow-md"
                          : "border-[#C8CDD2]/70 shadow-2xs hover:border-[#266b31]/50"
                          }`}
                      >
                        <div
                          onClick={() => setExpandedSubject(isExpanded ? null : matKey)}
                          className="p-5 flex items-center justify-between gap-4 cursor-pointer select-none"
                        >
                          <div className="min-w-0 space-y-1.5">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-[10px] font-bold uppercase tracking-wider bg-[#FAFAF0] text-[#266b31] border border-[#9ac29d]/70 px-2.5 py-0.5 rounded-full">
                                {g.area}
                              </span>
                              {matKey.includes("LENGUA EXTRANJERA") && (
                                <span className="text-[10px] font-bold bg-[#d6a427]/20 text-[#1b4e23] px-2 py-0.5 rounded-full">
                                  MCER {currentStudent.english_level}
                                </span>
                              )}
                            </div>

                            <h4 className="font-heading font-extrabold text-base text-slate-900 truncate">
                              {matKey}
                            </h4>
                            <p className="text-xs text-slate-500 truncate">{g.profesor}</p>
                          </div>

                          <div className="flex items-center gap-3 flex-shrink-0">
                            <span
                              className={`font-heading text-xl font-black tabular-nums px-3.5 py-1.5 rounded-2xl ${getGradeColorClass(
                                dim.total
                              )}`}
                            >
                              {dim.total}
                            </span>
                            <div className="w-8 h-8 rounded-full bg-[#FAFAF0] border border-[#C8CDD2]/60 flex items-center justify-center text-slate-500">
                              {isExpanded ? (
                                <ChevronUp className="w-4 h-4" />
                              ) : (
                                <ChevronDown className="w-4 h-4" />
                              )}
                            </div>
                          </div>
                        </div>

                        {isExpanded && (
                          <div className="px-5 pb-5 pt-3 border-t border-slate-100 bg-[#FAFAF0]/70 space-y-4">
                            <div className="flex items-center justify-between text-[11px]">
                              <span className="font-extrabold text-[#1b4e23] uppercase tracking-wider">
                                Desglose Boliviano (
                                {selectedTrimester === "final"
                                  ? "Promedio Anual"
                                  : selectedTrimester.toUpperCase()}
                                )
                              </span>
                              <span className="text-slate-500 font-medium">{g.campo}</span>
                            </div>

                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                              {[
                                {
                                  label: "SER",
                                  max: 10,
                                  val: dim.ser,
                                  pct: serPct,
                                  bar: "bg-[#266b31]",
                                },
                                {
                                  label: "SABER",
                                  max: 45,
                                  val: dim.saber,
                                  pct: saberPct,
                                  bar: "bg-[#1b4e23]",
                                },
                                {
                                  label: "HACER",
                                  max: 40,
                                  val: dim.hacer,
                                  pct: hacerPct,
                                  bar: "bg-[#d6a427]",
                                },
                                {
                                  label: "AUTO",
                                  max: 5,
                                  val: dim.auto,
                                  pct: autoPct,
                                  bar: "bg-[#9ac29d]",
                                },
                              ].map((d) => (
                                <div
                                  key={d.label}
                                  className="bg-white p-3 rounded-2xl border border-[#C8CDD2]/60 space-y-1.5"
                                >
                                  <div className="flex items-center justify-between">
                                    <span className="text-[10px] font-extrabold text-slate-500">
                                      {d.label}
                                    </span>
                                    <span className="text-[10px] font-semibold text-slate-400">
                                      /{d.max}
                                    </span>
                                  </div>
                                  <div className="font-heading text-lg font-black tabular-nums text-slate-900">
                                    {d.val}
                                  </div>
                                  <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                                    <div
                                      className={`h-full rounded-full ${d.bar}`}
                                      style={{ width: `${d.pct}%` }}
                                    />
                                  </div>
                                </div>
                              ))}
                            </div>

                            <div className="flex items-center justify-between text-xs pt-1">
                              <span className="text-slate-600">
                                Estado:{" "}
                                <strong
                                  className={
                                    Number(dim.total) >= 51 ? "text-[#15803d]" : "text-[#b91c1c]"
                                  }
                                >
                                  {Number(dim.total) >= 51 ? "Aprobado" : "En Reforzamiento"}
                                </strong>
                              </span>
                              <button
                                type="button"
                                onClick={() => setBoletinStudent(currentStudent)}
                                className="text-[#266b31] font-bold hover:underline cursor-pointer"
                              >
                                Imprimir en Boletín →
                              </button>
                            </div>
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              </div>
            )}

            {/* SECCIÓN 2: AGENDA ESCOLAR */}
            {parentTab === "agenda" && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-heading text-lg font-extrabold text-[#1b4e23] flex items-center gap-2">
                      <Calendar className="w-5 h-5 text-[#266b31]" />
                      <span>Agenda Escolar • {currentStudent.course}</span>
                    </h3>
                    <p className="text-xs text-slate-500">
                      Tareas, evaluaciones y eventos institucionales sincronizados
                    </p>
                  </div>

                  {/* Chips de filtro de Agenda */}
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {(
                      [
                        { id: "ALL", label: "Todas" },
                        { id: "TAREA", label: "Tareas" },
                        { id: "EXAMEN", label: "Exámenes" },
                        { id: "EVENTO", label: "Eventos" },
                      ] as const
                    ).map((chip) => (
                      <button
                        key={chip.id}
                        onClick={() => setAgendaTypeFilter(chip.id)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer border ${agendaTypeFilter === chip.id
                          ? "bg-[#266b31] text-white border-[#266b31]"
                          : "bg-white text-slate-600 border-[#C8CDD2]/70 hover:bg-[#FAFAF0]"
                          }`}
                      >
                        {chip.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredCourseTasks.map((item) => (
                    <article
                      key={item.id}
                      className="bg-white rounded-3xl p-5 border border-[#C8CDD2]/70 shadow-2xs space-y-3 hover:border-[#266b31]/50 transition-all"
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className={`text-[10px] font-black px-3 py-1 rounded-full ${item.type === "EXAMEN"
                            ? "bg-[#fee2e2] text-[#b91c1c]"
                            : item.type === "EVENTO"
                              ? "bg-[#d6a427]/20 text-[#1b4e23]"
                              : "bg-[#9ac29d]/30 text-[#1b4e23]"
                            }`}
                        >
                          {item.type}
                        </span>
                        <span className="text-xs font-bold text-slate-500 flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-[#266b31]" />
                          <span>Entrega: {item.dueDate}</span>
                        </span>
                      </div>

                      <h4 className="font-heading text-base font-extrabold text-slate-900">
                        {item.title}
                      </h4>
                      <p className="text-xs text-slate-600 leading-relaxed">{item.description}</p>

                      <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                        <span className="font-bold text-[#266b31]">{item.subject}</span>
                        <span>{item.teacher}</span>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            )}

            {/* SECCIÓN 3: AVISOS */}
            {parentTab === "avisos" && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="font-heading text-lg font-extrabold text-[#1b4e23] flex items-center gap-2">
                    <Bell className="w-5 h-5 text-[#d6a427]" />
                    <span>Comunicados y Avisos Oficiales</span>
                  </h3>

                  <div className="flex items-center gap-1.5">
                    {(
                      [
                        { id: "ALL", label: "Todos" },
                        { id: "ALTA", label: "Prioridad Alta" },
                        { id: "PADRES", label: "Solo Familias" },
                      ] as const
                    ).map((f) => (
                      <button
                        key={f.id}
                        onClick={() => setNoticePriorityFilter(f.id)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${noticePriorityFilter === f.id
                          ? "bg-[#266b31] text-white border-[#266b31]"
                          : "bg-white text-slate-600 border-[#C8CDD2]/70"
                          }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  {parentAnnouncements.map((ann) => (
                    <article
                      key={ann.id}
                      className="bg-white rounded-3xl p-5 sm:p-6 border border-[#C8CDD2]/70 shadow-2xs space-y-2.5"
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className={`text-[10px] font-black px-3 py-1 rounded-full ${ann.priority === "ALTA"
                            ? "bg-[#fee2e2] text-[#b91c1c]"
                            : ann.priority === "MEDIA"
                              ? "bg-[#fef3c7] text-[#b45309]"
                              : "bg-[#FAFAF0] text-slate-700 border border-[#C8CDD2]"
                            }`}
                        >
                          PRIORIDAD {ann.priority}
                        </span>
                        <span className="text-xs font-semibold text-slate-400">{ann.date}</span>
                      </div>
                      <h4 className="font-heading text-base font-extrabold text-slate-900">
                        {ann.title}
                      </h4>
                      <p className="text-xs text-slate-600 leading-relaxed">{ann.content}</p>
                      <div className="pt-2.5 flex items-center justify-between text-[11px] text-slate-500 border-t border-slate-100">
                        <span>{ann.author}</span>
                        <span className="bg-[#FAFAF0] px-2.5 py-0.5 rounded-full font-bold text-[#266b31] border border-[#9ac29d]/50">
                          Para: {ann.targetRole}
                        </span>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            )}

            {/* SECCIÓN 4: CHAT DIRECTO CON DOCENTE */}
            {parentTab === "chat" && (
              <div className="bg-white rounded-3xl border border-[#C8CDD2]/70 shadow-sm overflow-hidden flex flex-col h-[540px]">
                <div className="bg-[#1b4e23] p-4 sm:p-5 text-white flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-white text-[#1b4e23] font-black flex items-center justify-center text-sm">
                      IM
                    </div>
                    <div>
                      <h4 className="font-heading text-sm font-extrabold">
                        Lic. Ivan Ezequiel Mancilla Copa
                      </h4>
                      <p className="text-[11px] text-white/80">
                        Docente Titular • Historia Universal e Inglés
                      </p>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold bg-[#d6a427] text-[#1b4e23] px-3 py-1 rounded-full">
                    Canal Auditado
                  </span>
                </div>

                <div className="flex-1 p-4 sm:p-5 overflow-y-auto space-y-3 bg-[#FAFAF0]/70">
                  {messages
                    .filter((m) => m.threadId === "TH-ALIAGA-MANCILLA")
                    .map((msg) => {
                      const isMe = msg.senderRole === "parent" || msg.senderRole === "student";
                      return (
                        <div
                          key={msg.id}
                          className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}
                        >
                          <div
                            className={`max-w-[85%] rounded-2xl p-3.5 text-xs shadow-2xs leading-relaxed ${isMe
                              ? "bg-[#266b31] text-white rounded-tr-xs"
                              : "bg-white text-slate-800 border border-[#C8CDD2]/70 rounded-tl-xs"
                              }`}
                          >
                            <span className="block text-[10px] font-bold opacity-80 mb-0.5">
                              {msg.senderName}
                            </span>
                            <p>{msg.text}</p>
                            <span className="block text-[9px] opacity-70 text-right mt-1">
                              {msg.timestamp}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                </div>

                <form
                  onSubmit={handleSendParentMessage}
                  className="p-3.5 bg-white border-t border-[#C8CDD2]/60 flex items-center gap-2"
                >
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Escribe tu consulta al profesor (ej: 'urgente' activa alerta en Dirección)..."
                    className="flex-1 bg-[#FAFAF0] border border-[#C8CDD2] rounded-full px-4 py-2.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#266b31]"
                  />
                  <button
                    type="submit"
                    className="bg-[#266b31] hover:bg-[#1b4e23] text-white p-2.5 rounded-full transition-all cursor-pointer shadow-xs active:scale-95"
                    aria-label="Enviar mensaje"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </div>
            )}

            {/* SECCIÓN 5: ENTREVISTAS GOOGLE MEET */}
            {parentTab === "meet" && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="font-heading text-lg font-extrabold text-[#1b4e23] flex items-center gap-2">
                    <Video className="w-5 h-5 text-[#266b31]" />
                    <span>Entrevistas Pedagógicas (Google Meet)</span>
                  </h3>
                  <button
                    onClick={() => setShowParentMeetModal(true)}
                    className="flex items-center gap-1.5 bg-[#266b31] hover:bg-[#1b4e23] text-white font-bold px-4 py-2 rounded-full text-xs shadow-xs transition-all cursor-pointer"
                  >
                    <PlusCircle className="w-4 h-4" />
                    <span>Solicitar Nueva Cita</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {interviews
                    .filter((m) => m.parentName.includes("Aliaga"))
                    .map((item) => (
                      <article
                        key={item.id}
                        className="bg-white rounded-3xl p-5 border border-[#C8CDD2]/70 shadow-2xs space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <span
                            className={`text-[10px] font-black px-3 py-1 rounded-full ${item.status === "PROGRAMADA"
                              ? "bg-[#dcfce7] text-[#15803d]"
                              : item.status === "COMPLETADA"
                                ? "bg-[#FAFAF0] text-slate-700 border border-[#C8CDD2]"
                                : "bg-[#fee2e2] text-[#b91c1c]"
                              }`}
                          >
                            {item.status}
                          </span>
                          <span className="text-xs font-bold text-slate-500">
                            {item.date} • {item.time}
                          </span>
                        </div>

                        <div>
                          <h4 className="font-heading text-sm font-extrabold text-slate-900">
                            {item.teacherName}
                          </h4>
                          <p className="text-xs text-slate-600 mt-1">{item.reason}</p>
                        </div>

                        <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                          <span className="text-[11px] font-mono bg-[#FAFAF0] text-slate-600 px-2.5 py-1 rounded-full border border-[#C8CDD2]/60">
                            {item.meetCode}
                          </span>
                          <a
                            href={item.meetLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1.5 bg-[#266b31] hover:bg-[#1b4e23] text-white font-bold px-4 py-2 rounded-full text-xs transition-colors shadow-2xs"
                          >
                            <Video className="w-3.5 h-3.5 text-[#d6a427]" />
                            <span>Abrir Google Meet</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                      </article>
                    ))}
                </div>
              </div>
            )}

            {/* BARRA DE NAVEGACIÓN INFERIOR FIJA (MOBILE-FIRST EDITORIAL) */}
            <nav className="no-print fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-[#C8CDD2]/70 shadow-lg px-2 py-1.5 flex items-center justify-between max-w-lg mx-auto sm:rounded-t-3xl">
              {(
                [
                  { id: "notas", label: "Notas", icon: Award },
                  { id: "agenda", label: "Agenda", icon: Calendar },
                  { id: "avisos", label: "Avisos", icon: Bell },
                  { id: "chat", label: "Chat", icon: MessageSquare },
                  { id: "meet", label: "Meet", icon: Video },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const isActive = parentTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setParentTab(tab.id)}
                    className={`flex-1 min-w-0 flex flex-col items-center justify-center py-1.5 px-1 rounded-2xl transition-all cursor-pointer ${isActive
                      ? "bg-[#266b31]/10 text-[#1b4e23] font-black"
                      : "text-slate-400 hover:text-slate-700 font-semibold"
                      }`}
                  >
                    <Icon className={`w-5 h-5 mb-0.5 ${isActive ? "text-[#266b31]" : ""}`} />
                    <span className="text-[10px] truncate">{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        )}

        {/* ============================================================= */}
        {/* VISTA 3: DOCENTE (role = teacher)                             */}
        {/* ============================================================= */}
        {currentRole === "teacher" && (
          <div className="space-y-6">
            {/* Digest Editorial Superior Docente */}
            <section className="no-print rounded-3xl bg-gradient-to-r from-[#1b4e23] via-[#266b31] to-[#1b4e23] text-white p-6 sm:p-7 shadow-md flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-full bg-white text-[#1b4e23] flex items-center justify-center font-heading font-black text-lg shadow-sm border-2 border-[#d6a427]">
                  IM
                </div>
                <div>
                  <span className="inline-block text-[10px] font-black uppercase tracking-wider bg-[#d6a427] text-[#1b4e23] px-2.5 py-0.5 rounded-full mb-1">
                    Panel Docente Titular
                  </span>
                  <h2 className="font-heading text-xl sm:text-2xl font-black text-white">
                    Lic. Ivan Ezequiel Mancilla Copa
                  </h2>
                  <p className="text-xs text-[#FAFAF0]/85 mt-0.5">
                    Historia de Bolivia, Historia Universal e Inglés MCER B1-A • Último Sync: {lastSync}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  onClick={() => setTeacherTab("curriculum")}
                  className="flex items-center gap-2 bg-white/15 hover:bg-white/25 text-white border border-white/25 font-bold px-4 py-2.5 rounded-full text-xs transition-all cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-[#d6a427]" />
                  <span>Generador PDC IA</span>
                </button>
                <button
                  onClick={() => handleDriveSync()}
                  disabled={isSyncingDrive}
                  className="flex items-center gap-2 bg-[#d6a427] hover:bg-[#c19220] text-[#1b4e23] font-black px-4 py-2.5 rounded-full text-xs shadow-sm transition-all active:scale-95 disabled:opacity-50 cursor-pointer"
                >
                  <RefreshCw className={`w-4 h-4 ${isSyncingDrive ? "animate-spin" : ""}`} />
                  <span>{isSyncingDrive ? "Sincronizando..." : "Sincronizar con Drive"}</span>
                </button>
              </div>
            </section>

            {syncFeedback && (
              <div className="no-print p-3.5 bg-[#dcfce7] border border-[#9ac29d] rounded-2xl text-xs text-[#15803d] font-bold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                <span>{syncFeedback}</span>
              </div>
            )}

            {/* Pestañas Editoriales del Docente */}
            <div className="no-print flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
              {(
                [
                  {
                    id: "cuadernos",
                    label: "Cuadernos Pedagógicos (Drive)",
                    icon: FileSpreadsheet,
                  },
                  {
                    id: "curriculum",
                    label: "Generador IA (PDCs y Planes)",
                    icon: Sparkles,
                  },
                  {
                    id: "agenda_meet",
                    label: "Tareas y Google Meet",
                    icon: Calendar,
                  },
                  {
                    id: "chat",
                    label: "Chat con Familias",
                    icon: MessageSquare,
                  },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const isActive = teacherTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setTeacherTab(tab.id)}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-bold transition-all whitespace-nowrap cursor-pointer border ${isActive
                      ? "bg-[#266b31] text-white border-[#266b31] shadow-xs"
                      : "bg-white text-slate-600 hover:bg-[#FAFAF0] border-[#C8CDD2]/70"
                      }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* PESTAÑA 1: CUADERNOS DRIVE */}
            {teacherTab === "cuadernos" && (
              <div className="space-y-5">
                {/* Chips de filtro de cuadernos */}
                <div className="flex items-center gap-2 flex-wrap">
                  {[
                    { id: "ALL", label: "Todos los Cuadernos" },
                    { id: "1RO-SEC", label: "1RO-SEC" },
                    { id: "2DO-SEC", label: "2DO-SEC" },
                    { id: "INGLES", label: "Inglés MCER B1-A" },
                  ].map((f) => (
                    <button
                      key={f.id}
                      onClick={() => setTeacherCourseFilter(f.id)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${teacherCourseFilter === f.id
                        ? "bg-[#1b4e23] text-white border-[#1b4e23]"
                        : "bg-white text-slate-600 border-[#C8CDD2]/70 hover:bg-[#FAFAF0]"
                        }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {filteredTeacherAssignments.map((item, idx) => (
                    <article
                      key={idx}
                      className="bg-white rounded-3xl p-5 border border-[#C8CDD2]/70 shadow-2xs flex flex-col justify-between space-y-4 hover:border-[#266b31]/50 transition-all"
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-black bg-[#266b31]/10 text-[#266b31] px-2.5 py-1 rounded-full">
                            {item.course}
                          </span>
                          <span className="text-[10px] font-bold text-[#15803d] bg-[#dcfce7] px-2.5 py-0.5 rounded-full">
                            Sincronizado
                          </span>
                        </div>
                        <h4 className="font-heading text-sm font-extrabold text-slate-900 mt-3">
                          {item.subject}
                        </h4>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {item.students_count} Estudiantes Inscritos
                        </p>
                      </div>

                      <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                        <span className="text-[10px] text-slate-400">{item.last_sync}</span>
                        <button
                          onClick={() => handleDriveSync(`${item.course} ${item.subject}`)}
                          className="text-[#266b31] hover:text-[#1b4e23] font-bold text-xs flex items-center gap-1 cursor-pointer"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                          <span>Sync</span>
                        </button>
                      </div>
                    </article>
                  ))}
                </div>

                {/* Tabla de seguimiento */}
                <div className="bg-white rounded-3xl p-5 sm:p-6 border border-[#C8CDD2]/70 shadow-2xs space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="font-heading text-sm font-black text-[#1b4e23]">
                      Estudiantes en Seguimiento • Curso 1RO-SEC (Historia e Inglés)
                    </h4>
                    <span className="text-[11px] font-semibold text-slate-500">
                      Escala Boliviana 1–100
                    </span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left">
                      <thead>
                        <tr className="bg-[#FAFAF0] text-slate-600 font-bold uppercase text-[10px] border-b border-[#C8CDD2]/70">
                          <th className="p-3">Estudiante</th>
                          <th className="p-3">Historia Bolivia</th>
                          <th className="p-3">Historia Universal</th>
                          <th className="p-3">Inglés B1</th>
                          <th className="p-3 text-right">Boletín</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {students
                          .filter((s) => s.course === "1RO-SEC")
                          .map((s) => (
                            <tr key={s.id} className="hover:bg-[#FAFAF0]/60">
                              <td className="p-3 font-bold text-slate-800">{s.full_name}</td>
                              <td className="p-3">
                                <span
                                  className={`px-2.5 py-0.5 rounded-full font-black text-[11px] tabular-nums ${getGradeColorClass(
                                    s.grades["HISTORIA DE BOLIVIA"]?.final
                                  )}`}
                                >
                                  {s.grades["HISTORIA DE BOLIVIA"]?.final || "-"}
                                </span>
                              </td>
                              <td className="p-3">
                                <span
                                  className={`px-2.5 py-0.5 rounded-full font-black text-[11px] tabular-nums ${getGradeColorClass(
                                    s.grades["HISTORIA UNIVERSAL"]?.final
                                  )}`}
                                >
                                  {s.grades["HISTORIA UNIVERSAL"]?.final || "-"}
                                </span>
                              </td>
                              <td className="p-3">
                                <span
                                  className={`px-2.5 py-0.5 rounded-full font-black text-[11px] tabular-nums ${getGradeColorClass(
                                    s.grades["LENGUA EXTRANJERA"]?.final
                                  )}`}
                                >
                                  {s.grades["LENGUA EXTRANJERA"]?.final || "-"}
                                </span>
                              </td>
                              <td className="p-3 text-right">
                                <button
                                  onClick={() => setBoletinStudent(s)}
                                  className="text-[#266b31] hover:underline font-bold text-xs cursor-pointer"
                                >
                                  Ver Boletín
                                </button>
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* PESTAÑA 2: GENERADOR IA DE PDCs Y PLANES */}
            {teacherTab === "curriculum" && <TeacherCurriculumHub />}

            {/* PESTAÑA 3: TAREAS Y GOOGLE MEET */}
            {teacherTab === "agenda_meet" && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Formulario de Nueva Tarea */}
                  <div className="bg-white rounded-3xl p-6 border border-[#C8CDD2]/70 shadow-2xs space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                      <h3 className="font-heading text-sm font-extrabold text-slate-900 flex items-center gap-2">
                        <PlusCircle className="w-4 h-4 text-[#266b31]" />
                        <span>Publicar Tarea o Examen en la Agenda</span>
                      </h3>
                    </div>

                    <form onSubmit={handleCreateTask} className="space-y-3 text-xs">
                      <div className="grid grid-cols-2 gap-2.5">
                        <div>
                          <label className="block font-bold text-slate-600 mb-1">Curso</label>
                          <select
                            value={newTaskCourse}
                            onChange={(e) => setNewTaskCourse(e.target.value)}
                            className="w-full bg-[#FAFAF0] border border-[#C8CDD2] rounded-2xl p-2.5 font-semibold"
                          >
                            <option value="1RO-SEC">1RO-SEC</option>
                            <option value="2DO-SEC">2DO-SEC</option>
                            <option value="4TO-PRIM">4TO-PRIM</option>
                          </select>
                        </div>
                        <div>
                          <label className="block font-bold text-slate-600 mb-1">Materia</label>
                          <select
                            value={newTaskSubject}
                            onChange={(e) => setNewTaskSubject(e.target.value)}
                            className="w-full bg-[#FAFAF0] border border-[#C8CDD2] rounded-2xl p-2.5 font-semibold"
                          >
                            <option value="HISTORIA DE BOLIVIA">Historia de Bolivia</option>
                            <option value="HISTORIA UNIVERSAL">Historia Universal</option>
                            <option value="INGLÉS B1-A">Inglés B1-A</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block font-bold text-slate-600 mb-1">
                          Título de la Actividad
                        </label>
                        <input
                          type="text"
                          value={newTaskTitle}
                          onChange={(e) => setNewTaskTitle(e.target.value)}
                          placeholder="Ej: Análisis de fuentes históricas"
                          className="w-full bg-[#FAFAF0] border border-[#C8CDD2] rounded-2xl p-2.5 font-medium"
                          required
                        />
                      </div>

                      <div>
                        <label className="block font-bold text-slate-600 mb-1">
                          Descripción e Instrucciones
                        </label>
                        <textarea
                          rows={2}
                          value={newTaskDesc}
                          onChange={(e) => setNewTaskDesc(e.target.value)}
                          placeholder="Detallar criterios de evaluación..."
                          className="w-full bg-[#FAFAF0] border border-[#C8CDD2] rounded-2xl p-2.5 font-medium"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2.5">
                        <div>
                          <label className="block font-bold text-slate-600 mb-1">Fecha Límite</label>
                          <input
                            type="date"
                            value={newTaskDueDate}
                            onChange={(e) => setNewTaskDueDate(e.target.value)}
                            className="w-full bg-[#FAFAF0] border border-[#C8CDD2] rounded-2xl p-2.5 font-medium"
                          />
                        </div>
                        <div>
                          <label className="block font-bold text-slate-600 mb-1">
                            Tipo de Actividad
                          </label>
                          <select
                            value={newTaskType}
                            onChange={(e) =>
                              setNewTaskType(e.target.value as "TAREA" | "EXAMEN" | "EVENTO")
                            }
                            className="w-full bg-[#FAFAF0] border border-[#C8CDD2] rounded-2xl p-2.5 font-semibold"
                          >
                            <option value="TAREA">Tarea / Trabajo Práctico</option>
                            <option value="EXAMEN">Examen Escrito / Oral</option>
                            <option value="EVENTO">Evento Institucional</option>
                          </select>
                        </div>
                      </div>

                      <button
                        type="submit"
                        className="w-full bg-[#266b31] hover:bg-[#1b4e23] text-white font-bold py-3 rounded-full shadow-xs transition-all cursor-pointer"
                      >
                        Publicar Inmediatamente
                      </button>
                    </form>
                  </div>

                  {/* Formulario de Agendar Google Meet */}
                  <div className="bg-white rounded-3xl p-6 border border-[#C8CDD2]/70 shadow-2xs space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                      <h3 className="font-heading text-sm font-extrabold text-slate-900 flex items-center gap-2">
                        <Video className="w-4 h-4 text-[#266b31]" />
                        <span>Agendar Entrevista Pedagógica (Google Meet)</span>
                      </h3>
                    </div>

                    <form onSubmit={(e) => handleCreateMeet(e, false)} className="space-y-3 text-xs">
                      <div>
                        <label className="block font-bold text-slate-600 mb-1">
                          Familia / Tutor Destinatario
                        </label>
                        <select
                          value={newMeetParent}
                          onChange={(e) => {
                            const val = e.target.value;
                            setNewMeetParent(val);
                            const matched = students.find((s) => s.parent_name === val);
                            if (matched) {
                              setNewMeetStudent(matched.full_name);
                              setNewMeetCourse(matched.course);
                            }
                          }}
                          className="w-full bg-[#FAFAF0] border border-[#C8CDD2] rounded-2xl p-2.5 font-semibold"
                        >
                          {students.map((s) => (
                            <option key={s.id} value={s.parent_name}>
                              {s.parent_name} ({s.full_name} • {s.course})
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="grid grid-cols-2 gap-2.5">
                        <div>
                          <label className="block font-bold text-slate-600 mb-1">Fecha</label>
                          <input
                            type="date"
                            value={newMeetDate}
                            onChange={(e) => setNewMeetDate(e.target.value)}
                            className="w-full bg-[#FAFAF0] border border-[#C8CDD2] rounded-2xl p-2.5 font-medium"
                          />
                        </div>
                        <div>
                          <label className="block font-bold text-slate-600 mb-1">Hora</label>
                          <input
                            type="time"
                            value={newMeetTime}
                            onChange={(e) => setNewMeetTime(e.target.value)}
                            className="w-full bg-[#FAFAF0] border border-[#C8CDD2] rounded-2xl p-2.5 font-medium"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block font-bold text-slate-600 mb-1">
                          Motivo de la Entrevista
                        </label>
                        <textarea
                          rows={2}
                          value={newMeetReason}
                          onChange={(e) => setNewMeetReason(e.target.value)}
                          placeholder="Indicar puntos a tratar..."
                          className="w-full bg-[#FAFAF0] border border-[#C8CDD2] rounded-2xl p-2.5 font-medium"
                          required
                        />
                      </div>

                      <button
                        type="submit"
                        className="w-full bg-[#1b4e23] hover:bg-[#266b31] text-white font-bold py-3 rounded-full shadow-xs transition-all cursor-pointer flex items-center justify-center gap-1.5"
                      >
                        <Video className="w-4 h-4 text-[#d6a427]" />
                        <span>Generar Código Meet (fld-xxxx-xxx) y Notificar</span>
                      </button>
                    </form>
                  </div>
                </div>

                {/* Lista en vivo de entrevistas agendadas por el docente */}
                <div className="bg-white rounded-3xl p-5 sm:p-6 border border-[#C8CDD2]/70 shadow-2xs space-y-3">
                  <h4 className="font-heading text-sm font-black text-[#1b4e23]">
                    Entrevistas Google Meet Programadas ({interviews.length})
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {interviews.map((m) => (
                      <div
                        key={m.id}
                        className="p-4 rounded-2xl border border-[#C8CDD2]/60 bg-[#FAFAF0]/70 flex items-center justify-between gap-3 text-xs"
                      >
                        <div>
                          <p className="font-extrabold text-slate-900">{m.parentName}</p>
                          <p className="text-[11px] text-slate-600">
                            {m.date} • {m.time} • {m.course}
                          </p>
                          <p className="text-[10px] font-mono text-[#266b31] font-bold mt-1">
                            {m.meetCode}
                          </p>
                        </div>
                        <a
                          href={m.meetLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="bg-[#266b31] hover:bg-[#1b4e23] text-white font-bold px-3.5 py-2 rounded-full text-[11px] flex items-center gap-1 flex-shrink-0"
                        >
                          <span>Abrir</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* PESTAÑA 4: CHAT CON FAMILIAS */}
            {teacherTab === "chat" && (
              <div className="bg-white rounded-3xl border border-[#C8CDD2]/70 shadow-sm overflow-hidden grid grid-cols-1 md:grid-cols-12 h-[540px]">
                <div className="md:col-span-4 border-r border-[#C8CDD2]/60 p-3 space-y-2 bg-[#FAFAF0]/50 overflow-y-auto">
                  <span className="text-[10px] font-extrabold text-slate-500 uppercase px-2 block">
                    Familias y Tutorías:
                  </span>

                  {[
                    {
                      id: "TH-ALIAGA-MANCILLA",
                      name: "Familia Aliaga Ramos",
                      student: "Yusuf Adel (1RO-SEC)",
                      badge: "Al día",
                    },
                    {
                      id: "TH-BENAVIDES-MANCILLA",
                      name: "Familia Benavides Castro",
                      student: "Mateo (1RO-SEC)",
                      badge: "Prioritario",
                    },
                  ].map((conv) => (
                    <div
                      key={conv.id}
                      onClick={() => setTeacherSelectedThread(conv.id)}
                      className={`p-3.5 rounded-2xl cursor-pointer transition-all border ${teacherSelectedThread === conv.id
                        ? "bg-white border-[#266b31] shadow-2xs"
                        : "bg-transparent border-transparent hover:bg-white"
                        }`}
                    >
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-bold text-slate-900">{conv.name}</h4>
                        <span className="text-[9px] font-bold bg-[#9ac29d]/30 text-[#1b4e23] px-2 py-0.5 rounded-full">
                          {conv.badge}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">{conv.student}</p>
                    </div>
                  ))}
                </div>

                <div className="md:col-span-8 flex flex-col h-full">
                  <div className="p-4 bg-[#FAFAF0] border-b border-[#C8CDD2]/60 flex items-center justify-between text-xs font-bold text-slate-700">
                    <span>
                      Conversación activa:{" "}
                      {teacherSelectedThread === "TH-ALIAGA-MANCILLA"
                        ? "Familia Aliaga Ramos"
                        : "Familia Benavides Castro"}
                    </span>
                    <span className="text-[10px] text-slate-500">
                      Sincronizado con Vigilancia de Dirección
                    </span>
                  </div>

                  <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-[#FAFAF0]/40">
                    {messages
                      .filter((m) => m.threadId === teacherSelectedThread)
                      .map((msg) => {
                        const isTeacher = msg.senderRole === "teacher";
                        return (
                          <div
                            key={msg.id}
                            className={`flex flex-col ${isTeacher ? "items-end" : "items-start"}`}
                          >
                            <div
                              className={`max-w-[85%] rounded-2xl p-3.5 text-xs leading-relaxed shadow-2xs ${isTeacher
                                ? "bg-[#266b31] text-white rounded-tr-xs"
                                : "bg-white text-slate-800 border border-[#C8CDD2]/70 rounded-tl-xs"
                                }`}
                            >
                              <span className="block text-[10px] font-bold opacity-80 mb-0.5">
                                {msg.senderName}
                              </span>
                              <p>{msg.text}</p>
                              <span className="block text-[9px] opacity-70 text-right mt-1">
                                {msg.timestamp}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                  </div>

                  <form
                    onSubmit={handleSendTeacherReply}
                    className="p-3.5 bg-white border-t border-[#C8CDD2]/60 flex items-center gap-2"
                  >
                    <input
                      type="text"
                      value={teacherReplyInput}
                      onChange={(e) => setTeacherReplyInput(e.target.value)}
                      placeholder="Escribe tu respuesta a la familia..."
                      className="flex-1 bg-[#FAFAF0] border border-[#C8CDD2] rounded-full px-4 py-2.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#266b31]"
                    />
                    <button
                      type="submit"
                      className="bg-[#266b31] hover:bg-[#1b4e23] text-white p-2.5 rounded-full transition-all cursor-pointer shadow-xs"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ============================================================= */}
        {/* VISTA 4: DIRECCIÓN GENERAL (role = admin)                     */}
        {/* ============================================================= */}
        {currentRole === "admin" && (
          <div className="space-y-6">
            {/* Digest Editorial Dirección */}
            <section className="rounded-3xl bg-gradient-to-r from-[#1b4e23] via-[#266b31] to-[#1b4e23] text-white p-6 sm:p-7 shadow-md flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-full bg-white text-[#1b4e23] flex items-center justify-center font-heading font-black text-lg shadow-sm border-2 border-[#d6a427]">
                  JP
                </div>
                <div>
                  <span className="inline-block text-[10px] font-black uppercase tracking-wider bg-[#d6a427] text-[#1b4e23] px-2.5 py-0.5 rounded-full mb-1">
                    Dirección General • Rectorado
                  </span>
                  <h2 className="font-heading text-xl sm:text-2xl font-black text-white">
                    Ing. José Mariano Pinaya
                  </h2>
                  <p className="text-xs text-[#FAFAF0]/85 mt-0.5">
                    {students.length} estudiantes activos • {interviews.length} entrevistas Meet •{" "}
                    {announcements.length} comunicados vigentes
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {totalAlertsCount > 0 && (
                  <button
                    onClick={() => {
                      setAdminTab("vigilancia");
                      setAuditOnlyAlerts(true);
                    }}
                    className="flex items-center gap-1.5 text-xs font-black bg-[#fee2e2] text-[#b91c1c] px-4 py-2 rounded-full shadow-sm cursor-pointer"
                  >
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>{totalAlertsCount} Alerta(s) en Chats</span>
                  </button>
                )}
                <span className="text-xs font-bold bg-white/15 text-white border border-white/25 px-4 py-2 rounded-full">
                  Auditoría SIGED Activa
                </span>
              </div>
            </section>

            {/* Pestañas Editoriales de Dirección */}
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
              {(
                [
                  {
                    id: "centralizador",
                    label: "Centralizador Maestro SIGED",
                    icon: FileSpreadsheet,
                  },
                  {
                    id: "vigilancia",
                    label: `Vigilancia de Chats (${totalAlertsCount})`,
                    icon: ShieldCheck,
                  },
                  {
                    id: "comunicados",
                    label: "Comunicados Institucionales",
                    icon: Bell,
                  },
                  {
                    id: "supervision_meet",
                    label: "Supervisión Entrevistas Meet",
                    icon: Video,
                  },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const isActive = adminTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setAdminTab(tab.id)}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-bold transition-all whitespace-nowrap cursor-pointer border ${isActive
                      ? "bg-[#1b4e23] text-white border-[#1b4e23] shadow-xs"
                      : "bg-white text-slate-600 hover:bg-[#FAFAF0] border-[#C8CDD2]/70"
                      }`}
                  >
                    <Icon className={`w-4 h-4 ${isActive ? "text-[#d6a427]" : "text-[#266b31]"}`} />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* 1. CENTRALIZADOR MAESTRO */}
            {adminTab === "centralizador" && (
              <div className="space-y-4">
                <div className="bg-white p-4 sm:p-5 rounded-3xl border border-[#C8CDD2]/70 shadow-2xs flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      onClick={() => setAdminViewMode("ALL")}
                      className={`px-3.5 py-2 rounded-full font-bold cursor-pointer transition-all ${adminViewMode === "ALL"
                        ? "bg-[#266b31] text-white shadow-2xs"
                        : "bg-[#FAFAF0] text-slate-600 border border-[#C8CDD2]/70 hover:bg-slate-100"
                        }`}
                    >
                      General
                    </button>
                    <button
                      onClick={() => setAdminViewMode("SIGED")}
                      className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full font-bold cursor-pointer transition-all ${adminViewMode === "SIGED"
                        ? "bg-[#1b4e23] text-white shadow-2xs"
                        : "bg-[#FAFAF0] text-slate-600 border border-[#C8CDD2]/70 hover:bg-slate-100"
                        }`}
                    >
                      <Layers className="w-3.5 h-3.5 text-[#d6a427]" />
                      <span>Vista SIGED (4 Campos)</span>
                    </button>
                    <button
                      onClick={() => setAdminViewMode("HONOR")}
                      className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full font-bold cursor-pointer transition-all ${adminViewMode === "HONOR"
                        ? "bg-[#d6a427] text-[#1b4e23] shadow-2xs"
                        : "bg-[#FAFAF0] text-slate-600 border border-[#C8CDD2]/70 hover:bg-slate-100"
                        }`}
                    >
                      <Award className="w-3.5 h-3.5" />
                      <span>Cuadro de Honor (Top 5)</span>
                    </button>

                    <select
                      value={adminCourseFilter}
                      onChange={(e) => setAdminCourseFilter(e.target.value)}
                      className="bg-[#FAFAF0] border border-[#C8CDD2] rounded-full px-3.5 py-2 font-bold text-slate-700"
                    >
                      <option value="ALL">Todos los Niveles</option>
                      <option value="PRIM">PRIMARIA</option>
                      <option value="SEC">SECUNDARIA</option>
                      <option value="1RO-SEC">1RO-SEC</option>
                      <option value="2DO-SEC">2DO-SEC</option>
                      <option value="4TO-PRIM">4TO-PRIM</option>
                    </select>
                  </div>

                  <div className="relative">
                    <Search className="w-3.5 h-3.5 absolute left-3.5 top-2.5 text-slate-400" />
                    <input
                      type="text"
                      value={adminSearch}
                      onChange={(e) => setAdminSearch(e.target.value)}
                      placeholder="Buscar estudiante o RUDE..."
                      className="pl-9 pr-4 py-2 bg-[#FAFAF0] border border-[#C8CDD2] rounded-full text-xs font-medium w-60 focus:outline-none focus:ring-2 focus:ring-[#266b31]"
                    />
                  </div>
                </div>

                {/* Tabla Centralizadora */}
                <div className="bg-white rounded-3xl border border-[#C8CDD2]/70 shadow-2xs overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left">
                      <thead>
                        <tr className="bg-[#1b4e23] text-white font-bold uppercase text-[10px] tracking-wider">
                          <th className="p-3.5">#</th>
                          <th className="p-3.5">Estudiante</th>
                          <th className="p-3.5">Curso</th>
                          {adminViewMode === "SIGED" ? (
                            <>
                              {SIGED_CAMPOS.map((c) => (
                                <th key={c.key} className="p-3.5 text-center">
                                  {c.short}
                                </th>
                              ))}
                            </>
                          ) : (
                            <>
                              <th className="p-3.5">RUDE</th>
                              <th className="p-3.5">Nivel Inglés</th>
                            </>
                          )}
                          <th className="p-3.5 text-center">Promedio</th>
                          <th className="p-3.5 text-center">Estado</th>
                          <th className="p-3.5 text-right">Boletín</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {processedAdminStudents.map((s, idx) => (
                          <tr key={s.id} className="hover:bg-[#FAFAF0]/70 transition-colors">
                            <td className="p-3.5 font-mono font-bold text-slate-400">
                              {adminViewMode === "HONOR" ? (
                                <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#d6a427]/25 text-[#1b4e23] font-black">
                                  {idx + 1}
                                </span>
                              ) : (
                                idx + 1
                              )}
                            </td>
                            <td className="p-3.5 font-extrabold text-slate-900">{s.full_name}</td>
                            <td className="p-3.5 font-semibold text-[#266b31]">{s.course}</td>

                            {adminViewMode === "SIGED" ? (
                              <>
                                {SIGED_CAMPOS.map((c) => (
                                  <td key={c.key} className="p-3.5 text-center">
                                    <span
                                      className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold tabular-nums ${getGradeColorClass(
                                        s.campoAvgs[c.key]
                                      )}`}
                                    >
                                      {s.campoAvgs[c.key]}
                                    </span>
                                  </td>
                                ))}
                              </>
                            ) : (
                              <>
                                <td className="p-3.5 font-mono text-[11px] text-slate-500">
                                  {s.rude_code}
                                </td>
                                <td className="p-3.5">
                                  <span className="bg-[#FAFAF0] border border-[#C8CDD2]/70 text-slate-700 px-2.5 py-0.5 rounded-full text-[10px] font-bold">
                                    {s.english_level}
                                  </span>
                                </td>
                              </>
                            )}

                            <td className="p-3.5 text-center">
                              <span
                                className={`inline-block px-3 py-0.5 rounded-full text-xs font-black tabular-nums ${getGradeColorClass(
                                  s.calculatedAvg
                                )}`}
                              >
                                {s.calculatedAvg}
                              </span>
                            </td>
                            <td className="p-3.5 text-center">
                              {s.calculatedAvg >= 51 ? (
                                <span className="text-[#15803d] font-bold text-[10px]">
                                  PROMOVIDO
                                </span>
                              ) : (
                                <span className="text-[#b91c1c] font-bold text-[10px]">
                                  RETENIDO
                                </span>
                              )}
                            </td>
                            <td className="p-3.5 text-right">
                              <button
                                onClick={() => setBoletinStudent(s)}
                                className="inline-flex items-center gap-1.5 bg-[#266b31] hover:bg-[#1b4e23] text-white px-3.5 py-1.5 rounded-full font-bold text-[11px] transition-all cursor-pointer shadow-2xs active:scale-95"
                              >
                                <Printer className="w-3 h-3 text-[#d6a427]" />
                                <span>Boletín PDF</span>
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* 2. PANEL DE VIGILANCIA Y AUDITORÍA DE CHATS (EN VIVO) */}
            {adminTab === "vigilancia" && (
              <div className="space-y-4">
                <div className="bg-white rounded-3xl p-5 sm:p-6 border border-[#C8CDD2]/70 shadow-2xs space-y-4 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="font-heading text-sm font-black text-slate-900 flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4 text-[#266b31]" />
                        <span>Consola de Vigilancia y Auditoría de Chats</span>
                      </h3>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Registro inalterable de todas las conversaciones entre docentes, padres y
                        estudiantes. Los mensajes no pueden ser eliminados.
                      </p>
                    </div>

                    <span className="flex items-center gap-1.5 text-[11px] font-black bg-[#dcfce7] text-[#15803d] border border-[#9ac29d] px-3 py-1 rounded-full">
                      <span className="w-2 h-2 rounded-full bg-[#266b31] animate-ping" />
                      <Lock className="w-3 h-3" />
                      <span>En vivo • Auditoría Inmutable</span>
                    </span>
                  </div>

                  {/* Filtros por Docente, Curso, Palabra Clave y Solo Alertas */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 pt-2 border-t border-slate-100">
                    <select
                      value={auditTeacherFilter}
                      onChange={(e) => setAuditTeacherFilter(e.target.value)}
                      className="bg-[#FAFAF0] border border-[#C8CDD2] rounded-full px-3.5 py-2 font-bold text-slate-700"
                    >
                      <option value="ALL">Todos los Docentes</option>
                      {auditTeachers.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>

                    <select
                      value={auditCourseFilter}
                      onChange={(e) => setAuditCourseFilter(e.target.value)}
                      className="bg-[#FAFAF0] border border-[#C8CDD2] rounded-full px-3.5 py-2 font-bold text-slate-700"
                    >
                      <option value="ALL">Todos los Cursos</option>
                      {auditCourses.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>

                    <div className="relative">
                      <Search className="w-3.5 h-3.5 absolute left-3.5 top-2.5 text-slate-400" />
                      <input
                        type="text"
                        value={auditKeywordFilter}
                        onChange={(e) => setAuditKeywordFilter(e.target.value)}
                        placeholder="Filtrar por palabra clave..."
                        className="w-full pl-9 pr-3 py-2 bg-[#FAFAF0] border border-[#C8CDD2] rounded-full text-xs font-medium focus:ring-1 focus:ring-[#266b31]"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => setAuditOnlyAlerts(!auditOnlyAlerts)}
                      className={`flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-full font-bold border transition-all cursor-pointer ${auditOnlyAlerts
                        ? "bg-[#b91c1c] text-white border-[#b91c1c] shadow-2xs"
                        : "bg-[#fee2e2]/60 text-[#b91c1c] border-red-200 hover:bg-[#fee2e2]"
                        }`}
                    >
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span>
                        {auditOnlyAlerts
                          ? `Solo Alertas (${totalAlertsCount})`
                          : `Filtrar Alertas (${totalAlertsCount})`}
                      </span>
                    </button>
                  </div>

                  {/* Palabras de Alerta Configurables */}
                  <div className="pt-3 border-t border-slate-100 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[10px] font-black text-slate-600 uppercase tracking-wider">
                        Palabras Clave de Alerta Automática (Configurables):
                      </span>
                      <form onSubmit={handleAddAlertKeyword} className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={newAlertWord}
                          onChange={(e) => setNewAlertWord(e.target.value)}
                          placeholder="Agregar palabra..."
                          className="px-3 py-1 bg-[#FAFAF0] border border-[#C8CDD2] rounded-full text-[11px] font-medium w-36"
                        />
                        <button
                          type="submit"
                          className="bg-[#266b31] hover:bg-[#1b4e23] text-white px-3 py-1 rounded-full text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                          <span>Añadir</span>
                        </button>
                      </form>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {alertKeywords.map((kw) => (
                        <span
                          key={kw}
                          className="inline-flex items-center gap-1 bg-[#fee2e2] text-[#b91c1c] border border-red-200 px-2.5 py-0.5 rounded-full text-[11px] font-bold"
                        >
                          <span>{kw}</span>
                          <button
                            type="button"
                            onClick={() => removeAlertKeyword(kw)}
                            className="hover:text-red-900 cursor-pointer"
                            title="Quitar palabra de alerta"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Lista de Mensajes Auditados (SIN botón de borrado) */}
                <div className="space-y-3">
                  {filteredAuditMessages.length === 0 ? (
                    <div className="bg-white rounded-3xl p-8 border border-[#C8CDD2]/70 text-center text-xs text-slate-500">
                      No se encontraron mensajes con los filtros seleccionados.
                    </div>
                  ) : (
                    filteredAuditMessages.map((m) => (
                      <article
                        key={m.id}
                        className={`bg-white rounded-3xl p-4 sm:p-5 border transition-all shadow-2xs ${m.hasAlert ? "border-red-400 bg-red-50/30" : "border-[#C8CDD2]/70"
                          }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-extrabold text-slate-900">{m.senderName}</span>
                            <span className="text-slate-400">➔</span>
                            <span className="font-semibold text-slate-700">{m.recipientName}</span>
                            <span className="text-[10px] bg-[#FAFAF0] border border-[#C8CDD2]/70 text-slate-600 font-mono px-2.5 py-0.5 rounded-full">
                              {m.course}
                            </span>
                            <span className="text-[10px] bg-[#266b31]/10 text-[#266b31] font-bold px-2.5 py-0.5 rounded-full">
                              {m.teacherName}
                            </span>
                          </div>

                          <div className="flex items-center gap-2">
                            {m.hasAlert && (
                              <span className="flex items-center gap-1 bg-[#b91c1c] text-white font-black text-[10px] px-2.5 py-0.5 rounded-full">
                                <AlertTriangle className="w-3 h-3" />
                                <span>ALERTA: {m.alertKeyword}</span>
                              </span>
                            )}
                            <span className="text-[10px] font-semibold text-slate-400">
                              {m.timestamp}
                            </span>
                          </div>
                        </div>

                        <p className="text-xs text-slate-800 mt-2.5 font-medium bg-[#FAFAF0] p-3 rounded-2xl border border-slate-100">
                          &ldquo;{m.text}&rdquo;
                        </p>
                      </article>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* 3. COMUNICADOS INSTITUCIONALES */}
            {adminTab === "comunicados" && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="font-heading text-base font-extrabold text-[#1b4e23] flex items-center gap-2">
                    <Bell className="w-5 h-5 text-[#d6a427]" />
                    <span>Gestión de Comunicados Oficiales</span>
                  </h3>

                  <button
                    onClick={() => setShowNewAnnouncementModal(true)}
                    className="flex items-center gap-1.5 bg-[#266b31] hover:bg-[#1b4e23] text-white font-bold px-4 py-2 rounded-full text-xs shadow-xs transition-all cursor-pointer"
                  >
                    <PlusCircle className="w-4 h-4" />
                    <span>Emitir Nuevo Comunicado</span>
                  </button>
                </div>

                <div className="space-y-3">
                  {announcements.map((ann) => (
                    <article
                      key={ann.id}
                      className="bg-white rounded-3xl p-5 sm:p-6 border border-[#C8CDD2]/70 shadow-2xs flex items-start justify-between gap-4"
                    >
                      <div className="space-y-1.5 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`text-[10px] font-black px-3 py-0.5 rounded-full ${ann.priority === "ALTA"
                              ? "bg-[#fee2e2] text-[#b91c1c]"
                              : ann.priority === "MEDIA"
                                ? "bg-[#fef3c7] text-[#b45309]"
                                : "bg-[#FAFAF0] text-slate-700 border border-[#C8CDD2]"
                              }`}
                          >
                            PRIORIDAD {ann.priority}
                          </span>
                          <span className="text-xs font-semibold text-slate-400">{ann.date}</span>
                          <span className="text-[10px] font-bold text-[#266b31] bg-[#266b31]/10 px-2.5 py-0.5 rounded-full">
                            {ann.targetRole}
                          </span>
                        </div>

                        <h4 className="font-heading text-sm font-extrabold text-slate-900">
                          {ann.title}
                        </h4>
                        <p className="text-xs text-slate-600 leading-relaxed">{ann.content}</p>
                      </div>

                      <button
                        onClick={() => deleteAnnouncement(ann.id)}
                        className="text-slate-400 hover:text-red-600 p-2 rounded-full transition-colors cursor-pointer"
                        title="Eliminar comunicado"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </article>
                  ))}
                </div>
              </div>
            )}

            {/* 4. SUPERVISIÓN DE ENTREVISTAS MEET */}
            {adminTab === "supervision_meet" && (
              <div className="space-y-4">
                <h3 className="font-heading text-base font-extrabold text-[#1b4e23] flex items-center gap-2">
                  <Video className="w-5 h-5 text-[#266b31]" />
                  <span>Registro y Supervisión Central de Entrevistas Meet</span>
                </h3>

                <div className="bg-white rounded-3xl border border-[#C8CDD2]/70 shadow-2xs overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left">
                      <thead>
                        <tr className="bg-[#FAFAF0] text-slate-600 font-bold uppercase text-[10px] border-b border-[#C8CDD2]/70">
                          <th className="p-3.5">Docente</th>
                          <th className="p-3.5">Familia / Estudiante</th>
                          <th className="p-3.5">Curso</th>
                          <th className="p-3.5">Fecha y Hora</th>
                          <th className="p-3.5">Código Sala</th>
                          <th className="p-3.5">Estado</th>
                          <th className="p-3.5 text-right">Acceso</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {interviews.map((m) => (
                          <tr key={m.id} className="hover:bg-[#FAFAF0]/70">
                            <td className="p-3.5 font-bold text-slate-800">{m.teacherName}</td>
                            <td className="p-3.5">
                              <p className="font-semibold text-slate-800">{m.parentName}</p>
                              <p className="text-[10px] text-slate-500">{m.studentName}</p>
                            </td>
                            <td className="p-3.5 text-[#266b31] font-bold">{m.course}</td>
                            <td className="p-3.5 text-slate-500 font-mono">
                              {m.date} {m.time}
                            </td>
                            <td className="p-3.5 font-mono text-[11px] text-[#266b31]">
                              {m.meetCode}
                            </td>
                            <td className="p-3.5">
                              <select
                                value={m.status}
                                onChange={(e) =>
                                  updateMeetStatus(
                                    m.id,
                                    e.target.value as "PROGRAMADA" | "COMPLETADA" | "CANCELADA"
                                  )
                                }
                                className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${m.status === "COMPLETADA"
                                  ? "bg-[#dcfce7] text-[#15803d] border-[#9ac29d]"
                                  : m.status === "CANCELADA"
                                    ? "bg-[#fee2e2] text-[#b91c1c] border-red-200"
                                    : "bg-[#FAFAF0] text-[#1b4e23] border-[#C8CDD2]"
                                  }`}
                              >
                                <option value="PROGRAMADA">PROGRAMADA</option>
                                <option value="COMPLETADA">COMPLETADA</option>
                                <option value="CANCELADA">CANCELADA</option>
                              </select>
                            </td>
                            <td className="p-3.5 text-right">
                              <a
                                href={m.meetLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[#266b31] hover:underline font-bold inline-flex items-center gap-1"
                              >
                                <span>Entrar</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* MODAL PARA SOLICITAR NUEVA CITA MEET (PADRES / ESTUDIANTES) */}
      {showParentMeetModal && (
        <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-[#C8CDD2] space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-heading text-sm font-extrabold text-slate-900 flex items-center gap-2">
                <Video className="w-4 h-4 text-[#266b31]" />
                <span>Solicitar Nueva Entrevista Google Meet</span>
              </h3>
              <button
                onClick={() => setShowParentMeetModal(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={(e) => handleCreateMeet(e, true)} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-600 mb-1">Docente Titular</label>
                <input
                  type="text"
                  value="Lic. Ivan Ezequiel Mancilla Copa"
                  readOnly
                  className="w-full bg-[#FAFAF0] border border-[#C8CDD2] rounded-2xl p-2.5 font-semibold text-slate-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block font-bold text-slate-600 mb-1">Fecha Sugerida</label>
                  <input
                    type="date"
                    value={newMeetDate}
                    onChange={(e) => setNewMeetDate(e.target.value)}
                    className="w-full bg-[#FAFAF0] border border-[#C8CDD2] rounded-2xl p-2.5 font-medium"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-600 mb-1">Hora Sugerida</label>
                  <input
                    type="time"
                    value={newMeetTime}
                    onChange={(e) => setNewMeetTime(e.target.value)}
                    className="w-full bg-[#FAFAF0] border border-[#C8CDD2] rounded-2xl p-2.5 font-medium"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-600 mb-1">
                  Motivo de la Entrevista
                </label>
                <textarea
                  rows={3}
                  value={newMeetReason}
                  onChange={(e) => setNewMeetReason(e.target.value)}
                  placeholder="Indique los temas a conversar con el docente..."
                  className="w-full bg-[#FAFAF0] border border-[#C8CDD2] rounded-2xl p-2.5 font-medium"
                  required
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowParentMeetModal(false)}
                  className="px-4 py-2 bg-[#FAFAF0] border border-[#C8CDD2] rounded-full font-bold text-slate-600 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#266b31] hover:bg-[#1b4e23] text-white rounded-full font-bold shadow-xs cursor-pointer"
                >
                  Confirmar Solicitud Meet
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL PARA EMITIR COMUNICADO (ADMIN) */}
      {showNewAnnouncementModal && (
        <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-[#C8CDD2] space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-heading text-sm font-extrabold text-slate-900">
                Emitir Comunicado Institucional
              </h3>
              <button
                onClick={() => setShowNewAnnouncementModal(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateAnnouncement} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-600 mb-1">
                  Título del Comunicado
                </label>
                <input
                  type="text"
                  value={newAnnTitle}
                  onChange={(e) => setNewAnnTitle(e.target.value)}
                  placeholder="Ej: Suspensión de actividades por feriado"
                  className="w-full bg-[#FAFAF0] border border-[#C8CDD2] rounded-2xl p-2.5 font-medium"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block font-bold text-slate-600 mb-1">Prioridad</label>
                  <select
                    value={newAnnPriority}
                    onChange={(e) =>
                      setNewAnnPriority(e.target.value as "ALTA" | "MEDIA" | "GENERAL")
                    }
                    className="w-full bg-[#FAFAF0] border border-[#C8CDD2] rounded-2xl p-2.5 font-semibold"
                  >
                    <option value="GENERAL">General</option>
                    <option value="MEDIA">Media</option>
                    <option value="ALTA">Alta (Urgente)</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-600 mb-1">Público Objetivo</label>
                  <select
                    value={newAnnTarget}
                    onChange={(e) =>
                      setNewAnnTarget(e.target.value as "TODOS" | "PADRES" | "DOCENTES")
                    }
                    className="w-full bg-[#FAFAF0] border border-[#C8CDD2] rounded-2xl p-2.5 font-semibold"
                  >
                    <option value="TODOS">Todos</option>
                    <option value="PADRES">Padres</option>
                    <option value="DOCENTES">Docentes</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-600 mb-1">Contenido Detallado</label>
                <textarea
                  rows={4}
                  value={newAnnContent}
                  onChange={(e) => setNewAnnContent(e.target.value)}
                  placeholder="Escriba el comunicado..."
                  className="w-full bg-[#FAFAF0] border border-[#C8CDD2] rounded-2xl p-2.5 font-medium"
                  required
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowNewAnnouncementModal(false)}
                  className="px-4 py-2 bg-[#FAFAF0] border border-[#C8CDD2] rounded-full font-bold text-slate-600 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#266b31] hover:bg-[#1b4e23] text-white rounded-full font-bold shadow-xs cursor-pointer"
                >
                  Publicar Ahora
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL BOLETÍN CARTA OFICIAL */}
      {boletinStudent && (
        <BoletinModal student={boletinStudent} onClose={() => setBoletinStudent(null)} />
      )}
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FAFAF0] flex items-center justify-center text-sm font-bold text-[#266b31]">
          Cargando Fielding App...
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}

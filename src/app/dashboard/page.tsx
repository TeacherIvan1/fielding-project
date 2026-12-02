"use client";

import React, { useState, useEffect, useMemo, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Users,
  GraduationCap,
  BookOpen,
  ShieldCheck,
  Building2,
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
  Table2,
  FolderOpen,
  BarChart3,
  ClipboardList,
  Check,
} from "lucide-react";

import {
  useDemoStore,
  SubjectGrade,
  TaskItem,
  SequencingRow,
  INSTITUTIONAL_DRIVE_FOLDER_URL,
} from "@/lib/demoStore";
import { getGradeColorClass, getClasificacionCurricular } from "@/lib/siged";
import BoletinModal, { StudentData } from "@/components/BoletinModal";
import TeacherCurriculumHub, { SequencingMatrix } from "@/components/TeacherCurriculumHub";
import FiliacionManager from "@/components/FiliacionManager";
import FieldingLogo from "@/components/FieldingLogo";

type Role = "parent" | "student" | "teacher" | "staff" | "admin";
type ParentStudentTab = "notas" | "agenda" | "avisos" | "chat" | "meet";
type TeacherTab = "secuencializacion" | "cuadernos" | "curriculum" | "agenda_meet" | "chat";
type StaffTab = "filiacion" | "comunicados" | "chat";
type AdminTab =
  | "centralizador"
  | "avance_docente"
  | "vigilancia"
  | "comunicados"
  | "supervision_meet";
type TrimesterKey = "t1" | "t2" | "t3" | "final";
type AdminViewMode = "ALL" | "SIGED" | "HONOR";
type SubjectFilterMode = "TODAS" | "AL_DIA" | "CON_PENDIENTES" | "INGLES";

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
  staff: {
    name: "Personal Administrativo",
    title: "Secretaría • Filiación y Avisos",
    initials: "PA",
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

function normSubject(s: string): string {
  const clean = s
    .toUpperCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
  if (clean.includes("INGLES") || clean.includes("LENGUA EXTRANJERA")) {
    return "LENGUA EXTRANJERA";
  }
  return clean;
}

function getTasksForSubject(tasks: TaskItem[], course: string, subjectKey: string): TaskItem[] {
  const target = normSubject(subjectKey);
  return tasks.filter(
    (t) => t.course === course && normSubject(t.subject) === target
  );
}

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
    roleParam && ["parent", "student", "teacher", "staff", "admin"].includes(roleParam)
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
    plannedClasses,
    filiacionRecords,
    alertKeywords,
    lastSync,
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
    toggleClassCompleted,
    resetToDefault,
  } = useDemoStore();

  // Pestañas activas por rol
  const [parentTab, setParentTab] = useState<ParentStudentTab>("notas");
  const [teacherTab, setTeacherTab] = useState<TeacherTab>("secuencializacion");
  const [staffTab, setStaffTab] = useState<StaffTab>("filiacion");
  const [adminTab, setAdminTab] = useState<AdminTab>("centralizador");

  // Estados vista Padres / Estudiantes (Sin clasificación SIGED ni Boletín)
  const [selectedTrimester, setSelectedTrimester] = useState<TrimesterKey>("final");
  const [subjectFilterMode, setSubjectFilterMode] = useState<SubjectFilterMode>("TODAS");
  const [expandedSubject, setExpandedSubject] = useState<string | null>(null);
  const [agendaTypeFilter, setAgendaTypeFilter] = useState<"ALL" | "TAREA" | "EXAMEN" | "EVENTO">(
    "ALL"
  );
  const [noticePriorityFilter, setNoticePriorityFilter] = useState<"ALL" | "ALTA" | "PERSONAL">(
    "ALL"
  );
  const [parentChatThread, setParentChatThread] = useState<"TH-ALIAGA-MANCILLA" | "TH-ALIAGA-STAFF">(
    "TH-ALIAGA-MANCILLA"
  );

  // Modal Boletín (Exclusivo Dirección)
  const [boletinStudent, setBoletinStudent] = useState<StudentData | null>(null);

  // Estados Docente
  const [teacherCourseFilter, setTeacherCourseFilter] = useState<string>("ALL");
  const [expandedNotebookKey, setExpandedNotebookKey] = useState<string | null>(
    "1RO-SEC|HISTORIA DE BOLIVIA"
  );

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
  const [staffSelectedThread, setStaffSelectedThread] = useState<string>("TH-ALIAGA-STAFF");
  const [staffReplyInput, setStaffReplyInput] = useState("");

  // Formularios Teacher / Parent Meet
  const [newTaskCourse, setNewTaskCourse] = useState("1RO-SEC");
  const [newTaskSubject, setNewTaskSubject] = useState("HISTORIA DE BOLIVIA");
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskDesc, setNewTaskDesc] = useState("");
  const [newTaskDueDate, setNewTaskDueDate] = useState("2026-12-10");
  const [newTaskType, setNewTaskType] = useState<"TAREA" | "EXAMEN" | "EVENTO">("TAREA");

  const [showParentMeetModal, setShowParentMeetModal] = useState(false);
  const [newMeetParent, setNewMeetParent] = useState("Familia Aliaga Ramos");
  const [newMeetStudent, setNewMeetStudent] = useState("Aliaga Ramos Yusuf Adel");
  const [newMeetCourse, setNewMeetCourse] = useState("1RO-SEC");
  const [newMeetDate, setNewMeetDate] = useState("2026-12-03");
  const [newMeetTime, setNewMeetTime] = useState("16:00");
  const [newMeetReason, setNewMeetReason] = useState(
    "Seguimiento de aprovechamiento académico y plan de reforzamiento"
  );

  // Modal / Form Comunicado (Admin y Staff)
  const [showNewAnnouncementModal, setShowNewAnnouncementModal] = useState(false);
  const [newAnnTitle, setNewAnnTitle] = useState("");
  const [newAnnContent, setNewAnnContent] = useState("");
  const [newAnnPriority, setNewAnnPriority] = useState<"ALTA" | "MEDIA" | "GENERAL">("MEDIA");
  const [newAnnTarget, setNewAnnTarget] = useState<
    "TODOS" | "PADRES" | "ESTUDIANTES" | "DOCENTES"
  >("TODOS");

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

    const isStaffThread = parentChatThread === "TH-ALIAGA-STAFF";
    addMessage({
      threadId: parentChatThread,
      senderRole: currentRole === "parent" ? "parent" : "student",
      senderName: currentRole === "parent" ? "Familia Aliaga Ramos" : "Aliaga Ramos Yusuf Adel",
      recipientName: isStaffThread ? "Personal Administrativo" : "Lic. Ivan Ezequiel Mancilla Copa",
      teacherName: isStaffThread
        ? "Personal Administrativo (Secretaría)"
        : "Lic. Ivan Ezequiel Mancilla Copa",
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

  const handleSendStaffReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!staffReplyInput.trim()) return;

    const threadMap: Record<string, { recipient: string; course: string }> = {
      "TH-ALIAGA-STAFF": { recipient: "Familia Aliaga Ramos", course: "1RO-SEC" },
      "TH-BENAVIDES-STAFF": { recipient: "Familia Benavides Castro", course: "1RO-SEC" },
      "TH-FLORES-STAFF": { recipient: "Familia Flores Vargas", course: "4TO-PRIM" },
    };
    const meta = threadMap[staffSelectedThread] || threadMap["TH-ALIAGA-STAFF"];

    addMessage({
      threadId: staffSelectedThread,
      senderRole: "staff",
      senderName: "Personal Administrativo",
      recipientName: meta.recipient,
      teacherName: "Personal Administrativo (Secretaría)",
      course: meta.course,
      text: staffReplyInput.trim(),
    });

    setStaffReplyInput("");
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

  const handleCreateAnnouncement = (e: React.FormEvent, authorLabel?: string) => {
    e.preventDefault();
    if (!newAnnTitle.trim()) return;

    addAnnouncement({
      title: newAnnTitle.trim(),
      content: newAnnContent.trim(),
      priority: newAnnPriority,
      author:
        authorLabel ||
        (currentRole === "staff"
          ? "Personal Administrativo • Secretaría Fielding"
          : "Dirección General - Ing. José Mariano Pinaya"),
      targetRole: newAnnTarget,
    });

    setNewAnnTitle("");
    setNewAnnContent("");
    setShowNewAnnouncementModal(false);
    showToast("Comunicado oficial publicado en tiempo real para los destinatarios.");
  };

  const handleAddAlertKeyword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAlertWord.trim()) return;
    addAlertKeyword(newAlertWord.trim());
    setNewAlertWord("");
  };

  const handleJumpFromSequencing = (row: SequencingRow) => {
    updatePdcTemplate({
      materia: row.asignatura,
      grado: row.grado,
      mes: row.mes,
      tema: row.unidadTematica,
      contenidos: row.contenidosDetallados,
      nroPdc: `0${row.trimestre.replace("T", "")}/2026`,
    });
    updatePlanTemplate({
      materia: row.asignatura,
      grado: row.grado,
      mes: row.mes,
      tema: row.unidadTematica,
    });
    setTeacherTab("curriculum");
    showToast(`Cargado "${row.unidadTematica}" en el Generador Curricular.`);
  };

  // Estadísticas del estudiante actual + cumplimiento de entregas
  const studentDigestStats = useMemo(() => {
    if (!currentStudent || !currentStudent.grades) {
      return {
        average: 0,
        totalSubjects: 0,
        highSubjects: 0,
        submittedTotal: 0,
        assignedTotal: 0,
        deliveryPct: 100,
      };
    }
    let sum = 0;
    let count = 0;
    let highSubjects = 0;

    Object.values(currentStudent.grades).forEach((g) => {
      const rawVal =
        selectedTrimester === "final" ? Number(g.final) : Number(g[selectedTrimester]?.total);
      if (!isNaN(rawVal) && rawVal > 0) {
        sum += rawVal;
        count++;
        if (rawVal >= 90) highSubjects++;
      }
    });

    const courseTasks = tasks.filter(
      (t) => t.course === currentStudent.course && t.subject !== "INSTITUCIONAL"
    );
    const assignedTotal = courseTasks.length;
    const submittedTotal = courseTasks.filter(
      (t) => Boolean(t.submittedBy?.[currentStudent.id])
    ).length;
    const deliveryPct =
      assignedTotal > 0 ? Math.round((submittedTotal / assignedTotal) * 100) : 100;

    return {
      average: count > 0 ? Math.round(sum / count) : 0,
      totalSubjects: count,
      highSubjects,
      submittedTotal,
      assignedTotal,
      deliveryPct,
    };
  }, [currentStudent, selectedTrimester, tasks]);

  // Materias de Padres/Estudiantes (Sin SIGED, filtradas por cumplimiento o inglés)
  const filteredStudentSubjects = useMemo(() => {
    const entries = Object.entries(currentStudent?.grades || {});
    if (subjectFilterMode === "TODAS") return entries;
    if (subjectFilterMode === "INGLES") {
      return entries.filter(
        ([k]) => k.toUpperCase().includes("LENGUA EXTRANJERA") || k.toUpperCase().includes("INGL")
      );
    }
    return entries.filter(([matKey]) => {
      const subjTasks = getTasksForSubject(tasks, currentStudent.course, matKey);
      const pendingCount = subjTasks.filter(
        (t) => !t.submittedBy?.[currentStudent.id]
      ).length;
      if (subjectFilterMode === "AL_DIA") return pendingCount === 0;
      return pendingCount > 0;
    });
  }, [currentStudent, subjectFilterMode, tasks]);

  // Agenda filtrada
  const filteredCourseTasks = useMemo(() => {
    return tasks.filter(
      (t) =>
        t.course === currentStudent.course &&
        (agendaTypeFilter === "ALL" || t.type === agendaTypeFilter)
    );
  }, [tasks, currentStudent.course, agendaTypeFilter]);

  // Avisos visibles para padres vs estudiantes
  const visibleNotices = useMemo(() => {
    const allowedTarget = currentRole === "student" ? "ESTUDIANTES" : "PADRES";
    return announcements.filter((a) => {
      const roleOk = a.targetRole === "TODOS" || a.targetRole === allowedTarget;
      if (!roleOk) return false;
      if (noticePriorityFilter === "ALTA") return a.priority === "ALTA";
      if (noticePriorityFilter === "PERSONAL") return a.targetRole === allowedTarget;
      return true;
    });
  }, [announcements, currentRole, noticePriorityFilter]);

  // Cuadernos filtrados docente
  const filteredTeacherAssignments = useMemo(() => {
    if (teacherCourseFilter === "ALL") return assignments;
    if (teacherCourseFilter === "INGLES") {
      return assignments.filter((a) => a.subject.toUpperCase().includes("INGL"));
    }
    return assignments.filter((a) => a.course === teacherCourseFilter);
  }, [assignments, teacherCourseFilter]);

  // Agregación de Avance Curricular Docente (Por Docente y Por Asignatura/Curso)
  const curriculumProgressSummary = useMemo(() => {
    const byTeacherMap = new Map<
      string,
      { teacher: string; completed: number; total: number; subjects: Set<string> }
    >();
    const byCourseSubjectMap = new Map<
      string,
      {
        key: string;
        teacher: string;
        course: string;
        subject: string;
        completed: number;
        total: number;
        lastDate?: string;
      }
    >();

    plannedClasses.forEach((cls) => {
      // Por docente
      const tEntry = byTeacherMap.get(cls.teacher) || {
        teacher: cls.teacher,
        completed: 0,
        total: 0,
        subjects: new Set<string>(),
      };
      tEntry.total++;
      if (cls.completed) tEntry.completed++;
      tEntry.subjects.add(`${cls.course} ${cls.subject}`);
      byTeacherMap.set(cls.teacher, tEntry);

      // Por asignatura/curso
      const csKey = `${cls.course}|${cls.subject}`;
      const csEntry = byCourseSubjectMap.get(csKey) || {
        key: csKey,
        teacher: cls.teacher,
        course: cls.course,
        subject: cls.subject,
        completed: 0,
        total: 0,
      };
      csEntry.total++;
      if (cls.completed) {
        csEntry.completed++;
        if (cls.completedAt && (!csEntry.lastDate || cls.completedAt > csEntry.lastDate)) {
          csEntry.lastDate = cls.completedAt;
        }
      }
      byCourseSubjectMap.set(csKey, csEntry);
    });

    const byTeacher = Array.from(byTeacherMap.values()).map((t) => ({
      ...t,
      subjectsCount: t.subjects.size,
      pct: t.total > 0 ? Math.round((t.completed / t.total) * 100) : 0,
    }));

    const bySubject = Array.from(byCourseSubjectMap.values()).map((s) => ({
      ...s,
      pct: s.total > 0 ? Math.round((s.completed / s.total) * 100) : 0,
    }));

    const totalClasses = plannedClasses.length;
    const totalCompleted = plannedClasses.filter((c) => c.completed).length;
    const globalPct = totalClasses > 0 ? Math.round((totalCompleted / totalClasses) * 100) : 0;

    return { byTeacher, bySubject, totalClasses, totalCompleted, globalPct };
  }, [plannedClasses]);

  // Centralizador Maestro (Dirección)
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

  const handleOpenFirstBreakdown = () => {
    const firstKey = filteredStudentSubjects[0]?.[0];
    if (firstKey) {
      setExpandedSubject(firstKey);
      const el = document.getElementById("subject-feed-section");
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAF0] text-slate-800 pb-28 md:pb-14 overflow-x-clip flex flex-col justify-between">
      <div>
        {/* ============================================================= */}
        {/* BARRA SUPERIOR EDITORIAL CON CONMUTADOR DE 5 ROLES            */}
        {/* ============================================================= */}
        <header className="no-print sticky top-0 z-40 bg-white/95 border-b border-[#C8CDD2]/60 shadow-2xs backdrop-blur-md">
          <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-1.5 sm:gap-3">
            {/* Logo Oficial Vectorial */}
            <div className="flex items-center gap-2 min-w-0 flex-shrink-0">
              <FieldingLogo variant="emblem" size="md" framed frameShape="circle" className="flex-shrink-0" />
              <div className="hidden lg:block truncate">
                <h1 className="font-heading text-sm font-black text-[#1b4e23] tracking-tight uppercase leading-none">
                  FIELDING APP
                </h1>
                <p className="text-[10px] font-semibold text-slate-500 mt-0.5">
                  Colegio Fielding Bolivia
                </p>
              </div>
            </div>

            {/* CONMUTADOR RÁPIDO DE 5 ROLES DEMO */}
            <div className="flex items-center gap-0.5 sm:gap-1 p-1 bg-[#FAFAF0] border border-[#C8CDD2]/70 rounded-full flex-shrink min-w-0 overflow-x-auto no-scrollbar">
              <span className="text-[10px] font-extrabold text-slate-500 uppercase px-2 hidden xl:inline-block">
                DEMO VIVO
              </span>
              {(
                [
                  { id: "parent", label: "Padre", icon: Users },
                  { id: "student", label: "Estudiante", icon: GraduationCap },
                  { id: "teacher", label: "Docente", icon: BookOpen },
                  { id: "staff", label: "Admin.", icon: Building2 },
                  { id: "admin", label: "Dirección", icon: ShieldCheck },
                ] as const
              ).map((item) => {
                const Icon = item.icon;
                const isActive = currentRole === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleSwitchRole(item.id)}
                    className={`flex items-center gap-1 px-2 sm:px-3 py-1.5 rounded-full text-[11px] sm:text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                      isActive
                        ? "bg-[#266b31] text-white shadow-xs"
                        : "text-slate-600 hover:text-slate-900 hover:bg-white"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 flex-shrink-0" />
                    <span className="hidden sm:inline">{item.label}</span>
                  </button>
                );
              })}
            </div>

            {/* INDICADOR DE LATENCIA, USUARIO ACTIVO & ACCIONES */}
            <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
              <div className="hidden xl:flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#9ac29d]/25 border border-[#9ac29d]/60 text-[#1b4e23] text-[11px] font-bold">
                <span className="w-2 h-2 rounded-full bg-[#266b31] animate-pulse" />
                <span>Tiempo real • &lt;45ms</span>
              </div>

              <div className="hidden md:flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full bg-[#FAFAF0] border border-[#C8CDD2]/70">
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
          {/* VISTA 1 & 2: PADRE DE FAMILIA / ESTUDIANTE (SIN SIGED NI PDF) */}
          {/* ============================================================= */}
          {(currentRole === "parent" || currentRole === "student") && (
            <div className="space-y-6">
              {/* TARJETA DESTACADA "RESUMEN ACADÉMICO" (Sin botones de Boletín ni etiquetas SIGED) */}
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
                        {currentStudent.course} • Inglés {currentStudent.english_level}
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
                        {studentDigestStats.highSubjects} de {studentDigestStats.totalSubjects} asignaturas en rango destacado (≥90 pts) • Cumplimiento de tareas:{" "}
                        <strong className="text-[#d6a427]">
                          {studentDigestStats.submittedTotal}/{studentDigestStats.assignedTotal} ({studentDigestStats.deliveryPct}%)
                        </strong>
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setParentTab("notas");
                          handleOpenFirstBreakdown();
                        }}
                        className="inline-flex items-center gap-2 bg-white text-[#1b4e23] hover:bg-[#FAFAF0] font-bold px-4 py-2 rounded-full text-xs shadow-sm transition-all cursor-pointer"
                      >
                        <Layers className="w-3.5 h-3.5 text-[#266b31]" />
                        <span>Ver Desglose 4 Dimensiones</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setParentTab("chat")}
                        className="inline-flex items-center gap-2 bg-[#d6a427] hover:bg-[#c29320] text-[#1b4e23] font-black px-4 py-2 rounded-full text-xs shadow-sm transition-all cursor-pointer"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>Chat Escolar</span>
                      </button>
                    </div>
                  </div>

                  {/* Bloque Promedio + Cumplimiento */}
                  <div className="bg-white text-slate-900 rounded-2xl p-4 sm:p-5 w-full lg:w-auto sm:min-w-[240px] shadow-md border border-[#d6a427]/40 flex flex-wrap sm:flex-col items-center sm:items-start justify-between gap-3">
                    <div>
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 block">
                        {selectedTrimester === "final"
                          ? "Promedio General"
                          : `Promedio ${selectedTrimester.toUpperCase()}`}
                      </span>
                      <div className="flex items-baseline gap-1.5 mt-0.5">
                        <span className="font-heading text-3xl sm:text-4xl font-black tabular-nums text-[#1b4e23]">
                          {studentDigestStats.average}
                        </span>
                        <span className="text-xs font-bold text-slate-400">/ 100</span>
                      </div>
                    </div>

                    <div className="flex flex-col items-end sm:items-start gap-1 min-w-0 sm:w-full">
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

              {/* SECCIÓN 1: ASIGNATURAS Y ENTREGAS (Lista directa SIN SIGED) */}
              {parentTab === "notas" && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="font-heading text-lg font-extrabold text-[#1b4e23]">
                        Mis Asignaturas y Cumplimiento
                      </h3>
                      <p className="text-xs text-slate-500">
                        Consulta tus notas por trimestre, desglose 4D y estado de tareas entregadas o pendientes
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
                          className={`px-4 py-1.5 rounded-full transition-all cursor-pointer ${
                            selectedTrimester === t.id
                              ? "bg-[#266b31] text-white shadow-xs"
                              : "text-slate-600 hover:text-slate-900 hover:bg-[#FAFAF0]"
                          }`}
                        >
                          {t.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Chips simples de Asignaturas / Cumplimiento (SIN SIGED) */}
                  <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                    {(
                      [
                        { id: "TODAS", label: "Todas las Asignaturas" },
                        { id: "AL_DIA", label: "Entregas al Día" },
                        { id: "CON_PENDIENTES", label: "Con Pendientes" },
                        { id: "INGLES", label: `Inglés (${currentStudent.english_level})` },
                      ] as const
                    ).map((chip) => (
                      <button
                        key={chip.id}
                        type="button"
                        onClick={() => setSubjectFilterMode(chip.id)}
                        className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all cursor-pointer border ${
                          subjectFilterMode === chip.id
                            ? "bg-[#266b31] text-white border-[#266b31] shadow-2xs"
                            : "bg-white text-slate-600 border-[#C8CDD2]/70 hover:bg-[#FAFAF0]"
                        }`}
                      >
                        {chip.label}
                      </button>
                    ))}
                  </div>

                  {/* FEED DIRECTO DE ASIGNATURAS */}
                  <div id="subject-feed-section" className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {filteredStudentSubjects.map(([matKey, g]) => {
                      const isExpanded = expandedSubject === matKey;
                      const dim =
                        selectedTrimester === "final"
                          ? computeSubjectFinalDimensions(g)
                          : g[selectedTrimester];

                      const subjTasks = getTasksForSubject(tasks, currentStudent.course, matKey);
                      const deliveredTasks = subjTasks.filter(
                        (t) => Boolean(t.submittedBy?.[currentStudent.id])
                      );
                      const pendingTasks = subjTasks.filter(
                        (t) => !t.submittedBy?.[currentStudent.id]
                      );
                      const totalAssigned = subjTasks.length;
                      const deliveryPct =
                        totalAssigned > 0
                          ? Math.round((deliveredTasks.length / totalAssigned) * 100)
                          : 100;

                      const isApproved =
                        dim.total !== "-" && !isNaN(Number(dim.total)) && Number(dim.total) >= 51;

                      return (
                        <article
                          key={matKey}
                          className={`bg-white rounded-3xl border transition-all overflow-hidden ${
                            isExpanded
                              ? "border-[#266b31] shadow-md"
                              : "border-[#C8CDD2]/70 shadow-2xs hover:border-[#266b31]/50"
                          }`}
                        >
                          <div
                            onClick={() => setExpandedSubject(isExpanded ? null : matKey)}
                            className="p-5 space-y-3.5 cursor-pointer select-none"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div className="min-w-0 space-y-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <h4 className="font-heading font-extrabold text-base text-slate-900">
                                    {matKey === "LENGUA EXTRANJERA"
                                      ? `INGLÉS (${currentStudent.english_level})`
                                      : matKey}
                                  </h4>
                                  <span
                                    className={`text-[10px] font-black px-2.5 py-0.5 rounded-full ${
                                      isApproved
                                        ? "bg-[#dcfce7] text-[#15803d]"
                                        : "bg-[#fee2e2] text-[#b91c1c]"
                                    }`}
                                  >
                                    {isApproved ? "APROBADO" : "REPROBADO"}
                                  </span>
                                </div>
                                <p className="text-xs text-slate-500 truncate">{g.profesor}</p>
                              </div>

                              <div className="flex items-center gap-2.5 flex-shrink-0">
                                <span
                                  className={`font-heading text-xl font-black tabular-nums px-3.5 py-1 rounded-2xl ${getGradeColorClass(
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

                            {/* Resumen rápido 1T / 2T / 3T / Promedio */}
                            <div className="grid grid-cols-4 gap-2 text-center text-[11px]">
                              {[
                                { label: "1T", val: g.t1.total },
                                { label: "2T", val: g.t2.total },
                                { label: "3T", val: g.t3.total },
                                { label: "Prom.", val: g.final },
                              ].map((col) => (
                                <div
                                  key={col.label}
                                  className="bg-[#FAFAF0] rounded-xl py-1.5 px-2 border border-[#C8CDD2]/50"
                                >
                                  <span className="block text-[9px] font-bold text-slate-500">
                                    {col.label}
                                  </span>
                                  <span className="font-heading font-black tabular-nums text-slate-800">
                                    {col.val}
                                  </span>
                                </div>
                              ))}
                            </div>

                            {/* Barra de Progreso de Cumplimiento de Tareas */}
                            <div className="space-y-1.5 pt-1">
                              <div className="flex items-center justify-between text-[11px]">
                                <span className="font-bold text-slate-600">
                                  Cumplimiento de Entregas
                                </span>
                                <span
                                  className={`font-black tabular-nums ${
                                    pendingTasks.length === 0
                                      ? "text-[#15803d]"
                                      : "text-[#b45309]"
                                  }`}
                                >
                                  {totalAssigned > 0
                                    ? `${deliveredTasks.length}/${totalAssigned} (${deliveryPct}%)`
                                    : "Sin pendientes (100%)"}
                                </span>
                              </div>
                              <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                                <div
                                  className={`h-full rounded-full transition-all duration-300 ${
                                    pendingTasks.length === 0
                                      ? "bg-[#266b31]"
                                      : deliveryPct >= 50
                                      ? "bg-[#d6a427]"
                                      : "bg-red-500"
                                  }`}
                                  style={{ width: `${deliveryPct}%` }}
                                />
                              </div>
                            </div>
                          </div>

                          {/* DESGLOSE EXPANDIBLE: 4 DIMENSIONES + ENTREGADOS / PENDIENTES */}
                          {isExpanded && (
                            <div className="px-5 pb-5 pt-3 border-t border-slate-100 bg-[#FAFAF0]/70 space-y-4">
                              <div>
                                <span className="text-[10px] font-extrabold text-[#1b4e23] uppercase tracking-wider block mb-2">
                                  Desglose 4 Dimensiones ({selectedTrimester.toUpperCase()} • Sobre 100 pts)
                                </span>

                                <div className="grid grid-cols-4 gap-2 text-center text-xs">
                                  {[
                                    { label: "SER", max: 10, val: dim.ser, bar: "bg-[#266b31]" },
                                    { label: "SABER", max: 45, val: dim.saber, bar: "bg-[#1b4e23]" },
                                    { label: "HACER", max: 40, val: dim.hacer, bar: "bg-[#d6a427]" },
                                    { label: "AUTO", max: 5, val: dim.auto, bar: "bg-[#9ac29d]" },
                                  ].map((d) => (
                                    <div
                                      key={d.label}
                                      className="bg-white p-2.5 rounded-2xl border border-[#C8CDD2]/60 space-y-1"
                                    >
                                      <span className="block text-[9px] font-extrabold text-slate-500">
                                        {d.label} ({d.max})
                                      </span>
                                      <span className="font-heading text-base font-black tabular-nums text-slate-900">
                                        {d.val}
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              </div>

                              {/* Listado Separado: Entregados vs Pendientes */}
                              <div className="space-y-3 pt-1">
                                <div>
                                  <span className="text-[10px] font-black text-[#15803d] uppercase tracking-wider flex items-center gap-1.5 mb-1.5">
                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                    <span>Entregados / Presentados ({deliveredTasks.length})</span>
                                  </span>
                                  {deliveredTasks.length === 0 ? (
                                    <p className="text-[11px] text-slate-500 bg-white p-2.5 rounded-xl border border-[#C8CDD2]/60">
                                      Aún no hay entregas registradas en esta asignatura.
                                    </p>
                                  ) : (
                                    <div className="space-y-1.5">
                                      {deliveredTasks.map((t) => (
                                        <div
                                          key={t.id}
                                          className="bg-white p-2.5 rounded-xl border border-[#9ac29d] flex items-center justify-between gap-2 text-[11px]"
                                        >
                                          <div className="flex items-center gap-2 min-w-0">
                                            <CheckCircle2 className="w-4 h-4 text-[#15803d] flex-shrink-0" />
                                            <div className="min-w-0">
                                              <p className="font-bold text-slate-800 truncate">
                                                {t.title}
                                              </p>
                                              <p className="text-[10px] text-[#15803d]">
                                                Presentado: {t.submittedBy[currentStudent.id]?.submittedAt}
                                              </p>
                                            </div>
                                          </div>
                                          {currentRole === "student" && (
                                            <button
                                              type="button"
                                              onClick={() => {
                                                toggleTaskSubmission(t.id, currentStudent.id);
                                                showToast("Estado de entrega actualizado.");
                                              }}
                                              className="text-[10px] font-bold text-slate-500 hover:text-slate-800 underline flex-shrink-0 cursor-pointer"
                                            >
                                              Desmarcar
                                            </button>
                                          )}
                                        </div>
                                      ))}
                                    </div>
                                  )}
                                </div>

                                <div>
                                  <span className="text-[10px] font-black text-[#b45309] uppercase tracking-wider flex items-center gap-1.5 mb-1.5">
                                    <AlertTriangle className="w-3.5 h-3.5 text-[#b45309]" />
                                    <span>Pendientes de Entrega ({pendingTasks.length})</span>
                                  </span>
                                  {pendingTasks.length === 0 ? (
                                    <p className="text-[11px] text-[#15803d] font-semibold bg-[#dcfce7]/50 p-2.5 rounded-xl border border-[#9ac29d]">
                                      ¡Excelente! No tienes tareas pendientes en esta asignatura.
                                    </p>
                                  ) : (
                                    <div className="space-y-1.5">
                                      {pendingTasks.map((t) => (
                                        <div
                                          key={t.id}
                                          className="bg-[#fef3c7]/50 p-2.5 rounded-xl border border-amber-300 flex items-center justify-between gap-2 text-[11px]"
                                        >
                                          <div className="flex items-center gap-2 min-w-0">
                                            <AlertTriangle className="w-4 h-4 text-[#b45309] flex-shrink-0" />
                                            <div className="min-w-0">
                                              <p className="font-bold text-slate-900 truncate">
                                                {t.title}
                                              </p>
                                              <p className="text-[10px] font-bold text-[#b91c1c]">
                                                Fecha límite: {t.dueDate} • {t.type}
                                              </p>
                                            </div>
                                          </div>
                                          {currentRole === "student" && (
                                            <button
                                              type="button"
                                              onClick={() => {
                                                toggleTaskSubmission(
                                                  t.id,
                                                  currentStudent.id,
                                                  "Adjuntado por estudiante"
                                                );
                                                showToast(`¡Entrega registrada para "${t.title}"!`);
                                              }}
                                              className="bg-[#266b31] hover:bg-[#1b4e23] text-white font-bold px-3 py-1 rounded-full text-[10px] flex-shrink-0 cursor-pointer"
                                            >
                                              Marcar Entrega
                                            </button>
                                          )}
                                        </div>
                                      ))}
                                    </div>
                                  )}
                                </div>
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
                        Tareas, evaluaciones y eventos con seguimiento de entrega en vivo
                      </p>
                    </div>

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
                          className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer border ${
                            agendaTypeFilter === chip.id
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
                    {filteredCourseTasks.map((item) => {
                      const isDone = Boolean(item.submittedBy?.[currentStudent.id]);
                      return (
                        <article
                          key={item.id}
                          className="bg-white rounded-3xl p-5 border border-[#C8CDD2]/70 shadow-2xs space-y-3 hover:border-[#266b31]/50 transition-all"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5">
                              <span
                                className={`text-[10px] font-black px-3 py-1 rounded-full ${
                                  item.type === "EXAMEN"
                                    ? "bg-[#fee2e2] text-[#b91c1c]"
                                    : item.type === "EVENTO"
                                    ? "bg-[#d6a427]/20 text-[#1b4e23]"
                                    : "bg-[#9ac29d]/30 text-[#1b4e23]"
                                }`}
                              >
                                {item.type}
                              </span>
                              <span
                                className={`text-[10px] font-black px-2.5 py-1 rounded-full ${
                                  isDone
                                    ? "bg-[#dcfce7] text-[#15803d]"
                                    : "bg-[#fef3c7] text-[#b45309]"
                                }`}
                              >
                                {isDone ? "ENTREGADO" : "PENDIENTE"}
                              </span>
                            </div>
                            <span className="text-xs font-bold text-slate-500 flex items-center gap-1.5">
                              <Clock className="w-3.5 h-3.5 text-[#266b31]" />
                              <span>{item.dueDate}</span>
                            </span>
                          </div>

                          <h4 className="font-heading text-base font-extrabold text-slate-900">
                            {item.title}
                          </h4>
                          <p className="text-xs text-slate-600 leading-relaxed">{item.description}</p>

                          <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                            <span className="font-bold text-[#266b31]">{item.subject}</span>
                            {currentRole === "student" && item.type !== "EVENTO" ? (
                              <button
                                type="button"
                                onClick={() => {
                                  toggleTaskSubmission(item.id, currentStudent.id);
                                  showToast("Estado de entrega actualizado en tu barra de cumplimiento.");
                                }}
                                className={`px-3 py-1 rounded-full font-bold text-[10px] cursor-pointer ${
                                  isDone
                                    ? "bg-slate-100 text-slate-600"
                                    : "bg-[#266b31] text-white"
                                }`}
                              >
                                {isDone ? "Entregado ✓ (Cambiar)" : "Marcar como Entregado"}
                              </button>
                            ) : (
                              <span>{item.teacher}</span>
                            )}
                          </div>
                        </article>
                      );
                    })}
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
                          {
                            id: "PERSONAL",
                            label: currentRole === "student" ? "Para Estudiantes" : "Para Familias",
                          },
                        ] as const
                      ).map((f) => (
                        <button
                          key={f.id}
                          onClick={() => setNoticePriorityFilter(f.id)}
                          className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                            noticePriorityFilter === f.id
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
                    {visibleNotices.map((ann) => (
                      <article
                        key={ann.id}
                        className="bg-white rounded-3xl p-5 sm:p-6 border border-[#C8CDD2]/70 shadow-2xs space-y-2.5"
                      >
                        <div className="flex items-center justify-between">
                          <span
                            className={`text-[10px] font-black px-3 py-1 rounded-full ${
                              ann.priority === "ALTA"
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

              {/* SECCIÓN 4: CHAT DIRECTO (Disponible para Padres y Estudiantes) */}
              {parentTab === "chat" && (
                <div className="bg-white rounded-3xl border border-[#C8CDD2]/70 shadow-sm overflow-hidden flex flex-col h-[560px]">
                  <div className="bg-[#1b4e23] p-4 sm:p-5 text-white space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-white text-[#1b4e23] font-black flex items-center justify-center text-sm">
                          {parentChatThread === "TH-ALIAGA-MANCILLA" ? "IM" : "PA"}
                        </div>
                        <div>
                          <h4 className="font-heading text-sm font-extrabold">
                            {parentChatThread === "TH-ALIAGA-MANCILLA"
                              ? "Lic. Ivan Ezequiel Mancilla Copa"
                              : "Personal Administrativo • Secretaría"}
                          </h4>
                          <p className="text-[11px] text-white/80">
                            {parentChatThread === "TH-ALIAGA-MANCILLA"
                              ? "Docente Titular • Historia e Inglés"
                              : "Consultas de Filiación, Avisos y Trámites"}
                          </p>
                        </div>
                      </div>
                      <span className="text-[10px] font-bold bg-[#d6a427] text-[#1b4e23] px-3 py-1 rounded-full">
                        Canal Directo Auditado
                      </span>
                    </div>

                    {/* Selector de destinatario para Estudiantes y Padres */}
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setParentChatThread("TH-ALIAGA-MANCILLA")}
                        className={`px-3 py-1 rounded-full text-[11px] font-bold cursor-pointer transition-all ${
                          parentChatThread === "TH-ALIAGA-MANCILLA"
                            ? "bg-white text-[#1b4e23]"
                            : "bg-white/15 text-white hover:bg-white/25"
                        }`}
                      >
                        Docente Titular
                      </button>
                      <button
                        type="button"
                        onClick={() => setParentChatThread("TH-ALIAGA-STAFF")}
                        className={`px-3 py-1 rounded-full text-[11px] font-bold cursor-pointer transition-all ${
                          parentChatThread === "TH-ALIAGA-STAFF"
                            ? "bg-white text-[#1b4e23]"
                            : "bg-white/15 text-white hover:bg-white/25"
                        }`}
                      >
                        Secretaría / Administrativo
                      </button>
                    </div>
                  </div>

                  <div className="flex-1 p-4 sm:p-5 overflow-y-auto space-y-3 bg-[#FAFAF0]/70">
                    {messages
                      .filter((m) => m.threadId === parentChatThread)
                      .map((msg) => {
                        const isMe = msg.senderRole === "parent" || msg.senderRole === "student";
                        return (
                          <div
                            key={msg.id}
                            className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}
                          >
                            <div
                              className={`max-w-[85%] rounded-2xl p-3.5 text-xs shadow-2xs leading-relaxed ${
                                isMe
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
                      placeholder={
                        currentRole === "student"
                          ? "Escribe tu consulta estudiantil al docente o secretaría..."
                          : "Escribe tu consulta familiar..."
                      }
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
                              className={`text-[10px] font-black px-3 py-1 rounded-full ${
                                item.status === "PROGRAMADA"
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
                      className={`flex-1 min-w-0 flex flex-col items-center justify-center py-1.5 px-1 rounded-2xl transition-all cursor-pointer ${
                        isActive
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
                      Historia de Bolivia, Historia Universal e Inglés B1-A • Sync: {lastSync}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={INSTITUTIONAL_DRIVE_FOLDER_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 bg-white text-[#1b4e23] hover:bg-[#FAFAF0] font-bold px-4 py-2.5 rounded-full text-xs shadow-sm transition-all"
                  >
                    <FolderOpen className="w-4 h-4 text-[#266b31]" />
                    <span>Abrir Carpeta Pedagógica en Drive</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <button
                    onClick={() => handleDriveSync()}
                    disabled={isSyncingDrive}
                    className="flex items-center gap-2 bg-[#d6a427] hover:bg-[#c19220] text-[#1b4e23] font-black px-4 py-2.5 rounded-full text-xs shadow-sm transition-all active:scale-95 disabled:opacity-50 cursor-pointer"
                  >
                    <RefreshCw className={`w-4 h-4 ${isSyncingDrive ? "animate-spin" : ""}`} />
                    <span>{isSyncingDrive ? "Sincronizando..." : "Sincronizar Drive"}</span>
                  </button>
                </div>
              </section>

              {syncFeedback && (
                <div className="no-print p-3.5 bg-[#dcfce7] border border-[#9ac29d] rounded-2xl text-xs text-[#15803d] font-bold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{syncFeedback}</span>
                </div>
              )}

              {/* Pestañas Editoriales del Docente (Con Cuadro de Secuencialización) */}
              <div className="no-print flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                {(
                  [
                    {
                      id: "secuencializacion",
                      label: "Cuadro de Secuencialización",
                      icon: Table2,
                    },
                    {
                      id: "cuadernos",
                      label: "Cuadernos Pedagógicos (Drive)",
                      icon: FileSpreadsheet,
                    },
                    {
                      id: "curriculum",
                      label: "Generador PDC y Planes",
                      icon: Sparkles,
                    },
                    {
                      id: "agenda_meet",
                      label: "Tareas, Entregas y Meet",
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
                      className={`flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-bold transition-all whitespace-nowrap cursor-pointer border ${
                        isActive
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

              {/* PESTAÑA 1: CUADRO DE SECUENCIALIZACIÓN DE CONTENIDOS */}
              {teacherTab === "secuencializacion" && (
                <SequencingMatrix onGenerateFromRow={handleJumpFromSequencing} />
              )}

              {/* PESTAÑA 2: CUADERNOS DRIVE + AVANCE CURRICULAR POR ASIGNATURA */}
              {teacherTab === "cuadernos" && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2 flex-wrap">
                      {[
                        { id: "ALL", label: "Todos los Cuadernos" },
                        { id: "1RO-SEC", label: "1RO-SEC" },
                        { id: "2DO-SEC", label: "2DO-SEC" },
                        { id: "INGLES", label: "Inglés B1-A" },
                      ].map((f) => (
                        <button
                          key={f.id}
                          onClick={() => setTeacherCourseFilter(f.id)}
                          className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                            teacherCourseFilter === f.id
                              ? "bg-[#1b4e23] text-white border-[#1b4e23]"
                              : "bg-white text-slate-600 border-[#C8CDD2]/70 hover:bg-[#FAFAF0]"
                          }`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>

                    <a
                      href={INSTITUTIONAL_DRIVE_FOLDER_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#266b31] hover:underline"
                    >
                      <FolderOpen className="w-4 h-4" />
                      <span>Carpeta Maestra Google Drive ↗</span>
                    </a>
                  </div>

                  {/* Tarjetas de Cuadernos Drive con Barra de Progreso de Clases */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {filteredTeacherAssignments.map((item, idx) => {
                      const key = `${item.course}|${item.subject}`;
                      const subjectClasses = plannedClasses.filter(
                        (c) =>
                          c.course === item.course &&
                          normSubject(c.subject) === normSubject(item.subject)
                      );
                      const doneCount = subjectClasses.filter((c) => c.completed).length;
                      const totCount = subjectClasses.length;
                      const pct = totCount > 0 ? Math.round((doneCount / totCount) * 100) : 0;

                      return (
                        <article
                          key={idx}
                          className="bg-white rounded-3xl p-5 border border-[#C8CDD2]/70 shadow-2xs flex flex-col justify-between space-y-4 hover:border-[#266b31]/50 transition-all"
                        >
                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] font-black bg-[#266b31]/10 text-[#266b31] px-2.5 py-1 rounded-full">
                                {item.course}
                              </span>
                              <span className="text-[10px] font-bold text-[#15803d] bg-[#dcfce7] px-2.5 py-0.5 rounded-full">
                                Sincronizado
                              </span>
                            </div>
                            <h4 className="font-heading text-sm font-extrabold text-slate-900">
                              {item.subject}
                            </h4>
                            <p className="text-xs text-slate-500">
                              {item.students_count} Estudiantes Inscritos
                            </p>

                            {/* Barra de Avance Curricular */}
                            <div className="pt-1 space-y-1">
                              <div className="flex items-center justify-between text-[11px]">
                                <span className="font-semibold text-slate-500">Avance Curricular</span>
                                <span className="font-black text-[#266b31] tabular-nums">
                                  {doneCount}/{totCount} ({pct}%)
                                </span>
                              </div>
                              <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-[#266b31] rounded-full transition-all duration-300"
                                  style={{ width: `${pct}%` }}
                                />
                              </div>
                            </div>
                          </div>

                          <div className="pt-3 border-t border-slate-100 space-y-2 text-xs">
                            <div className="flex items-center justify-between">
                              <a
                                href={item.drive_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-[11px] font-bold text-[#1b4e23] hover:underline"
                              >
                                <FileSpreadsheet className="w-3.5 h-3.5 text-[#266b31]" />
                                <span>Hoja Drive</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                              <button
                                onClick={() => handleDriveSync(`${item.course} ${item.subject}`)}
                                className="text-[#266b31] hover:text-[#1b4e23] font-bold text-[11px] flex items-center gap-1 cursor-pointer"
                              >
                                <RefreshCw className="w-3 h-3" />
                                <span>Sync</span>
                              </button>
                            </div>

                            <button
                              type="button"
                              onClick={() =>
                                setExpandedNotebookKey(expandedNotebookKey === key ? null : key)
                              }
                              className="w-full py-1.5 rounded-full bg-[#FAFAF0] border border-[#C8CDD2]/70 text-[11px] font-bold text-slate-700 hover:border-[#266b31] cursor-pointer"
                            >
                              {expandedNotebookKey === key
                                ? "Ocultar Clases"
                                : `Marcar Clases (${doneCount}/${totCount})`}
                            </button>
                          </div>
                        </article>
                      );
                    })}
                  </div>

                  {/* Lista interactiva de clases para marcar como Completada */}
                  {expandedNotebookKey && (
                    <div className="bg-white rounded-3xl p-5 sm:p-6 border border-[#266b31]/50 shadow-2xs space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h4 className="font-heading text-sm font-black text-[#1b4e23]">
                          Control de Avance de Clases —{" "}
                          {expandedNotebookKey.replace("|", " • ")}
                        </h4>
                        <span className="text-[11px] font-semibold text-slate-500">
                          Actualiza en vivo el panel de Dirección
                        </span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                        {plannedClasses
                          .filter(
                            (c) =>
                              `${c.course}|${normSubject(c.subject)}` ===
                              `${expandedNotebookKey.split("|")[0]}|${normSubject(
                                expandedNotebookKey.split("|")[1] || ""
                              )}`
                          )
                          .map((cls) => (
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
                                      {cls.completedAt}
                                    </span>
                                  )}
                                </div>
                                <p className="font-bold text-slate-900 truncate mt-1">{cls.title}</p>
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  toggleClassCompleted(cls.id);
                                  showToast("Avance curricular docente actualizado para Dirección.");
                                }}
                                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold flex-shrink-0 cursor-pointer ${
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
                                    <span>Marcar Completada</span>
                                  </>
                                )}
                              </button>
                            </div>
                          ))}
                      </div>
                    </div>
                  )}

                  {/* Tabla de seguimiento (SIN botón de Boletín — exclusivo Dirección) */}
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
                            <th className="p-3 text-right">Entregas (1RO-SEC)</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {students
                            .filter((s) => s.course === "1RO-SEC")
                            .map((s) => {
                              const stuTasks = tasks.filter(
                                (t) => t.course === s.course && t.subject !== "INSTITUCIONAL"
                              );
                              const stuDone = stuTasks.filter(
                                (t) => Boolean(t.submittedBy?.[s.id])
                              ).length;
                              return (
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
                                  <td className="p-3 text-right font-bold text-[#266b31] tabular-nums">
                                    {stuDone} / {stuTasks.length} entregadas
                                  </td>
                                </tr>
                              );
                            })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* PESTAÑA 3: GENERADOR PDC Y PLANES DE CLASE */}
              {teacherTab === "curriculum" && <TeacherCurriculumHub />}

              {/* PESTAÑA 4: TAREAS, ENTREGAS Y GOOGLE MEET */}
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
                              <option value="LENGUA EXTRANJERA">Inglés B1-A</option>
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

                  {/* Control Docente de Entregas (Reflejo inmediato en barra de Estudiante/Padre) */}
                  <div className="bg-white rounded-3xl p-5 sm:p-6 border border-[#C8CDD2]/70 shadow-2xs space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="font-heading text-sm font-black text-[#1b4e23]">
                        Registro Rápido de Entregas — Aliaga Ramos Yusuf Adel (1RO-SEC)
                      </h4>
                      <span className="text-[11px] font-semibold text-slate-500">
                        Los cambios actualizan al instante la barra de cumplimiento del estudiante
                      </span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                      {tasks
                        .filter(
                          (t) =>
                            t.course === "1RO-SEC" &&
                            t.teacher.includes("Mancilla")
                        )
                        .map((t) => {
                          const done = Boolean(t.submittedBy?.["STU-1"]);
                          return (
                            <div
                              key={t.id}
                              className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 text-xs ${
                                done
                                  ? "bg-[#dcfce7]/40 border-[#9ac29d]"
                                  : "bg-[#FAFAF0] border-[#C8CDD2]/70"
                              }`}
                            >
                              <div className="min-w-0">
                                <span className="text-[10px] font-black text-[#266b31]">
                                  {t.subject} • Límite {t.dueDate}
                                </span>
                                <p className="font-bold text-slate-900 truncate">{t.title}</p>
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  toggleTaskSubmission(
                                    t.id,
                                    "STU-1",
                                    "Validado por docente titular"
                                  );
                                  showToast("Estado de entrega del estudiante actualizado.");
                                }}
                                className={`px-3 py-1.5 rounded-full font-bold text-[11px] flex-shrink-0 cursor-pointer ${
                                  done
                                    ? "bg-[#266b31] text-white"
                                    : "bg-white text-slate-700 border border-[#C8CDD2]"
                                }`}
                              >
                                {done ? "Entregada ✓" : "Marcar Entregada"}
                              </button>
                            </div>
                          );
                        })}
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

              {/* PESTAÑA 5: CHAT CON FAMILIAS */}
              {teacherTab === "chat" && (
                <div className="bg-white rounded-3xl border border-[#C8CDD2]/70 shadow-sm overflow-hidden grid grid-cols-1 md:grid-cols-12 h-[540px]">
                  <div className="md:col-span-4 border-r border-[#C8CDD2]/60 p-3 space-y-2 bg-[#FAFAF0]/50 overflow-y-auto">
                    <span className="text-[10px] font-extrabold text-slate-500 uppercase px-2 block">
                      Familias y Estudiantes:
                    </span>

                    {[
                      {
                        id: "TH-ALIAGA-MANCILLA",
                        name: "Familia Aliaga / Yusuf Adel",
                        student: "1RO-SEC • B1-A",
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
                        className={`p-3.5 rounded-2xl cursor-pointer transition-all border ${
                          teacherSelectedThread === conv.id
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
                          ? "Familia Aliaga / Yusuf Adel"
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
                                className={`max-w-[85%] rounded-2xl p-3.5 text-xs leading-relaxed shadow-2xs ${
                                  isTeacher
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
                        placeholder="Escribe tu respuesta..."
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
          {/* VISTA 4: ADMINISTRATIVO (role = staff)                        */}
          {/* ============================================================= */}
          {currentRole === "staff" && (
            <div className="space-y-6">
              {/* Digest Editorial Administrativo */}
              <section className="rounded-3xl bg-gradient-to-r from-[#1b4e23] via-[#266b31] to-[#1b4e23] text-white p-6 sm:p-7 shadow-md flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-full bg-white text-[#1b4e23] flex items-center justify-center font-heading font-black text-lg shadow-sm border-2 border-[#d6a427]">
                    PA
                  </div>
                  <div>
                    <span className="inline-block text-[10px] font-black uppercase tracking-wider bg-[#d6a427] text-[#1b4e23] px-2.5 py-0.5 rounded-full mb-1">
                      Personal Administrativo • Secretaría
                    </span>
                    <h2 className="font-heading text-xl sm:text-2xl font-black text-white">
                      Gestión Administrativa y Filiación
                    </h2>
                    <p className="text-xs text-[#FAFAF0]/85 mt-0.5">
                      {filiacionRecords.length} estudiantes en Filiación Maestra • {announcements.length} comunicados vigentes
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => setStaffTab("filiacion")}
                    className="bg-white/15 hover:bg-white/25 text-white border border-white/25 font-bold px-4 py-2 rounded-full text-xs cursor-pointer"
                  >
                    Registro de Filiación
                  </button>
                  <button
                    onClick={() => setShowNewAnnouncementModal(true)}
                    className="bg-[#d6a427] hover:bg-[#c19220] text-[#1b4e23] font-black px-4 py-2 rounded-full text-xs shadow-sm cursor-pointer"
                  >
                    + Emitir Comunicado
                  </button>
                </div>
              </section>

              {/* Pestañas de Administrativo */}
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                {(
                  [
                    { id: "filiacion", label: "Filiación Estudiantil", icon: ClipboardList },
                    { id: "comunicados", label: "Comunicados Oficiales", icon: Bell },
                    { id: "chat", label: "Chat con Padres de Familia", icon: MessageSquare },
                  ] as const
                ).map((tab) => {
                  const Icon = tab.icon;
                  const isActive = staffTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setStaffTab(tab.id)}
                      className={`flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-bold transition-all whitespace-nowrap cursor-pointer border ${
                        isActive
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

              {staffTab === "filiacion" && <FiliacionManager />}

              {staffTab === "comunicados" && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h3 className="font-heading text-base font-extrabold text-[#1b4e23] flex items-center gap-2">
                      <Bell className="w-5 h-5 text-[#d6a427]" />
                      <span>Emisión de Comunicados Oficiales (Secretaría)</span>
                    </h3>
                    <button
                      onClick={() => setShowNewAnnouncementModal(true)}
                      className="flex items-center gap-1.5 bg-[#266b31] hover:bg-[#1b4e23] text-white font-bold px-4 py-2 rounded-full text-xs shadow-xs cursor-pointer"
                    >
                      <PlusCircle className="w-4 h-4" />
                      <span>Redactar Comunicado</span>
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
                              className={`text-[10px] font-black px-3 py-0.5 rounded-full ${
                                ann.priority === "ALTA"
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
                          <p className="text-[10px] text-slate-400 pt-1">{ann.author}</p>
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

              {staffTab === "chat" && (
                <div className="bg-white rounded-3xl border border-[#C8CDD2]/70 shadow-sm overflow-hidden grid grid-cols-1 md:grid-cols-12 h-[540px]">
                  <div className="md:col-span-4 border-r border-[#C8CDD2]/60 p-3 space-y-2 bg-[#FAFAF0]/50 overflow-y-auto">
                    <span className="text-[10px] font-extrabold text-slate-500 uppercase px-2 block">
                      Consultas Administrativas:
                    </span>
                    {[
                      {
                        id: "TH-ALIAGA-STAFF",
                        name: "Familia Aliaga Ramos",
                        course: "Yusuf Adel (1RO-SEC)",
                        badge: "Filiación",
                      },
                      {
                        id: "TH-BENAVIDES-STAFF",
                        name: "Familia Benavides Castro",
                        course: "Mateo (1RO-SEC)",
                        badge: "Secretaría",
                      },
                      {
                        id: "TH-FLORES-STAFF",
                        name: "Familia Flores Vargas",
                        course: "Sofia (4TO-PRIM)",
                        badge: "Mensualidad",
                      },
                    ].map((conv) => (
                      <div
                        key={conv.id}
                        onClick={() => setStaffSelectedThread(conv.id)}
                        className={`p-3.5 rounded-2xl cursor-pointer transition-all border ${
                          staffSelectedThread === conv.id
                            ? "bg-white border-[#266b31] shadow-2xs"
                            : "bg-transparent border-transparent hover:bg-white"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <h4 className="text-xs font-bold text-slate-900">{conv.name}</h4>
                          <span className="text-[9px] font-bold bg-[#d6a427]/20 text-[#1b4e23] px-2 py-0.5 rounded-full">
                            {conv.badge}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5">{conv.course}</p>
                      </div>
                    ))}
                  </div>

                  <div className="md:col-span-8 flex flex-col h-full">
                    <div className="p-4 bg-[#FAFAF0] border-b border-[#C8CDD2]/60 flex items-center justify-between text-xs font-bold text-slate-700">
                      <span>Canal Secretaría ↔ Familias (Registrado en Auditoría de Dirección)</span>
                      <span className="text-[10px] text-[#266b31]">En vivo</span>
                    </div>

                    <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-[#FAFAF0]/40">
                      {messages
                        .filter((m) => m.threadId === staffSelectedThread)
                        .map((msg) => {
                          const isStaff = msg.senderRole === "staff";
                          return (
                            <div
                              key={msg.id}
                              className={`flex flex-col ${isStaff ? "items-end" : "items-start"}`}
                            >
                              <div
                                className={`max-w-[85%] rounded-2xl p-3.5 text-xs leading-relaxed shadow-2xs ${
                                  isStaff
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
                      {messages.filter((m) => m.threadId === staffSelectedThread).length === 0 && (
                        <div className="h-full flex items-center justify-center text-xs text-slate-400">
                          Sin mensajes aún en este hilo. Envía el primer aviso administrativo abajo.
                        </div>
                      )}
                    </div>

                    <form
                      onSubmit={handleSendStaffReply}
                      className="p-3.5 bg-white border-t border-[#C8CDD2]/60 flex items-center gap-2"
                    >
                      <input
                        type="text"
                        value={staffReplyInput}
                        onChange={(e) => setStaffReplyInput(e.target.value)}
                        placeholder="Responder consulta administrativa a la familia..."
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
          {/* VISTA 5: DIRECCIÓN GENERAL (role = admin)                     */}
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
                      Dirección General • Rectorado SIGED
                    </span>
                    <h2 className="font-heading text-xl sm:text-2xl font-black text-white">
                      Ing. José Mariano Pinaya
                    </h2>
                    <p className="text-xs text-[#FAFAF0]/85 mt-0.5">
                      {students.length} estudiantes • Avance curricular global:{" "}
                      <strong className="text-[#d6a427]">
                        {curriculumProgressSummary.totalCompleted}/
                        {curriculumProgressSummary.totalClasses} clases ({curriculumProgressSummary.globalPct}%)
                      </strong>
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={INSTITUTIONAL_DRIVE_FOLDER_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 bg-white text-[#1b4e23] hover:bg-[#FAFAF0] font-bold px-4 py-2 rounded-full text-xs shadow-sm"
                  >
                    <FolderOpen className="w-4 h-4 text-[#266b31]" />
                    <span>Abrir Carpeta Pedagógica en Drive</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>

                  {totalAlertsCount > 0 && (
                    <button
                      onClick={() => {
                        setAdminTab("vigilancia");
                        setAuditOnlyAlerts(true);
                      }}
                      className="flex items-center gap-1.5 text-xs font-black bg-[#fee2e2] text-[#b91c1c] px-4 py-2 rounded-full shadow-sm cursor-pointer"
                    >
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span>{totalAlertsCount} Alerta(s)</span>
                    </button>
                  )}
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
                      id: "avance_docente",
                      label: `Avance Curricular Docente (${curriculumProgressSummary.globalPct}%)`,
                      icon: BarChart3,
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
                      className={`flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-bold transition-all whitespace-nowrap cursor-pointer border ${
                        isActive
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

              {/* 1. CENTRALIZADOR MAESTRO SIGED + BOLETINES (EXCLUSIVO DIRECCIÓN) */}
              {adminTab === "centralizador" && (
                <div className="space-y-4">
                  <div className="bg-white p-4 sm:p-5 rounded-3xl border border-[#C8CDD2]/70 shadow-2xs flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-2 flex-wrap">
                      <button
                        onClick={() => setAdminViewMode("ALL")}
                        className={`px-3.5 py-2 rounded-full font-bold cursor-pointer transition-all ${
                          adminViewMode === "ALL"
                            ? "bg-[#266b31] text-white shadow-2xs"
                            : "bg-[#FAFAF0] text-slate-600 border border-[#C8CDD2]/70 hover:bg-slate-100"
                        }`}
                      >
                        General
                      </button>
                      <button
                        onClick={() => setAdminViewMode("SIGED")}
                        className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full font-bold cursor-pointer transition-all ${
                          adminViewMode === "SIGED"
                            ? "bg-[#1b4e23] text-white shadow-2xs"
                            : "bg-[#FAFAF0] text-slate-600 border border-[#C8CDD2]/70 hover:bg-slate-100"
                        }`}
                      >
                        <Layers className="w-3.5 h-3.5 text-[#d6a427]" />
                        <span>Vista SIGED (4 Campos)</span>
                      </button>
                      <button
                        onClick={() => setAdminViewMode("HONOR")}
                        className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full font-bold cursor-pointer transition-all ${
                          adminViewMode === "HONOR"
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
                            <th className="p-3.5 text-right">Boletín (Exclusivo Dirección)</th>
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

              {/* 2. AVANCE CURRICULAR DOCENTE EN TIEMPO REAL */}
              {adminTab === "avance_docente" && (
                <div className="space-y-6">
                  <div className="bg-white rounded-3xl p-5 sm:p-6 border border-[#C8CDD2]/70 shadow-2xs flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h3 className="font-heading text-base sm:text-lg font-extrabold text-[#1b4e23] flex items-center gap-2">
                        <BarChart3 className="w-5 h-5 text-[#266b31]" />
                        <span>Avance Curricular Docente en Tiempo Real</span>
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Auditoría instantánea del cumplimiento de clases planificadas frente al Plan Anual Institucional.
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <a
                        href={INSTITUTIONAL_DRIVE_FOLDER_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 bg-[#FAFAF0] border border-[#C8CDD2] text-[#1b4e23] font-bold px-3.5 py-2 rounded-full text-xs hover:border-[#266b31]"
                      >
                        <FolderOpen className="w-4 h-4 text-[#266b31]" />
                        <span>Abrir Carpeta Pedagógica en Drive ↗</span>
                      </a>
                    </div>
                  </div>

                  {/* Progreso Agregado por Docente */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {curriculumProgressSummary.byTeacher.map((t) => (
                      <article
                        key={t.teacher}
                        className="bg-white rounded-3xl p-5 border border-[#C8CDD2]/70 shadow-2xs space-y-3"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <span className="text-[10px] font-black uppercase bg-[#9ac29d]/30 text-[#1b4e23] px-2.5 py-0.5 rounded-full">
                              {t.subjectsCount} Asignatura(s)
                            </span>
                            <h4 className="font-heading text-sm font-extrabold text-slate-900 mt-2">
                              {t.teacher}
                            </h4>
                          </div>
                          <span className="font-heading text-xl font-black tabular-nums text-[#266b31]">
                            {t.pct}%
                          </span>
                        </div>

                        <div className="space-y-1.5">
                          <div className="flex justify-between text-[11px] text-slate-500 font-semibold">
                            <span>Clases completadas</span>
                            <span className="tabular-nums font-bold text-slate-800">
                              {t.completed} / {t.total}
                            </span>
                          </div>
                          <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-[#266b31] rounded-full transition-all duration-300"
                              style={{ width: `${t.pct}%` }}
                            />
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>

                  {/* Detalle por Asignatura y Curso */}
                  <div className="bg-white rounded-3xl p-5 sm:p-6 border border-[#C8CDD2]/70 shadow-2xs space-y-4">
                    <h4 className="font-heading text-sm font-black text-[#1b4e23]">
                      Desglose de Avance por Asignatura y Curso
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                      {curriculumProgressSummary.bySubject.map((item) => (
                        <div
                          key={item.key}
                          className="p-4 rounded-2xl bg-[#FAFAF0]/70 border border-[#C8CDD2]/60 space-y-2 text-xs"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div>
                              <span className="text-[10px] font-black text-[#266b31] bg-white border border-[#9ac29d] px-2.5 py-0.5 rounded-full">
                                {item.course}
                              </span>
                              <h5 className="font-heading font-extrabold text-slate-900 mt-1">
                                {item.subject}
                              </h5>
                              <p className="text-[11px] text-slate-500">{item.teacher}</p>
                            </div>
                            <div className="text-right">
                              <span className="font-heading text-lg font-black tabular-nums text-[#1b4e23]">
                                {item.pct}%
                              </span>
                              <p className="text-[10px] font-bold text-slate-500 tabular-nums">
                                {item.completed} / {item.total} clases
                              </p>
                            </div>
                          </div>

                          <div className="h-2 w-full bg-white rounded-full overflow-hidden border border-[#C8CDD2]/50">
                            <div
                              className={`h-full rounded-full transition-all duration-300 ${
                                item.pct >= 75
                                  ? "bg-[#266b31]"
                                  : item.pct >= 50
                                  ? "bg-[#d6a427]"
                                  : "bg-amber-600"
                              }`}
                              style={{ width: `${item.pct}%` }}
                            />
                          </div>

                          {item.lastDate && (
                            <p className="text-[10px] text-slate-400">
                              Última clase marcada como completada: {item.lastDate}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* 3. PANEL DE VIGILANCIA Y AUDITORÍA DE CHATS */}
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
                          Registro inalterable de todas las conversaciones entre docentes, administrativos, padres y estudiantes.
                        </p>
                      </div>

                      <span className="flex items-center gap-1.5 text-[11px] font-black bg-[#dcfce7] text-[#15803d] border border-[#9ac29d] px-3 py-1 rounded-full">
                        <span className="w-2 h-2 rounded-full bg-[#266b31] animate-ping" />
                        <Lock className="w-3 h-3" />
                        <span>En vivo • Auditoría Inmutable</span>
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 pt-2 border-t border-slate-100">
                      <select
                        value={auditTeacherFilter}
                        onChange={(e) => setAuditTeacherFilter(e.target.value)}
                        className="bg-[#FAFAF0] border border-[#C8CDD2] rounded-full px-3.5 py-2 font-bold text-slate-700"
                      >
                        <option value="ALL">Todos los Docentes / Staff</option>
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
                        className={`flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-full font-bold border transition-all cursor-pointer ${
                          auditOnlyAlerts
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

                  <div className="space-y-3">
                    {filteredAuditMessages.map((m) => (
                      <article
                        key={m.id}
                        className={`bg-white rounded-3xl p-4 sm:p-5 border transition-all shadow-2xs ${
                          m.hasAlert ? "border-red-400 bg-red-50/30" : "border-[#C8CDD2]/70"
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
                    ))}
                  </div>
                </div>
              )}

              {/* 4. COMUNICADOS INSTITUCIONALES */}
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
                              className={`text-[10px] font-black px-3 py-0.5 rounded-full ${
                                ann.priority === "ALTA"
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

              {/* 5. SUPERVISIÓN DE ENTREVISTAS MEET */}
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
                                  className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                                    m.status === "COMPLETADA"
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
      </div>

      {/* PIE DE PÁGINA CON CRONOGRAMA INSTITUCIONAL */}
      <footer className="no-print mt-10 py-4 px-4 text-center text-[11px] text-slate-500 border-t border-[#C8CDD2]/50 bg-white/70">
        <p className="font-bold text-[#1b4e23]">
          Desarrollo: hasta el 15 de enero de 2027 • Implementación oficial: Gestión Académica 2027
        </p>
        <p className="mt-0.5">
          Unidad Educativa Fielding Bolivia • Plataforma Académica Integral • Sucre, Bolivia
        </p>
      </footer>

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

      {/* MODAL PARA EMITIR COMUNICADO (ADMIN Y ADMINISTRATIVO) */}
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

            <form onSubmit={(e) => handleCreateAnnouncement(e)} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-600 mb-1">
                  Título del Comunicado
                </label>
                <input
                  type="text"
                  value={newAnnTitle}
                  onChange={(e) => setNewAnnTitle(e.target.value)}
                  placeholder="Ej: Actualización de datos de filiación"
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
                      setNewAnnTarget(
                        e.target.value as "TODOS" | "PADRES" | "ESTUDIANTES" | "DOCENTES"
                      )
                    }
                    className="w-full bg-[#FAFAF0] border border-[#C8CDD2] rounded-2xl p-2.5 font-semibold"
                  >
                    <option value="TODOS">Todos</option>
                    <option value="PADRES">Padres</option>
                    <option value="ESTUDIANTES">Estudiantes</option>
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

      {/* MODAL BOLETÍN CARTA OFICIAL (EXCLUSIVO DIRECCIÓN) */}
      {currentRole === "admin" && boletinStudent && (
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

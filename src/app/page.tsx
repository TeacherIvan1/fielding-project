"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Users,
  GraduationCap,
  BookOpen,
  ShieldCheck,
  Building2,
  Lock,
  User,
  ArrowRight,
  Eye,
  EyeOff,
  AlertCircle,
  KeyRound,
  CheckCircle2,
  Zap,
  ChevronRight,
} from "lucide-react";
import FieldingLogo from "@/components/FieldingLogo";

type Role = "PARENT" | "STUDENT" | "TEACHER" | "STAFF" | "ADMIN";

interface DemoAccount {
  role: "admin" | "staff" | "teacher" | "parent" | "student";
  roleType: Role;
  label: string;
  sublabel: string;
  username: string;
  password: string;
  name: string;
  badge: string;
  icon: React.ComponentType<{ className?: string }>;
}

const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    role: "admin",
    roleType: "ADMIN",
    label: "Dirección General",
    sublabel: "Matriz SIGED, Boletines, Avance Docente y Auditoría",
    username: "admin_direccion",
    password: "Fielding2026!",
    name: "Ing. José Mariano Pinaya",
    badge: "Director",
    icon: ShieldCheck,
  },
  {
    role: "staff",
    roleType: "STAFF",
    label: "Personal Administrativo",
    sublabel: "Filiación Estudiantil, Comunicados y Chat con Familias",
    username: "admin_secretaria",
    password: "Fielding2026!",
    name: "Personal Administrativo",
    badge: "ADMINISTRATIVO",
    icon: Building2,
  },
  {
    role: "teacher",
    roleType: "TEACHER",
    label: "Docente Titular",
    sublabel: "Cuadro de Secuencialización, PDC, Drive y Meet",
    username: "prof_ivan.mancilla",
    password: "Fielding2026!",
    name: "Lic. Ivan Ezequiel Mancilla Copa",
    badge: "Historia e Inglés",
    icon: BookOpen,
  },
  {
    role: "parent",
    roleType: "PARENT",
    label: "Padre de Familia",
    sublabel: "Resumen en Vivo, Entregas, Chat y Meet",
    username: "fam_aliaga.ramos",
    password: "Fielding1001",
    name: "Familia Aliaga Ramos",
    badge: "Tutor 1RO-SEC",
    icon: Users,
  },
  {
    role: "student",
    roleType: "STUDENT",
    label: "Estudiante",
    sublabel: "Notas 4D, Entregas, Agenda y Chat Directo",
    username: "est_aliaga.ramos",
    password: "Fielding1001",
    name: "Aliaga Ramos Yusuf Adel",
    badge: "1RO-SEC • B1-A",
    icon: GraduationCap,
  },
];

export default function LoginPage() {
  const router = useRouter();

  const [selectedRole, setSelectedRole] = useState<Role>("PARENT");
  const [username, setUsername] = useState("fam_aliaga.ramos");
  const [password, setPassword] = useState("Fielding1001");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const [showSecurityModal, setShowSecurityModal] = useState(false);
  const [pendingRole, setPendingRole] = useState<string>("parent");
  const [pendingUser, setPendingUser] = useState<string>("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwdError, setPwdError] = useState("");

  const handleRoleTabChange = (role: Role) => {
    setSelectedRole(role);
    setErrorMsg(null);
    const demo = DEMO_ACCOUNTS.find((d) => d.roleType === role);
    if (demo) {
      setUsername(demo.username);
      setPassword(demo.password);
    }
  };

  const executeLogin = (userRole: string, userName: string) => {
    if (typeof window !== "undefined") {
      sessionStorage.setItem(
        "fielding_session",
        JSON.stringify({
          role: userRole,
          username: userName,
          name: DEMO_ACCOUNTS.find((a) => a.username === userName)?.name || userName,
        })
      );
    }
    router.push(`/dashboard?role=${userRole}`);
  };

  const handleDirectDemoLogin = (account: DemoAccount) => {
    setSelectedRole(account.roleType);
    setUsername(account.username);
    setPassword(account.password);
    setErrorMsg(null);
    setIsLoading(true);

    setTimeout(() => {
      setIsLoading(false);
      executeLogin(account.role, account.username);
    }, 260);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!username.trim() || !password.trim()) {
      setErrorMsg("Por favor, ingrese sus credenciales completas.");
      return;
    }

    setIsLoading(true);

    setTimeout(() => {
      setIsLoading(false);
      const roleLower = selectedRole.toLowerCase();

      if (password.startsWith("Fielding") && (roleLower === "parent" || roleLower === "student")) {
        setPendingRole(roleLower);
        setPendingUser(username);
        setShowSecurityModal(true);
      } else {
        executeLogin(roleLower, username);
      }
    }, 350);
  };

  const handleSaveSecurityPassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      setPwdError("La nueva contraseña debe tener al menos 6 caracteres.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwdError("Las contraseñas no coinciden.");
      return;
    }
    setShowSecurityModal(false);
    executeLogin(pendingRole, pendingUser);
  };

  return (
    <div className="min-h-screen bg-[#FAFAF0] flex flex-col justify-between text-slate-800">
      {/* Encabezado Editorial Minimalista */}
      <header className="w-full border-b border-[#C8CDD2]/50 bg-white/80 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <FieldingLogo variant="emblem" size="md" framed frameShape="circle" />
            <div>
              <span className="font-heading text-sm font-extrabold text-[#1b4e23] tracking-tight block leading-none">
                FIELDING APP
              </span>
              <span className="text-[11px] font-medium text-slate-500">
                Sucre, Bolivia • Rumbo a Gestión 2027
              </span>
            </div>
          </div>

          <div className="hidden sm:flex items-center gap-2 text-[11px] font-semibold text-[#266b31] bg-[#9ac29d]/25 border border-[#9ac29d]/60 px-3 py-1 rounded-full">
            <span className="w-1.5 h-1.5 rounded-full bg-[#266b31]" />
            <span>5 Perfiles Activos</span>
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-8 sm:px-6 lg:px-8">
        <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* COLUMNA IZQUIERDA: Selector Editorial de 5 Perfiles Demo */}
          <section className="lg:col-span-5 order-2 lg:order-1 bg-white rounded-3xl p-6 sm:p-7 border border-[#C8CDD2]/70 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 mb-4">
                <h2 className="font-heading text-lg font-extrabold text-[#1b4e23] tracking-tight">
                  Acceso Rápido Demo
                </h2>
                <span className="text-[10px] font-bold uppercase tracking-wider bg-[#d6a427]/20 text-[#1b4e23] px-2.5 py-1 rounded-full">
                  5 Perfiles
                </span>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed mb-4">
                Selecciona una ficha institucional para explorar la experiencia en tiempo real y
                alternar entre roles sin reiniciar la sesión.
              </p>

              <div className="space-y-2.5">
                {DEMO_ACCOUNTS.map((account) => {
                  const Icon = account.icon;
                  const isCurrent = username === account.username;

                  return (
                    <button
                      key={account.role}
                      type="button"
                      onClick={() => handleDirectDemoLogin(account)}
                      className={`w-full text-left p-3 rounded-2xl border transition-all duration-200 flex items-center justify-between gap-3 group cursor-pointer ${
                        isCurrent
                          ? "bg-[#FAFAF0] border-[#266b31] ring-1 ring-[#266b31]/30 shadow-xs"
                          : "bg-white border-[#C8CDD2]/70 hover:border-[#266b31]/60 hover:bg-[#FAFAF0]/60"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 transition-colors ${
                            isCurrent
                              ? "bg-[#266b31] text-white"
                              : "bg-[#FAFAF0] text-[#266b31] border border-[#C8CDD2]/70 group-hover:bg-[#266b31] group-hover:text-white"
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>

                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-heading text-xs sm:text-sm font-bold text-slate-900">
                              {account.label}
                            </span>
                            <span className="text-[9px] font-bold bg-[#9ac29d]/30 text-[#1b4e23] px-2 py-0.5 rounded-full">
                              {account.badge}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-500 truncate mt-0.5">
                            {account.name} • <span className="font-mono text-[10px]">{account.username}</span>
                          </p>
                          <p className="text-[10px] text-slate-400 truncate">{account.sublabel}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 text-xs font-bold text-[#266b31] flex-shrink-0">
                        <Zap className="w-3.5 h-3.5 text-[#d6a427]" />
                        <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
              <span>Datos locales sincronizados</span>
              <span className="font-semibold text-[#266b31]">Demo Autónoma</span>
            </div>
          </section>

          {/* COLUMNA DERECHA: Acceso Institucional con Lockup SVG */}
          <section className="lg:col-span-7 order-1 lg:order-2 bg-white rounded-3xl p-6 sm:p-10 border border-[#C8CDD2]/70 shadow-sm flex flex-col justify-center">
            <div className="text-center mb-7">
              <div className="flex justify-center mb-4">
                <FieldingLogo variant="full" size="xl" />
              </div>
              <h1 className="font-heading text-2xl sm:text-3xl font-black text-[#1b4e23] tracking-tight">
                Portal Académico Institucional
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 mt-1.5 max-w-md mx-auto">
                Seguimiento curricular boliviano en tiempo real para familias, estudiantes, docentes,
                administrativos y dirección.
              </p>
            </div>

            {/* Selector Circular/Pill de 5 Perfiles */}
            <div className="mb-6">
              <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2.5 text-center">
                Perfil de Ingreso
              </p>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5 p-1.5 bg-[#FAFAF0] rounded-2xl sm:rounded-full border border-[#C8CDD2]/70">
                {(
                  [
                    { id: "PARENT", label: "Padre", icon: Users },
                    { id: "STUDENT", label: "Estudiante", icon: GraduationCap },
                    { id: "TEACHER", label: "Docente", icon: BookOpen },
                    { id: "STAFF", label: "Admin.", icon: Building2 },
                    { id: "ADMIN", label: "Dirección", icon: ShieldCheck },
                  ] as const
                ).map((item) => {
                  const Icon = item.icon;
                  const isActive = selectedRole === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleRoleTabChange(item.id)}
                      className={`flex items-center justify-center gap-1 py-2 px-2 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
                        isActive
                          ? "bg-[#266b31] text-white shadow-sm"
                          : "text-slate-600 hover:text-slate-900 hover:bg-white"
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 flex-shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {errorMsg && (
              <div className="mb-4 p-3.5 bg-red-50 border border-red-200 rounded-2xl flex items-center gap-2.5 text-xs text-red-700 font-semibold">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Usuario Institucional
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Ej: fam_aliaga.ramos"
                    className="w-full pl-11 pr-4 py-3 bg-[#FAFAF0] border border-[#C8CDD2] rounded-2xl text-sm font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#266b31] focus:bg-white transition-all"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Contraseña</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full pl-11 pr-11 py-3 bg-[#FAFAF0] border border-[#C8CDD2] rounded-2xl text-sm font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#266b31] focus:bg-white transition-all"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                    aria-label="Mostrar u ocultar contraseña"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-[#266b31] hover:bg-[#1b4e23] text-white font-bold py-3.5 px-5 rounded-full text-sm shadow-sm transition-all duration-200 flex items-center justify-center gap-2 active:scale-[0.99] disabled:opacity-50 cursor-pointer"
                >
                  {isLoading ? (
                    <span className="flex items-center gap-2">
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Ingresando...
                    </span>
                  ) : (
                    <>
                      <span>Ingresar a Fielding App</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </form>

            <div className="mt-6 pt-4 border-t border-slate-100 text-center">
              <p className="text-[11px] text-slate-500">
                Soporte técnico institucional:{" "}
                <span className="font-semibold text-[#266b31]">soporte@fielding.edu.bo</span>
              </p>
            </div>
          </section>
        </div>
      </main>

      {/* MODAL OBLIGATORIO DE CAMBIO DE CONTRASEÑA (PRIMER INGRESO) */}
      {showSecurityModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-[#C8CDD2] space-y-5">
            <div className="w-12 h-12 rounded-full bg-[#d6a427]/20 text-[#1b4e23] flex items-center justify-center mx-auto">
              <KeyRound className="w-6 h-6 text-[#d6a427]" />
            </div>

            <div className="text-center">
              <h3 className="font-heading text-lg font-black text-slate-900">
                Actualización de Seguridad
              </h3>
              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                En tu primer ingreso, actualiza tu contraseña provisoria para proteger la información
                académica del estudiante.
              </p>
            </div>

            {pwdError && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-2xl text-xs text-red-700 font-semibold">
                {pwdError}
              </div>
            )}

            <form onSubmit={handleSaveSecurityPassword} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Nueva Contraseña Personal
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Mínimo 6 caracteres"
                  className="w-full px-4 py-2.5 bg-[#FAFAF0] border border-[#C8CDD2] rounded-2xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#266b31]"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Confirmar Nueva Contraseña
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repite tu contraseña"
                  className="w-full px-4 py-2.5 bg-[#FAFAF0] border border-[#C8CDD2] rounded-2xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#266b31]"
                  required
                />
              </div>

              <div className="pt-2 flex flex-col gap-2">
                <button
                  type="submit"
                  className="w-full bg-[#266b31] hover:bg-[#1b4e23] text-white font-bold py-3 px-4 rounded-full text-xs shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Guardar y Continuar al Dashboard</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowSecurityModal(false);
                    executeLogin(pendingRole, pendingUser);
                  }}
                  className="w-full bg-[#FAFAF0] hover:bg-slate-100 text-slate-600 font-bold py-2.5 px-4 rounded-full text-xs border border-[#C8CDD2]/70 transition-colors cursor-pointer"
                >
                  Omitir por ahora (Modo Demo)
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <footer className="py-4 px-4 text-center text-xs text-slate-500 border-t border-[#C8CDD2]/50 bg-white/70 space-y-1">
        <p className="font-semibold text-[#1b4e23]">
          Desarrollo: hasta el 15 de enero de 2027 • Implementación oficial: Gestión Académica 2027
        </p>
        <p>Unidad Educativa Fielding Bolivia • Plataforma Académica • Sucre</p>
      </footer>
    </div>
  );
}

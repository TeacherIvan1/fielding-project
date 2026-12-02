"use client";

import React, { useState, useMemo } from "react";
import {
  Search,
  UserPlus,
  Download,
  Edit3,
  Trash2,
  X,
  ClipboardList,
  CheckCircle2,
} from "lucide-react";
import {
  useDemoStore,
  FILIACION_COURSES,
  FiliacionRecord,
} from "@/lib/demoStore";

function calculateAgeFromDob(dob: string): number {
  const parts = dob.trim().split("/");
  if (parts.length !== 3) return 10;
  const day = parseInt(parts[0], 10);
  const month = parseInt(parts[1], 10);
  const year = parseInt(parts[2], 10);
  if (isNaN(day) || isNaN(month) || isNaN(year) || year < 1995 || year > 2026) return 10;
  const ref = new Date(2026, 11, 1);
  let age = ref.getFullYear() - year;
  if (ref.getMonth() + 1 < month || (ref.getMonth() + 1 === month && ref.getDate() < day)) {
    age--;
  }
  return Math.max(3, age);
}

const EMPTY_FORM: Omit<FiliacionRecord, "id"> = {
  cursoNivel: "1RO SECUNDARIA",
  numero: 1,
  codigoRude: "",
  apellidoPaterno: "",
  apellidoMaterno: "",
  nombres: "",
  fechaNacimiento: "01/01/2014",
  edad: 12,
  sexo: "M",
  numeroCarnet: "",
  expedido: "CH",
  direccionActual: "",
  nombreTutor: "",
  celularTutor: "",
  correoElectronico: "",
  observaciones: "",
};

export default function FiliacionManager() {
  const {
    filiacionRecords,
    addFiliacionRecord,
    updateFiliacionRecord,
    deleteFiliacionRecord,
  } = useDemoStore();

  const [courseFilter, setCourseFilter] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [showModal, setShowModal] = useState<boolean>(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<FiliacionRecord, "id">>(EMPTY_FORM);
  const [toast, setToast] = useState<string | null>(null);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const filteredRecords = useMemo(() => {
    let list = [...filiacionRecords];
    if (courseFilter !== "ALL") {
      list = list.filter((r) => r.cursoNivel === courseFilter);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (r) =>
          r.codigoRude.toLowerCase().includes(q) ||
          r.apellidoPaterno.toLowerCase().includes(q) ||
          r.apellidoMaterno.toLowerCase().includes(q) ||
          r.nombres.toLowerCase().includes(q) ||
          r.numeroCarnet.toLowerCase().includes(q) ||
          r.nombreTutor.toLowerCase().includes(q)
      );
    }
    return list.sort((a, b) => {
      if (a.cursoNivel !== b.cursoNivel) return a.cursoNivel.localeCompare(b.cursoNivel);
      return a.numero - b.numero;
    });
  }, [filiacionRecords, courseFilter, searchQuery]);

  const openNewModal = () => {
    const targetCourse = courseFilter === "ALL" ? "1RO SECUNDARIA" : courseFilter;
    const nextNum =
      filiacionRecords.filter((r) => r.cursoNivel === targetCourse).length + 1;
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      cursoNivel: targetCourse,
      numero: nextNum,
    });
    setShowModal(true);
  };

  const openEditModal = (rec: FiliacionRecord) => {
    setEditingId(rec.id);
    const { id: _id, ...rest } = rec;
    void _id;
    setForm(rest);
    setShowModal(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const normalized: Omit<FiliacionRecord, "id"> = {
      ...form,
      apellidoPaterno: form.apellidoPaterno.toUpperCase().trim(),
      apellidoMaterno: form.apellidoMaterno.toUpperCase().trim(),
      nombres: form.nombres.toUpperCase().trim(),
      expedido: form.expedido.toUpperCase().trim(),
      codigoRude: form.codigoRude.trim(),
    };

    if (editingId) {
      updateFiliacionRecord(editingId, normalized);
      notify("Registro de Filiación actualizado correctamente.");
    } else {
      addFiliacionRecord(normalized);
      notify("Nuevo estudiante registrado en la Filiación Maestra.");
    }
    setShowModal(false);
  };

  const handleExportCsv = () => {
    const headers = [
      "CURSO / NIVEL",
      "N°",
      "CÓDIGO RUDE",
      "APELLIDO PATERNO",
      "APELLIDO MATERNO",
      "NOMBRES",
      "FECHA DE NACIMIENTO",
      "EDAD",
      "SEXO",
      "N° DE CARNET",
      "EXP.",
      "DIRECCIÓN ACTUAL",
      "NOMBRE PADRE DE FAMILIA / TUTOR",
      "CELULAR / TELÉFONO TUTOR",
      "CORREO ELECTRÓNICO",
      "OBSERVACIONES",
    ];

    const escapeCsv = (val: string | number) => {
      const s = String(val ?? "");
      return `"${s.replace(/"/g, '""')}"`;
    };

    const rows = filteredRecords.map((r) =>
      [
        r.cursoNivel,
        r.numero,
        r.codigoRude,
        r.apellidoPaterno,
        r.apellidoMaterno,
        r.nombres,
        r.fechaNacimiento,
        r.edad,
        r.sexo,
        r.numeroCarnet,
        r.expedido,
        r.direccionActual,
        r.nombreTutor,
        r.celularTutor,
        r.correoElectronico,
        r.observaciones,
      ]
        .map(escapeCsv)
        .join(",")
    );

    const csvContent = "\uFEFF" + [headers.map(escapeCsv).join(","), ...rows].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `filiacion_fielding_${
      courseFilter === "ALL" ? "todos" : courseFilter.toLowerCase().replace(/\s+/g, "_")
    }.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    notify(`Exportado CSV con ${filteredRecords.length} registro(s).`);
  };

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-[#C8CDD2]/70 shadow-2xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-heading text-base sm:text-lg font-extrabold text-[#1b4e23] flex items-center gap-2">
              <ClipboardList className="w-5 h-5 text-[#266b31]" />
              <span>Registro Maestro de Filiación Estudiantil</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Base administrativa oficial de Inicial (1ra/2da Sección), Primaria (1ro–6to) y Secundaria (1ro–6to).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExportCsv}
              className="flex items-center gap-1.5 bg-[#FAFAF0] hover:bg-slate-100 text-slate-700 border border-[#C8CDD2] font-bold px-3.5 py-2 rounded-full text-xs cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-[#266b31]" />
              <span>Exportar CSV</span>
            </button>
            <button
              type="button"
              onClick={openNewModal}
              className="flex items-center gap-1.5 bg-[#266b31] hover:bg-[#1b4e23] text-white font-bold px-4 py-2 rounded-full text-xs shadow-xs cursor-pointer"
            >
              <UserPlus className="w-4 h-4 text-[#d6a427]" />
              <span>+ Nuevo Estudiante</span>
            </button>
          </div>
        </div>

        {toast && (
          <div className="p-3 bg-[#dcfce7] border border-[#9ac29d] rounded-2xl text-xs text-[#15803d] font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>{toast}</span>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={courseFilter}
              onChange={(e) => setCourseFilter(e.target.value)}
              className="bg-[#FAFAF0] border border-[#C8CDD2] rounded-full px-3.5 py-2 font-bold text-slate-700"
            >
              <option value="ALL">Todos los Cursos ({filiacionRecords.length})</option>
              {FILIACION_COURSES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <span className="text-[11px] font-semibold text-slate-500 px-2">
              Mostrando {filteredRecords.length} registro(s)
            </span>
          </div>

          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3.5 top-2.5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar por RUDE, apellido, CI o tutor..."
              className="pl-9 pr-4 py-2 bg-[#FAFAF0] border border-[#C8CDD2] rounded-full text-xs font-medium w-64 focus:outline-none focus:ring-2 focus:ring-[#266b31]"
            />
          </div>
        </div>
      </div>

      {/* Tabla Completa con los 16 Campos Exactos */}
      <div className="bg-white rounded-3xl border border-[#C8CDD2]/70 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1450px] text-[11px] text-left border-collapse">
            <thead>
              <tr className="bg-[#1b4e23] text-white font-bold uppercase text-[10px] tracking-wider">
                <th className="p-3">CURSO / NIVEL</th>
                <th className="p-3 text-center">N°</th>
                <th className="p-3">CÓDIGO RUDE</th>
                <th className="p-3">APELLIDO PATERNO</th>
                <th className="p-3">APELLIDO MATERNO</th>
                <th className="p-3">NOMBRES</th>
                <th className="p-3">FECHA NAC.</th>
                <th className="p-3 text-center">EDAD</th>
                <th className="p-3 text-center">SEXO</th>
                <th className="p-3">N° CARNET</th>
                <th className="p-3">EXP.</th>
                <th className="p-3">DIRECCIÓN ACTUAL</th>
                <th className="p-3">PADRE / TUTOR</th>
                <th className="p-3">CELULAR TUTOR</th>
                <th className="p-3">CORREO ELECTRÓNICO</th>
                <th className="p-3">OBSERVACIONES</th>
                <th className="p-3 text-right">ACCIONES</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredRecords.map((r) => (
                <tr key={r.id} className="hover:bg-[#FAFAF0]/70">
                  <td className="p-3 font-bold text-[#266b31] whitespace-nowrap">{r.cursoNivel}</td>
                  <td className="p-3 text-center font-mono font-bold text-slate-500">{r.numero}</td>
                  <td className="p-3 font-mono font-semibold text-slate-700">{r.codigoRude}</td>
                  <td className="p-3 font-extrabold text-slate-900">{r.apellidoPaterno}</td>
                  <td className="p-3 font-extrabold text-slate-900">{r.apellidoMaterno}</td>
                  <td className="p-3 font-bold text-slate-800">{r.nombres}</td>
                  <td className="p-3 font-mono text-slate-600">{r.fechaNacimiento}</td>
                  <td className="p-3 text-center font-bold tabular-nums">{r.edad}</td>
                  <td className="p-3 text-center font-black">{r.sexo}</td>
                  <td className="p-3 font-mono text-slate-700">{r.numeroCarnet}</td>
                  <td className="p-3 font-bold text-slate-600">{r.expedido}</td>
                  <td className="p-3 text-slate-600 max-w-[180px] truncate" title={r.direccionActual}>
                    {r.direccionActual}
                  </td>
                  <td className="p-3 font-semibold text-slate-800 whitespace-nowrap">
                    {r.nombreTutor}
                  </td>
                  <td className="p-3 font-mono text-slate-700">{r.celularTutor}</td>
                  <td className="p-3 text-slate-600">{r.correoElectronico}</td>
                  <td className="p-3 text-slate-500 max-w-[160px] truncate" title={r.observaciones}>
                    {r.observaciones || "-"}
                  </td>
                  <td className="p-3 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => openEditModal(r)}
                      className="p-1.5 text-[#266b31] hover:bg-[#266b31]/10 rounded-lg cursor-pointer mr-1"
                      title="Editar registro"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        deleteFiliacionRecord(r.id);
                        notify("Registro eliminado de Filiación.");
                      }}
                      className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                      title="Eliminar registro"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
              {filteredRecords.length === 0 && (
                <tr>
                  <td colSpan={17} className="p-8 text-center text-xs text-slate-500">
                    No se encontraron registros de filiación con los criterios actuales.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Crear / Editar Registro de Filiación */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-3 sm:p-4 overflow-hidden">
          <div className="bg-white rounded-3xl max-w-3xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-[#C8CDD2] overflow-hidden">
            <div className="bg-[#1b4e23] px-6 py-4 text-white flex items-center justify-between flex-shrink-0">
              <h3 className="font-heading text-sm sm:text-base font-extrabold">
                {editingId ? "Editar Ficha de Filiación" : "Nuevo Registro de Filiación Estudiantil"}
              </h3>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="text-white/80 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={handleSave}
              className="p-5 sm:p-6 overflow-y-auto space-y-4 text-xs"
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">CURSO / NIVEL *</label>
                  <select
                    value={form.cursoNivel}
                    onChange={(e) => setForm({ ...form, cursoNivel: e.target.value })}
                    className="w-full bg-[#FAFAF0] border border-[#C8CDD2] rounded-xl p-2.5 font-semibold"
                    required
                  >
                    {FILIACION_COURSES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">N° *</label>
                  <input
                    type="number"
                    min={1}
                    value={form.numero}
                    onChange={(e) => setForm({ ...form, numero: Number(e.target.value) || 1 })}
                    className="w-full bg-[#FAFAF0] border border-[#C8CDD2] rounded-xl p-2.5 font-semibold"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">CÓDIGO RUDE *</label>
                  <input
                    type="text"
                    value={form.codigoRude}
                    onChange={(e) => setForm({ ...form, codigoRude: e.target.value })}
                    placeholder="80730012026..."
                    className="w-full bg-[#FAFAF0] border border-[#C8CDD2] rounded-xl p-2.5 font-mono"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">APELLIDO PATERNO *</label>
                  <input
                    type="text"
                    value={form.apellidoPaterno}
                    onChange={(e) => setForm({ ...form, apellidoPaterno: e.target.value })}
                    className="w-full bg-[#FAFAF0] border border-[#C8CDD2] rounded-xl p-2.5"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">APELLIDO MATERNO *</label>
                  <input
                    type="text"
                    value={form.apellidoMaterno}
                    onChange={(e) => setForm({ ...form, apellidoMaterno: e.target.value })}
                    className="w-full bg-[#FAFAF0] border border-[#C8CDD2] rounded-xl p-2.5"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">NOMBRES *</label>
                  <input
                    type="text"
                    value={form.nombres}
                    onChange={(e) => setForm({ ...form, nombres: e.target.value })}
                    className="w-full bg-[#FAFAF0] border border-[#C8CDD2] rounded-xl p-2.5"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                <div className="col-span-2 sm:col-span-1">
                  <label className="block font-bold text-slate-700 mb-1">
                    FECHA NAC. (DD/MM/AAAA)
                  </label>
                  <input
                    type="text"
                    value={form.fechaNacimiento}
                    onChange={(e) => {
                      const val = e.target.value;
                      setForm({
                        ...form,
                        fechaNacimiento: val,
                        edad: calculateAgeFromDob(val),
                      });
                    }}
                    placeholder="DD/MM/AAAA"
                    className="w-full bg-[#FAFAF0] border border-[#C8CDD2] rounded-xl p-2.5 font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">EDAD</label>
                  <input
                    type="number"
                    min={3}
                    max={25}
                    value={form.edad}
                    onChange={(e) => setForm({ ...form, edad: Number(e.target.value) || 0 })}
                    className="w-full bg-[#FAFAF0] border border-[#C8CDD2] rounded-xl p-2.5 font-bold"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">SEXO</label>
                  <select
                    value={form.sexo}
                    onChange={(e) => setForm({ ...form, sexo: e.target.value as "F" | "M" })}
                    className="w-full bg-[#FAFAF0] border border-[#C8CDD2] rounded-xl p-2.5 font-bold"
                  >
                    <option value="M">M</option>
                    <option value="F">F</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">N° DE CARNET</label>
                  <input
                    type="text"
                    value={form.numeroCarnet}
                    onChange={(e) => setForm({ ...form, numeroCarnet: e.target.value })}
                    className="w-full bg-[#FAFAF0] border border-[#C8CDD2] rounded-xl p-2.5 font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">EXP.</label>
                  <input
                    type="text"
                    value={form.expedido}
                    onChange={(e) => setForm({ ...form, expedido: e.target.value })}
                    placeholder="CH / LP / CB"
                    className="w-full bg-[#FAFAF0] border border-[#C8CDD2] rounded-xl p-2.5 uppercase font-bold"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">DIRECCIÓN ACTUAL *</label>
                <input
                  type="text"
                  value={form.direccionActual}
                  onChange={(e) => setForm({ ...form, direccionActual: e.target.value })}
                  className="w-full bg-[#FAFAF0] border border-[#C8CDD2] rounded-xl p-2.5"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    NOMBRE PADRE / TUTOR *
                  </label>
                  <input
                    type="text"
                    value={form.nombreTutor}
                    onChange={(e) => setForm({ ...form, nombreTutor: e.target.value })}
                    className="w-full bg-[#FAFAF0] border border-[#C8CDD2] rounded-xl p-2.5"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    CELULAR / TELÉFONO TUTOR *
                  </label>
                  <input
                    type="text"
                    value={form.celularTutor}
                    onChange={(e) => setForm({ ...form, celularTutor: e.target.value })}
                    className="w-full bg-[#FAFAF0] border border-[#C8CDD2] rounded-xl p-2.5 font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    CORREO ELECTRÓNICO
                  </label>
                  <input
                    type="email"
                    value={form.correoElectronico}
                    onChange={(e) => setForm({ ...form, correoElectronico: e.target.value })}
                    className="w-full bg-[#FAFAF0] border border-[#C8CDD2] rounded-xl p-2.5"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">OBSERVACIONES</label>
                <textarea
                  rows={2}
                  value={form.observaciones}
                  onChange={(e) => setForm({ ...form, observaciones: e.target.value })}
                  className="w-full bg-[#FAFAF0] border border-[#C8CDD2] rounded-xl p-2.5"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 bg-[#FAFAF0] border border-[#C8CDD2] rounded-full font-bold text-slate-600 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#266b31] hover:bg-[#1b4e23] text-white rounded-full font-bold shadow-xs cursor-pointer"
                >
                  {editingId ? "Guardar Cambios" : "Registrar en Filiación"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

import React, { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  OctagonAlert,
  Plus,
  RefreshCw,
  Search,
  SlidersHorizontal,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { DAMAGE_CATEGORIES, ZONE_GROUPS } from '../data/seedData';
import { DamageReport, User } from '../types';
import { DamageCard } from './DamageCard';

interface DamagesViewProps {
  reports: DamageReport[];
  currentUser: User;
  onOpenNewReport: () => void;
  onViewDetail: (report: DamageReport) => void;
  onAssign: (report: DamageReport) => void;
  onRepair: (report: DamageReport) => void;
  onVerify: (report: DamageReport) => void;
  onNavigateToVerifications: () => void;
}

export const DamagesView: React.FC<DamagesViewProps> = ({
  reports,
  currentUser,
  onOpenNewReport,
  onViewDetail,
  onAssign,
  onRepair,
  onVerify,
  onNavigateToVerifications,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [zoneFilter, setZoneFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  const currentUid = currentUser.uid || currentUser.id;
  // Level 3 Operario sees ONLY reports they created or tasks assigned to them
  const scopedReports =
    currentUser.role === 'operario'
      ? reports.filter(
          (r) =>
            r.reportedByUid === currentUid ||
            r.reportedBy.id === currentUser.id ||
            r.assignedToUid === currentUid ||
            r.assignedTo?.id === currentUser.id
        )
      : reports;

  const filteredReports = scopedReports.filter((r) => {
    if (statusFilter !== 'all' && r.status !== statusFilter) return false;
    if (priorityFilter !== 'all' && r.priority !== priorityFilter) return false;
    if (zoneFilter !== 'all' && r.zone !== zoneFilter) return false;
    if (categoryFilter !== 'all' && r.category !== categoryFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const match =
        r.title.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q) ||
        r.code.toLowerCase().includes(q) ||
        r.zone.toLowerCase().includes(q);
      if (!match) return false;
    }
    return true;
  });

  const pendingCount = scopedReports.filter(
    (r) => r.status === 'reportado'
  ).length;
  const inProgressCount = scopedReports.filter(
    (r) => r.status === 'en_proceso'
  ).length;
  const readyForVerifyCount = scopedReports.filter(
    (r) => r.status === 'reparado'
  ).length;
  const verifiedCount = scopedReports.filter(
    (r) => r.status === 'verificado'
  ).length;

  const activeFilterCount = [
    statusFilter !== 'all',
    priorityFilter !== 'all',
    zoneFilter !== 'all',
    categoryFilter !== 'all',
  ].filter(Boolean).length;

  const resetFilters = () => {
    setSearchQuery('');
    setStatusFilter('all');
    setPriorityFilter('all');
    setZoneFilter('all');
    setCategoryFilter('all');
  };

  const hasActiveFilters = activeFilterCount > 0 || searchQuery.trim() !== '';

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <button
          type="button"
          onClick={() =>
            setStatusFilter(statusFilter === 'reportado' ? 'all' : 'reportado')
          }
          className={`p-3.5 sm:p-4 rounded-2xl border text-left transition-all cursor-pointer ${
            statusFilter === 'reportado'
              ? 'bg-slate-900 text-white border-slate-900 ring-2 ring-slate-700'
              : 'bg-white border-slate-200 hover:border-slate-400'
          }`}
        >
          <div className="flex items-center justify-between">
            <span
              className={`text-xs font-semibold ${
                statusFilter === 'reportado'
                  ? 'text-slate-300'
                  : 'text-slate-500'
              }`}
            >
              Pendientes
            </span>
            <Clock
              className={`w-4 h-4 ${
                statusFilter === 'reportado'
                  ? 'text-slate-300'
                  : 'text-slate-400'
              }`}
            />
          </div>
          <div className="text-2xl font-black mt-1.5 font-['Outfit'] tabular-nums">
            {pendingCount}
          </div>
          <p
            className={`text-[11px] sm:text-xs mt-0.5 ${
              statusFilter === 'reportado'
                ? 'text-slate-300'
                : 'text-slate-500'
            }`}
          >
            Por asignar cuadrilla
          </p>
        </button>

        <button
          type="button"
          onClick={() =>
            setStatusFilter(
              statusFilter === 'en_proceso' ? 'all' : 'en_proceso'
            )
          }
          className={`p-3.5 sm:p-4 rounded-2xl border text-left transition-all cursor-pointer ${
            statusFilter === 'en_proceso'
              ? 'bg-[#213182] text-white border-[#213182] ring-2 ring-[#213182]/40'
              : 'bg-white border-slate-200 hover:border-[#213182]/50'
          }`}
        >
          <div className="flex items-center justify-between">
            <span
              className={`text-xs font-semibold ${
                statusFilter === 'en_proceso'
                  ? 'text-indigo-200'
                  : 'text-[#213182]'
              }`}
            >
              En Reparación
            </span>
            <Wrench
              className={`w-4 h-4 ${
                statusFilter === 'en_proceso'
                  ? 'text-indigo-200'
                  : 'text-[#213182]'
              }`}
            />
          </div>
          <div
            className={`text-2xl font-black mt-1.5 font-['Outfit'] tabular-nums ${
              statusFilter === 'en_proceso' ? 'text-white' : 'text-[#213182]'
            }`}
          >
            {inProgressCount}
          </div>
          <p
            className={`text-[11px] sm:text-xs mt-0.5 ${
              statusFilter === 'en_proceso'
                ? 'text-indigo-200'
                : 'text-slate-500'
            }`}
          >
            Trabajos en ejecución
          </p>
        </button>

        <button
          type="button"
          onClick={() => {
            if (currentUser.role === 'operario') {
              setStatusFilter(
                statusFilter === 'reparado' ? 'all' : 'reparado'
              );
            } else {
              onNavigateToVerifications();
            }
          }}
          className="p-3.5 sm:p-4 rounded-2xl border text-left bg-amber-50/70 border-amber-300 hover:bg-amber-100/70 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-amber-800 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              Por Verificar
            </span>
            {currentUser.role !== 'operario' && (
              <span className="hidden sm:inline text-xs font-bold text-amber-800 group-hover:translate-x-0.5 transition-transform">
                Ver →
              </span>
            )}
          </div>
          <div className="text-2xl font-black mt-1.5 font-['Outfit'] tabular-nums text-amber-950">
            {readyForVerifyCount}
          </div>
          <p className="text-[11px] sm:text-xs text-amber-800 mt-0.5">
            Listos para auditar
          </p>
        </button>

        <button
          type="button"
          onClick={() =>
            setStatusFilter(
              statusFilter === 'verificado' ? 'all' : 'verificado'
            )
          }
          className={`p-3.5 sm:p-4 rounded-2xl border text-left transition-all cursor-pointer ${
            statusFilter === 'verificado'
              ? 'bg-[#46922B] text-white border-[#46922B] ring-2 ring-[#46922B]/40'
              : 'bg-white border-slate-200 hover:border-[#46922B]/50'
          }`}
        >
          <div className="flex items-center justify-between">
            <span
              className={`text-xs font-semibold ${
                statusFilter === 'verificado'
                  ? 'text-green-100'
                  : 'text-[#33701D]'
              }`}
            >
              Verificados
            </span>
            <CheckCircle2
              className={`w-4 h-4 ${
                statusFilter === 'verificado'
                  ? 'text-green-100'
                  : 'text-[#46922B]'
              }`}
            />
          </div>
          <div
            className={`text-2xl font-black mt-1.5 font-['Outfit'] tabular-nums ${
              statusFilter === 'verificado'
                ? 'text-white'
                : 'text-[#33701D]'
            }`}
          >
            {verifiedCount}
          </div>
          <p
            className={`text-[11px] sm:text-xs mt-0.5 ${
              statusFilter === 'verificado'
                ? 'text-green-100'
                : 'text-slate-500'
            }`}
          >
            Aprobados con garantía
          </p>
        </button>
      </div>

      {/* Search & Collapsible Filters on Mobile */}
      <div className="bg-white rounded-2xl p-3.5 sm:p-4 border border-slate-200 shadow-2xs space-y-3">
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Buscar código, zona o título..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full min-h-[42px] text-xs sm:text-sm bg-slate-50 rounded-xl pl-9 pr-3 py-2 border border-slate-300 focus:outline-hidden focus:ring-2 focus:ring-[#213182]"
            />
          </div>

          <button
            type="button"
            onClick={() => setShowMobileFilters((v) => !v)}
            className={`md:hidden inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3 rounded-xl border text-xs font-bold shrink-0 cursor-pointer transition-colors ${
              showMobileFilters || activeFilterCount > 0
                ? 'bg-[#EEF1FA] border-[#213182]/30 text-[#213182]'
                : 'bg-slate-50 border-slate-300 text-slate-700'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>Filtros</span>
            {activeFilterCount > 0 && (
              <span className="tabular-nums font-extrabold">
                ({activeFilterCount})
              </span>
            )}
          </button>

          <div className="hidden md:flex items-center gap-2 shrink-0">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-800 font-semibold px-2.5 py-2 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
                title="Limpiar filtros"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Limpiar
              </button>
            )}
            <button
              type="button"
              onClick={onOpenNewReport}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#46922B] hover:bg-[#33701D] text-white text-xs font-extrabold shadow-xs transition-colors cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              Nuevo Reporte de Daño
            </button>
          </div>
        </div>

        <div
          className={`${
            showMobileFilters ? 'grid' : 'hidden md:grid'
          } grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-3 border-t border-slate-100 text-xs`}
        >
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">
              Sector / Zona:
            </label>
            <select
              aria-label="Filtrar por sector o zona agrícola"
              value={zoneFilter}
              onChange={(e) => setZoneFilter(e.target.value)}
              className="w-full min-h-[40px] bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs text-slate-800"
            >
              <option value="all">Todas las Zonas</option>
              {ZONE_GROUPS.map((group) => (
                <optgroup key={group.zoneKey} label={group.zoneLabel}>
                  {group.items.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.optionLabel}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">
              Estado:
            </label>
            <select
              aria-label="Filtrar por estado del reporte"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full min-h-[40px] bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs text-slate-800"
            >
              <option value="all">Todos los Estados</option>
              <option value="reportado">Pendientes (Sin iniciar)</option>
              <option value="en_proceso">En Reparación</option>
              <option value="reparado">Listos para Verificación</option>
              <option value="verificado">Verificados Oficialmente</option>
              <option value="rechazado">Con Observaciones</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">
              Prioridad:
            </label>
            <select
              aria-label="Filtrar por nivel de prioridad"
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="w-full min-h-[40px] bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs text-slate-800"
            >
              <option value="all">Todas las Prioridades</option>
              <option value="alta">Alta</option>
              <option value="media">Media</option>
              <option value="baja">Baja</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">
              Tipo de Daño:
            </label>
            <select
              aria-label="Filtrar por tipo o categoría de daño"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full min-h-[40px] bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs text-slate-800"
            >
              <option value="all">Todas las Categorías</option>
              {DAMAGE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {hasActiveFilters && (
            <div className="md:hidden sm:col-span-2 flex justify-end">
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 text-xs text-slate-600 hover:text-slate-900 font-semibold px-3 py-2 rounded-lg bg-slate-100 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Restablecer filtros
              </button>
            </div>
          )}
        </div>
      </div>

      {filteredReports.length === 0 ? (
        <div className="bg-white rounded-2xl p-10 sm:p-12 text-center border border-slate-200">
          <OctagonAlert className="w-10 h-10 text-slate-300 mx-auto mb-2" />
          <h3 className="text-sm font-bold text-slate-800">
            No se encontraron daños con los filtros seleccionados
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Intenta cambiar los filtros o crear un nuevo reporte de daño
            locativo.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 min-h-[44px] px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl transition-colors cursor-pointer"
          >
            Restablecer Filtros
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {filteredReports.map((report) => (
            <DamageCard
              key={report.id}
              report={report}
              currentUser={currentUser}
              onViewDetail={onViewDetail}
              onAssign={onAssign}
              onRepair={onRepair}
              onVerify={onVerify}
            />
          ))}
        </div>
      )}
    </div>
  );
};

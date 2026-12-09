import React from 'react';
import {
  BarChart3,
  CheckCheck,
  ClipboardList,
  Plus,
} from 'lucide-react';
import { ActiveTab, User } from '../types';

interface NavTabsProps {
  activeTab: ActiveTab;
  currentUser: User;
  onSelectTab: (tab: ActiveTab) => void;
  onOpenNewReport: () => void;
  totalDamageCount: number;
  pendingVerificationsCount: number;
  completedVerificationsCount: number;
}

export const NavTabs: React.FC<NavTabsProps> = ({
  activeTab,
  currentUser,
  onSelectTab,
  onOpenNewReport,
  totalDamageCount,
  pendingVerificationsCount,
  completedVerificationsCount,
}) => {
  const allTabs: Array<{
    id: ActiveTab;
    label: string;
    mobileLabel: string;
    icon: React.ComponentType<{ className?: string }>;
    metaText?: string;
    allowedRoles: User['role'][];
  }> = [
    {
      id: 'danos',
      label:
        currentUser.role === 'operario'
          ? 'Mis Reportes'
          : 'Gestión de Daños Locativos',
      mobileLabel: currentUser.role === 'operario' ? 'Reportes' : 'Daños',
      icon: ClipboardList,
      metaText: `${totalDamageCount}`,
      allowedRoles: ['admin', 'gerente', 'supervisor', 'operario'],
    },
    {
      id: 'verificacion',
      label: 'Demostración y Verificación',
      mobileLabel: 'Verificar',
      icon: CheckCheck,
      metaText:
        pendingVerificationsCount > 0
          ? `${pendingVerificationsCount} pend.`
          : `${completedVerificationsCount} verif.`,
      allowedRoles: ['admin', 'gerente', 'supervisor'],
    },
    {
      id: 'metricas',
      label: 'Métricas y Costos',
      mobileLabel: 'Métricas',
      icon: BarChart3,
      allowedRoles: ['admin', 'gerente', 'supervisor'],
    },
  ];

  const visibleTabs = allTabs.filter((t) =>
    t.allowedRoles.includes(currentUser.role)
  );

  const midIndex = Math.ceil(visibleTabs.length / 2);
  const leftMobileTabs = visibleTabs.slice(0, midIndex);
  const rightMobileTabs = visibleTabs.slice(midIndex);

  return (
    <>
      {/* Desktop Horizontal Top Nav */}
      <div className="no-print hidden md:block bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav
            className="flex space-x-2 overflow-x-auto py-2 no-scrollbar"
            aria-label="Secciones de la aplicación"
          >
            {visibleTabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`tab-${tab.id}`}
                  type="button"
                  onClick={() => onSelectTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-[#213182] text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 ${
                      isActive ? 'text-white' : 'text-slate-500'
                    }`}
                  />
                  <span>{tab.label}</span>
                  {tab.metaText && (
                    <span
                      className={`text-xs font-semibold tabular-nums ${
                        isActive ? 'text-indigo-200' : 'text-slate-500'
                      }`}
                    >
                      ({tab.metaText})
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Mobile Fixed Bottom Thumb-Zone Tab Bar with Reportar CTA */}
      <nav
        aria-label="Navegación móvil"
        className="no-print md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 shadow-[0_-4px_20px_rgba(0,0,0,0.08)]"
      >
        <div
          className="grid items-center h-16 px-1.5 gap-1"
          style={{
            gridTemplateColumns: `repeat(${
              visibleTabs.length + 1
            }, minmax(0, 1fr))`,
          }}
        >
          {leftMobileTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`mobile-tab-${tab.id}`}
                type="button"
                onClick={() => onSelectTab(tab.id)}
                className={`flex flex-col items-center justify-center min-h-[48px] rounded-xl transition-colors cursor-pointer ${
                  isActive
                    ? 'text-[#213182] font-bold'
                    : 'text-slate-500 hover:text-slate-800 font-medium'
                }`}
              >
                <div
                  className={`px-2.5 py-1 rounded-full transition-colors ${
                    isActive ? 'bg-[#EEF1FA]' : ''
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-[11px] leading-tight mt-0.5 truncate max-w-full px-0.5">
                  {tab.mobileLabel}
                </span>
              </button>
            );
          })}

          <button
            id="mobile-btn-reportar"
            type="button"
            onClick={onOpenNewReport}
            className="flex flex-col items-center justify-center min-h-[48px] rounded-2xl bg-[#46922B] hover:bg-[#33701D] active:scale-95 text-white shadow-md transition-all cursor-pointer mx-0.5 py-1"
          >
            <Plus className="w-5 h-5 stroke-[2.75]" />
            <span className="text-[11px] font-bold leading-tight mt-0.5">
              Reportar
            </span>
          </button>

          {rightMobileTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`mobile-tab-${tab.id}`}
                type="button"
                onClick={() => onSelectTab(tab.id)}
                className={`flex flex-col items-center justify-center min-h-[48px] rounded-xl transition-colors cursor-pointer ${
                  isActive
                    ? 'text-[#213182] font-bold'
                    : 'text-slate-500 hover:text-slate-800 font-medium'
                }`}
              >
                <div
                  className={`px-2.5 py-1 rounded-full transition-colors ${
                    isActive ? 'bg-[#EEF1FA]' : ''
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-[11px] leading-tight mt-0.5 truncate max-w-full px-0.5">
                  {tab.mobileLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};

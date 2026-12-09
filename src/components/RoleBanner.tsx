import React from 'react';
import { CheckCircle2, Crown, Info, Shield, Users } from 'lucide-react';
import { User, UserRole } from '../types';

interface RoleBannerProps {
  currentUser: User;
  pendingRepairsCount: number;
  pendingVerificationsCount: number;
  onNavigateToVerifications: () => void;
  onOpenHierarchyModal: () => void;
}

export const RoleBanner: React.FC<RoleBannerProps> = ({
  currentUser,
  pendingVerificationsCount,
  onNavigateToVerifications,
  onOpenHierarchyModal,
}) => {
  if (currentUser.hierarchyLevel > 1) {
    return null;
  }

  const getBannerConfig = (role: UserRole) => {
    switch (role) {
      case 'admin':
        return {
          title: 'Administración General y Reparaciones',
          desc: 'Control total de la plataforma: gestión de reparaciones, auditorías, métricas, costos y administración de cuentas.',
          color: 'border-[#213182]/15 bg-[#EEF1FA]/70 text-slate-950',
          badge: 'Nivel 1 · Cuenta Admin',
          actionText:
            pendingVerificationsCount > 0
              ? `${pendingVerificationsCount} zona(s) por certificar`
              : null,
          icon: <Crown className="w-5 h-5 text-[#213182]" />,
        };
      case 'gerente':
        return {
          title: 'Panel de Gerencia Agrícola',
          desc: 'Mayor accesibilidad: visualización integral de activos, presupuestos e inspección final con sello de conformidad.',
          color: 'border-[#46922B]/20 bg-[#EDF7E8]/70 text-slate-950',
          badge: 'Nivel 1 · Gerencia',
          actionText:
            pendingVerificationsCount > 0
              ? `${pendingVerificationsCount} zona(s) esperan su verificación`
              : null,
          icon: <Shield className="w-5 h-5 text-[#46922B]" />,
        };
      default:
        return null;
    }
  };

  const config = getBannerConfig(currentUser.role);
  if (!config) return null;

  return (
    <div
      className={`no-print border-b ${config.color} py-2.5 sm:py-3 px-3 sm:px-6 lg:px-8 transition-all`}
    >
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <div className="p-1.5 sm:p-2 rounded-lg bg-white shadow-2xs shrink-0">
            {config.icon}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <h2 className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                {config.title}
              </h2>
              <span className="text-[11px] sm:text-xs font-semibold text-slate-600">
                · {config.badge}
              </span>
            </div>
            <p className="hidden sm:block text-xs text-slate-600 mt-0.5">
              {config.desc}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenHierarchyModal}
            className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 shadow-2xs transition-colors whitespace-nowrap cursor-pointer"
          >
            <Users className="w-3.5 h-3.5 text-[#213182]" />
            <span>Cuentas y Perfiles</span>
          </button>

          {config.actionText &&
            (pendingVerificationsCount > 0 && currentUser.hierarchyLevel <= 2 ? (
              <button
                id="btn-banner-verificar"
                type="button"
                onClick={onNavigateToVerifications}
                className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-[#46922B] hover:bg-[#33701D] text-white shadow-2xs transition-colors whitespace-nowrap cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{config.actionText}</span>
              </button>
            ) : (
              <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 bg-white/85 px-3 py-1 rounded-lg border border-slate-200">
                <Info className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                <span>{config.actionText}</span>
              </span>
            ))}
        </div>
      </div>
    </div>
  );
};

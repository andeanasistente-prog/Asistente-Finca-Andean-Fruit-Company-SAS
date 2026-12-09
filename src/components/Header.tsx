import React from 'react';
import {
  Briefcase,
  ChevronDown,
  Cloud,
  Crown,
  HardHat,
  Plus,
  ShieldCheck,
  Users,
} from 'lucide-react';
import {
  COMPANY_LOGO_URL,
  COMPANY_NAME,
  MOCK_USERS,
} from '../data/seedData';
import { AppNotification, User, UserRole } from '../types';
import { NotificationBell } from './NotificationBell';
import { PWAInstallButton } from './PWAInstallButton';

interface HeaderProps {
  currentUser: User;
  isCloudAuthenticated: boolean;
  notifications: AppNotification[];
  onMarkNotificationAsRead: (id: string) => void;
  onMarkAllNotificationsAsRead: () => void;
  onSelectNotificationReport: (reportId: string) => void;
  onSelectUser: (user: User) => void;
  onOpenNewReport: () => void;
  onOpenHierarchyModal: () => void;
  onOpenLoginModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentUser,
  isCloudAuthenticated,
  notifications,
  onMarkNotificationAsRead,
  onMarkAllNotificationsAsRead,
  onSelectNotificationReport,
  onSelectUser,
  onOpenNewReport,
  onOpenHierarchyModal,
  onOpenLoginModal,
}) => {
  const getRoleIcon = (role: UserRole) => {
    switch (role) {
      case 'admin':
        return <Crown className="w-4 h-4 text-[#213182]" />;
      case 'gerente':
        return <Briefcase className="w-4 h-4 text-[#213182]" />;
      case 'supervisor':
        return <ShieldCheck className="w-4 h-4 text-[#46922B]" />;
      case 'operario':
        return <HardHat className="w-4 h-4 text-amber-700" />;
    }
  };

  const getRoleColorClass = (role: UserRole) => {
    switch (role) {
      case 'admin':
      case 'gerente':
        return 'bg-[#EEF1FA] text-[#213182] border-[#213182]/25';
      case 'supervisor':
        return 'bg-[#EDF7E8] text-[#33701D] border-[#46922B]/30';
      case 'operario':
        return 'bg-amber-50 text-amber-900 border-amber-200';
    }
  };

  return (
    <header className="no-print bg-white border-b border-slate-200 sticky top-0 z-30 shadow-xs">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-15 sm:h-18 gap-2 sm:gap-4">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="h-11 w-14 sm:h-13 sm:w-16 rounded-xl bg-white border border-slate-200 flex items-center justify-center shrink-0 overflow-hidden shadow-2xs p-0.5">
              <img
                src={COMPANY_LOGO_URL}
                alt={COMPANY_NAME}
                className="w-full h-full object-contain"
              />
            </div>
            <div className="min-w-0 leading-tight">
              <h1 className="font-extrabold text-[11px] sm:text-base lg:text-lg tracking-tight text-[#213182] font-['Outfit'] leading-tight truncate">
                {COMPANY_NAME}
              </h1>
              <p className="text-[10px] sm:text-xs text-slate-500 font-medium leading-tight">
                Mantenimiento · Gestión Locativa Finca Matriz
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <div className="hidden sm:block">
              <PWAInstallButton compact />
            </div>

            {isCloudAuthenticated && (
              <NotificationBell
                notifications={notifications}
                onMarkAsRead={onMarkNotificationAsRead}
                onMarkAllAsRead={onMarkAllNotificationsAsRead}
                onSelectReport={onSelectNotificationReport}
              />
            )}

            {/* Desktop Reportar button (mobile uses bottom nav bar) */}
            <button
              id="btn-nuevo-reporte"
              type="button"
              onClick={onOpenNewReport}
              className="hidden md:inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl bg-[#46922B] hover:bg-[#33701D] text-white text-sm font-semibold shadow-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>Reportar Daño</span>
            </button>

            <div className="h-6 w-px bg-slate-200 hidden md:block" />

            {/* Mobile compact profile drawer trigger */}
            <button
              type="button"
              onClick={onOpenHierarchyModal}
              aria-label="Cuentas y perfiles"
              className={`md:hidden inline-flex items-center gap-1.5 min-h-[40px] px-2.5 py-1.5 rounded-xl border text-xs font-bold cursor-pointer ${getRoleColorClass(
                currentUser.role
              )}`}
            >
              {getRoleIcon(currentUser.role)}
              <span className="max-w-[76px] truncate">
                {currentUser.roleLabel.split(' ')[0]}
              </span>
              {isCloudAuthenticated && (
                <span
                  className="w-2 h-2 rounded-full bg-[#46922B] shrink-0"
                  title="Conectado a la nube"
                />
              )}
              <ChevronDown className="w-3.5 h-3.5 opacity-70" />
            </button>

            {/* Desktop role / cloud account bar */}
            <div className="hidden md:flex items-center gap-2 bg-slate-100 p-1 rounded-xl border border-slate-200">
              <div className="hidden lg:flex flex-col text-right px-2">
                <span className="text-xs font-semibold text-slate-800 leading-tight">
                  {currentUser.name}
                </span>
                <span className="text-[11px] text-slate-600">
                  Nivel {currentUser.hierarchyLevel} · {currentUser.roleLabel}
                </span>
              </div>

              {isCloudAuthenticated ? (
                <button
                  type="button"
                  onClick={onOpenHierarchyModal}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#EDF7E8] border border-[#46922B]/30 text-[#1F4A11] text-xs font-bold cursor-pointer hover:bg-[#E1F2D9]"
                >
                  <Cloud className="w-3.5 h-3.5 text-[#46922B]" />
                  <span>Nube activa</span>
                </button>
              ) : (
                <>
                  <select
                    id="select-user-role"
                    aria-label="Cambiar usuario o rol de acceso"
                    value={currentUser.id}
                    onChange={(e) => {
                      const found = MOCK_USERS.find(
                        (u) => u.id === e.target.value
                      );
                      if (found) onSelectUser(found);
                    }}
                    className="bg-white text-xs font-medium text-slate-700 border border-slate-300 rounded-lg py-1.5 pl-2 pr-6 focus:ring-2 focus:ring-[#213182] focus:border-[#213182] cursor-pointer shadow-2xs"
                  >
                    {MOCK_USERS.map((u) => (
                      <option key={u.id} value={u.id}>
                        N{u.hierarchyLevel} · {u.name} ({u.roleLabel})
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={onOpenLoginModal}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#213182] hover:bg-[#192563] text-white text-xs font-bold cursor-pointer"
                  >
                    <Cloud className="w-3.5 h-3.5" />
                    <span>Ingresar</span>
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={onOpenHierarchyModal}
                title="Ver estructura de cuentas y permisos"
                className={`p-1.5 rounded-lg border flex items-center justify-center cursor-pointer hover:opacity-85 transition-opacity ${getRoleColorClass(
                  currentUser.role
                )}`}
              >
                <Users className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

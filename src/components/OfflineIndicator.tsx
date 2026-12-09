import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

interface OfflineIndicatorProps {
  queuedCount?: number;
}

export const OfflineIndicator: React.FC<OfflineIndicatorProps> = ({
  queuedCount = 0,
}) => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div className="no-print fixed bottom-20 md:bottom-4 left-3 right-3 sm:right-auto sm:left-4 z-40 flex items-center justify-between sm:justify-start gap-2.5 rounded-xl bg-amber-700 px-3.5 py-2 text-xs font-bold text-white shadow-lg border border-amber-500">
      <span className="inline-flex items-center gap-2">
        <WifiOff className="w-4 h-4 shrink-0" />
        <span>Sin conexión a internet · Modo Campo Offline</span>
      </span>
      {queuedCount > 0 && (
        <span className="px-2 py-0.5 rounded-md bg-black/25 tabular-nums">
          {queuedCount} en cola
        </span>
      )}
    </div>
  );
};

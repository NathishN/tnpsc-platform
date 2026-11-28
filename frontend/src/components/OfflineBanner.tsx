import React, { useEffect, useState } from 'react';
import { WifiOff, RefreshCw, CheckCircle2 } from 'lucide-react';
import { offlineCache } from '../services/offlineCache';

export const OfflineBanner: React.FC = () => {
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [syncedCount, setSyncedCount] = useState<number>(0);
  const [pendingCount, setPendingCount] = useState<number>(
    offlineCache.getPendingSyncs().length
  );

  useEffect(() => {
    const handleOnline = async () => {
      setIsOnline(true);
      const count = await offlineCache.flushPendingSyncs();
      setPendingCount(offlineCache.getPendingSyncs().length);
      if (count > 0) {
        setSyncedCount(count);
        setTimeout(() => setSyncedCount(0), 4000);
      }
    };

    const handleOffline = () => {
      setIsOnline(false);
      setPendingCount(offlineCache.getPendingSyncs().length);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (isOnline && syncedCount === 0) return null;

  if (!isOnline) {
    return (
      <div className="bg-amber-900 text-amber-50 px-4 py-2 text-xs font-semibold flex items-center justify-center gap-2 z-50">
        <WifiOff className="w-4 h-4 text-amber-300 shrink-0" />
        <span>
          Offline Mode: Cached syllabus, current affairs, and revision packs remain accessible.
          {pendingCount > 0 ? ` (${pendingCount} queued to sync)` : ''}
        </span>
      </div>
    );
  }

  return (
    <div className="bg-emerald-700 text-white px-4 py-2 text-xs font-semibold flex items-center justify-center gap-2 z-50">
      <CheckCircle2 className="w-4 h-4 text-emerald-200 shrink-0" />
      <span>Back online — synced {syncedCount} offline revision update(s).</span>
    </div>
  );
};

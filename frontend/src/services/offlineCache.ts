/**
 * Offline Revision & Study Pack Cache (Sprint 8)
 * Persists due revision items and queues offline SM-2 review ratings
 * in localStorage so aspirants can revise without connectivity and sync on reconnect.
 */
import { api } from '../services/api';

const OFFLINE_REVISION_KEY = 'tnpsc_offline_revision_pack_v1';
const PENDING_SYNC_KEY = 'tnpsc_pending_revision_sync_v1';

export interface OfflineRevisionPack {
  savedAt: string;
  items: any[];
}

export interface PendingRevisionSync {
  scheduleId: string;
  rating: number;
  timeSpentSeconds: number;
  queuedAt: string;
}

export const offlineCache = {
  saveRevisionPack(items: any[]): void {
    try {
      const payload: OfflineRevisionPack = {
        savedAt: new Date().toISOString(),
        items,
      };
      localStorage.setItem(OFFLINE_REVISION_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  },

  getRevisionPack(): OfflineRevisionPack | null {
    try {
      const raw = localStorage.getItem(OFFLINE_REVISION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },

  queueRevisionRating(scheduleId: string, rating: number, timeSpentSeconds: number = 60): void {
    try {
      const current = this.getPendingSyncs();
      current.push({
        scheduleId,
        rating,
        timeSpentSeconds,
        queuedAt: new Date().toISOString(),
      });
      localStorage.setItem(PENDING_SYNC_KEY, JSON.stringify(current));
    } catch {
      // Ignore storage quota errors
    }
  },

  getPendingSyncs(): PendingRevisionSync[] {
    try {
      const raw = localStorage.getItem(PENDING_SYNC_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  },

  async flushPendingSyncs(): Promise<number> {
    const queue = this.getPendingSyncs();
    if (queue.length === 0) return 0;

    const remaining: PendingRevisionSync[] = [];
    let synced = 0;

    for (const item of queue) {
      try {
        await api.recordRevision(item.scheduleId, item.rating, item.timeSpentSeconds);
        synced += 1;
      } catch {
        remaining.push(item);
      }
    }

    try {
      localStorage.setItem(PENDING_SYNC_KEY, JSON.stringify(remaining));
    } catch {
      // Ignore
    }
    return synced;
  },
};

import { DamageReport, OfflineQueuedReport } from '../types';

const OFFLINE_QUEUE_KEY = 'afc_offline_queue_v1';
const OFFLINE_DIRTY_KEY = 'afc_offline_session_dirty_v1';

export function getOfflineQueue(): OfflineQueuedReport[] {
  try {
    const raw = localStorage.getItem(OFFLINE_QUEUE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as OfflineQueuedReport[];
    if (!Array.isArray(parsed)) return [];
    return [...parsed].sort(
      (a, b) => new Date(a.queuedAt).getTime() - new Date(b.queuedAt).getTime()
    );
  } catch {
    return [];
  }
}

function saveOfflineQueue(items: OfflineQueuedReport[]): void {
  try {
    localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors
  }
}

export function enqueueOfflineReport(
  report: DamageReport,
  capturedByHint: string
): OfflineQueuedReport {
  const item: OfflineQueuedReport = {
    queueId: `q-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    queuedAt: new Date().toISOString(),
    capturedByHint,
    report,
  };
  const current = getOfflineQueue();
  current.push(item);
  saveOfflineQueue(current);
  markOfflineSessionDirty();
  return item;
}

export function removeFromOfflineQueue(queueId: string): OfflineQueuedReport[] {
  const next = getOfflineQueue().filter((item) => item.queueId !== queueId);
  saveOfflineQueue(next);
  return next;
}

export function clearOfflineQueue(): void {
  saveOfflineQueue([]);
}

export function markOfflineSessionDirty(): void {
  try {
    localStorage.setItem(OFFLINE_DIRTY_KEY, '1');
  } catch {
    // Ignore
  }
}

export function clearOfflineSessionDirty(): void {
  try {
    localStorage.removeItem(OFFLINE_DIRTY_KEY);
  } catch {
    // Ignore
  }
}

export function isOfflineSessionDirty(): boolean {
  try {
    return localStorage.getItem(OFFLINE_DIRTY_KEY) === '1';
  } catch {
    return false;
  }
}

export function detectDuplicateCandidate(
  queuedReport: DamageReport,
  existingCloudReports: DamageReport[]
): DamageReport | null {
  const queuedTime = new Date(queuedReport.reportedAt).getTime();
  const normalizedTitle = queuedReport.title.trim().toLowerCase();
  const titleWords = normalizedTitle
    .split(/\s+/)
    .filter((w) => w.length >= 4);

  for (const existing of existingCloudReports) {
    if (existing.code === queuedReport.code) {
      return existing;
    }
    if (existing.zone !== queuedReport.zone) {
      continue;
    }
    const existingTime = new Date(existing.reportedAt).getTime();
    const diffHours = Math.abs(queuedTime - existingTime) / (1000 * 60 * 60);
    if (diffHours > 24) {
      continue;
    }
    const existingTitle = existing.title.trim().toLowerCase();
    const sameCategory = existing.category === queuedReport.category;
    const similarTitle =
      existingTitle === normalizedTitle ||
      titleWords.some((word) => existingTitle.includes(word));

    if (sameCategory && similarTitle) {
      return existing;
    }
  }
  return null;
}

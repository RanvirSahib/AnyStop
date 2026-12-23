import { SpottedReport } from '../types/transit';
import { INITIAL_SPOTTED_REPORTS } from '../data/transitData';

const SPOTTED_STORAGE_KEY = 'anystop_spotted_reports';
const SPOTTED_TTL_MS = 3 * 60 * 60 * 1000;
const MAX_REPORTS = 50;

/**
 * Load non-expired community spotted bus reports from localStorage.
 */
export function loadSpottedReports(): SpottedReport[] {
  try {
    const saved = localStorage.getItem(SPOTTED_STORAGE_KEY);
    if (!saved) return INITIAL_SPOTTED_REPORTS;

    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed)) return INITIAL_SPOTTED_REPORTS;

    const now = Date.now();
    const valid = parsed.filter(
      (r: unknown): r is SpottedReport =>
        Boolean(r) &&
        typeof r === 'object' &&
        typeof (r as SpottedReport).id === 'string' &&
        typeof (r as SpottedReport).stop === 'string' &&
        typeof (r as SpottedReport).direction === 'string' &&
        typeof (r as SpottedReport).timestamp === 'number' &&
        !Number.isNaN((r as SpottedReport).timestamp) &&
        !['spot-1', 'spot-2', 'spot-3', 'spot-4'].includes((r as SpottedReport).id) &&
        now - (r as SpottedReport).timestamp < SPOTTED_TTL_MS
    );

    const capped = valid.slice(0, MAX_REPORTS);
    if (capped.length === 0) {
      localStorage.removeItem(SPOTTED_STORAGE_KEY);
    } else {
      localStorage.setItem(SPOTTED_STORAGE_KEY, JSON.stringify(capped));
    }
    return capped;
  } catch {
    return INITIAL_SPOTTED_REPORTS;
  }
}

/**
 * Persist the latest community spotted bus reports array.
 */
export function saveSpottedReports(reports: SpottedReport[]): void {
  try {
    if (reports.length === 0) {
      localStorage.removeItem(SPOTTED_STORAGE_KEY);
    } else {
      localStorage.setItem(SPOTTED_STORAGE_KEY, JSON.stringify(reports.slice(0, MAX_REPORTS)));
    }
  } catch {
    // Ignore storage quota errors
  }
}

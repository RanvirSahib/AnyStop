import {
  STOPS,
  CITY_STOP_GROUPS,
  POPULAR_TRIPS,
  BUS_SERVICES,
  INQUIRY_CONTACTS,
  INITIAL_SPOTTED_REPORTS,
} from '../../frontend/src/data/transitData';
import {
  CLASS_BASE_RATES,
  CLASS_GST_RATES,
  areLocationsSame,
  computeMaximumPrice,
  getCurrentMinutes,
  getMatchingTrips,
  getTodayDateString,
  isValidLocation,
  resolveStopsForLocation,
} from '../../frontend/src/utils/transitEngine';
import type {
  AcFilter,
  BusService,
  ComputedTrip,
  InquiryContact,
  OwnerFilter,
  SpottedReport,
  TimeFilter,
  TypeFilter,
} from '../../frontend/src/types/transit';

const SPOTTED_TTL_MS = 3 * 60 * 60 * 1000;
const MAX_SPOTTED_REPORTS = 50;

let liveSpottedReports: SpottedReport[] = [...INITIAL_SPOTTED_REPORTS];

export function pruneExpiredSpottedReports(): SpottedReport[] {
  const now = Date.now();
  liveSpottedReports = liveSpottedReports.filter(
    (r) => now - r.timestamp < SPOTTED_TTL_MS
  );
  return liveSpottedReports;
}

export function getHealthSnapshot() {
  const activeReports = pruneExpiredSpottedReports();
  return {
    status: 'ok',
    service: 'anystop-api',
    timestamp: new Date().toISOString(),
    counts: {
      stops: STOPS.length,
      cities: CITY_STOP_GROUPS.length,
      busServices: BUS_SERVICES.length,
      inquiries: INQUIRY_CONTACTS.length,
      activeSpottedReports: activeReports.length,
    },
  };
}

export function searchStops(q: string, limit = 100) {
  const normalizedQ = q.trim().toLowerCase();
  const cappedLimit = Math.min(Math.max(1, Math.floor(limit)), 500);
  const filtered = normalizedQ
    ? STOPS.filter((stop) => stop.toLowerCase().includes(normalizedQ))
    : STOPS;

  return {
    total: filtered.length,
    returned: Math.min(filtered.length, cappedLimit),
    stops: filtered.slice(0, cappedLimit),
  };
}

export function getCityGroups() {
  return {
    count: CITY_STOP_GROUPS.length,
    cities: CITY_STOP_GROUPS,
  };
}

export function getPopularTrips() {
  return {
    count: POPULAR_TRIPS.length,
    trips: POPULAR_TRIPS.map(([from, to]) => ({ from, to })),
  };
}

export interface SearchBusesInput {
  from: string;
  to: string;
  journeyDate?: string;
  timeFilter?: TimeFilter;
  typeFilter?: TypeFilter;
  ownerFilter?: OwnerFilter;
  acFilter?: AcFilter;
  limit?: number;
}

export function validateBusLocations(from: string, to: string): string | null {
  if (!from || !to) {
    return 'Missing required query parameters: from and to';
  }
  if (!isValidLocation(from, STOPS)) {
    return `Unknown origin location: "${from}"`;
  }
  if (!isValidLocation(to, STOPS)) {
    return `Unknown destination location: "${to}"`;
  }
  if (areLocationsSame(from, to)) {
    return 'Origin and destination cannot refer to the same bus stand.';
  }
  return null;
}

export function searchMatchingBuses(input: SearchBusesInput): {
  from: string;
  to: string;
  journeyDate: string;
  resolvedFromStops: string[];
  resolvedToStops: string[];
  totalMatches: number;
  returned: number;
  trips: ComputedTrip[];
} {
  const journeyDate = input.journeyDate?.trim() || getTodayDateString();
  const limit = Math.min(Math.max(1, Math.floor(input.limit ?? 50)), 200);

  const trips = getMatchingTrips(
    BUS_SERVICES,
    {
      from: input.from,
      to: input.to,
      journeyDate,
      timeFilter: input.timeFilter || 'all',
      typeFilter: input.typeFilter || 'any',
      ownerFilter: input.ownerFilter || 'any',
      acFilter: input.acFilter || 'any',
      openCardKey: null,
    },
    getCurrentMinutes()
  );

  const sliced = trips.slice(0, limit);
  return {
    from: input.from,
    to: input.to,
    journeyDate,
    resolvedFromStops: resolveStopsForLocation(input.from),
    resolvedToStops: resolveStopsForLocation(input.to),
    totalMatches: trips.length,
    returned: sliced.length,
    trips: sliced,
  };
}

export function getBusById(id: string): BusService | undefined {
  return BUS_SERVICES.find((item) => item.id === id);
}

export function getFareRates() {
  return {
    baseRatesPerMinuteInr: CLASS_BASE_RATES,
    gstRates: CLASS_GST_RATES,
  };
}

export function calculateFare(busClass: string, durationMinutes: number) {
  return {
    busClass,
    durationMinutes,
    ...computeMaximumPrice(busClass, durationMinutes),
  };
}

export function filterInquiries(q: string, category: string): InquiryContact[] {
  const normalizedQ = q.trim().toLowerCase();
  const normalizedCat = category.trim().toLowerCase() || 'all';

  return INQUIRY_CONTACTS.filter((c) => {
    if (normalizedCat === 'tollfree' && !(c.phone.startsWith('1800') || c.category === 'inquiry')) {
      return false;
    }
    if (normalizedCat === '24x7' && !c.timings?.toLowerCase().includes('24x7')) {
      return false;
    }
    if (normalizedCat === 'majha') {
      const text = `${c.title} ${c.location} ${c.notes}`.toLowerCase();
      if (!/(majha|amritsar|pathankot|gurdaspur|tarn taran|batala|beas)/.test(text)) {
        return false;
      }
    }
    if (normalizedCat === 'doaba') {
      const text = `${c.title} ${c.location} ${c.notes}`.toLowerCase();
      if (!/(doaba|jalandhar|hoshiarpur|phagwara|kapurthala|nawanshahr|sbs nagar)/.test(text)) {
        return false;
      }
    }
    if (normalizedCat === 'malwa') {
      const text = `${c.title} ${c.location} ${c.notes}`.toLowerCase();
      if (
        !/(malwa|ludhiana|patiala|bathinda|mohali|chandigarh|kharar|morinda|ropar|rupnagar|sangrur|barnala|mansa|moga|firozpur|ferozepur|fazilka|faridkot|muktsar|fatehgarh|khanna|rajpura|nabha|dhuri|malerkotla)/.test(
          text
        )
      ) {
        return false;
      }
    }
    if (normalizedCat === 'depot' && c.category !== 'depot') {
      return false;
    }
    if (normalizedCat === 'private' && c.category !== 'private') {
      return false;
    }

    if (normalizedQ) {
      return (
        c.title.toLowerCase().includes(normalizedQ) ||
        c.location.toLowerCase().includes(normalizedQ) ||
        c.phone.toLowerCase().includes(normalizedQ) ||
        c.notes.toLowerCase().includes(normalizedQ)
      );
    }

    return true;
  });
}

export function listSpottedReports(stopFilter: string): SpottedReport[] {
  const q = stopFilter.trim().toLowerCase();
  const active = pruneExpiredSpottedReports();
  if (!q) return active;

  return active.filter(
    (r) =>
      r.stop.toLowerCase().includes(q) ||
      r.direction.toLowerCase().includes(q) ||
      r.operator.toLowerCase().includes(q)
  );
}

export function createSpottedReport(payload: {
  operator: string;
  stop: string;
  direction: string;
  speedType?: string;
  crowdLevel?: string;
  busClass?: string;
  statusNote?: string;
}): SpottedReport {
  const report: SpottedReport = {
    id: `spot-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    operator: payload.operator.trim(),
    stop: payload.stop.trim(),
    direction: payload.direction.trim(),
    speedType: payload.speedType === 'Local' ? 'Local' : 'Express',
    crowdLevel:
      payload.crowdLevel === 'Low' || payload.crowdLevel === 'Heavy Rush'
        ? payload.crowdLevel
        : 'Moderate',
    busClass:
      typeof payload.busClass === 'string' && payload.busClass.trim()
        ? payload.busClass.trim()
        : 'Ordinary',
    statusNote: typeof payload.statusNote === 'string' ? payload.statusNote.trim() : '',
    timestamp: Date.now(),
  };

  liveSpottedReports.unshift(report);
  liveSpottedReports = liveSpottedReports.slice(0, MAX_SPOTTED_REPORTS);
  return report;
}

export function deleteSpottedReportById(id: string): boolean {
  const prevLen = liveSpottedReports.length;
  liveSpottedReports = liveSpottedReports.filter((item) => item.id !== id);
  return liveSpottedReports.length < prevLen;
}

import { BusService, ComputedTrip, FilterState } from '../types/transit';
import { OWN, STOPS, CITY_STOP_GROUPS, CityStopGroup } from '../data/transitData';

/**
 * Look up a city group by exact name (or "<City> (All Stands)").
 */
export function findCityGroup(location: string): CityStopGroup | undefined {
  const cleaned = (location || '')
    .trim()
    .replace(/\s*\(all stands\)$/i, '')
    .toLowerCase();
  if (!cleaned) return undefined;
  return CITY_STOP_GROUPS.find((g) => g.city.toLowerCase() === cleaned);
}

/**
 * Expand a selected stop or city name into all matching concrete bus stands.
 */
export function resolveStopsForLocation(
  location: string,
  validStops: string[] = STOPS
): string[] {
  const trimmed = (location || '').trim();
  if (!trimmed) return [];

  if (validStops.includes(trimmed)) {
    return [trimmed];
  }

  const cityGroup = findCityGroup(trimmed);
  if (cityGroup) {
    return cityGroup.stops;
  }

  const lower = trimmed.toLowerCase();
  const caseMatch = validStops.find((s) => s.toLowerCase() === lower);
  return caseMatch ? [caseMatch] : [];
}

/**
 * Check whether an input string represents a known stand or city group.
 */
export function isValidLocation(
  location: string,
  validStops: string[] = STOPS
): boolean {
  return resolveStopsForLocation(location, validStops).length > 0;
}

/**
 * Determine whether two origin/destination selections point to the same place.
 */
export function areLocationsSame(a: string, b: string): boolean {
  const trimmedA = (a || '').trim().toLowerCase();
  const trimmedB = (b || '').trim().toLowerCase();
  if (!trimmedA || !trimmedB) return false;
  if (trimmedA === trimmedB) return true;

  const stopsA = resolveStopsForLocation(a);
  const stopsB = resolveStopsForLocation(b);
  return stopsA.length === 1 && stopsB.length === 1 && stopsA[0] === stopsB[0];
}

/**
 * Format minutes from midnight (0..1439) into 12-hour "hh:mm AM/PM" string
 */
export function formatMinutesToTime(minutes: number): string {
  if (typeof minutes !== 'number' || isNaN(minutes)) return '12:00 PM';
  const normalized = ((Math.floor(minutes) % 1440) + 1440) % 1440;
  const hours24 = Math.floor(normalized / 60);
  const mins = normalized % 60;
  const period = hours24 >= 12 ? 'PM' : 'AM';
  const hours12 = hours24 % 12 || 12;
  const paddedMins = mins.toString().padStart(2, '0');
  return `${hours12}:${paddedMins} ${period}`;
}

/**
 * Format duration in minutes into "Xh Ym" or "Ym"
 */
export function formatDuration(mins: number): string {
  if (typeof mins !== 'number' || isNaN(mins) || mins <= 0) return '45m';
  const totalMins = Math.floor(mins);
  const hours = Math.floor(totalMins / 60);
  const remainingMins = totalMins % 60;
  if (hours > 0) {
    return remainingMins > 0 ? `${hours}h ${remainingMins}m` : `${hours}h`;
  }
  return `${remainingMins}m`;
}

/**
 * Get current time in minutes from midnight (0..1439)
 */
export function getCurrentMinutes(): number {
  const now = new Date();
  return now.getHours() * 60 + now.getMinutes();
}

/**
 * Return today's date formatted as YYYY-MM-DD
 */
export function getTodayDateString(): string {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Format a YYYY-MM-DD date into friendly text like "Today • Sun, 25 Oct" or "Sun, 25 Oct 2026"
 */
export function formatJourneyDate(
  dateStr: string,
  lang: 'en' | 'pa' | 'hi' = 'en',
  todayLabel = 'Today',
  tomorrowLabel = 'Tomorrow'
): string {
  if (!dateStr || typeof dateStr !== 'string') return todayLabel;
  const today = getTodayDateString();
  const parts = dateStr.trim().split('-');
  if (parts.length !== 3) return dateStr;

  const y = Number(parts[0]);
  const m = Number(parts[1]);
  const dayVal = Number(parts[2]);
  if (isNaN(y) || isNaN(m) || isNaN(dayVal) || y < 2000 || y > 2100 || m < 1 || m > 12 || dayVal < 1 || dayVal > 31) {
    return todayLabel;
  }

  const d = new Date(y, m - 1, dayVal);
  if (isNaN(d.getTime())) return todayLabel;

  const localeTag = lang === 'pa' ? 'pa-IN' : lang === 'hi' ? 'hi-IN' : 'en-IN';
  const paWeekdays = ['ਐਤ', 'ਸੋਮ', 'ਮੰਗਲ', 'ਬੁੱਧ', 'ਵੀਰ', 'ਸ਼ੁੱਕਰ', 'ਸ਼ਨੀ'];
  const paMonths = ['ਜਨ', 'ਫ਼ਰ', 'ਮਾਰਚ', 'ਅਪ੍ਰੈਲ', 'ਮਈ', 'ਜੂਨ', 'ਜੁਲਾਈ', 'ਅਗ', 'ਸਤੰ', 'ਅਕਤੂ', 'ਨਵੰ', 'ਦਸੰ'];
  const dayName =
    lang === 'pa' ? paWeekdays[d.getDay()] : d.toLocaleDateString(localeTag, { weekday: 'short' });
  const dayNum = d.getDate();
  const monthName =
    lang === 'pa' ? paMonths[d.getMonth()] : d.toLocaleDateString(localeTag, { month: 'short' });
  const year = d.getFullYear();

  if (dateStr === today) {
    return `${todayLabel} • ${dayName}, ${dayNum} ${monthName}`;
  }

  // Check tomorrow
  const tom = new Date();
  tom.setDate(tom.getDate() + 1);
  const tomYear = tom.getFullYear();
  const tomMonth = String(tom.getMonth() + 1).padStart(2, '0');
  const tomDay = String(tom.getDate()).padStart(2, '0');
  const tomorrowStr = `${tomYear}-${tomMonth}-${tomDay}`;

  if (dateStr === tomorrowStr) {
    return `${tomorrowLabel} • ${dayName}, ${dayNum} ${monthName}`;
  }

  return `${dayName}, ${dayNum} ${monthName} ${year}`;
}

/**
 * Gazetted Base Passenger Rates per minute/km for Punjab stage carriages
 */
export const CLASS_BASE_RATES: Record<string, number> = {
  "Mini Bus": 1.20,
  "Ordinary": 1.35,
  "HVAC Semi-Deluxe": 1.65,
  "HVAC": 1.95,
  "Volvo AC": 3.15
};

/**
 * Statutory GST rates: 0% for non-AC stage carriages, 5% for air-conditioned buses
 */
export const CLASS_GST_RATES: Record<string, number> = {
  "Mini Bus": 0.00,
  "Ordinary": 0.00,
  "HVAC Semi-Deluxe": 0.05,
  "HVAC": 0.05,
  "Volvo AC": 0.05
};

/**
 * Compute the statutory maximum price inclusive of GST
 */
export function computeMaximumPrice(busClass: string, durationMinutes: number) {
  const safeClass = typeof busClass === 'string' ? busClass : 'Ordinary';
  const safeDuration = typeof durationMinutes === 'number' && !isNaN(durationMinutes) && durationMinutes > 0
    ? durationMinutes
    : 45;

  const baseRate = CLASS_BASE_RATES[safeClass] || 1.35;
  const gstRate = CLASS_GST_RATES[safeClass] || 0.00;

  // Minimum stage ticketing floor (₹15 for Ordinary/Mini, ₹30 for HVAC, ₹50 for Volvo)
  const floor = safeClass === 'Volvo AC' ? 50 : safeClass.includes('HVAC') ? 30 : 15;

  const rawBase = Math.max(floor, baseRate * safeDuration);
  const baseFare = Math.round(rawBase);
  const gstAmount = Math.round(baseFare * gstRate);
  const totalWithGst = baseFare + gstAmount;

  // Round to nearest standard ₹5 ticketing increment
  const maxFare = Math.max(floor, Math.round(totalWithGst / 5) * 5);

  return {
    baseFare,
    gstAmount,
    gstRatePercent: Math.round(gstRate * 100),
    maxFare
  };
}

/**
 * Compute valid trips between two stops and apply active filters
 */
export function getMatchingTrips(
  buses: BusService[],
  filters: FilterState,
  currentMinutes: number = getCurrentMinutes()
): ComputedTrip[] {
  if (!Array.isArray(buses)) {
    return [];
  }

  const from = (filters?.from || '').trim();
  const to = (filters?.to || '').trim();
  const journeyDate = filters?.journeyDate;
  const timeFilter = filters?.timeFilter || 'all';
  const typeFilter = filters?.typeFilter || 'any';
  const ownerFilter = filters?.ownerFilter || 'any';
  const acFilter = filters?.acFilter || 'any';

  const fromStops = resolveStopsForLocation(from);
  const toStops = resolveStopsForLocation(to);

  if (!from || !to || areLocationsSame(from, to) || fromStops.length === 0 || toStops.length === 0) {
    return [];
  }

  const todayStr = getTodayDateString();
  const activeDate = journeyDate || todayStr;
  const isToday = activeDate === todayStr;
  const isFuture = activeDate > todayStr;
  const isPast = activeDate < todayStr;

  // 1. Find matching trips that stop at any stand in 'fromStops' followed by any stand in 'toStops'
  const fromPriorityMap = new Map<string, number>();
  for (let i = 0; i < fromStops.length; i++) {
    fromPriorityMap.set(fromStops[i], i);
  }
  const toPriorityMap = new Map<string, number>();
  for (let i = 0; i < toStops.length; i++) {
    toPriorityMap.set(toStops[i], i);
  }

  const matched: ComputedTrip[] = [];

  for (const bus of buses) {
    if (!bus || !Array.isArray(bus.stops)) continue;

    let bestFromIndex = -1;
    let bestToIndex = -1;
    let bestScore = Infinity;

    for (let fi = 0; fi < bus.stops.length; fi++) {
      const fEntry = bus.stops[fi];
      if (!Array.isArray(fEntry)) continue;
      const fromPriority = fromPriorityMap.get(fEntry[0]);
      if (fromPriority === undefined) continue;

      for (let ti = fi + 1; ti < bus.stops.length; ti++) {
        const tEntry = bus.stops[ti];
        if (!Array.isArray(tEntry)) continue;
        const toPriority = toPriorityMap.get(tEntry[0]);
        if (toPriority === undefined) continue;
        // Skip trivial same-stand segment if user picked city -> specific stand in same city
        if (fEntry[0] === tEntry[0]) continue;

        const score = fromPriority * 100 + toPriority;
        if (score < bestScore) {
          bestScore = score;
          bestFromIndex = fi;
          bestToIndex = ti;
        }
      }
    }

    const fromIndex = bestFromIndex;
    const toIndex = bestToIndex;

    if (fromIndex >= 0 && toIndex > fromIndex) {
      const startMins = typeof bus.startMinutes === 'number' && !isNaN(bus.startMinutes) ? bus.startMinutes : 360;
      const fromOffset = typeof bus.stops[fromIndex][1] === 'number' ? bus.stops[fromIndex][1] : 0;
      const toOffset = typeof bus.stops[toIndex][1] === 'number' ? bus.stops[toIndex][1] : 45;

      const depMinutes = startMins + fromOffset;
      const arrMinutes = startMins + toOffset;
      const durationMinutes = Math.max(10, arrMinutes - depMinutes);
      const intermediateStops = Math.max(0, toIndex - fromIndex - 1);

      const { baseFare, gstAmount, gstRatePercent, maxFare } = computeMaximumPrice(bus.busClass, durationMinutes);

      const diff = depMinutes - currentMinutes;
      let hasDeparted = false;
      let minutesUntilDeparture = diff;

      if (isToday) {
        hasDeparted = diff < 0;
        minutesUntilDeparture = diff;
      } else if (isFuture) {
        hasDeparted = false;
        minutesUntilDeparture = depMinutes;
      } else if (isPast) {
        hasDeparted = true;
        minutesUntilDeparture = -1;
      }

      matched.push({
        ...bus,
        fromIndex,
        toIndex,
        depMinutes,
        arrMinutes,
        durationMinutes,
        intermediateStops,
        estimatedFare: maxFare,
        maxFare,
        baseFare,
        gstAmount,
        gstRatePercent,
        isNextBus: false,
        minutesUntilDeparture,
        hasDeparted,
        journeyDate: activeDate
      });
    }
  }

  // 2. Apply filters
  let filtered = matched;

  // Filter by service type (Express vs Local)
  if (typeFilter !== 'any') {
    filtered = filtered.filter(trip => trip.serviceType === typeFilter);
  }

  // Filter by ownership (Government vs Private vs Other)
  if (ownerFilter !== 'any') {
    filtered = filtered.filter(trip => {
      const o = OWN[trip.operator] || (trip.ownership === 'gov' ? 'G' : 'P');
      return o === ownerFilter;
    });
  }

  // Filter by AC vs Non-AC
  if (acFilter && acFilter !== 'any') {
    const isAcClass = (cls: string) => cls === 'HVAC' || cls === 'HVAC Semi-Deluxe' || cls === 'Volvo AC';
    if (acFilter === 'ac') {
      filtered = filtered.filter(trip => isAcClass(trip.busClass));
    } else if (acFilter === 'non-ac') {
      filtered = filtered.filter(trip => !isAcClass(trip.busClass));
    }
  }

  // Filter by time window
  if (timeFilter === 'now') {
    if (isToday) {
      filtered = filtered.filter(trip => {
        const diff = trip.depMinutes - currentMinutes;
        return diff >= 0 && diff <= 60;
      });
    } else {
      // For future dates, show morning first departures
      filtered = filtered.filter(trip => trip.depMinutes < 420);
    }
  } else if (timeFilter === 'am') {
    // 06:00 to 12:00 (360 to 720 mins)
    filtered = filtered.filter(trip => trip.depMinutes >= 360 && trip.depMinutes < 720);
  } else if (timeFilter === 'pm') {
    // 12:00 to 17:00 (720 to 1020 mins)
    filtered = filtered.filter(trip => trip.depMinutes >= 720 && trip.depMinutes < 1020);
  } else if (timeFilter === 'ev') {
    // 17:00 to 24:00 (1020 to 1440 mins)
    filtered = filtered.filter(trip => trip.depMinutes >= 1020 && trip.depMinutes <= 1440);
  }

  // 3. Sort by upcoming departure first
  filtered.sort((a, b) => {
    if (isFuture || isPast) {
      return a.depMinutes - b.depMinutes;
    }
    const scoreA = a.depMinutes < currentMinutes ? a.depMinutes + 1440 : a.depMinutes;
    const scoreB = b.depMinutes < currentMinutes ? b.depMinutes + 1440 : b.depMinutes;
    return scoreA - scoreB;
  });

  // 4. Mark the very first upcoming departure as next bus
  let nextBusAssigned = false;
  for (const trip of filtered) {
    if (!trip.hasDeparted && !nextBusAssigned) {
      trip.isNextBus = true;
      nextBusAssigned = true;
    }
  }

  return filtered;
}

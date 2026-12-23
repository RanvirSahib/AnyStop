import { Request, Response } from 'express';
import { CLASS_BASE_RATES } from '../../frontend/src/utils/transitEngine';
import type { AcFilter, OwnerFilter, TimeFilter, TypeFilter } from '../../frontend/src/types/transit';
import {
  calculateFare,
  createSpottedReport,
  deleteSpottedReportById,
  filterInquiries,
  getBusById,
  getCityGroups,
  getFareRates,
  getHealthSnapshot,
  getPopularTrips,
  listSpottedReports,
  searchMatchingBuses,
  searchStops,
  validateBusLocations,
} from '../services/transitService';

export function healthHandler(_req: Request, res: Response): void {
  res.json(getHealthSnapshot());
}

export function stopsHandler(req: Request, res: Response): void {
  const q = String(req.query.q || '');
  const rawLimit = Number(req.query.limit ?? 100);
  const limit = Number.isFinite(rawLimit) ? rawLimit : 100;
  res.json(searchStops(q, limit));
}

export function citiesHandler(_req: Request, res: Response): void {
  res.json(getCityGroups());
}

export function popularTripsHandler(_req: Request, res: Response): void {
  res.json(getPopularTrips());
}

export function busesHandler(req: Request, res: Response): void {
  const from = String(req.query.from || '').trim();
  const to = String(req.query.to || '').trim();
  const validationError = validateBusLocations(from, to);

  if (validationError) {
    res.status(400).json({
      error: validationError,
      details: 'Example: /api/buses?from=Chandigarh&to=Patiala (query GET /api/stops for stand names).',
    });
    return;
  }

  const rawLimit = Number(req.query.limit ?? 50);
  const limit = Number.isFinite(rawLimit) ? rawLimit : 50;

  const result = searchMatchingBuses({
    from,
    to,
    journeyDate: String(req.query.journeyDate || ''),
    timeFilter: (String(req.query.timeFilter || 'all') as TimeFilter) || 'all',
    typeFilter: (String(req.query.typeFilter || 'any') as TypeFilter) || 'any',
    ownerFilter: (String(req.query.ownerFilter || 'any') as OwnerFilter) || 'any',
    acFilter: (String(req.query.acFilter || 'any') as AcFilter) || 'any',
    limit,
  });

  res.json(result);
}

export function busByIdHandler(req: Request, res: Response): void {
  const id = String(req.params.id || '').trim();
  const bus = getBusById(id);

  if (!bus) {
    res.status(404).json({ error: `Bus service "${id}" not found` });
    return;
  }

  res.json(bus);
}

export function fareRatesHandler(_req: Request, res: Response): void {
  res.json(getFareRates());
}

export function calculateFareHandler(req: Request, res: Response): void {
  const { busClass, durationMinutes } = req.body ?? {};
  const validClasses = Object.keys(CLASS_BASE_RATES);

  if (typeof busClass !== 'string' || !validClasses.includes(busClass)) {
    res.status(400).json({
      error: 'Invalid or missing busClass',
      details: `Allowed values: ${validClasses.join(', ')}`,
    });
    return;
  }

  const parsedDuration = Number(durationMinutes);
  if (!Number.isFinite(parsedDuration) || parsedDuration <= 0) {
    res.status(400).json({ error: 'durationMinutes must be a positive number' });
    return;
  }

  res.json(calculateFare(busClass, parsedDuration));
}

export function inquiriesHandler(req: Request, res: Response): void {
  const q = String(req.query.q || '');
  const category = String(req.query.category || 'all');
  const contacts = filterInquiries(q, category);

  res.json({
    count: contacts.length,
    contacts,
  });
}

export function listSpottedHandler(req: Request, res: Response): void {
  const stop = String(req.query.stop || '');
  const reports = listSpottedReports(stop);

  res.json({
    count: reports.length,
    reports,
  });
}

export function createSpottedHandler(req: Request, res: Response): void {
  const { operator, stop, direction, speedType, crowdLevel, busClass, statusNote } = req.body ?? {};

  if (
    typeof operator !== 'string' ||
    !operator.trim() ||
    typeof stop !== 'string' ||
    !stop.trim() ||
    typeof direction !== 'string' ||
    !direction.trim()
  ) {
    res.status(400).json({
      error: 'operator, stop, and direction are required non-empty strings',
    });
    return;
  }

  const report = createSpottedReport({
    operator,
    stop,
    direction,
    speedType,
    crowdLevel,
    busClass,
    statusNote,
  });

  res.status(201).json(report);
}

export function deleteSpottedHandler(req: Request, res: Response): void {
  const id = String(req.params.id || '').trim();
  const deleted = deleteSpottedReportById(id);

  if (!deleted) {
    res.status(404).json({ error: `Spotted report "${id}" not found` });
    return;
  }

  res.json({ deleted: true, id });
}

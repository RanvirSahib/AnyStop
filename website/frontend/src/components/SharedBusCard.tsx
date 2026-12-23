import React from 'react';
import { Building2, Calendar, Globe, Landmark, Milestone, Radio, Snowflake, Ticket, Trash2, Users, Wind, Zap } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { translateOwnerBadgeLabel } from '../i18n/translations';
import { SpottedReport } from '../types/transit';
import { formatMinutesToTime, formatDuration, computeMaximumPrice } from '../utils/transitEngine';
import { OWNL, OWN, BUS_SERVICES } from '../data/transitData';

interface SharedBusCardProps {
  report: SpottedReport;
  index: number;
  isOpen: boolean;
  onToggleOpen: () => void;
  userFrom?: string;
  userTo?: string;
  onDelete?: (id: string) => void;
}

export const SharedBusCard: React.FC<SharedBusCardProps> = React.memo(({
  report,
  index,
  isOpen,
  onToggleOpen,
  userFrom,
  userTo,
  onDelete
}) => {
  const { t } = useLanguage();
  // Origin & Destination naming with defensive null/type checks
  const safeStop = typeof report?.stop === 'string' ? report.stop : 'Corridor Stop';
  const safeDirection = typeof report?.direction === 'string' ? report.direction : 'Destination';
  const fromName = (userFrom ? userFrom : safeStop).split(' (')[0] || 'Origin';
  const toRaw = (userTo || safeDirection).replace(/^towards\s+/i, '').trim();
  const toName = toRaw.split(' (')[0] || 'Destination';

  // Operator and ownership
  const operatorName = typeof report?.operator === 'string' && report.operator ? report.operator : 'PRTC PEPSU';
  const isGov = operatorName.includes('PRTC') || 
                operatorName.includes('Punbus') || 
                operatorName.includes('CTU') || 
                operatorName.includes('Haryana');
  const ownerCode = OWN[operatorName] || (isGov ? 'G' : 'P');
  const [, ownerClass] = OWNL[ownerCode] || [isGov ? 'Government' : 'Private Fleet', isGov ? 'b-g' : 'b-p'];
  const ownerLabel = translateOwnerBadgeLabel(ownerCode, t);

  const isVolvo = operatorName.includes('Volvo') || operatorName.includes('Orbit');
  const busClass = isVolvo ? 'Volvo AC' : 'Ordinary';
  const isAc = isVolvo;

  // Timestamps and Duration with robust NaN fallback
  const rawTimestamp = typeof report?.timestamp === 'number' && !isNaN(report.timestamp) && report.timestamp > 0
    ? report.timestamp
    : Date.now();
  const spottedDate = new Date(rawTimestamp);
  const spottedMinutes = isNaN(spottedDate.getTime())
    ? 480
    : spottedDate.getHours() * 60 + spottedDate.getMinutes();
  const depTimeFormatted = formatMinutesToTime(spottedMinutes);

  // Calculate estimated travel time: check corridor matches in BUS_SERVICES or default to 95 mins
  let estDuration = 95;
  const matchCorridor = Array.isArray(BUS_SERVICES) ? BUS_SERVICES.find(bus => {
    if (!bus || !Array.isArray(bus.stops)) return false;
    const hasFrom = bus.stops.some(([s]) => typeof s === 'string' && s.toLowerCase().includes(fromName.toLowerCase()));
    const hasTo = bus.stops.some(([s]) => typeof s === 'string' && s.toLowerCase().includes(toName.toLowerCase()));
    return hasFrom && hasTo;
  }) : undefined;

  if (matchCorridor && Array.isArray(matchCorridor.stops)) {
    const fIdx = matchCorridor.stops.findIndex(([s]) => typeof s === 'string' && s.toLowerCase().includes(fromName.toLowerCase()));
    const tIdx = matchCorridor.stops.findIndex(([s]) => typeof s === 'string' && s.toLowerCase().includes(toName.toLowerCase()));
    if (fIdx >= 0 && tIdx > fIdx && typeof matchCorridor.stops[tIdx][1] === 'number' && typeof matchCorridor.stops[fIdx][1] === 'number') {
      estDuration = Math.max(15, matchCorridor.stops[tIdx][1] - matchCorridor.stops[fIdx][1]);
    }
  }

  const arrMinutes = spottedMinutes + estDuration;
  const arrTimeFormatted = formatMinutesToTime(arrMinutes);
  const durationFormatted = formatDuration(estDuration);

  // Relative elapsed time
  const elapsedMins = Math.max(1, Math.round((Date.now() - rawTimestamp) / 60000));
  const relativeElapsed = isNaN(elapsedMins) || elapsedMins < 60
    ? t('shared.minsAgo', { mins: isNaN(elapsedMins) ? 1 : elapsedMins })
    : `${Math.floor(elapsedMins / 60)}h ${elapsedMins % 60}m`;

  const isExpress = report?.speedType === 'Express';
  const { maxFare, baseFare, gstAmount, gstRatePercent } = computeMaximumPrice(busClass, estDuration);

  return (
    <article
      className={`card ${isOpen ? 'open' : ''}`}
      style={{ animationDelay: `${index * 55}ms` }}
    >
      <div className="row">
        {/* Trip Departure and Arrival Times (Identical layout to scheduled BusCard) */}
        <div className="trip">
          <div className="t">
            {depTimeFormatted}
            <small>{fromName}</small>
          </div>
          <div className="mid">
            <div className="dur">{durationFormatted}</div>
            <div className="bar"></div>
          </div>
          <div className="t">
            {arrTimeFormatted}
            <small>{toName}</small>
          </div>
        </div>

        {/* Operator, Dedicated Fare Panel, and Badges */}
        <div>
          <div className="card-mid-row">
            <div className="op-block">
              <div className="op flex items-center gap-2">
                <span>{operatorName}</span>
              </div>
              <div className="meta">
                {busClass} • {t('shared.spottedAgo', { time: relativeElapsed })}
              </div>
            </div>

            <div
              className="fare-panel"
              title={`Base Fare: ₹${baseFare} + GST (${gstRatePercent}%): ₹${gstAmount}`}
              aria-label={t('bus.maxFare', { fare: maxFare })}
            >
              <span className="fare-kicker">{t('bus.fareLabel')}</span>
              <div className="fare-amount">
                <span className="fare-currency" aria-hidden="true">₹</span>
                <span>{maxFare}</span>
              </div>
              <span className="fare-sub">
                {gstRatePercent > 0 ? `${t('bus.inclGst')} (${gstRatePercent}%)` : t('bus.inclGst')}
              </span>
            </div>
          </div>

          <div className="badges">
            {/* Government / Private Badge */}
            <span className={`badge ${ownerClass}`}>
              {ownerCode === 'G' ? (
                <Landmark size={12.5} strokeWidth={2.1} aria-hidden="true" />
              ) : (
                <Building2 size={12.5} strokeWidth={2.1} aria-hidden="true" />
              )}
              <span>{ownerLabel}</span>
            </span>

            {/* AC / Non-AC Comfort Badge */}
            <span className={`badge ${isAc ? 'b-ac' : 'b-non-ac'}`}>
              {isAc ? (
                <Snowflake size={12.5} strokeWidth={2.1} aria-hidden="true" />
              ) : (
                <Wind size={12.5} strokeWidth={2.1} aria-hidden="true" />
              )}
              <span>{isAc ? t('bus.ac') : t('bus.nonAc')}</span>
            </span>

            {/* Express / Local Badge */}
            <span className={`badge ${isExpress ? 'b-e' : 'b-l'}`}>
              {isExpress ? (
                <Zap size={12.5} strokeWidth={2.2} aria-hidden="true" />
              ) : (
                <Milestone size={12.5} strokeWidth={2.1} aria-hidden="true" />
              )}
              <span>{isExpress ? t('bus.express') : t('bus.allStop')}</span>
            </span>

            {/* Crowd Level Badge */}
            <span
              className={`badge ${
                report.crowdLevel === 'Low'
                  ? 'b-non-ac'
                  : report.crowdLevel === 'Moderate'
                  ? 'b-l'
                  : 'b-next'
              }`}
            >
              <Users size={12.5} strokeWidth={2.1} aria-hidden="true" />
              <span>
                {report.crowdLevel === 'Low'
                  ? t('shared.crowdLow')
                  : report.crowdLevel === 'Moderate'
                  ? t('shared.crowdMed')
                  : t('shared.crowdHigh')}
              </span>
            </span>

            {/* Boarding / Booking Mode */}
            <span className="badge b-n">
              {isVolvo ? (
                <Globe size={12.5} strokeWidth={2.1} aria-hidden="true" />
              ) : (
                <Ticket size={12.5} strokeWidth={2.1} aria-hidden="true" />
              )}
              <span>{isVolvo ? t('bus.bookOnline') : t('bus.payOnBoard')}</span>
            </span>

            {/* Live Crowd Sighting Badge */}
            <span className="badge b-next">
              <span className="badge-dot" aria-hidden="true" />
              <span>{t('shared.liveBadge')}</span>
            </span>

            {/* Daily Corridor Badge */}
            <span
              className="badge b-daily"
              title={t('shared.dailyCorridorTitle')}
            >
              <Calendar size={12.5} strokeWidth={2.1} aria-hidden="true" />
              <span>{t('shared.dailyCorridor')}</span>
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="acts flex items-center gap-2">
          {onDelete && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onDelete(report.id);
              }}
              title={t('shared.deleteTitle')}
              className="px-2.5 py-1 rounded-lg border border-red-200 dark:border-red-900/40 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3 h-3" />
              <span>{t('shared.deleteBtn')}</span>
            </button>
          )}
          <button
            type="button"
            onClick={onToggleOpen}
            aria-expanded={isOpen}
          >
            {isOpen ? t('bus.hideStops') : t('bus.seeAllStops')}
          </button>
        </div>
      </div>

      {/* Expandable Stops Drawer */}
      <div className="stops">
        <div>
          {/* Commuter Live Sighting Note */}
          <div
            className="stops-notice"
            style={{
              background: 'rgba(11, 143, 130, 0.08)',
              borderColor: 'rgba(11, 143, 130, 0.25)'
            }}
          >
            <div
              className="stops-notice-header"
              style={{ color: 'var(--teal, #0B8F82)' }}
            >
              <Radio className="w-3.5 h-3.5 shrink-0 animate-pulse text-[var(--teal)]" />
              <span>{t('shared.commuterNote')}</span>
            </div>
            <p className="stops-notice-desc" style={{ color: 'var(--ink)' }}>
              "{report.statusNote}"
            </p>
          </div>

          <ol className="stoplist">
            <li className="end" style={{ ['--i' as any]: 0 }}>
              <span className="stop-name">{fromName} ({t('shared.spottedAtLabel')})</span>
              <div className="stop-time-wrap">
                <span className="stop-time-val">{depTimeFormatted}</span>
                <span className="stop-time-badge spotted">
                  {t('shared.spottedTag')}
                </span>
              </div>
            </li>
            <li className="end" style={{ ['--i' as any]: 1 }}>
              <span className="stop-name">{toName} ({t('shared.headingDestLabel')})</span>
              <div className="stop-time-wrap">
                <span className="stop-time-val">~{arrTimeFormatted}</span>
                <span className="stop-time-badge">{t('shared.expectedTag')}</span>
              </div>
            </li>
          </ol>
        </div>
      </div>
    </article>
  );
});

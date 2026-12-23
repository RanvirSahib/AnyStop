import React, { useState, useEffect } from 'react';
import { Building2, Calendar, CalendarClock, Clock, Globe, Landmark, MapPin, Milestone, Snowflake, Ticket, Wind, Zap } from 'lucide-react';
import { ComputedTrip } from '../types/transit';
import { formatMinutesToTime, formatDuration, getTodayDateString } from '../utils/transitEngine';
import { OWN } from '../data/transitData';
import { useLanguage } from '../context/LanguageContext';
import { translateOwnerBadgeLabel } from '../i18n/translations';

interface BusCardProps {
  trip: ComputedTrip;
  userFrom: string;
  userTo: string;
  isOpen: boolean;
  onToggleOpen: (cardKey: string) => void;
  onBookOnline?: (trip: ComputedTrip) => void;
  index?: number;
}

export const BusCard: React.FC<BusCardProps> = React.memo(({
  trip,
  userFrom,
  userTo,
  isOpen,
  onToggleOpen,
  onBookOnline,
}) => {
  const { t } = useLanguage();
  // Lazy-mount the full stops list only when a card has been opened at least once
  const [hasOpened, setHasOpened] = useState(isOpen);

  useEffect(() => {
    if (isOpen && !hasOpened) {
      setHasOpened(true);
    }
  }, [isOpen, hasOpened]);

  const isVolvo = trip.busClass === 'Volvo AC';
  const isAc = trip.busClass === 'HVAC' || trip.busClass === 'HVAC Semi-Deluxe' || trip.busClass === 'Volvo AC';
  const ownerCode = OWN[trip.operator] || (trip.ownership === 'gov' ? 'G' : 'P');
  const ownerClass = ownerCode === 'G' ? 'b-g' : ownerCode === 'P' ? 'b-p' : 'b-o';
  const ownerLabel = translateOwnerBadgeLabel(ownerCode, t);
  const isToday = !trip.journeyDate || trip.journeyDate === getTodayDateString();

  // Show the actual matched stand name so city-wide searches clarify which stand the bus uses
  const actualFromStop = trip.stops[trip.fromIndex]?.[0] || userFrom || '';
  const actualToStop = trip.stops[trip.toIndex]?.[0] || userTo || '';
  const fromName = actualFromStop.split(' (')[0] || 'Origin';
  const toName = actualToStop.split(' (')[0] || 'Destination';

  return (
    <article
      className={`card ${trip.hasDeparted ? 'gone' : ''} ${isOpen ? 'open' : ''}`}
    >
      <div className="row">
        {/* Trip Departure and Arrival Times */}
        <div className="trip">
          <div className="t">
            {formatMinutesToTime(trip.depMinutes)}
            <small>{fromName}</small>
          </div>
          <div className="mid">
            <div className="dur">{formatDuration(trip.durationMinutes)}</div>
            <div className="bar"></div>
          </div>
          <div className="t">
            {formatMinutesToTime(trip.arrMinutes)}
            <small>{toName}</small>
          </div>
        </div>

        {/* Operator, Dedicated Fare Panel, and Badges */}
        <div>
          <div className="card-mid-row">
            <div className="op-block">
              <div className="op">{trip.operator}</div>
              <div className="meta">
                {trip.busClass}
                {!trip.hasDeparted && isToday && trip.minutesUntilDeparture <= 90
                  ? ` • ${t('bus.leavesIn', { mins: trip.minutesUntilDeparture })}`
                  : ''}
              </div>
            </div>

            <div
              className="fare-panel"
              title={`Base Fare: ₹${trip.baseFare} + GST (${trip.gstRatePercent}%): ₹${trip.gstAmount}`}
              aria-label={t('bus.maxFare', { fare: trip.maxFare })}
            >
              <span className="fare-kicker">{t('bus.fareLabel')}</span>
              <div className="fare-amount">
                <span className="fare-currency" aria-hidden="true">₹</span>
                <span>{trip.maxFare}</span>
              </div>
              <span className="fare-sub">
                {trip.gstRatePercent > 0 ? `${t('bus.inclGst')} (${trip.gstRatePercent}%)` : t('bus.inclGst')}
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
            <span className={`badge ${trip.serviceType === 'E' ? 'b-e' : 'b-l'}`}>
              {trip.serviceType === 'E' ? (
                <Zap size={12.5} strokeWidth={2.2} aria-hidden="true" />
              ) : (
                <Milestone size={12.5} strokeWidth={2.1} aria-hidden="true" />
              )}
              <span>{trip.serviceType === 'E' ? t('bus.express') : t('bus.allStop')}</span>
            </span>

            {/* Intermediate Stops */}
            <span className="badge b-n">
              <MapPin size={12.5} strokeWidth={2.1} aria-hidden="true" />
              <span>
                {trip.intermediateStops === 0
                  ? t('bus.nonStop')
                  : trip.intermediateStops === 1
                    ? t('bus.stopBetweenSingle')
                    : t('bus.stopsBetween', { count: trip.intermediateStops })}
              </span>
            </span>

            {/* Daily Service Badge */}
            <span
              className="badge b-daily"
              title={t('bus.dailyTimetableDesc')}
            >
              <Calendar size={12.5} strokeWidth={2.1} aria-hidden="true" />
              <span>{t('bus.dailyService')}</span>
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

            {/* Next Bus Live Indicator */}
            {trip.isNextBus && (
              <span className="badge b-next">
                <span className="badge-dot" aria-hidden="true" />
                <span>{t('bus.nextBus')}</span>
              </span>
            )}

            {/* Departed / Tomorrow Badge */}
            {trip.hasDeparted && (
              <span
                className="badge b-tomorrow"
                title={t('bus.dailyTimetableDesc')}
              >
                <Clock size={12.5} strokeWidth={2.1} aria-hidden="true" />
                <span>
                  {isToday ? t('bus.tomorrowAt', { time: formatMinutesToTime(trip.depMinutes) }) : t('bus.departed')}
                </span>
              </span>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="acts">
          <button
            type="button"
            onClick={() => onToggleOpen(trip.id)}
            aria-expanded={isOpen}
          >
            {isOpen ? t('bus.hideStops') : t('bus.seeAllStops')}
          </button>

          {isVolvo && (
            <button
              type="button"
              className="book"
              onClick={() => onBookOnline?.(trip)}
              title={t('bus.bookOnline')}
            >
              {t('bus.bookOnline')}
            </button>
          )}
        </div>
      </div>

      {/* Expandable Stops Drawer */}
      <div className="stops">
        <div>
          {hasOpened && (
            <>
              <div className="border-y border-[var(--line)] bg-[var(--teal)]/[0.045] dark:bg-white/[0.03] px-[18px] py-2.5 mb-1.5 flex items-center justify-between flex-wrap gap-x-4 gap-y-1">
                <span className="inline-flex items-center gap-2 font-['Plus_Jakarta_Sans',sans-serif] text-[12.5px] font-bold tracking-[-0.01em] text-[var(--ink)]">
                  <CalendarClock
                    size={15}
                    strokeWidth={2.1}
                    className="text-[var(--teal)] shrink-0"
                    aria-hidden="true"
                  />
                  <span>{t('bus.dailyTimetableNote')}</span>
                </span>
                <span className="text-[12px] font-medium text-[var(--muted)] leading-snug">
                  {t('bus.dailyTimetableDesc')}
                </span>
              </div>
              <ol className="stoplist">
                {trip.stops.map(([stopName, offsetMins], x) => {
                  const isEnd = x === trip.fromIndex || x === trip.toIndex;
                  const isIn = x > trip.fromIndex && x < trip.toIndex;
                  const stopTime = formatMinutesToTime(trip.startMinutes + offsetMins);

                  return (
                    <li
                      key={x}
                      className={isEnd ? 'end' : isIn ? 'in' : ''}
                    >
                      <span className="stop-name">{stopName}</span>
                      <div className="stop-time-wrap">
                        <span className="stop-time-val" title="Estimated stop timing">
                          ~{stopTime}
                        </span>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </>
          )}
        </div>
      </div>
    </article>
  );
});

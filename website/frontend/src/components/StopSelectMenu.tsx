import React, { useState, useRef, useEffect, useMemo } from 'react';
import { MapPinned, Building2, Navigation, X } from 'lucide-react';
import { CITY_STOP_GROUPS } from '../data/transitData';
import { useLanguage } from '../context/LanguageContext';

interface StopSuggestion {
  value: string;
  isCity: boolean;
  displayText: string;
  subText?: string;
  standCount?: number;
}

interface StopSelectMenuProps {
  id: string;
  label: string;
  value: string;
  stops: string[];
  placeholder?: string;
  otherValue?: string;
  onChange: (stop: string) => void;
}

/**
 * Formats stop names matching the reference portal format:
 * e.g. "Zirakpur (Punjab), Punjab, India"
 */
export const formatLocationDisplay = (stop: string): string => {
  if (!stop) return '';
  const trimmed = stop.trim();
  if (trimmed.includes('Chandigarh')) {
    return `${trimmed}, Punjab / UT, India`;
  }
  if (trimmed.includes('Ambala')) {
    return `${trimmed}, Haryana / Punjab Border, India`;
  }
  if (trimmed.toLowerCase().includes('punjab')) {
    return `${trimmed}, India`;
  }
  return `${trimmed} (Punjab), Punjab, India`;
};

/**
 * Helper to highlight matching letters in the search results
 */
export const renderHighlightedLocation = (fullLocation: string, searchQuery: string) => {
  if (!fullLocation || typeof fullLocation !== 'string') return '';
  const q = (searchQuery || '').trim();
  if (!q) return fullLocation;

  try {
    const escaped = q.replace(/[.*+?^${}()|[\]\\-]/g, '\\$&');
    const regex = new RegExp(`(${escaped})`, 'gi');
    const parts = fullLocation.split(regex);

    return (
      <>
        {parts.map((part, idx) =>
          part.toLowerCase() === q.toLowerCase() ? (
            <mark
              key={idx}
              className="bg-transparent font-extrabold text-[var(--coral)] underline decoration-[var(--coral)] decoration-2"
            >
              {part}
            </mark>
          ) : (
            <React.Fragment key={idx}>{part}</React.Fragment>
          )
        )}
      </>
    );
  } catch {
    return fullLocation;
  }
};

export const StopSelectMenu: React.FC<StopSelectMenuProps> = ({
  id,
  label,
  value,
  stops,
  placeholder = 'Ex: Amritsar, Jalandhar...',
  otherValue,
  onChange
}) => {
  const { t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState(value || '');
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  // Sync internal query state with external value changes
  useEffect(() => {
    setQuery(value);
  }, [value]);

  // Close when clicking outside
  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  // Filter cities and stops matching typed letters (cities appear first so users don't need to know stand names)
  const filteredSuggestions = useMemo<StopSuggestion[]>(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];

    const cityMatches: StopSuggestion[] = [];
    for (const group of CITY_STOP_GROUPS) {
      const cityMatch = group.city.toLowerCase().includes(q);
      const aliasMatch = group.aliases?.some((a) => a.toLowerCase().includes(q)) ?? false;
      const stopMatch = group.stops.some((s) => s.toLowerCase().includes(q));
      if (cityMatch || aliasMatch || stopMatch) {
        const previewStands =
          group.stops.length > 1
            ? group.stops.map((s) => s.replace(/\s*Bus Stand$/i, '')).join(' · ')
            : group.stops[0];
        cityMatches.push({
          value: group.city,
          isCity: true,
          displayText: group.city,
          subText: previewStands,
          standCount: group.stops.length
        });
      }
    }

    // Prioritize cities whose name starts with query
    cityMatches.sort((a, b) => {
      const aStarts = a.displayText.toLowerCase().startsWith(q) ? 0 : 1;
      const bStarts = b.displayText.toLowerCase().startsWith(q) ? 0 : 1;
      if (aStarts !== bStarts) return aStarts - bStarts;
      return (b.standCount || 1) - (a.standCount || 1) || a.displayText.localeCompare(b.displayText);
    });

    const stopMatches: StopSuggestion[] = stops
      .filter((stop) => {
        const formatted = formatLocationDisplay(stop).toLowerCase();
        return stop.toLowerCase().includes(q) || formatted.includes(q);
      })
      .map((stop) => ({
        value: stop,
        isCity: false,
        displayText: formatLocationDisplay(stop)
      }));

    return [...cityMatches, ...stopMatches];
  }, [stops, query]);

  // Reset highlight index when filtered list changes
  useEffect(() => {
    setHighlightedIndex(0);
  }, [filteredSuggestions]);

  // Scroll active item into view
  useEffect(() => {
    if (isOpen && listRef.current) {
      const activeElement = listRef.current.children[highlightedIndex] as HTMLElement;
      if (activeElement) {
        activeElement.scrollIntoView({ block: 'nearest' });
      }
    }
  }, [highlightedIndex, isOpen]);

  const handleSelect = (stop: string) => {
    onChange(stop);
    setQuery(stop);
    setIsOpen(false);
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange('');
    setQuery('');
    setIsOpen(false);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex(prev => (prev + 1) % (filteredSuggestions.length || 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex(prev => (prev - 1 + filteredSuggestions.length) % (filteredSuggestions.length || 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filteredSuggestions[highlightedIndex]) {
        handleSelect(filteredSuggestions[highlightedIndex].value);
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  return (
    <div className="location-field-wrapper" ref={containerRef}>
      {/* Upper Label */}
      <label htmlFor={id} className="location-label">
        {label}
      </label>

      {/* Input Box matching reference style */}
      <div className={`location-input-box ${isOpen ? 'focused' : ''}`}>
        <MapPinned className="location-pin-icon" strokeWidth={2.1} aria-hidden="true" />

        <input
          ref={inputRef}
          type="text"
          id={id}
          autoComplete="off"
          maxLength={80}
          placeholder={placeholder}
          value={value}
          onChange={(e) => {
            const val = e.target.value;
            onChange(val);
            setQuery(val);
            // Open ONLY when typing letters
            if (val.trim().length > 0) {
              setIsOpen(true);
            } else {
              setIsOpen(false);
            }
          }}
          onFocus={() => {
            // Do NOT open on focus if empty; only open if user has already typed search letters
            if (query.trim().length > 0) {
              setIsOpen(true);
            }
          }}
          onKeyDown={handleKeyDown}
          className="location-input"
        />

        {/* Clear Button */}
        {value && (
          <div className="location-actions">
            <button
              type="button"
              onClick={handleClear}
              className="location-action-btn"
              title={t('stopMenu.clearText')}
              aria-label={t('stopMenu.clearText')}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Dropdown Menu - only visible when user has typed letters and has matching results or no matches */}
      {isOpen && query.trim().length > 0 && (
        <div className="location-dropdown-menu" role="listbox">
          {filteredSuggestions.length === 0 ? (
            <div className="location-empty-state">
              <span>{t('stopMenu.noMatches')} ("{query.trim()}")</span>
            </div>
          ) : (
            <ul ref={listRef} className="location-dropdown-list">
              {filteredSuggestions.slice(0, 50).map((item, index) => {
                const isHighlighted = index === highlightedIndex;
                const isSelected = value.trim().toLowerCase() === item.value.toLowerCase();
                const isOther = otherValue?.trim().toLowerCase() === item.value.toLowerCase();

                return (
                  <li
                    key={`${item.isCity ? 'city' : 'stop'}-${item.value}`}
                    role="option"
                    aria-selected={isSelected}
                    onMouseEnter={() => setHighlightedIndex(index)}
                    onClick={() => handleSelect(item.value)}
                    className={`location-menu-item ${item.isCity ? 'city-item' : ''} ${
                      isHighlighted ? 'highlighted' : ''
                    } ${isSelected ? 'selected' : ''}`}
                  >
                    {item.isCity ? (
                      <Navigation className="location-city-icon" />
                    ) : (
                      <Building2 className="location-building-icon" />
                    )}
                    <div className="location-item-content">
                      <span className="location-item-text truncate">
                        {renderHighlightedLocation(item.displayText, query)}
                      </span>
                      {item.subText && (
                        <span className="location-city-sub truncate">
                          {item.subText}
                        </span>
                      )}
                    </div>
                    {item.isCity && (
                      <span className="location-city-badge">
                        {item.standCount && item.standCount > 1
                          ? t('stopMenu.cityBadge', { count: item.standCount })
                          : t('stopMenu.citySingle')}
                      </span>
                    )}
                    {isOther && (
                      <span className="location-item-badge">
                        {t('stopMenu.opposite')}
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
};

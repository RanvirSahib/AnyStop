import 'package:intl/intl.dart';
import '../models/bus_service.dart';
import '../models/computed_trip.dart';
import '../models/filter_state.dart';

class TransitEngine {
  static const Map<String, double> classBaseRates = {
    'Mini Bus': 1.20,
    'Ordinary': 1.35,
    'HVAC Semi-Deluxe': 1.65,
    'HVAC': 1.95,
    'Volvo AC': 3.15,
  };

  static const Map<String, double> classGstRates = {
    'Mini Bus': 0.00,
    'Ordinary': 0.00,
    'HVAC Semi-Deluxe': 0.05,
    'HVAC': 0.05,
    'Volvo AC': 0.05,
  };

  /// Format minutes from midnight (0..1439) into 12-hour "hh:mm AM/PM" string
  static String formatMinutesToTime(int minutes) {
    final normalized = ((minutes % 1440) + 1440) % 1440;
    final hours24 = normalized ~/ 60;
    final mins = normalized % 60;
    final period = hours24 >= 12 ? 'PM' : 'AM';
    final hours12 = (hours24 % 12 == 0) ? 12 : hours24 % 12;
    final paddedMins = mins.toString().padLeft(2, '0');
    return '$hours12:$paddedMins $period';
  }

  /// Format duration in minutes into "Xh Ym" or "Ym"
  static String formatDuration(int mins) {
    if (mins <= 0) return '45m';
    final hours = mins ~/ 60;
    final remaining = mins % 60;
    if (hours > 0) {
      return remaining > 0 ? '${hours}h ${remaining}m' : '${hours}h';
    }
    return '${remaining}m';
  }

  /// Get current time in minutes from midnight (0..1439)
  static int getCurrentMinutes() {
    final now = DateTime.now();
    return now.hour * 60 + now.minute;
  }

  /// Return today's date formatted as YYYY-MM-DD
  static String getTodayDateString() {
    final now = DateTime.now();
    return DateFormat('yyyy-MM-dd').format(now);
  }

  /// Format YYYY-MM-DD into a friendly label like "Today • Sun, 25 Oct"
  static String formatJourneyDate(String dateStr) {
    final today = getTodayDateString();
    try {
      final d = DateTime.parse(dateStr);
      final dayName = DateFormat('EEE').format(d);
      final dayNum = d.day;
      final monthName = DateFormat('MMM').format(d);

      if (dateStr == today) {
        return 'Today • $dayName, $dayNum $monthName';
      }

      final tomorrow = DateTime.now().add(const Duration(days: 1));
      final tomorrowStr = DateFormat('yyyy-MM-dd').format(tomorrow);
      if (dateStr == tomorrowStr) {
        return 'Tomorrow • $dayName, $dayNum $monthName';
      }

      return '$dayName, $dayNum $monthName ${d.year}';
    } catch (_) {
      return 'Today';
    }
  }

  /// Compute statutory maximum price inclusive of GST
  static Map<String, int> computeMaximumPrice(String busClass, int durationMinutes) {
    final safeDuration = durationMinutes > 0 ? durationMinutes : 45;
    final baseRate = classBaseRates[busClass] ?? 1.35;
    final gstRate = classGstRates[busClass] ?? 0.00;

    final floor = busClass == 'Volvo AC'
        ? 50
        : (busClass.contains('HVAC') ? 30 : 15);

    final rawBase = (baseRate * safeDuration).clamp(floor.toDouble(), 9999.0);
    final baseFare = rawBase.round();
    final gstAmount = (baseFare * gstRate).round();
    final totalWithGst = baseFare + gstAmount;

    final maxFare = (totalWithGst / 5).round() * 5;
    final finalFare = maxFare < floor ? floor : maxFare;

    return {
      'baseFare': baseFare,
      'gstAmount': gstAmount,
      'gstRatePercent': (gstRate * 100).round(),
      'maxFare': finalFare,
    };
  }

  /// Compute matching trips and apply user filters
  static List<ComputedTrip> getMatchingTrips({
    required List<BusService> buses,
    required FilterState filters,
    int? currentMinutesOverride,
  }) {
    final from = filters.from.trim();
    final to = filters.to.trim();
    if (from.isEmpty || to.isEmpty || from == to) {
      return [];
    }

    final currentMinutes = currentMinutesOverride ?? getCurrentMinutes();
    final todayStr = getTodayDateString();
    final activeDate = filters.journeyDate.isNotEmpty ? filters.journeyDate : todayStr;
    final isToday = activeDate == todayStr;
    final isFuture = activeDate.compareTo(todayStr) > 0;
    final isPast = activeDate.compareTo(todayStr) < 0;

    final List<ComputedTrip> matched = [];

    for (final bus in buses) {
      final fromIndex = bus.stops.indexWhere((s) => s.stopName == from);
      final toIndex = bus.stops.indexWhere((s) => s.stopName == to);

      if (fromIndex >= 0 && toIndex > fromIndex) {
        final startMins = bus.startMinutes;
        final fromOffset = bus.stops[fromIndex].offsetMinutes;
        final toOffset = bus.stops[toIndex].offsetMinutes;

        final depMinutes = startMins + fromOffset;
        final arrMinutes = startMins + toOffset;
        final durationMinutes = (arrMinutes - depMinutes).clamp(10, 1440);
        final intermediateStops = (toIndex - fromIndex - 1).clamp(0, 50);

        final fareInfo = computeMaximumPrice(bus.busClass, durationMinutes);

        final diff = depMinutes - currentMinutes;
        bool hasDeparted = false;
        int minutesUntilDeparture = diff;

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

        matched.add(ComputedTrip(
          service: bus,
          fromIndex: fromIndex,
          toIndex: toIndex,
          depMinutes: depMinutes,
          arrMinutes: arrMinutes,
          durationMinutes: durationMinutes,
          intermediateStops: intermediateStops,
          estimatedFare: fareInfo['maxFare']!,
          maxFare: fareInfo['maxFare']!,
          baseFare: fareInfo['baseFare']!,
          gstAmount: fareInfo['gstAmount']!,
          gstRatePercent: fareInfo['gstRatePercent']!,
          minutesUntilDeparture: minutesUntilDeparture,
          hasDeparted: hasDeparted,
          journeyDate: activeDate,
        ));
      }
    }

    // Apply Filters
    var filtered = matched;

    // Service Type Filter
    if (filters.typeFilter == TypeFilter.express) {
      filtered = filtered.where((t) => t.isExpress).toList();
    } else if (filters.typeFilter == TypeFilter.local) {
      filtered = filtered.where((t) => !t.isExpress).toList();
    }

    // Ownership Filter
    if (filters.ownerFilter == OwnerFilter.gov) {
      filtered = filtered.where((t) => t.ownership == 'G' || t.ownership == 'gov').toList();
    } else if (filters.ownerFilter == OwnerFilter.pvt) {
      filtered = filtered.where((t) => t.ownership == 'P' || t.ownership == 'pvt').toList();
    }

    // AC Filter
    if (filters.acFilter == AcFilter.ac) {
      filtered = filtered.where((t) => t.isAc).toList();
    } else if (filters.acFilter == AcFilter.nonAc) {
      filtered = filtered.where((t) => !t.isAc).toList();
    }

    // Time Filter
    switch (filters.timeFilter) {
      case TimeFilter.now:
        if (isToday) {
          filtered = filtered.where((t) {
            final diff = t.depMinutes - currentMinutes;
            return diff >= 0 && diff <= 60;
          }).toList();
        } else {
          filtered = filtered.where((t) => t.depMinutes < 420).toList();
        }
        break;
      case TimeFilter.am:
        filtered = filtered.where((t) => t.depMinutes >= 360 && t.depMinutes < 720).toList();
        break;
      case TimeFilter.pm:
        filtered = filtered.where((t) => t.depMinutes >= 720 && t.depMinutes < 1020).toList();
        break;
      case TimeFilter.ev:
        filtered = filtered.where((t) => t.depMinutes >= 1020 && t.depMinutes <= 1440).toList();
        break;
      case TimeFilter.all:
        break;
    }

    // Sort by upcoming departure
    filtered.sort((a, b) {
      if (isFuture || isPast) {
        return a.depMinutes.compareTo(b.depMinutes);
      }
      final scoreA = a.depMinutes < currentMinutes ? a.depMinutes + 1440 : a.depMinutes;
      final scoreB = b.depMinutes < currentMinutes ? b.depMinutes + 1440 : b.depMinutes;
      return scoreA.compareTo(scoreB);
    });

    // Mark the next upcoming bus
    bool nextBusMarked = false;
    final List<ComputedTrip> result = [];
    for (final trip in filtered) {
      if (!trip.hasDeparted && !nextBusMarked) {
        result.add(trip.copyWith(isNextBus: true));
        nextBusMarked = true;
      } else {
        result.add(trip);
      }
    }

    return result;
  }
}


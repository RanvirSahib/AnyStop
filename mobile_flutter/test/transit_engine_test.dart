import 'package:flutter_test/flutter_test.dart';
import 'package:anystop/data/datasets/transit_dataset.dart';
import 'package:anystop/data/engine/transit_engine.dart';
import 'package:anystop/data/models/filter_state.dart';

void main() {
  group('TransitEngine Tests', () {
    test('Dataset has expected sizes', () {
      expect(TransitDataset.allStops.length, greaterThanOrEqualTo(143));
      expect(TransitDataset.allServices.length, greaterThanOrEqualTo(600));
      expect(TransitDataset.inquiryContacts.length, greaterThanOrEqualTo(140));
    });

    test('getMatchingTrips returns valid buses from Chandigarh to Ludhiana', () {
      final filters = FilterState(
        from: 'Chandigarh ISBT 43',
        to: 'Ludhiana Bus Stand',
        journeyDate: TransitEngine.getTodayDateString(),
        timeFilter: TimeFilter.all,
      );

      final trips = TransitEngine.getMatchingTrips(
        buses: TransitDataset.allServices,
        filters: filters,
        currentMinutesOverride: 480, // 8:00 AM
      );

      expect(trips, isNotEmpty);
      expect(trips.first.fromIndex, lessThan(trips.first.toIndex));
      expect(trips.first.estimatedFare, greaterThan(0));
      expect(trips.any((t) => t.isNextBus), isTrue);
    });

    test('getMatchingTrips filters by AC services properly', () {
      final filters = FilterState(
        from: 'Chandigarh ISBT 43',
        to: 'Ludhiana Bus Stand',
        journeyDate: TransitEngine.getTodayDateString(),
        acFilter: AcFilter.ac,
      );

      final trips = TransitEngine.getMatchingTrips(
        buses: TransitDataset.allServices,
        filters: filters,
      );

      expect(trips, isNotEmpty);
      expect(trips.every((t) => t.isAc), isTrue);
    });

    test('computeMaximumPrice adheres to Punjab statutory rates', () {
      // Ordinary 60 mins: 60 * 1.35 = 81 -> GST 0% -> round to 5 = 80
      final ordinary = TransitEngine.computeMaximumPrice('Ordinary', 60);
      expect(ordinary['baseFare'], equals(81));
      expect(ordinary['gstAmount'], equals(0));
      expect(ordinary['maxFare'], equals(80));

      // Volvo AC 120 mins: 120 * 3.15 = 378 -> GST 5% = 19 -> total 397 -> round to 5 = 395 or 400
      final volvo = TransitEngine.computeMaximumPrice('Volvo AC', 120);
      expect(volvo['baseFare'], equals(378));
      expect(volvo['gstRatePercent'], equals(5));
      expect(volvo['maxFare'], inInclusiveRange(395, 400));
    });
  });
}


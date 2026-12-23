import 'bus_service.dart';

class ComputedTrip {
  final BusService service;
  final int fromIndex;
  final int toIndex;
  final int depMinutes;
  final int arrMinutes;
  final int durationMinutes;
  final int intermediateStops;
  final int estimatedFare;
  final int maxFare;
  final int baseFare;
  final int gstAmount;
  final int gstRatePercent;
  final bool isNextBus;
  final int minutesUntilDeparture;
  final bool hasDeparted;
  final String journeyDate;

  const ComputedTrip({
    required this.service,
    required this.fromIndex,
    required this.toIndex,
    required this.depMinutes,
    required this.arrMinutes,
    required this.durationMinutes,
    required this.intermediateStops,
    required this.estimatedFare,
    required this.maxFare,
    required this.baseFare,
    required this.gstAmount,
    required this.gstRatePercent,
    this.isNextBus = false,
    required this.minutesUntilDeparture,
    required this.hasDeparted,
    required this.journeyDate,
  });

  String get id => service.id;
  String get operatorName => service.operatorName;
  String get busClass => service.busClass;
  String get serviceType => service.serviceType;
  String get ownership => service.ownership;
  bool get isAc => service.isAc;
  bool get isExpress => service.isExpress;
  String? get bookingUrl => service.bookingUrl;
  String? get notes => service.notes;
  List<StopOffset> get stops => service.stops;

  ComputedTrip copyWith({
    bool? isNextBus,
    bool? hasDeparted,
    int? minutesUntilDeparture,
  }) {
    return ComputedTrip(
      service: service,
      fromIndex: fromIndex,
      toIndex: toIndex,
      depMinutes: depMinutes,
      arrMinutes: arrMinutes,
      durationMinutes: durationMinutes,
      intermediateStops: intermediateStops,
      estimatedFare: estimatedFare,
      maxFare: maxFare,
      baseFare: baseFare,
      gstAmount: gstAmount,
      gstRatePercent: gstRatePercent,
      isNextBus: isNextBus ?? this.isNextBus,
      minutesUntilDeparture: minutesUntilDeparture ?? this.minutesUntilDeparture,
      hasDeparted: hasDeparted ?? this.hasDeparted,
      journeyDate: journeyDate,
    );
  }
}


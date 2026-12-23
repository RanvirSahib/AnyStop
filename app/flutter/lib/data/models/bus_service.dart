class StopOffset {
  final String stopName;
  final int offsetMinutes;

  const StopOffset(this.stopName, this.offsetMinutes);

  Map<String, dynamic> toJson() => {
    'stopName': stopName,
    'offsetMinutes': offsetMinutes,
  };

  factory StopOffset.fromJson(Map<String, dynamic> json) => StopOffset(
    json['stopName'] as String,
    json['offsetMinutes'] as int,
  );
}

class BusService {
  final String id;
  final String operatorName;
  final String busClass; // 'Mini Bus' | 'Ordinary' | 'HVAC Semi-Deluxe' | 'HVAC' | 'Volvo AC'
  final String serviceType; // 'E' (Express) | 'L' (Local)
  final String ownership; // 'G' (Gov) | 'P' (Pvt) | 'O' (Other)
  final bool operatesDaily;
  final String frequency;
  final int startMinutes; // Minutes from midnight (0..1439)
  final List<StopOffset> stops;
  final String? bookingUrl;
  final String? notes;

  const BusService({
    required this.id,
    required this.operatorName,
    required this.busClass,
    required this.serviceType,
    required this.ownership,
    this.operatesDaily = true,
    this.frequency = 'Daily (Mon–Sun)',
    required this.startMinutes,
    required this.stops,
    this.bookingUrl,
    this.notes,
  });

  bool get isAc =>
      busClass == 'HVAC' ||
      busClass == 'HVAC Semi-Deluxe' ||
      busClass == 'Volvo AC';

  bool get isExpress => serviceType == 'E';
}


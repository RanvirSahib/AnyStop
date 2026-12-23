enum CrowdLevel { low, moderate, heavyRush }

extension CrowdLevelExtension on CrowdLevel {
  String get label {
    switch (this) {
      case CrowdLevel.low:
        return 'Low Rush';
      case CrowdLevel.moderate:
        return 'Moderate';
      case CrowdLevel.heavyRush:
        return 'Heavy Rush';
    }
  }

  static CrowdLevel fromString(String val) {
    if (val.toLowerCase().contains('heavy')) return CrowdLevel.heavyRush;
    if (val.toLowerCase().contains('mod')) return CrowdLevel.moderate;
    return CrowdLevel.low;
  }
}

class SpottedReport {
  final String id;
  final String operatorName;
  final String stop;
  final String direction;
  final String speedType; // 'Express' | 'Local'
  final String statusNote;
  final int timestampMs;
  final CrowdLevel crowdLevel;
  final String? busClass;

  const SpottedReport({
    required this.id,
    required this.operatorName,
    required this.stop,
    required this.direction,
    required this.speedType,
    required this.statusNote,
    required this.timestampMs,
    required this.crowdLevel,
    this.busClass,
  });

  Map<String, dynamic> toJson() => {
    'id': id,
    'operatorName': operatorName,
    'stop': stop,
    'direction': direction,
    'speedType': speedType,
    'statusNote': statusNote,
    'timestampMs': timestampMs,
    'crowdLevel': crowdLevel.label,
    'busClass': busClass,
  };

  factory SpottedReport.fromJson(Map<String, dynamic> json) => SpottedReport(
    id: json['id'] as String,
    operatorName: (json['operatorName'] ?? json['operator']) as String,
    stop: json['stop'] as String,
    direction: json['direction'] as String? ?? '',
    speedType: json['speedType'] as String? ?? 'Express',
    statusNote: json['statusNote'] as String? ?? '',
    timestampMs: json['timestampMs'] as int? ?? (json['timestamp'] as int? ?? DateTime.now().millisecondsSinceEpoch),
    crowdLevel: CrowdLevelExtension.fromString(json['crowdLevel'] as String? ?? 'Low'),
    busClass: json['busClass'] as String?,
  );
}


enum TimeFilter { now, all, am, pm, ev }
enum TypeFilter { any, express, local }
enum OwnerFilter { any, gov, pvt }
enum AcFilter { any, ac, nonAc }

class FilterState {
  final String from;
  final String to;
  final String journeyDate; // YYYY-MM-DD
  final TimeFilter timeFilter;
  final TypeFilter typeFilter;
  final OwnerFilter ownerFilter;
  final AcFilter acFilter;

  const FilterState({
    this.from = '',
    this.to = '',
    required this.journeyDate,
    this.timeFilter = TimeFilter.all,
    this.typeFilter = TypeFilter.any,
    this.ownerFilter = OwnerFilter.any,
    this.acFilter = AcFilter.any,
  });

  FilterState copyWith({
    String? from,
    String? to,
    String? journeyDate,
    TimeFilter? timeFilter,
    TypeFilter? typeFilter,
    OwnerFilter? ownerFilter,
    AcFilter? acFilter,
  }) {
    return FilterState(
      from: from ?? this.from,
      to: to ?? this.to,
      journeyDate: journeyDate ?? this.journeyDate,
      timeFilter: timeFilter ?? this.timeFilter,
      typeFilter: typeFilter ?? this.typeFilter,
      ownerFilter: ownerFilter ?? this.ownerFilter,
      acFilter: acFilter ?? this.acFilter,
    );
  }
}


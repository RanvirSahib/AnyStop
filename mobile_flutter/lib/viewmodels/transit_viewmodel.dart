import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../data/datasets/transit_dataset.dart';
import '../data/engine/transit_engine.dart';
import '../data/models/computed_trip.dart';
import '../data/models/filter_state.dart';
import '../data/models/spotted_report.dart';
import '../data/models/user_session.dart';

class TransitViewModel extends ChangeNotifier {
  FilterState _filters = FilterState(
    from: 'Chandigarh ISBT 43',
    to: 'Ludhiana Bus Stand',
    journeyDate: TransitEngine.getTodayDateString(),
  );

  ThemeMode _themeMode = ThemeMode.light;
  List<ComputedTrip> _trips = [];
  final List<SpottedReport> _spottedReports = [];
  String? _expandedTripId;
  UserSession? _currentUser;

  TransitViewModel() {
    refreshTrips();
    initAuth();
  }

  FilterState get filters => _filters;
  ThemeMode get themeMode => _themeMode;
  bool get isDarkMode => _themeMode == ThemeMode.dark;
  List<ComputedTrip> get trips => _trips;
  List<SpottedReport> get spottedReports => _spottedReports;
  String? get expandedTripId => _expandedTripId;
  UserSession? get currentUser => _currentUser;
  bool get isLoggedIn => _currentUser != null && !_currentUser!.isGuest;

  Future<void> initAuth() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      final sessionJson = prefs.getString('anystop_session');
      if (sessionJson != null) {
        _currentUser = UserSession.fromJson(sessionJson);
        notifyListeners();
      }
    } catch (_) {}
  }

  Future<void> login(UserSession session) async {
    _currentUser = session;
    notifyListeners();
    try {
      final prefs = await SharedPreferences.getInstance();
      await prefs.setString('anystop_session', session.toJson());
    } catch (_) {}
  }

  Future<void> logout() async {
    _currentUser = null;
    notifyListeners();
    try {
      final prefs = await SharedPreferences.getInstance();
      await prefs.remove('anystop_session');
    } catch (_) {}
  }

  List<String> get allStops => TransitDataset.allStops;
  List<List<String>> get popularTrips => TransitDataset.popularTrips;

  void toggleTheme() {
    _themeMode = _themeMode == ThemeMode.dark ? ThemeMode.light : ThemeMode.dark;
    notifyListeners();
  }

  void setFrom(String stop) {
    _filters = _filters.copyWith(from: stop);
    refreshTrips();
  }

  void setTo(String stop) {
    _filters = _filters.copyWith(to: stop);
    refreshTrips();
  }

  void swapLocations() {
    final prevFrom = _filters.from;
    _filters = _filters.copyWith(from: _filters.to, to: prevFrom);
    refreshTrips();
  }

  void setJourneyDate(String date) {
    _filters = _filters.copyWith(journeyDate: date);
    refreshTrips();
  }

  void setTimeFilter(TimeFilter time) {
    _filters = _filters.copyWith(timeFilter: time);
    refreshTrips();
  }

  void setTypeFilter(TypeFilter type) {
    _filters = _filters.copyWith(typeFilter: type);
    refreshTrips();
  }

  void setAcFilter(AcFilter ac) {
    _filters = _filters.copyWith(acFilter: ac);
    refreshTrips();
  }

  void toggleTripExpansion(String tripId) {
    if (_expandedTripId == tripId) {
      _expandedTripId = null;
    } else {
      _expandedTripId = tripId;
    }
    notifyListeners();
  }

  void addSpottedReport(SpottedReport report) {
    _spottedReports.insert(0, report);
    notifyListeners();
  }

  void refreshTrips() {
    _trips = TransitEngine.getMatchingTrips(
      buses: TransitDataset.allServices,
      filters: _filters,
    );
    notifyListeners();
  }
}


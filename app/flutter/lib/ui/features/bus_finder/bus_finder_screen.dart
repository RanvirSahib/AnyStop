import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:provider/provider.dart';
import '../../../data/models/computed_trip.dart';
import '../../../data/models/filter_state.dart';
import '../../../viewmodels/transit_viewmodel.dart';
import '../../core/theme.dart';
import '../../widgets/anystop_logo.dart';
import '../../widgets/bus_card.dart';
import '../../widgets/location_selector_sheet.dart';
import '../auth/login_screen.dart';
import '../inquiry/inquiry_bottom_sheet.dart';
import '../spotted/spotted_feed_sheet.dart';

class BusFinderScreen extends StatelessWidget {
  const BusFinderScreen({super.key});

  void _showBookingNotice(BuildContext context, ComputedTrip trip) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: isDark ? AnyStopTheme.darkSurface : AnyStopTheme.lightSurface,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(24)),
        title: Row(
          children: [
            Container(
              padding: const EdgeInsets.all(8),
              decoration: BoxDecoration(
                color: AnyStopTheme.coral.withOpacity(0.12),
                borderRadius: BorderRadius.circular(10),
              ),
              child: const Icon(Icons.confirmation_number_outlined, color: AnyStopTheme.coral, size: 22),
            ),
            const SizedBox(width: 12),
            Text(
              'Online Booking',
              style: GoogleFonts.bricolageGrotesque(fontWeight: FontWeight.w800),
            ),
          ],
        ),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              'Direct in-app booking is coming soon for ${trip.operatorName}!',
              style: GoogleFonts.figtree(fontWeight: FontWeight.w600, fontSize: 15),
            ),
            const SizedBox(height: 10),
            Container(
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: isDark ? AnyStopTheme.darkField : AnyStopTheme.lightField,
                borderRadius: BorderRadius.circular(14),
              ),
              child: Text(
                'You can board this bus directly at the stop and purchase your physical ticket on-board with the conductor (cash or UPI accepted on most Punjab routes).',
                style: GoogleFonts.figtree(fontSize: 13, color: isDark ? AnyStopTheme.darkMuted : AnyStopTheme.lightMuted),
              ),
            ),
          ],
        ),
        actions: [
          ElevatedButton(
            onPressed: () => Navigator.pop(ctx),
            style: ElevatedButton.styleFrom(
              backgroundColor: AnyStopTheme.coral,
              foregroundColor: Colors.white,
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
            ),
            child: const Text('Understood'),
          ),
        ],
      ),
    );
  }

  void _showProfileDialog(BuildContext context, TransitViewModel vm) {
    final user = vm.currentUser;
    if (user == null) return;

    showDialog<void>(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: Colors.white,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(24)),
        contentPadding: const EdgeInsets.fromLTRB(24, 20, 24, 20),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            CircleAvatar(
              radius: 32,
              backgroundColor: AnyStopTheme.coral,
              child: Text(
                user.name.isNotEmpty ? user.name[0].toUpperCase() : 'P',
                style: const TextStyle(
                  color: Colors.white,
                  fontSize: 26,
                  fontWeight: FontWeight.w800,
                ),
              ),
            ),
            const SizedBox(height: 12),
            Text(
              user.name,
              style: GoogleFonts.bricolageGrotesque(
                fontSize: 18,
                fontWeight: FontWeight.w800,
                color: const Color(0xFF1F1A3F),
              ),
            ),
            if (user.phone != null) ...[
              const SizedBox(height: 4),
              Text(
                user.phone!,
                style: GoogleFonts.figtree(
                  fontSize: 13,
                  color: const Color(0xFF6B6589),
                ),
              ),
            ],
            if (user.email != null) ...[
              const SizedBox(height: 2),
              Text(
                user.email!,
                style: GoogleFonts.figtree(
                  fontSize: 13,
                  color: const Color(0xFF6B6589),
                ),
              ),
            ],
            const SizedBox(height: 20),
            const Divider(),
            const SizedBox(height: 10),
            Row(
              children: [
                Expanded(
                  child: OutlinedButton.icon(
                    onPressed: () {
                      Navigator.of(ctx).pop();
                      vm.logout();
                    },
                    icon: const Icon(Icons.logout_rounded, size: 16),
                    label: const Text('Log out'),
                    style: OutlinedButton.styleFrom(
                      foregroundColor: const Color(0xFFDC2626),
                      side: const BorderSide(color: Color(0xFFFEE2E2)),
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(12),
                      ),
                    ),
                  ),
                ),
                const SizedBox(width: 10),
                Expanded(
                  child: ElevatedButton(
                    onPressed: () => Navigator.of(ctx).pop(),
                    style: ElevatedButton.styleFrom(
                      backgroundColor: const Color(0xFF1F1A3F),
                      foregroundColor: Colors.white,
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(12),
                      ),
                    ),
                    child: const Text('Close'),
                  ),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final surfaceColor = isDark ? AnyStopTheme.darkSurface : AnyStopTheme.lightSurface;
    final inkColor = isDark ? AnyStopTheme.darkInk : AnyStopTheme.lightInk;
    final mutedColor = isDark ? AnyStopTheme.darkMuted : AnyStopTheme.lightMuted;
    final lineColor = isDark ? AnyStopTheme.darkLine : AnyStopTheme.lightLine;
    final fieldColor = isDark ? AnyStopTheme.darkField : AnyStopTheme.lightField;

    final vm = context.watch<TransitViewModel>();

    return Scaffold(
      backgroundColor: isDark ? AnyStopTheme.darkBg : AnyStopTheme.lightBg,
      body: SafeArea(
        child: CustomScrollView(
          physics: const BouncingScrollPhysics(),
          slivers: [
            // Top App Bar
            SliverToBoxAdapter(
              child: Container(
                padding: const EdgeInsets.fromLTRB(16, 12, 16, 12),
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    AnyStopLogo(height: 32, isDark: isDark),
                    Row(
                      children: [
                        // Inquiries Button
                        IconButton(
                          tooltip: 'Depot Inquiries',
                          icon: const Icon(Icons.phone_in_talk_rounded, size: 20),
                          onPressed: () => InquiryBottomSheet.show(context),
                        ),
                        // Spotted Button
                        Stack(
                          children: [
                            IconButton(
                              tooltip: 'Live Spotted',
                              icon: const Icon(Icons.sensors_rounded, size: 20),
                              onPressed: () => SpottedFeedSheet.show(context),
                            ),
                            if (vm.spottedReports.isNotEmpty)
                              Positioned(
                                right: 6,
                                top: 6,
                                child: Container(
                                  padding: const EdgeInsets.all(4),
                                  decoration: const BoxDecoration(
                                    color: AnyStopTheme.coral,
                                    shape: BoxShape.circle,
                                  ),
                                  child: Text(
                                    '${vm.spottedReports.length}',
                                    style: const TextStyle(
                                      color: Colors.white,
                                      fontSize: 9,
                                      fontWeight: FontWeight.bold,
                                    ),
                                  ),
                                ),
                              ),
                          ],
                        ),
                        const SizedBox(width: 4),

                        // Passenger Profile / Boarding Pass Login Button
                        if (vm.isLoggedIn)
                          GestureDetector(
                            onTap: () => _showProfileDialog(context, vm),
                            child: Container(
                              padding: const EdgeInsets.symmetric(
                                  horizontal: 8, vertical: 4),
                              decoration: BoxDecoration(
                                color: AnyStopTheme.coral.withOpacity(0.12),
                                borderRadius: BorderRadius.circular(20),
                                border: Border.all(
                                    color: AnyStopTheme.coral.withOpacity(0.3)),
                              ),
                              child: Row(
                                mainAxisSize: MainAxisSize.min,
                                children: [
                                  CircleAvatar(
                                    radius: 9,
                                    backgroundColor: AnyStopTheme.coral,
                                    child: Text(
                                      vm.currentUser!.name.isNotEmpty
                                          ? vm.currentUser!.name[0].toUpperCase()
                                          : 'P',
                                      style: const TextStyle(
                                        color: Colors.white,
                                        fontSize: 9,
                                        fontWeight: FontWeight.bold,
                                      ),
                                    ),
                                  ),
                                  const SizedBox(width: 4),
                                  ConstrainedBox(
                                    constraints:
                                        const BoxConstraints(maxWidth: 60),
                                    child: Text(
                                      vm.currentUser!.name.split(' ')[0],
                                      overflow: TextOverflow.ellipsis,
                                      style: GoogleFonts.figtree(
                                        fontSize: 11.5,
                                        fontWeight: FontWeight.w700,
                                        color: const Color(0xFF1F1A3F),
                                      ),
                                    ),
                                  ),
                                ],
                              ),
                            ),
                          )
                        else
                          TextButton.icon(
                            onPressed: () => LoginScreen.show(context),
                            icon: const Icon(Icons.person_outline_rounded,
                                size: 15),
                            label: Text(
                              'Login',
                              style: GoogleFonts.figtree(
                                fontSize: 12,
                                fontWeight: FontWeight.w700,
                              ),
                            ),
                            style: TextButton.styleFrom(
                              foregroundColor: const Color(0xFF1F1A3F),
                              backgroundColor: const Color(0xFFF0EDF7),
                              padding: const EdgeInsets.symmetric(
                                  horizontal: 8, vertical: 4),
                              shape: RoundedRectangleBorder(
                                borderRadius: BorderRadius.circular(14),
                              ),
                            ),
                          ),
                      ],
                    ),
                  ],
                ),
              ),
            ),

            // Search Header Card
            SliverToBoxAdapter(
              child: Container(
                margin: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                padding: const EdgeInsets.all(18),
                decoration: BoxDecoration(
                  color: surfaceColor,
                  borderRadius: BorderRadius.circular(24),
                  border: Border.all(color: lineColor),
                  boxShadow: [
                    BoxShadow(
                      color: Colors.black.withOpacity(0.05),
                      blurRadius: 20,
                      offset: const Offset(0, 6),
                    ),
                  ],
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'PUNJAB HIGHWAY BUS FINDER',
                      style: GoogleFonts.figtree(
                        fontSize: 11,
                        fontWeight: FontWeight.w800,
                        letterSpacing: 0.8,
                        color: AnyStopTheme.coral,
                      ),
                    ),
                    const SizedBox(height: 12),

                    // Source and Destination Stack
                    Stack(
                      alignment: Alignment.centerRight,
                      children: [
                        Column(
                          children: [
                            // From Stop
                            _buildStopSelector(
                              label: 'SOURCE / BOARDING STOP',
                              value: vm.filters.from,
                              fieldColor: fieldColor,
                              lineColor: lineColor,
                              inkColor: inkColor,
                              mutedColor: mutedColor,
                              icon: Icons.trip_origin_rounded,
                              iconColor: AnyStopTheme.coral,
                              onTap: () {
                                LocationSelectorSheet.show(
                                  context: context,
                                  title: 'Choose Departure Stop',
                                  currentSelection: vm.filters.from,
                                  allStops: vm.allStops,
                                  onSelected: vm.setFrom,
                                );
                              },
                            ),
                            const SizedBox(height: 8),
                            // To Stop
                            _buildStopSelector(
                              label: 'DESTINATION / ARRIVAL STOP',
                              value: vm.filters.to,
                              fieldColor: fieldColor,
                              lineColor: lineColor,
                              inkColor: inkColor,
                              mutedColor: mutedColor,
                              icon: Icons.location_on_rounded,
                              iconColor: AnyStopTheme.sun,
                              onTap: () {
                                LocationSelectorSheet.show(
                                  context: context,
                                  title: 'Choose Destination Stop',
                                  currentSelection: vm.filters.to,
                                  allStops: vm.allStops,
                                  onSelected: vm.setTo,
                                );
                              },
                            ),
                          ],
                        ),

                        // Swap Button
                        Positioned(
                          right: 14,
                          child: InkWell(
                            onTap: vm.swapLocations,
                            borderRadius: BorderRadius.circular(99),
                            child: Container(
                              width: 38,
                              height: 38,
                              decoration: BoxDecoration(
                                color: AnyStopTheme.coral,
                                shape: BoxShape.circle,
                                boxShadow: [
                                  BoxShadow(
                                    color: AnyStopTheme.coral.withOpacity(0.35),
                                    blurRadius: 8,
                                    offset: const Offset(0, 2),
                                  ),
                                ],
                              ),
                              child: const Icon(
                                Icons.swap_vert_rounded,
                                color: Colors.white,
                                size: 22,
                              ),
                            ),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 14),

                    // Quick Destination Pills
                    SizedBox(
                      height: 34,
                      child: ListView(
                        scrollDirection: Axis.horizontal,
                        children: [
                          _quickDestChip('Ludhiana Bus Stand', vm, isDark),
                          _quickDestChip('Chandigarh ISBT 43', vm, isDark),
                          _quickDestChip('Amritsar ISBT', vm, isDark),
                          _quickDestChip('Jalandhar Central Bus Stand', vm, isDark),
                          _quickDestChip('Patiala Central Bus Stand', vm, isDark),
                          _quickDestChip('Bathinda Central Bus Stand', vm, isDark),
                        ],
                      ),
                    ),
                    const SizedBox(height: 12),

                    // Time Filters (Now, All, Morning, Afternoon, Evening)
                    SingleChildScrollView(
                      scrollDirection: Axis.horizontal,
                      child: Row(
                        children: [
                          _timeChip('All', TimeFilter.all, vm),
                          const SizedBox(width: 6),
                          _timeChip('Next 1h', TimeFilter.now, vm),
                          const SizedBox(width: 6),
                          _timeChip('Morning', TimeFilter.am, vm),
                          const SizedBox(width: 6),
                          _timeChip('Afternoon', TimeFilter.pm, vm),
                          const SizedBox(width: 6),
                          _timeChip('Evening', TimeFilter.ev, vm),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
            ),

            // Community Sighting Callout Banner
            SliverToBoxAdapter(
              child: Container(
                margin: const EdgeInsets.symmetric(horizontal: 16, vertical: 6),
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: AnyStopTheme.teal.withOpacity(0.08),
                  borderRadius: BorderRadius.circular(16),
                  border: Border.all(color: AnyStopTheme.teal.withOpacity(0.3)),
                ),
                child: Row(
                  children: [
                    Container(
                      padding: const EdgeInsets.all(8),
                      decoration: BoxDecoration(
                        color: AnyStopTheme.teal.withOpacity(0.15),
                        shape: BoxShape.circle,
                      ),
                      child: const Icon(Icons.sensors_rounded, size: 16, color: AnyStopTheme.teal),
                    ),
                    const SizedBox(width: 10),
                    Expanded(
                      child: Text(
                        'Spot a bus at your stand? Tap the radar icon above to share live rush with fellow riders.',
                        style: GoogleFonts.figtree(
                          fontSize: 12.5,
                          fontWeight: FontWeight.w600,
                          color: isDark ? AnyStopTheme.darkInk : AnyStopTheme.lightInk,
                        ),
                      ),
                    ),
                  ],
                ),
              ),
            ),

            // Results Count & Header
            SliverToBoxAdapter(
              child: Padding(
                padding: const EdgeInsets.fromLTRB(20, 14, 20, 8),
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text(
                      '${vm.trips.length} DIRECT TIMETABLES',
                      style: GoogleFonts.figtree(
                        fontSize: 12,
                        fontWeight: FontWeight.w800,
                        letterSpacing: 0.8,
                        color: mutedColor,
                      ),
                    ),
                    Text(
                      'Stage Carriage Schedules',
                      style: GoogleFonts.figtree(
                        fontSize: 12,
                        color: mutedColor,
                      ),
                    ),
                  ],
                ),
              ),
            ),

            // Timetable Bus Cards List
            if (vm.trips.isEmpty)
              SliverToBoxAdapter(
                child: Container(
                  margin: const EdgeInsets.all(24),
                  padding: const EdgeInsets.all(32),
                  decoration: BoxDecoration(
                    color: surfaceColor,
                    borderRadius: BorderRadius.circular(20),
                    border: Border.all(color: lineColor),
                  ),
                  child: Column(
                    children: [
                      Icon(Icons.directions_bus_outlined, size: 52, color: mutedColor.withOpacity(0.4)),
                      const SizedBox(height: 14),
                      Text(
                        'No direct stage buses found',
                        style: GoogleFonts.bricolageGrotesque(
                          fontSize: 18,
                          fontWeight: FontWeight.w800,
                          color: inkColor,
                        ),
                      ),
                      const SizedBox(height: 6),
                      Text(
                        'Try switching filters or selecting a major connecting terminal like Chandigarh, Ludhiana, or Jalandhar.',
                        textAlign: TextAlign.center,
                        style: GoogleFonts.figtree(fontSize: 13.5, color: mutedColor),
                      ),
                    ],
                  ),
                ),
              )
            else
              SliverPadding(
                padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 4),
                sliver: SliverList(
                  delegate: SliverChildBuilderDelegate(
                    (context, index) {
                      final trip = vm.trips[index];
                      final isExpanded = vm.expandedTripId == trip.id;

                      return BusCard(
                        trip: trip,
                        isExpanded: isExpanded,
                        onToggleExpand: () => vm.toggleTripExpansion(trip.id),
                        onBookPressed: () => _showBookingNotice(context, trip),
                      );
                    },
                    childCount: vm.trips.length,
                  ),
                ),
              ),

            // Bottom clearance padding
            const SliverToBoxAdapter(
              child: SizedBox(height: 40),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildStopSelector({
    required String label,
    required String value,
    required Color fieldColor,
    required Color lineColor,
    required Color inkColor,
    required Color mutedColor,
    required IconData icon,
    required Color iconColor,
    required VoidCallback onTap,
  }) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(16),
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
        decoration: BoxDecoration(
          color: fieldColor,
          borderRadius: BorderRadius.circular(16),
          border: Border.all(color: lineColor),
        ),
        child: Row(
          children: [
            Icon(icon, size: 18, color: iconColor),
            const SizedBox(width: 12),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    label,
                    style: GoogleFonts.figtree(
                      fontSize: 10,
                      fontWeight: FontWeight.w800,
                      letterSpacing: 0.6,
                      color: mutedColor,
                    ),
                  ),
                  const SizedBox(height: 2),
                  Text(
                    value.isEmpty ? 'Tap to choose stop…' : value,
                    style: GoogleFonts.figtree(
                      fontSize: 15,
                      fontWeight: FontWeight.w700,
                      color: inkColor,
                    ),
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                  ),
                ],
              ),
            ),
            const SizedBox(width: 38), // Clearance for swap button
          ],
        ),
      ),
    );
  }

  Widget _quickDestChip(String name, TransitViewModel vm, bool isDark) {
    final isSelected = vm.filters.to == name;
    final shortName = name.replaceAll(' Bus Stand', '').replaceAll(' Central', '');

    return Padding(
      padding: const EdgeInsets.only(right: 6),
      child: ActionChip(
        label: Text(
          shortName,
          style: GoogleFonts.figtree(
            fontSize: 12,
            fontWeight: isSelected ? FontWeight.w700 : FontWeight.w600,
            color: isSelected ? Colors.white : (isDark ? Colors.white70 : AnyStopTheme.lightInk),
          ),
        ),
        backgroundColor: isSelected
            ? AnyStopTheme.coral
            : (isDark ? AnyStopTheme.darkField : AnyStopTheme.lightField),
        side: BorderSide(
          color: isSelected ? AnyStopTheme.coral : (isDark ? AnyStopTheme.darkLine : AnyStopTheme.lightLine),
        ),
        onPressed: () => vm.setTo(name),
      ),
    );
  }

  Widget _timeChip(String label, TimeFilter time, TransitViewModel vm) {
    final isSelected = vm.filters.timeFilter == time;
    return ChoiceChip(
      label: Text(label),
      selected: isSelected,
      selectedColor: AnyStopTheme.coral,
      labelStyle: GoogleFonts.figtree(
        color: isSelected ? Colors.white : AnyStopTheme.lightInk,
        fontWeight: isSelected ? FontWeight.w700 : FontWeight.w600,
        fontSize: 12.5,
      ),
      onSelected: (_) => vm.setTimeFilter(time),
    );
  }
}

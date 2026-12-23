import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import '../../data/engine/transit_engine.dart';
import '../../data/models/computed_trip.dart';
import '../core/theme.dart';

class BusCard extends StatelessWidget {
  final ComputedTrip trip;
  final bool isExpanded;
  final VoidCallback onToggleExpand;
  final VoidCallback onBookPressed;

  const BusCard({
    super.key,
    required this.trip,
    required this.isExpanded,
    required this.onToggleExpand,
    required this.onBookPressed,
  });

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final surfaceColor = isDark ? AnyStopTheme.darkSurface : AnyStopTheme.lightSurface;
    final inkColor = isDark ? AnyStopTheme.darkInk : AnyStopTheme.lightInk;
    final mutedColor = isDark ? AnyStopTheme.darkMuted : AnyStopTheme.lightMuted;
    final lineColor = isDark ? AnyStopTheme.darkLine : AnyStopTheme.lightLine;

    final depTimeStr = TransitEngine.formatMinutesToTime(trip.depMinutes);
    final arrTimeStr = TransitEngine.formatMinutesToTime(trip.arrMinutes);
    final durationStr = TransitEngine.formatDuration(trip.durationMinutes);

    return Container(
      margin: const EdgeInsets.only(bottom: 14),
      decoration: BoxDecoration(
        color: surfaceColor,
        borderRadius: BorderRadius.circular(20),
        border: Border.all(
          color: trip.isNextBus ? AnyStopTheme.coral.withOpacity(0.5) : lineColor,
          width: trip.isNextBus ? 1.5 : 1,
        ),
        boxShadow: [
          BoxShadow(
            color: trip.isNextBus
                ? AnyStopTheme.coral.withOpacity(0.12)
                : Colors.black.withOpacity(0.04),
            blurRadius: 16,
            offset: const Offset(0, 4),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          // Top Bar: Operator, Badges, Next Bus Tag
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 14, 16, 10),
            child: Row(
              crossAxisAlignment: CrossAxisAlignment.center,
              children: [
                // Operator Name
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        trip.operatorName,
                        style: GoogleFonts.bricolageGrotesque(
                          fontSize: 17,
                          fontWeight: FontWeight.w800,
                          color: inkColor,
                        ),
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                      ),
                      const SizedBox(height: 4),
                      Row(
                        children: [
                          _buildPill(
                            trip.isExpress ? 'Express' : 'Local',
                            trip.isExpress ? AnyStopTheme.coral : AnyStopTheme.teal,
                            trip.isExpress
                                ? AnyStopTheme.coral.withOpacity(0.12)
                                : AnyStopTheme.teal.withOpacity(0.12),
                          ),
                          const SizedBox(width: 6),
                          _buildPill(
                            trip.busClass,
                            AnyStopTheme.sun,
                            AnyStopTheme.sun.withOpacity(0.16),
                          ),
                        ],
                      ),
                    ],
                  ),
                ),

                // Next Bus Badge or Fare Pill
                Column(
                  crossAxisAlignment: CrossAxisAlignment.end,
                  children: [
                    if (trip.isNextBus)
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 3.5),
                        margin: const EdgeInsets.only(bottom: 6),
                        decoration: BoxDecoration(
                          color: AnyStopTheme.coral,
                          borderRadius: BorderRadius.circular(99),
                        ),
                        child: Row(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            const Icon(Icons.flash_on_rounded, size: 12, color: Colors.white),
                            const SizedBox(width: 2),
                            Text(
                              'NEXT BUS',
                              style: GoogleFonts.figtree(
                                fontSize: 10.5,
                                fontWeight: FontWeight.w800,
                                color: Colors.white,
                                letterSpacing: 0.5,
                              ),
                            ),
                          ],
                        ),
                      ),
                    // Price
                    RichText(
                      text: TextSpan(
                        children: [
                          TextSpan(
                            text: '₹${trip.estimatedFare}',
                            style: GoogleFonts.bricolageGrotesque(
                              fontSize: 22,
                              fontWeight: FontWeight.w800,
                              color: inkColor,
                            ),
                          ),
                          TextSpan(
                            text: ' max',
                            style: GoogleFonts.figtree(
                              fontSize: 12,
                              color: mutedColor,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ),

          Divider(color: lineColor.withOpacity(0.6), height: 1),

          // Middle Section: Departure -> Duration Line -> Arrival
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 12, 16, 12),
            child: Row(
              children: [
                // Departure Time
                Expanded(
                  flex: 3,
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        depTimeStr,
                        style: GoogleFonts.bricolageGrotesque(
                          fontSize: 20,
                          fontWeight: FontWeight.w800,
                          color: inkColor,
                        ),
                      ),
                      const SizedBox(height: 2),
                      Text(
                        trip.stops[trip.fromIndex].stopName,
                        style: GoogleFonts.figtree(
                          fontSize: 13,
                          color: mutedColor,
                          fontWeight: FontWeight.w500,
                        ),
                        maxLines: 2,
                        overflow: TextOverflow.ellipsis,
                      ),
                    ],
                  ),
                ),

                // Duration Indicator
                Expanded(
                  flex: 2,
                  child: Column(
                    children: [
                      Text(
                        durationStr,
                        style: GoogleFonts.figtree(
                          fontSize: 11.5,
                          fontWeight: FontWeight.w700,
                          color: mutedColor,
                        ),
                      ),
                      const SizedBox(height: 4),
                      Row(
                        children: [
                          Container(
                            width: 6,
                            height: 6,
                            decoration: const BoxDecoration(
                              color: AnyStopTheme.coral,
                              shape: BoxShape.circle,
                            ),
                          ),
                          Expanded(
                            child: Container(
                              height: 2.5,
                              decoration: const BoxDecoration(
                                gradient: LinearGradient(
                                  colors: [AnyStopTheme.coral, AnyStopTheme.sun],
                                ),
                              ),
                            ),
                          ),
                          const Icon(
                            Icons.arrow_forward_ios_rounded,
                            size: 10,
                            color: AnyStopTheme.sun,
                          ),
                        ],
                      ),
                      const SizedBox(height: 4),
                      Text(
                        trip.intermediateStops > 0
                            ? '${trip.intermediateStops} stops'
                            : 'Direct',
                        style: GoogleFonts.figtree(
                          fontSize: 11,
                          color: mutedColor,
                        ),
                      ),
                    ],
                  ),
                ),

                // Arrival Time
                Expanded(
                  flex: 3,
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.end,
                    children: [
                      Text(
                        arrTimeStr,
                        style: GoogleFonts.bricolageGrotesque(
                          fontSize: 20,
                          fontWeight: FontWeight.w800,
                          color: inkColor,
                        ),
                      ),
                      const SizedBox(height: 2),
                      Text(
                        trip.stops[trip.toIndex].stopName,
                        textAlign: TextAlign.end,
                        style: GoogleFonts.figtree(
                          fontSize: 13,
                          color: mutedColor,
                          fontWeight: FontWeight.w500,
                        ),
                        maxLines: 2,
                        overflow: TextOverflow.ellipsis,
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),

          // Bottom Accordion Action Row
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
            decoration: BoxDecoration(
              color: isDark ? AnyStopTheme.darkField : AnyStopTheme.lightField,
              borderRadius: const BorderRadius.vertical(bottom: Radius.circular(19)),
            ),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                // Expand stops button
                TextButton.icon(
                  onPressed: onToggleExpand,
                  style: TextButton.styleFrom(
                    padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 6),
                    minimumSize: Size.zero,
                    tapTargetSize: MaterialTapTargetSize.shrinkWrap,
                  ),
                  icon: Icon(
                    isExpanded ? Icons.keyboard_arrow_up_rounded : Icons.keyboard_arrow_down_rounded,
                    size: 18,
                    color: inkColor,
                  ),
                  label: Text(
                    isExpanded ? 'Hide stops' : 'See all stops',
                    style: GoogleFonts.figtree(
                      fontSize: 13,
                      fontWeight: FontWeight.w600,
                      color: inkColor,
                    ),
                  ),
                ),

                // Boarding / Upcoming Action
                ElevatedButton(
                  onPressed: onBookPressed,
                  style: ElevatedButton.styleFrom(
                    backgroundColor: AnyStopTheme.coral,
                    foregroundColor: Colors.white,
                    elevation: 0,
                    padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(99),
                    ),
                    minimumSize: Size.zero,
                    tapTargetSize: MaterialTapTargetSize.shrinkWrap,
                  ),
                  child: Text(
                    trip.busClass == 'Volvo AC' ? 'Book online' : 'Board at stop',
                    style: GoogleFonts.figtree(
                      fontSize: 12.5,
                      fontWeight: FontWeight.w700,
                    ),
                  ),
                ),
              ],
            ),
          ),

          // Expandable Intermediate Stops Timeline
          if (isExpanded)
            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: isDark ? AnyStopTheme.darkField.withOpacity(0.5) : AnyStopTheme.lightField.withOpacity(0.5),
                borderRadius: const BorderRadius.vertical(bottom: Radius.circular(19)),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'COMPLETE ROUTE TIMELINE',
                    style: GoogleFonts.figtree(
                      fontSize: 11,
                      fontWeight: FontWeight.w700,
                      letterSpacing: 0.8,
                      color: mutedColor,
                    ),
                  ),
                  const SizedBox(height: 12),
                  ...trip.stops.asMap().entries.map((entry) {
                    final idx = entry.key;
                    final stop = entry.value;
                    final isOrigin = idx == trip.fromIndex;
                    final isDest = idx == trip.toIndex;
                    final isEnRoute = idx > trip.fromIndex && idx < trip.toIndex;
                    final stopTimeStr = TransitEngine.formatMinutesToTime(trip.service.startMinutes + stop.offsetMinutes);

                    return Padding(
                      padding: const EdgeInsets.only(bottom: 8),
                      child: Row(
                        children: [
                          Container(
                            width: 10,
                            height: 10,
                            decoration: BoxDecoration(
                              color: isOrigin || isDest
                                  ? AnyStopTheme.coral
                                  : (isEnRoute ? AnyStopTheme.sun : mutedColor.withOpacity(0.4)),
                              shape: BoxShape.circle,
                            ),
                          ),
                          const SizedBox(width: 12),
                          Expanded(
                            child: Text(
                              stop.stopName,
                              style: GoogleFonts.figtree(
                                fontSize: 13.5,
                                fontWeight: (isOrigin || isDest) ? FontWeight.w700 : FontWeight.w500,
                                color: (isOrigin || isDest)
                                    ? inkColor
                                    : (isEnRoute ? inkColor : mutedColor),
                              ),
                            ),
                          ),
                          Text(
                            stopTimeStr,
                            style: GoogleFonts.figtree(
                              fontSize: 12.5,
                              fontWeight: FontWeight.w600,
                              color: (isOrigin || isDest) ? AnyStopTheme.coral : mutedColor,
                            ),
                          ),
                        ],
                      ),
                    );
                  }),
                ],
              ),
            ),
        ],
      ),
    );
  }

  Widget _buildPill(String text, Color textColor, Color bgColor) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 2.5),
      decoration: BoxDecoration(
        color: bgColor,
        borderRadius: BorderRadius.circular(6),
      ),
      child: Text(
        text,
        style: GoogleFonts.figtree(
          fontSize: 11,
          fontWeight: FontWeight.w700,
          color: textColor,
        ),
      ),
    );
  }
}

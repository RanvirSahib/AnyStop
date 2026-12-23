import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:provider/provider.dart';
import '../../../data/models/spotted_report.dart';
import '../../../viewmodels/transit_viewmodel.dart';
import '../../core/theme.dart';

class SpottedFeedSheet extends StatefulWidget {
  const SpottedFeedSheet({super.key});

  static Future<void> show(BuildContext context) {
    return showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (ctx) => const SpottedFeedSheet(),
    );
  }

  @override
  State<SpottedFeedSheet> createState() => _SpottedFeedSheetState();
}

class _SpottedFeedSheetState extends State<SpottedFeedSheet> {
  bool _isReporting = false;

  final TextEditingController _opCtrl = TextEditingController(text: 'PRTC PEPSU');
  final TextEditingController _stopCtrl = TextEditingController();
  final TextEditingController _noteCtrl = TextEditingController();
  String _speedType = 'Express';
  CrowdLevel _crowd = CrowdLevel.low;

  @override
  void dispose() {
    _opCtrl.dispose();
    _stopCtrl.dispose();
    _noteCtrl.dispose();
    super.dispose();
  }

  void _submitReport(TransitViewModel vm) {
    final stop = _stopCtrl.text.trim();
    if (stop.isEmpty) return;

    final report = SpottedReport(
      id: 'spot_${DateTime.now().millisecondsSinceEpoch}',
      operatorName: _opCtrl.text.trim(),
      stop: stop,
      direction: 'Towards Punjab Highway',
      speedType: _speedType,
      statusNote: _noteCtrl.text.trim().isEmpty ? 'Boarding now at stop.' : _noteCtrl.text.trim(),
      timestampMs: DateTime.now().millisecondsSinceEpoch,
      crowdLevel: _crowd,
    );

    vm.addSpottedReport(report);
    setState(() => _isReporting = false);
    _stopCtrl.clear();
    _noteCtrl.clear();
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

    return Container(
      height: MediaQuery.of(context).size.height * 0.88,
      decoration: BoxDecoration(
        color: surfaceColor,
        borderRadius: const BorderRadius.vertical(top: Radius.circular(28)),
      ),
      child: Column(
        children: [
          // Drag handle
          const SizedBox(height: 12),
          Container(
            width: 44,
            height: 5,
            decoration: BoxDecoration(
              color: mutedColor.withOpacity(0.3),
              borderRadius: BorderRadius.circular(99),
            ),
          ),
          const SizedBox(height: 16),

          // Header
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 20),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Row(
                  children: [
                    Container(
                      padding: const EdgeInsets.all(8),
                      decoration: BoxDecoration(
                        color: AnyStopTheme.coral.withOpacity(0.12),
                        borderRadius: BorderRadius.circular(10),
                      ),
                      child: const Icon(Icons.sensors_rounded, size: 20, color: AnyStopTheme.coral),
                    ),
                    const SizedBox(width: 10),
                    Text(
                      'Live Spotted at Stop',
                      style: GoogleFonts.bricolageGrotesque(
                        fontSize: 20,
                        fontWeight: FontWeight.w800,
                        color: inkColor,
                      ),
                    ),
                  ],
                ),
                IconButton(
                  icon: const Icon(Icons.close_rounded, size: 22),
                  onPressed: () => Navigator.pop(context),
                ),
              ],
            ),
          ),
          const SizedBox(height: 10),

          // Action: Report bus toggle
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 20),
            child: SizedBox(
              width: double.infinity,
              height: 44,
              child: ElevatedButton.icon(
                onPressed: () => setState(() => _isReporting = !_isReporting),
                style: ElevatedButton.styleFrom(
                  backgroundColor: _isReporting ? lineColor : AnyStopTheme.coral,
                  foregroundColor: _isReporting ? inkColor : Colors.white,
                  elevation: 0,
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(14),
                  ),
                ),
                icon: Icon(_isReporting ? Icons.keyboard_arrow_up_rounded : Icons.add_rounded, size: 20),
                label: Text(
                  _isReporting ? 'Cancel reporting' : 'Report spotted bus',
                  style: GoogleFonts.figtree(fontWeight: FontWeight.w700),
                ),
              ),
            ),
          ),
          const SizedBox(height: 12),
          Divider(color: lineColor, height: 1),

          // Content: Form or Feed
          Expanded(
            child: _isReporting
                ? _buildReportForm(fieldColor, lineColor, inkColor, mutedColor, vm)
                : _buildFeedList(inkColor, mutedColor, lineColor, isDark, vm),
          ),
        ],
      ),
    );
  }

  Widget _buildReportForm(
    Color fieldColor,
    Color lineColor,
    Color inkColor,
    Color mutedColor,
    TransitViewModel vm,
  ) {
    return ListView(
      padding: const EdgeInsets.all(20),
      children: [
        Text(
          'WHERE DID YOU SPOT THE BUS?',
          style: GoogleFonts.figtree(
            fontSize: 11,
            fontWeight: FontWeight.w800,
            letterSpacing: 0.8,
            color: mutedColor,
          ),
        ),
        const SizedBox(height: 8),
        TextField(
          controller: _stopCtrl,
          style: GoogleFonts.figtree(color: inkColor),
          decoration: InputDecoration(
            hintText: 'e.g. Kharar Chowk, Phase 8 Mohali…',
            filled: true,
            fillColor: fieldColor,
            border: OutlineInputBorder(
              borderRadius: BorderRadius.circular(14),
              borderSide: BorderSide(color: lineColor),
            ),
          ),
        ),
        const SizedBox(height: 14),

        Text(
          'OPERATOR',
          style: GoogleFonts.figtree(
            fontSize: 11,
            fontWeight: FontWeight.w800,
            letterSpacing: 0.8,
            color: mutedColor,
          ),
        ),
        const SizedBox(height: 8),
        TextField(
          controller: _opCtrl,
          style: GoogleFonts.figtree(color: inkColor),
          decoration: InputDecoration(
            hintText: 'e.g. PRTC PEPSU, Punbus, Orbit…',
            filled: true,
            fillColor: fieldColor,
            border: OutlineInputBorder(
              borderRadius: BorderRadius.circular(14),
              borderSide: BorderSide(color: lineColor),
            ),
          ),
        ),
        const SizedBox(height: 14),

        Text(
          'SPEED TYPE',
          style: GoogleFonts.figtree(
            fontSize: 11,
            fontWeight: FontWeight.w800,
            letterSpacing: 0.8,
            color: mutedColor,
          ),
        ),
        const SizedBox(height: 8),
        Row(
          children: [
            _speedChip('Express'),
            const SizedBox(width: 10),
            _speedChip('Local'),
          ],
        ),
        const SizedBox(height: 14),

        Text(
          'CROWD RUSH',
          style: GoogleFonts.figtree(
            fontSize: 11,
            fontWeight: FontWeight.w800,
            letterSpacing: 0.8,
            color: mutedColor,
          ),
        ),
        const SizedBox(height: 8),
        Row(
          children: [
            _crowdChip(CrowdLevel.low, 'Low Rush', Colors.green),
            const SizedBox(width: 8),
            _crowdChip(CrowdLevel.moderate, 'Moderate', Colors.amber),
            const SizedBox(width: 8),
            _crowdChip(CrowdLevel.heavyRush, 'Heavy', Colors.red),
          ],
        ),
        const SizedBox(height: 20),

        ElevatedButton(
          onPressed: () => _submitReport(vm),
          style: ElevatedButton.styleFrom(
            backgroundColor: AnyStopTheme.coral,
            foregroundColor: Colors.white,
            padding: const EdgeInsets.symmetric(vertical: 14),
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
          ),
          child: Text(
            'Share with Commuters',
            style: GoogleFonts.figtree(fontSize: 16, fontWeight: FontWeight.w700),
          ),
        ),
      ],
    );
  }

  Widget _speedChip(String type) {
    final isSelected = _speedType == type;
    return ChoiceChip(
      label: Text(type),
      selected: isSelected,
      selectedColor: AnyStopTheme.coral,
      labelStyle: GoogleFonts.figtree(
        color: isSelected ? Colors.white : AnyStopTheme.lightInk,
        fontWeight: FontWeight.w600,
      ),
      onSelected: (_) => setState(() => _speedType = type),
    );
  }

  Widget _crowdChip(CrowdLevel level, String label, Color color) {
    final isSelected = _crowd == level;
    return ChoiceChip(
      avatar: CircleAvatar(backgroundColor: color, radius: 4),
      label: Text(label),
      selected: isSelected,
      selectedColor: color.withOpacity(0.2),
      labelStyle: GoogleFonts.figtree(
        color: isSelected ? color : AnyStopTheme.lightInk,
        fontWeight: FontWeight.w700,
      ),
      onSelected: (_) => setState(() => _crowd = level),
    );
  }

  Widget _buildFeedList(
    Color inkColor,
    Color mutedColor,
    Color lineColor,
    bool isDark,
    TransitViewModel vm,
  ) {
    if (vm.spottedReports.isEmpty) {
      return Center(
        child: Padding(
          padding: const EdgeInsets.all(32),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Icon(Icons.sensors_rounded, size: 48, color: mutedColor.withOpacity(0.4)),
              const SizedBox(height: 14),
              Text(
                'No sightings yet today',
                style: GoogleFonts.bricolageGrotesque(
                  fontSize: 18,
                  fontWeight: FontWeight.w700,
                  color: inkColor,
                ),
              ),
              const SizedBox(height: 6),
              Text(
                'Waiting at a bus stand? Be the first commuter to report a spotted bus!',
                textAlign: TextAlign.center,
                style: GoogleFonts.figtree(fontSize: 14, color: mutedColor),
              ),
            ],
          ),
        ),
      );
    }

    return ListView.builder(
      itemCount: vm.spottedReports.length,
      physics: const BouncingScrollPhysics(),
      padding: const EdgeInsets.all(16),
      itemBuilder: (context, idx) {
        final r = vm.spottedReports[idx];
        return Container(
          margin: const EdgeInsets.only(bottom: 12),
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            color: isDark ? AnyStopTheme.darkField : AnyStopTheme.lightField,
            borderRadius: BorderRadius.circular(18),
            border: Border.all(color: lineColor),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Text(
                    r.operatorName,
                    style: GoogleFonts.bricolageGrotesque(
                      fontSize: 16,
                      fontWeight: FontWeight.w800,
                      color: inkColor,
                    ),
                  ),
                  Text(
                    r.speedType,
                    style: GoogleFonts.figtree(
                      fontSize: 12,
                      fontWeight: FontWeight.w700,
                      color: AnyStopTheme.coral,
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 4),
              Text(
                'Spotted at ${r.stop}',
                style: GoogleFonts.figtree(
                  fontSize: 14,
                  fontWeight: FontWeight.w600,
                  color: AnyStopTheme.teal,
                ),
              ),
              const SizedBox(height: 6),
              Text(
                r.statusNote,
                style: GoogleFonts.figtree(fontSize: 13.5, color: mutedColor),
              ),
            ],
          ),
        );
      },
    );
  }
}

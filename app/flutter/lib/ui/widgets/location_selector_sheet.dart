import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import '../core/theme.dart';

class LocationSelectorSheet extends StatefulWidget {
  final String title;
  final String currentSelection;
  final List<String> allStops;
  final ValueChanged<String> onSelected;

  const LocationSelectorSheet({
    super.key,
    required this.title,
    required this.currentSelection,
    required this.allStops,
    required this.onSelected,
  });

  static Future<void> show({
    required BuildContext context,
    required String title,
    required String currentSelection,
    required List<String> allStops,
    required ValueChanged<String> onSelected,
  }) {
    return showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (ctx) => LocationSelectorSheet(
        title: title,
        currentSelection: currentSelection,
        allStops: allStops,
        onSelected: onSelected,
      ),
    );
  }

  @override
  State<LocationSelectorSheet> createState() => _LocationSelectorSheetState();
}

class _LocationSelectorSheetState extends State<LocationSelectorSheet> {
  final TextEditingController _searchCtrl = TextEditingController();
  List<String> _filtered = [];

  @override
  void initState() {
    super.initState();
    _filtered = widget.allStops;
    _searchCtrl.addListener(_onSearchChanged);
  }

  void _onSearchChanged() {
    final query = _searchCtrl.text.trim().toLowerCase();
    setState(() {
      if (query.isEmpty) {
        _filtered = widget.allStops;
      } else {
        _filtered = widget.allStops
            .where((s) => s.toLowerCase().contains(query))
            .toList();
      }
    });
  }

  @override
  void dispose() {
    _searchCtrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final surfaceColor = isDark ? AnyStopTheme.darkSurface : AnyStopTheme.lightSurface;
    final inkColor = isDark ? AnyStopTheme.darkInk : AnyStopTheme.lightInk;
    final mutedColor = isDark ? AnyStopTheme.darkMuted : AnyStopTheme.lightMuted;
    final lineColor = isDark ? AnyStopTheme.darkLine : AnyStopTheme.lightLine;
    final fieldColor = isDark ? AnyStopTheme.darkField : AnyStopTheme.lightField;

    return Container(
      height: MediaQuery.of(context).size.height * 0.85,
      decoration: BoxDecoration(
        color: surfaceColor,
        borderRadius: const BorderRadius.vertical(top: Radius.circular(28)),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(0.25),
            blurRadius: 30,
            offset: const Offset(0, -6),
          ),
        ],
      ),
      child: Column(
        children: [
          // Drag Handle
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

          // Title & Close
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 20),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text(
                  widget.title,
                  style: GoogleFonts.bricolageGrotesque(
                    fontSize: 22,
                    fontWeight: FontWeight.w800,
                    color: inkColor,
                  ),
                ),
                IconButton(
                  icon: const Icon(Icons.close_rounded, size: 22),
                  onPressed: () => Navigator.pop(context),
                ),
              ],
            ),
          ),
          const SizedBox(height: 10),

          // Search Field
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 20),
            child: TextField(
              controller: _searchCtrl,
              autofocus: true,
              style: GoogleFonts.figtree(
                color: inkColor,
                fontSize: 16,
                fontWeight: FontWeight.w500,
              ),
              decoration: InputDecoration(
                hintText: 'Search any Punjab bus stand or chowk…',
                hintStyle: GoogleFonts.figtree(color: mutedColor, fontSize: 15),
                prefixIcon: const Icon(Icons.search_rounded, size: 20),
                prefixIconColor: AnyStopTheme.coral,
                suffixIcon: _searchCtrl.text.isNotEmpty
                    ? IconButton(
                        icon: const Icon(Icons.close_rounded, size: 18),
                        onPressed: () => _searchCtrl.clear(),
                      )
                    : null,
                filled: true,
                fillColor: fieldColor,
                contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
                border: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(16),
                  borderSide: BorderSide(color: lineColor),
                ),
                enabledBorder: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(16),
                  borderSide: BorderSide(color: lineColor),
                ),
                focusedBorder: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(16),
                  borderSide: const BorderSide(color: AnyStopTheme.coral, width: 2),
                ),
              ),
            ),
          ),
          const SizedBox(height: 12),

          // Quick Major Terminals
          SizedBox(
            height: 38,
            child: ListView(
              scrollDirection: Axis.horizontal,
              padding: const EdgeInsets.symmetric(horizontal: 20),
              children: [
                _quickChip('Chandigarh ISBT 43'),
                _quickChip('Ludhiana Bus Stand'),
                _quickChip('Amritsar ISBT'),
                _quickChip('Jalandhar Central Bus Stand'),
                _quickChip('Patiala Central Bus Stand'),
                _quickChip('Bathinda Central Bus Stand'),
              ],
            ),
          ),
          const SizedBox(height: 12),
          Divider(color: lineColor, height: 1),

          // List of filtered stops
          Expanded(
            child: ListView.builder(
              itemCount: _filtered.length,
              physics: const BouncingScrollPhysics(),
              itemBuilder: (context, idx) {
                final stop = _filtered[idx];
                final isSelected = stop == widget.currentSelection;

                return InkWell(
                  onTap: () {
                    widget.onSelected(stop);
                    Navigator.pop(context);
                  },
                  child: Container(
                    padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 14),
                    decoration: BoxDecoration(
                      color: isSelected
                          ? AnyStopTheme.coral.withOpacity(0.08)
                          : Colors.transparent,
                      border: Border(
                        bottom: BorderSide(color: lineColor.withOpacity(0.5)),
                      ),
                    ),
                    child: Row(
                      children: [
                        Container(
                          width: 36,
                          height: 36,
                          decoration: BoxDecoration(
                            color: isSelected
                                ? AnyStopTheme.coral
                                : (isDark ? AnyStopTheme.darkField : AnyStopTheme.lightField),
                            borderRadius: BorderRadius.circular(10),
                          ),
                          child: Icon(
                            Icons.directions_bus_filled_rounded,
                            size: 18,
                            color: isSelected ? Colors.white : AnyStopTheme.coral,
                          ),
                        ),
                        const SizedBox(width: 14),
                        Expanded(
                          child: Text(
                            stop,
                            style: GoogleFonts.figtree(
                              fontSize: 15.5,
                              fontWeight: isSelected ? FontWeight.w700 : FontWeight.w500,
                              color: isSelected ? AnyStopTheme.coral : inkColor,
                            ),
                          ),
                        ),
                        if (isSelected)
                          const Icon(
                            Icons.check_circle_rounded,
                            color: AnyStopTheme.coral,
                            size: 20,
                          ),
                      ],
                    ),
                  ),
                );
              },
            ),
          ),
        ],
      ),
    );
  }

  Widget _quickChip(String name) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final isSelected = name == widget.currentSelection;

    return Padding(
      padding: const EdgeInsets.only(right: 8),
      child: ActionChip(
        label: Text(
          name.replaceAll(' Bus Stand', '').replaceAll(' Central', ''),
          style: GoogleFonts.figtree(
            fontSize: 12.5,
            fontWeight: isSelected ? FontWeight.w700 : FontWeight.w600,
            color: isSelected ? Colors.white : (isDark ? Colors.white70 : AnyStopTheme.lightInk),
          ),
        ),
        backgroundColor: isSelected
            ? AnyStopTheme.coral
            : (isDark ? AnyStopTheme.darkField : AnyStopTheme.lightField),
        side: BorderSide(
          color: isSelected
              ? AnyStopTheme.coral
              : (isDark ? AnyStopTheme.darkLine : AnyStopTheme.lightLine),
        ),
        onPressed: () {
          widget.onSelected(name);
          Navigator.pop(context);
        },
      ),
    );
  }
}

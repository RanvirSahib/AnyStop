import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:url_launcher/url_launcher.dart';
import '../../../data/datasets/transit_dataset.dart';
import '../../../data/models/inquiry_contact.dart';
import '../../core/theme.dart';

class InquiryBottomSheet extends StatefulWidget {
  const InquiryBottomSheet({super.key});

  static Future<void> show(BuildContext context) {
    return showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (ctx) => const InquiryBottomSheet(),
    );
  }

  @override
  State<InquiryBottomSheet> createState() => _InquiryBottomSheetState();
}

class _InquiryBottomSheetState extends State<InquiryBottomSheet> {
  final TextEditingController _searchCtrl = TextEditingController();
  List<InquiryContact> _filtered = [];

  @override
  void initState() {
    super.initState();
    _filtered = TransitDataset.inquiryContacts;
    _searchCtrl.addListener(_onSearchChanged);
  }

  void _onSearchChanged() {
    final q = _searchCtrl.text.trim().toLowerCase();
    setState(() {
      if (q.isEmpty) {
        _filtered = TransitDataset.inquiryContacts;
      } else {
        _filtered = TransitDataset.inquiryContacts.where((inq) {
          return inq.title.toLowerCase().contains(q) ||
              inq.location.toLowerCase().contains(q) ||
              inq.phone.contains(q);
        }).toList();
      }
    });
  }

  @override
  void dispose() {
    _searchCtrl.dispose();
    super.dispose();
  }

  Future<void> _makeCall(String phoneNumber) async {
    final uri = Uri.parse('tel:$phoneNumber');
    if (await canLaunchUrl(uri)) {
      await launchUrl(uri);
    }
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
                        color: AnyStopTheme.teal.withOpacity(0.12),
                        borderRadius: BorderRadius.circular(10),
                      ),
                      child: const Icon(Icons.phone_in_talk_rounded, size: 20, color: AnyStopTheme.teal),
                    ),
                    const SizedBox(width: 10),
                    Text(
                      'Punjab Depot Inquiries',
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

          // Search Field
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 20),
            child: TextField(
              controller: _searchCtrl,
              style: GoogleFonts.figtree(color: inkColor, fontSize: 15),
              decoration: InputDecoration(
                hintText: 'Search city, depot or phone…',
                hintStyle: GoogleFonts.figtree(color: mutedColor, fontSize: 14),
                prefixIcon: const Icon(Icons.search_rounded, size: 20),
                prefixIconColor: AnyStopTheme.teal,
                filled: true,
                fillColor: fieldColor,
                contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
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
                  borderSide: const BorderSide(color: AnyStopTheme.teal, width: 2),
                ),
              ),
            ),
          ),
          const SizedBox(height: 12),
          Divider(color: lineColor, height: 1),

          // Contacts List
          Expanded(
            child: ListView.builder(
              itemCount: _filtered.length,
              physics: const BouncingScrollPhysics(),
              padding: const EdgeInsets.all(16),
              itemBuilder: (context, idx) {
                final inq = _filtered[idx];

                return Container(
                  margin: const EdgeInsets.only(bottom: 12),
                  padding: const EdgeInsets.all(14),
                  decoration: BoxDecoration(
                    color: isDark ? AnyStopTheme.darkField : AnyStopTheme.lightField,
                    borderRadius: BorderRadius.circular(16),
                    border: Border.all(color: lineColor),
                  ),
                  child: Row(
                    children: [
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              inq.title,
                              style: GoogleFonts.bricolageGrotesque(
                                fontSize: 16,
                                fontWeight: FontWeight.w700,
                                color: inkColor,
                              ),
                            ),
                            const SizedBox(height: 3),
                            Text(
                              inq.location,
                              style: GoogleFonts.figtree(
                                fontSize: 13,
                                color: mutedColor,
                              ),
                            ),
                            const SizedBox(height: 6),
                            Row(
                              children: [
                                Text(
                                  inq.displayPhone,
                                  style: GoogleFonts.figtree(
                                    fontSize: 13.5,
                                    fontWeight: FontWeight.w700,
                                    color: AnyStopTheme.teal,
                                  ),
                                ),
                                if (inq.timings != null) ...[
                                  const SizedBox(width: 8),
                                  Text(
                                    '• ${inq.timings}',
                                    style: GoogleFonts.figtree(
                                      fontSize: 11.5,
                                      color: mutedColor,
                                    ),
                                  ),
                                ],
                              ],
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(width: 10),
                      IconButton.filled(
                        style: IconButton.styleFrom(
                          backgroundColor: AnyStopTheme.teal,
                          foregroundColor: Colors.white,
                        ),
                        icon: const Icon(Icons.phone_rounded, size: 20),
                        onPressed: () => _makeCall(inq.phone),
                      ),
                    ],
                  ),
                );
              },
            ),
          ),
        ],
      ),
    );
  }
}

import 'package:flutter/material.dart';
import 'package:flutter_svg/flutter_svg.dart';
import 'package:google_fonts/google_fonts.dart';
import '../core/theme.dart';

class AnyStopLogo extends StatelessWidget {
  final double height;
  final bool isDark;
  final bool showSubtitle;

  const AnyStopLogo({
    super.key,
    this.height = 36,
    this.isDark = false,
    this.showSubtitle = true,
  });

  @override
  Widget build(BuildContext context) {
    return Row(
      mainAxisSize: MainAxisSize.min,
      crossAxisAlignment: CrossAxisAlignment.center,
      children: [
        // Official AnyStop Vector Emblem (Pin + Bus + Waves)
        SvgPicture.asset(
          'assets/anystop-emblem.svg',
          height: height,
          fit: BoxFit.contain,
        ),
        const SizedBox(width: 8),
        // Official Wordmark & Subtitle
        Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            RichText(
              text: TextSpan(
                children: [
                  TextSpan(
                    text: 'Any',
                    style: GoogleFonts.bricolageGrotesque(
                      fontSize: height * 0.56,
                      fontWeight: FontWeight.w800,
                      color: isDark ? Colors.white : const Color(0xFF1F1A3F),
                      letterSpacing: -0.4,
                      height: 1.05,
                    ),
                  ),
                  TextSpan(
                    text: 'Stop',
                    style: GoogleFonts.bricolageGrotesque(
                      fontSize: height * 0.56,
                      fontWeight: FontWeight.w800,
                      color: AnyStopTheme.coral,
                      letterSpacing: -0.4,
                      height: 1.05,
                    ),
                  ),
                ],
              ),
            ),
            if (showSubtitle) ...[
              const SizedBox(height: 2),
              Text(
                'PUNJAB HIGHWAY TRANSIT',
                style: GoogleFonts.figtree(
                  fontSize: (height * 0.17).clamp(6.5, 10.0),
                  fontWeight: FontWeight.w800,
                  color: AnyStopTheme.sun,
                  letterSpacing: 1.1,
                  height: 1.0,
                ),
              ),
            ],
          ],
        ),
      ],
    );
  }
}

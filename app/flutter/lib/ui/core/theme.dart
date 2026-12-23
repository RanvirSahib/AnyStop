import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

class AnyStopTheme {
  // Brand Colors
  static const Color coral = Color(0xFFFF5A4E);
  static const Color coralDark = Color(0xFFE8433A);
  static const Color sun = Color(0xFFFFB020);
  static const Color teal = Color(0xFF0B8F82);
  static const Color tealLight = Color(0xFF4DE0CF);
  static const Color night = Color(0xFF1F1A3F);

  // Light Mode Colors
  static const Color lightBg = Color(0xFFFFF5EC);
  static const Color lightSurface = Color(0xFFFFFFFF);
  static const Color lightInk = Color(0xFF231F3D);
  static const Color lightMuted = Color(0xFF6B6585);
  static const Color lightLine = Color(0xFFEBDDD0);
  static const Color lightField = Color(0xFFFFF9F3);

  // Dark Mode Colors
  static const Color darkBg = Color(0xFF15122B);
  static const Color darkSurface = Color(0xFF211C40);
  static const Color darkInk = Color(0xFFF6F1FF);
  static const Color darkMuted = Color(0xFFA9A2C8);
  static const Color darkLine = Color(0xFF342E5A);
  static const Color darkField = Color(0xFF1A1535);

  static ThemeData get lightTheme {
    final base = ThemeData.light(useMaterial3: true);
    return base.copyWith(
      scaffoldBackgroundColor: lightBg,
      colorScheme: const ColorScheme.light(
        primary: coral,
        secondary: sun,
        surface: lightSurface,
        onSurface: lightInk,
        outline: lightLine,
      ),
      textTheme: GoogleFonts.figtreeTextTheme(base.textTheme).copyWith(
        headlineLarge: GoogleFonts.bricolageGrotesque(
          fontSize: 32,
          fontWeight: FontWeight.w800,
          color: lightInk,
          letterSpacing: -0.5,
        ),
        headlineMedium: GoogleFonts.bricolageGrotesque(
          fontSize: 24,
          fontWeight: FontWeight.w800,
          color: lightInk,
        ),
        titleLarge: GoogleFonts.bricolageGrotesque(
          fontSize: 18,
          fontWeight: FontWeight.w700,
          color: lightInk,
        ),
        bodyLarge: GoogleFonts.figtree(
          fontSize: 16,
          fontWeight: FontWeight.w500,
          color: lightInk,
        ),
        bodyMedium: GoogleFonts.figtree(
          fontSize: 14,
          color: lightMuted,
        ),
      ),
      cardTheme: CardThemeData(
        color: lightSurface,
        elevation: 0,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(20),
          side: const BorderSide(color: lightLine),
        ),
      ),
    );
  }

  static ThemeData get darkTheme {
    final base = ThemeData.dark(useMaterial3: true);
    return base.copyWith(
      scaffoldBackgroundColor: darkBg,
      colorScheme: const ColorScheme.dark(
        primary: coral,
        secondary: sun,
        surface: darkSurface,
        onSurface: darkInk,
        outline: darkLine,
      ),
      textTheme: GoogleFonts.figtreeTextTheme(base.textTheme).copyWith(
        headlineLarge: GoogleFonts.bricolageGrotesque(
          fontSize: 32,
          fontWeight: FontWeight.w800,
          color: darkInk,
          letterSpacing: -0.5,
        ),
        headlineMedium: GoogleFonts.bricolageGrotesque(
          fontSize: 24,
          fontWeight: FontWeight.w800,
          color: darkInk,
        ),
        titleLarge: GoogleFonts.bricolageGrotesque(
          fontSize: 18,
          fontWeight: FontWeight.w700,
          color: darkInk,
        ),
        bodyLarge: GoogleFonts.figtree(
          fontSize: 16,
          fontWeight: FontWeight.w500,
          color: darkInk,
        ),
        bodyMedium: GoogleFonts.figtree(
          fontSize: 14,
          color: darkMuted,
        ),
      ),
      cardTheme: CardThemeData(
        color: darkSurface,
        elevation: 0,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(20),
          side: const BorderSide(color: darkLine),
        ),
      ),
    );
  }
}

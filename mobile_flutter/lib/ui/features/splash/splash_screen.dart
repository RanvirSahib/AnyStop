import 'dart:math' as math;
import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

const _navy = Color(0xFF221E45);
const _navyLight = Color(0xFF332B66);
const _orange = Color(0xFFFF8A3D);
const _yellow = Color(0xFFFFC83D);

/// Animated launch screen: the logo drops in like a map pin, signal rings
/// ripple out, a road draws underneath, then "AnyStop" appears letter by letter.
/// When it finishes it fades into [next].
class SplashScreen extends StatefulWidget {
  const SplashScreen({super.key, required this.next});

  final Widget next;

  @override
  State<SplashScreen> createState() => _SplashScreenState();
}

class _SplashScreenState extends State<SplashScreen>
    with SingleTickerProviderStateMixin {
  late final AnimationController _c;
  bool _started = false;

  @override
  void initState() {
    super.initState();
    _c = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 3400),
    );
    _c.addStatusListener((status) {
      if (status == AnimationStatus.completed) _goNext();
    });
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_started) return;
    _started = true;
    if (MediaQuery.of(context).disableAnimations) {
      _c.value = 1; // respect "reduce motion": show the end state
      _goNext();
    } else {
      _c.forward();
    }
  }

  Future<void> _goNext() async {
    await Future.delayed(const Duration(milliseconds: 500));
    if (!mounted) return;
    Navigator.of(context).pushReplacement(
      PageRouteBuilder<void>(
        transitionDuration: const Duration(milliseconds: 600),
        pageBuilder: (_, __, ___) => widget.next,
        transitionsBuilder: (_, animation, __, child) =>
            FadeTransition(opacity: animation, child: child),
      ),
    );
  }

  @override
  void dispose() {
    _c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final width = MediaQuery.of(context).size.width;
    final logo = math.min(width * 0.38, 170.0);

    return Scaffold(
      backgroundColor: _navy,
      body: AnimatedBuilder(
        animation: _c,
        builder: (context, _) {
          final t = _c.value;

          // Maps the overall 0..1 timeline to a 0..1 value for one step.
          double seg(double a, double b, [Curve curve = Curves.linear]) =>
              curve.transform(((t - a) / (b - a)).clamp(0.0, 1.0));

          final drop = seg(0, .4, Curves.bounceOut);
          final pop = seg(0, .35, Curves.easeOutBack);
          final fade = seg(0, .12);
          final glow = seg(.2, .5, Curves.easeOut);
          final radius = BorderRadius.circular(logo * .22);

          return Container(
            decoration: const BoxDecoration(
              gradient: RadialGradient(
                center: Alignment(0, -.25),
                radius: 1.1,
                colors: [_navyLight, _navy],
              ),
            ),
            child: Center(
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  SizedBox(
                    width: logo * 2.2,
                    height: logo * 2.2,
                    child: Stack(
                      alignment: Alignment.center,
                      children: [
                        CustomPaint(
                          size: Size.square(logo * 2.2),
                          painter: _RingsPainter(
                            progress: seg(.3, .85),
                            baseRadius: logo / 2,
                          ),
                        ),
                        Opacity(
                          opacity: fade,
                          child: Transform.translate(
                            offset: Offset(0, (1 - drop) * -140),
                            child: Transform.scale(
                              scale: .6 + .4 * pop,
                              child: Container(
                                decoration: BoxDecoration(
                                  borderRadius: radius,
                                  boxShadow: [
                                    BoxShadow(
                                      color: _orange.withOpacity(.45 * glow),
                                      blurRadius: 50 * glow,
                                      spreadRadius: 4 * glow,
                                    ),
                                  ],
                                ),
                                child: ClipRRect(
                                  borderRadius: radius,
                                  child: Image.asset(
                                    'assets/images/logo.png',
                                    width: logo,
                                    height: logo,
                                    fit: BoxFit.cover,
                                  ),
                                ),
                              ),
                            ),
                          ),
                        ),
                      ],
                    ),
                  ),
                  CustomPaint(
                    size: Size(logo * 1.1, 6),
                    painter: _RoadPainter(
                      progress: seg(.45, .75, Curves.easeOut),
                      shift: t,
                    ),
                  ),
                  const SizedBox(height: 24),
                  _Wordmark(t: t),
                  const SizedBox(height: 10),
                  Opacity(
                    opacity: seg(.85, 1),
                    child: Text(
                      'ANY STOP  ·  ANY BUS',
                      style: GoogleFonts.figtree(
                        color: Colors.white70,
                        fontSize: 13,
                        letterSpacing: 3,
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                  ),
                ],
              ),
            ),
          );
        },
      ),
    );
  }
}

/// "AnyStop" – each letter slides up and fades in, one after another.
class _Wordmark extends StatelessWidget {
  const _Wordmark({required this.t});

  final double t;
  static const _name = 'AnyStop';

  @override
  Widget build(BuildContext context) {
    return Row(
      mainAxisSize: MainAxisSize.min,
      children: List.generate(_name.length, (i) {
        final start = .55 + i * .04;
        final p = Curves.easeOutCubic
            .transform(((t - start) / .2).clamp(0.0, 1.0));
        return Opacity(
          opacity: p,
          child: Transform.translate(
            offset: Offset(0, (1 - p) * 26),
            child: Text(
              _name[i],
              style: GoogleFonts.bricolageGrotesque(
                fontSize: 42,
                fontWeight: FontWeight.w800,
                letterSpacing: 1,
                color: i < 3 ? Colors.white : _orange,
              ),
            ),
          ),
        );
      }),
    );
  }
}

/// Three orange signal rings that expand from the logo and fade out.
class _RingsPainter extends CustomPainter {
  _RingsPainter({required this.progress, required this.baseRadius});

  final double progress;
  final double baseRadius;

  @override
  void paint(Canvas canvas, Size size) {
    final center = size.center(Offset.zero);
    for (var k = 0; k < 3; k++) {
      final p = ((progress - k * .16) / .52).clamp(0.0, 1.0);
      if (p <= 0 || p >= 1) continue;
      final e = Curves.easeOut.transform(p);
      final paint = Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = 3
        ..color = _orange.withOpacity((1 - p) * .6);
      canvas.drawCircle(center, baseRadius * (1.0 + 1.1 * e), paint);
    }
  }

  @override
  bool shouldRepaint(_RingsPainter old) => old.progress != progress;
}

/// A yellow dashed road that grows from the centre and keeps moving.
class _RoadPainter extends CustomPainter {
  _RoadPainter({required this.progress, required this.shift});

  final double progress;
  final double shift;

  @override
  void paint(Canvas canvas, Size size) {
    final w = size.width * progress;
    if (w <= 0) return;
    final start = (size.width - w) / 2;
    final end = start + w;
    final y = size.height / 2;
    final paint = Paint()
      ..color = _yellow
      ..strokeWidth = 4
      ..strokeCap = StrokeCap.round;

    const dash = 12.0;
    const gap = 10.0;
    var x = start - ((shift * 180) % (dash + gap));
    while (x < end) {
      final a = math.max(x, start);
      final b = math.min(x + dash, end);
      if (b > a) canvas.drawLine(Offset(a, y), Offset(b, y), paint);
      x += dash + gap;
    }
  }

  @override
  bool shouldRepaint(_RoadPainter old) =>
      old.progress != progress || old.shift != shift;
}

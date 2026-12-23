import 'dart:async';
import 'dart:math' as math;
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_svg/flutter_svg.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:provider/provider.dart';
import '../../../data/models/user_session.dart';
import '../../../viewmodels/transit_viewmodel.dart';
import '../../core/theme.dart';
import '../../widgets/anystop_logo.dart';

class LoginScreen extends StatefulWidget {
  final bool canDismiss;

  const LoginScreen({super.key, this.canDismiss = true});

  static Future<void> show(BuildContext context) {
    return Navigator.of(context).push<void>(
      PageRouteBuilder<void>(
        pageBuilder: (context, animation, secondaryAnimation) =>
            const LoginScreen(),
        transitionsBuilder: (context, animation, secondaryAnimation, child) {
          const begin = Offset(0.0, 1.0);
          const end = Offset.zero;
          const curve = Curves.easeOutCubic;
          final tween =
              Tween(begin: begin, end: end).chain(CurveTween(curve: curve));
          return SlideTransition(
            position: animation.drive(tween),
            child: child,
          );
        },
      ),
    );
  }

  @override
  State<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends State<LoginScreen> {
  bool _isSignUp = false;
  final String _ticketNo = 'NO. ${math.Random().nextInt(8999) + 1000}';

  // Sign In controllers
  final TextEditingController _loginIdController = TextEditingController();
  final TextEditingController _loginOtpController = TextEditingController();
  bool _loginOtpSent = false;
  int _loginOtpCountdown = 0;
  Timer? _loginTimer;
  String? _loginDemoOtp;

  // Sign Up controllers
  final TextEditingController _nameController = TextEditingController();
  final TextEditingController _phoneController = TextEditingController();
  final TextEditingController _emailController = TextEditingController();
  final TextEditingController _signupOtpController = TextEditingController();
  bool _signupOtpSent = false;
  int _signupOtpCountdown = 0;
  Timer? _signupTimer;
  String? _signupDemoOtp;

  bool _isSubmitting = false;
  String? _errorMessage;

  @override
  void dispose() {
    _loginIdController.dispose();
    _loginOtpController.dispose();
    _loginTimer?.cancel();
    _nameController.dispose();
    _phoneController.dispose();
    _emailController.dispose();
    _signupOtpController.dispose();
    _signupTimer?.cancel();
    super.dispose();
  }

  void _sendLoginOtp() {
    final identifier = _loginIdController.text.trim();
    if (identifier.isEmpty) {
      setState(() => _errorMessage = 'Please enter your mobile number or email');
      return;
    }

    setState(() {
      _isSubmitting = true;
      _errorMessage = null;
    });

    // Simulated instant OTP dispatch (defaults to 123456 demo code)
    Future.delayed(const Duration(milliseconds: 600), () {
      if (!mounted) return;
      setState(() {
        _isSubmitting = false;
        _loginOtpSent = true;
        _loginOtpCountdown = 30;
        _loginDemoOtp = '123456';
      });

      _loginTimer?.cancel();
      _loginTimer = Timer.periodic(const Duration(seconds: 1), (timer) {
        if (_loginOtpCountdown <= 1) {
          timer.cancel();
          if (mounted) setState(() => _loginOtpCountdown = 0);
        } else {
          if (mounted) setState(() => _loginOtpCountdown--);
        }
      });
    });
  }

  void _sendSignupOtp() {
    final name = _nameController.text.trim();
    final phone = _phoneController.text.trim();
    if (name.isEmpty) {
      setState(() => _errorMessage = 'Please enter your full name');
      return;
    }
    if (phone.isEmpty || phone.replaceAll(RegExp(r'\D'), '').length < 10) {
      setState(() => _errorMessage = 'Please enter a valid 10-digit mobile number');
      return;
    }

    setState(() {
      _isSubmitting = true;
      _errorMessage = null;
    });

    Future.delayed(const Duration(milliseconds: 600), () {
      if (!mounted) return;
      setState(() {
        _isSubmitting = false;
        _signupOtpSent = true;
        _signupOtpCountdown = 30;
        _signupDemoOtp = '123456';
      });

      _signupTimer?.cancel();
      _signupTimer = Timer.periodic(const Duration(seconds: 1), (timer) {
        if (_signupOtpCountdown <= 1) {
          timer.cancel();
          if (mounted) setState(() => _signupOtpCountdown = 0);
        } else {
          if (mounted) setState(() => _signupOtpCountdown--);
        }
      });
    });
  }

  void _submitLogin() {
    final id = _loginIdController.text.trim();
    final otp = _loginOtpController.text.trim();

    if (id.isEmpty) {
      setState(() => _errorMessage = 'Please enter your mobile number or email');
      return;
    }

    if (!_loginOtpSent) {
      _sendLoginOtp();
      return;
    }

    if (otp.length != 6) {
      setState(() => _errorMessage = 'Please enter the 6-digit OTP code');
      return;
    }

    setState(() {
      _isSubmitting = true;
      _errorMessage = null;
    });

    Future.delayed(const Duration(milliseconds: 700), () {
      if (!mounted) return;
      final isEmail = id.contains('@');
      final nameGuess = isEmail ? id.split('@')[0] : 'Passenger $id';

      final session = UserSession(
        id: 'usr_${DateTime.now().millisecondsSinceEpoch}',
        name: nameGuess.isNotEmpty
            ? '${nameGuess[0].toUpperCase()}${nameGuess.substring(1)}'
            : 'Traveller',
        email: isEmail ? id : null,
        phone: !isEmail ? id : null,
        isGuest: false,
      );

      context.read<TransitViewModel>().login(session);
      _showSuccessAndClose(session.name);
    });
  }

  void _submitSignup() {
    final name = _nameController.text.trim();
    final phone = _phoneController.text.trim();
    final email = _emailController.text.trim();
    final otp = _signupOtpController.text.trim();

    if (name.isEmpty) {
      setState(() => _errorMessage = 'Please enter your full name');
      return;
    }
    if (phone.isEmpty) {
      setState(() => _errorMessage = 'Please enter your 10-digit mobile number');
      return;
    }

    if (!_signupOtpSent) {
      _sendSignupOtp();
      return;
    }

    if (otp.length != 6) {
      setState(() => _errorMessage = 'Please enter the 6-digit OTP code');
      return;
    }

    setState(() {
      _isSubmitting = true;
      _errorMessage = null;
    });

    Future.delayed(const Duration(milliseconds: 700), () {
      if (!mounted) return;
      final session = UserSession(
        id: 'usr_${DateTime.now().millisecondsSinceEpoch}',
        name: name,
        email: email.isNotEmpty ? email : null,
        phone: phone,
        isGuest: false,
      );

      context.read<TransitViewModel>().login(session);
      _showSuccessAndClose(session.name);
    });
  }

  void _continueAsGuest() {
    final guestSession = UserSession(
      id: 'guest_${DateTime.now().millisecondsSinceEpoch}',
      name: 'Traveller',
      isGuest: true,
    );
    context.read<TransitViewModel>().login(guestSession);
    Navigator.of(context).pop();
  }

  void _showSuccessAndClose(String userName) {
    showDialog<void>(
      context: context,
      barrierDismissible: false,
      builder: (ctx) => AlertDialog(
        backgroundColor: Colors.white,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(24)),
        content: Padding(
          padding: const EdgeInsets.symmetric(vertical: 16),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Container(
                width: 64,
                height: 64,
                decoration: const BoxDecoration(
                  color: Color(0xFFE8F8F5),
                  shape: BoxShape.circle,
                ),
                child: const Icon(
                  Icons.check_circle_rounded,
                  color: AnyStopTheme.teal,
                  size: 44,
                ),
              ),
              const SizedBox(height: 16),
              Text(
                'Boarding Pass Ready!',
                style: GoogleFonts.bricolageGrotesque(
                  fontSize: 20,
                  fontWeight: FontWeight.w800,
                  color: const Color(0xFF1F1A3F),
                ),
              ),
              const SizedBox(height: 8),
              Text(
                'Welcome aboard, $userName. Your Punjab transit pass is activated.',
                textAlign: TextAlign.center,
                style: GoogleFonts.figtree(
                  fontSize: 14,
                  color: const Color(0xFF6B6589),
                ),
              ),
            ],
          ),
        ),
      ),
    );

    Future.delayed(const Duration(milliseconds: 1400), () {
      if (mounted) {
        Navigator.of(context).pop(); // dismiss dialog
        Navigator.of(context).pop(); // dismiss login screen
      }
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFF1B1738),
      body: Stack(
        children: [
          // Background Doodle Wallpaper
          Positioned.fill(
            child: Opacity(
              opacity: 0.05,
              child: SvgPicture.asset(
                'assets/transit-doodle-light.svg',
                fit: BoxFit.cover,
              ),
            ),
          ),

          SafeArea(
            child: Column(
              children: [
                // Header Bar
                Padding(
                  padding: const EdgeInsets.fromLTRB(20, 14, 20, 10),
                  child: Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      const AnyStopLogo(height: 32, isDark: true),
                      if (widget.canDismiss)
                        TextButton(
                          onPressed: _continueAsGuest,
                          style: TextButton.styleFrom(
                            foregroundColor: const Color(0xFFDAD3F2),
                            padding: const EdgeInsets.symmetric(
                                horizontal: 12, vertical: 6),
                          ),
                          child: Text(
                            'Skip as Guest',
                            style: GoogleFonts.figtree(
                              fontSize: 13,
                              fontWeight: FontWeight.w600,
                            ),
                          ),
                        ),
                    ],
                  ),
                ),

                // Scrollable Ticket Content
                Expanded(
                  child: SingleChildScrollView(
                    padding: const EdgeInsets.fromLTRB(20, 8, 20, 24),
                    child: Center(
                      child: ConstrainedBox(
                        constraints: const BoxConstraints(maxWidth: 440),
                        child: _buildTicketCard(),
                      ),
                    ),
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildTicketCard() {
    return Container(
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(24),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(0.35),
            blurRadius: 28,
            offset: const Offset(0, 12),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          // Ticket Header Strip
          Container(
            padding: const EdgeInsets.fromLTRB(20, 16, 20, 14),
            decoration: const BoxDecoration(
              color: Color(0xFFF7F5FA),
              borderRadius: BorderRadius.only(
                topLeft: Radius.circular(24),
                topRight: Radius.circular(24),
              ),
            ),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Row(
                  children: [
                    Container(
                      padding: const EdgeInsets.symmetric(
                          horizontal: 8, vertical: 4),
                      decoration: BoxDecoration(
                        color: AnyStopTheme.coral.withOpacity(0.12),
                        borderRadius: BorderRadius.circular(6),
                      ),
                      child: Text(
                        'PUNJAB BOARDING PASS',
                        style: GoogleFonts.figtree(
                          fontSize: 10,
                          fontWeight: FontWeight.w800,
                          color: AnyStopTheme.coral,
                          letterSpacing: 0.8,
                        ),
                      ),
                    ),
                  ],
                ),
                Text(
                  _ticketNo,
                  style: GoogleFonts.dmMono(
                    fontSize: 12,
                    fontWeight: FontWeight.w700,
                    color: const Color(0xFF6B6589),
                    letterSpacing: 1,
                  ),
                ),
              ],
            ),
          ),

          // Mode Selector Tabs (Sign In vs Sign Up)
          Padding(
            padding: const EdgeInsets.fromLTRB(20, 16, 20, 8),
            child: Container(
              padding: const EdgeInsets.all(4),
              decoration: BoxDecoration(
                color: const Color(0xFFF0EDF7),
                borderRadius: BorderRadius.circular(14),
              ),
              child: Row(
                children: [
                  Expanded(
                    child: _buildTabButton(
                      title: 'Board (Sign In)',
                      isSelected: !_isSignUp,
                      onTap: () => setState(() {
                        _isSignUp = false;
                        _errorMessage = null;
                      }),
                    ),
                  ),
                  Expanded(
                    child: _buildTabButton(
                      title: 'Issue Pass (Sign Up)',
                      isSelected: _isSignUp,
                      onTap: () => setState(() {
                        _isSignUp = true;
                        _errorMessage = null;
                      }),
                    ),
                  ),
                ],
              ),
            ),
          ),

          // Form Body
          Padding(
            padding: const EdgeInsets.fromLTRB(20, 12, 20, 20),
            child: _isSignUp ? _buildSignUpForm() : _buildSignInForm(),
          ),

          // Dashed Divider with Notches
          Row(
            children: [
              Container(
                width: 14,
                height: 28,
                decoration: const BoxDecoration(
                  color: Color(0xFF1B1738),
                  borderRadius: BorderRadius.only(
                    topRight: Radius.circular(14),
                    bottomRight: Radius.circular(14),
                  ),
                ),
              ),
              Expanded(
                child: LayoutBuilder(
                  builder: (context, constraints) {
                    final count = (constraints.maxWidth / 10).floor();
                    return Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: List.generate(
                        count,
                        (_) => const SizedBox(
                          width: 5,
                          height: 1.5,
                          child: DecoratedBox(
                            decoration:
                                BoxDecoration(color: Color(0xFFDDD8EC)),
                          ),
                        ),
                      ),
                    );
                  },
                ),
              ),
              Container(
                width: 14,
                height: 28,
                decoration: const BoxDecoration(
                  color: Color(0xFF1B1738),
                  borderRadius: BorderRadius.only(
                    topLeft: Radius.circular(14),
                    bottomLeft: Radius.circular(14),
                  ),
                ),
              ),
            ],
          ),

          // Ticket Bottom Stub (Barcode & Guarantee)
          Padding(
            padding: const EdgeInsets.fromLTRB(24, 16, 24, 20),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'PUNBUS · PRTC · CTU VERIFIED',
                      style: GoogleFonts.figtree(
                        fontSize: 9.5,
                        fontWeight: FontWeight.w700,
                        color: const Color(0xFF8E8AA8),
                        letterSpacing: 0.5,
                      ),
                    ),
                    const SizedBox(height: 2),
                    Text(
                      'Instant seat status & timing alerts',
                      style: GoogleFonts.figtree(
                        fontSize: 11,
                        color: const Color(0xFF6B6589),
                      ),
                    ),
                  ],
                ),
                // Decorative Barcode
                Row(
                  children: [1, 3, 1, 2, 4, 1, 3, 2, 1, 4, 2, 1, 3].map((w) {
                    return Container(
                      width: w * 1.5,
                      height: 24,
                      margin: const EdgeInsets.only(left: 2),
                      color: const Color(0xFF332B66),
                    );
                  }).toList(),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildTabButton({
    required String title,
    required bool isSelected,
    required VoidCallback onTap,
  }) {
    return GestureDetector(
      onTap: onTap,
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 200),
        padding: const EdgeInsets.symmetric(vertical: 10),
        decoration: BoxDecoration(
          color: isSelected ? Colors.white : Colors.transparent,
          borderRadius: BorderRadius.circular(11),
          boxShadow: isSelected
              ? [
                  BoxShadow(
                    color: Colors.black.withOpacity(0.06),
                    blurRadius: 6,
                    offset: const Offset(0, 2),
                  ),
                ]
              : null,
        ),
        child: Text(
          title,
          textAlign: TextAlign.center,
          style: GoogleFonts.figtree(
            fontSize: 12.5,
            fontWeight: isSelected ? FontWeight.w800 : FontWeight.w600,
            color: isSelected
                ? const Color(0xFF1F1A3F)
                : const Color(0xFF8E8AA8),
          ),
        ),
      ),
    );
  }

  Widget _buildSignInForm() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Text(
          'Board with your pass',
          style: GoogleFonts.bricolageGrotesque(
            fontSize: 18,
            fontWeight: FontWeight.w800,
            color: const Color(0xFF1F1A3F),
          ),
        ),
        const SizedBox(height: 4),
        Text(
          'Enter mobile number or email for passwordless OTP verification.',
          style: GoogleFonts.figtree(
            fontSize: 12.5,
            color: const Color(0xFF6B6589),
          ),
        ),
        const SizedBox(height: 16),

        // Mobile / Email Input
        _buildTextField(
          controller: _loginIdController,
          label: 'MOBILE NUMBER OR EMAIL',
          hint: 'e.g. 9876543210 or rider@anystop.com',
          icon: Icons.badge_outlined,
          keyboardType: TextInputType.emailAddress,
        ),
        const SizedBox(height: 14),

        // 6-digit OTP Field
        _buildOtpField(
          controller: _loginOtpController,
          isSent: _loginOtpSent,
          countdown: _loginOtpCountdown,
          onSend: _sendLoginOtp,
          demoOtp: _loginDemoOtp,
          onAutofillDemo: () {
            if (_loginDemoOtp != null) {
              _loginOtpController.text = _loginDemoOtp!;
            }
          },
        ),

        if (_errorMessage != null) ...[
          const SizedBox(height: 12),
          _buildErrorBanner(_errorMessage!),
        ],

        const SizedBox(height: 18),

        // Primary Action
        _buildPrimaryButton(
          title: _loginOtpSent ? 'Board bus with pass →' : 'Send login OTP →',
          onTap: _submitLogin,
        ),

        const SizedBox(height: 12),
        Center(
          child: TextButton(
            onPressed: _continueAsGuest,
            child: Text(
              'Or search buses as guest',
              style: GoogleFonts.figtree(
                fontSize: 12.5,
                fontWeight: FontWeight.w600,
                color: const Color(0xFF8E8AA8),
              ),
            ),
          ),
        ),
      ],
    );
  }

  Widget _buildSignUpForm() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Text(
          'Issue new boarding pass',
          style: GoogleFonts.bricolageGrotesque(
            fontSize: 18,
            fontWeight: FontWeight.w800,
            color: const Color(0xFF1F1A3F),
          ),
        ),
        const SizedBox(height: 4),
        Text(
          'Activate your digital passenger pass across Punjab routes.',
          style: GoogleFonts.figtree(
            fontSize: 12.5,
            color: const Color(0xFF6B6589),
          ),
        ),
        const SizedBox(height: 16),

        _buildTextField(
          controller: _nameController,
          label: 'FULL NAME',
          hint: 'e.g. Ranvir Singh',
          icon: Icons.person_outline_rounded,
        ),
        const SizedBox(height: 12),

        _buildTextField(
          controller: _phoneController,
          label: '10-DIGIT MOBILE NUMBER',
          hint: 'e.g. 9815012345',
          icon: Icons.phone_android_rounded,
          keyboardType: TextInputType.phone,
        ),
        const SizedBox(height: 12),

        _buildTextField(
          controller: _emailController,
          label: 'EMAIL ADDRESS (OPTIONAL)',
          hint: 'e.g. passenger@gmail.com',
          icon: Icons.mail_outline_rounded,
          keyboardType: TextInputType.emailAddress,
        ),
        const SizedBox(height: 14),

        _buildOtpField(
          controller: _signupOtpController,
          isSent: _signupOtpSent,
          countdown: _signupOtpCountdown,
          onSend: _sendSignupOtp,
          demoOtp: _signupDemoOtp,
          onAutofillDemo: () {
            if (_signupDemoOtp != null) {
              _signupOtpController.text = _signupDemoOtp!;
            }
          },
        ),

        if (_errorMessage != null) ...[
          const SizedBox(height: 12),
          _buildErrorBanner(_errorMessage!),
        ],

        const SizedBox(height: 18),

        _buildPrimaryButton(
          title: _signupOtpSent
              ? 'Issue my boarding pass →'
              : 'Send verification code →',
          onTap: _submitSignup,
        ),
      ],
    );
  }

  Widget _buildTextField({
    required TextEditingController controller,
    required String label,
    required String hint,
    required IconData icon,
    TextInputType keyboardType = TextInputType.text,
  }) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          label,
          style: GoogleFonts.figtree(
            fontSize: 10,
            fontWeight: FontWeight.w800,
            color: const Color(0xFF6B6589),
            letterSpacing: 0.6,
          ),
        ),
        const SizedBox(height: 6),
        Container(
          decoration: BoxDecoration(
            color: const Color(0xFFF9F8FC),
            borderRadius: BorderRadius.circular(12),
            border: Border.all(color: const Color(0xFFE4DFEE)),
          ),
          child: TextField(
            controller: controller,
            keyboardType: keyboardType,
            style: GoogleFonts.figtree(
              fontSize: 14,
              fontWeight: FontWeight.w600,
              color: const Color(0xFF1F1A3F),
            ),
            decoration: InputDecoration(
              isDense: true,
              contentPadding:
                  const EdgeInsets.symmetric(horizontal: 12, vertical: 12),
              hintText: hint,
              hintStyle: GoogleFonts.figtree(
                fontSize: 13,
                fontWeight: FontWeight.w500,
                color: const Color(0xFF9E99B4),
              ),
              prefixIcon: Icon(icon, size: 18, color: const Color(0xFF8E8AA8)),
              border: InputBorder.none,
            ),
          ),
        ),
      ],
    );
  }

  Widget _buildOtpField({
    required TextEditingController controller,
    required bool isSent,
    required int countdown,
    required VoidCallback onSend,
    String? demoOtp,
    VoidCallback? onAutofillDemo,
  }) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text(
              'ONE-TIME PASSWORD (OTP)',
              style: GoogleFonts.figtree(
                fontSize: 10,
                fontWeight: FontWeight.w800,
                color: const Color(0xFF6B6589),
                letterSpacing: 0.6,
              ),
            ),
            if (isSent && countdown > 0)
              Text(
                'Resend in ${countdown}s',
                style: GoogleFonts.figtree(
                  fontSize: 11,
                  fontWeight: FontWeight.w700,
                  color: AnyStopTheme.coral,
                ),
              ),
          ],
        ),
        const SizedBox(height: 6),
        Container(
          decoration: BoxDecoration(
            color: const Color(0xFFF9F8FC),
            borderRadius: BorderRadius.circular(12),
            border: Border.all(color: const Color(0xFFE4DFEE)),
          ),
          child: Row(
            children: [
              Expanded(
                child: TextField(
                  controller: controller,
                  keyboardType: TextInputType.number,
                  inputFormatters: [
                    FilteringTextInputFormatter.digitsOnly,
                    LengthLimitingTextInputFormatter(6),
                  ],
                  style: GoogleFonts.dmMono(
                    fontSize: 15,
                    fontWeight: FontWeight.w700,
                    letterSpacing: 3,
                    color: const Color(0xFF1F1A3F),
                  ),
                  decoration: InputDecoration(
                    isDense: true,
                    contentPadding: const EdgeInsets.symmetric(
                        horizontal: 14, vertical: 12),
                    hintText: isSent ? 'Enter 6-digit OTP' : "Click 'Send OTP'",
                    hintStyle: GoogleFonts.figtree(
                      fontSize: 13,
                      fontWeight: FontWeight.w500,
                      letterSpacing: 0,
                      color: const Color(0xFF9E99B4),
                    ),
                    border: InputBorder.none,
                  ),
                ),
              ),
              Padding(
                padding: const EdgeInsets.only(right: 6),
                child: ElevatedButton(
                  onPressed: countdown > 0 ? null : onSend,
                  style: ElevatedButton.styleFrom(
                    backgroundColor: const Color(0xFF28224E),
                    foregroundColor: Colors.white,
                    elevation: 0,
                    padding:
                        const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(8),
                    ),
                  ),
                  child: Text(
                    isSent
                        ? (countdown > 0 ? '${countdown}s' : 'Resend')
                        : 'Send OTP',
                    style: GoogleFonts.figtree(
                      fontSize: 12,
                      fontWeight: FontWeight.w700,
                    ),
                  ),
                ),
              ),
            ],
          ),
        ),
        if (demoOtp != null) ...[
          const SizedBox(height: 6),
          GestureDetector(
            onTap: onAutofillDemo,
            child: Container(
              padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
              decoration: BoxDecoration(
                color: const Color(0xFFFFF7ED),
                borderRadius: BorderRadius.circular(8),
                border: Border.all(color: const Color(0xFFFFEDD5)),
              ),
              child: Row(
                mainAxisSize: MainAxisSize.min,
                children: [
                  const Icon(Icons.bolt_rounded,
                      size: 14, color: AnyStopTheme.sun),
                  const SizedBox(width: 4),
                  Text(
                    'Demo code: $demoOtp (tap to auto-fill)',
                    style: GoogleFonts.figtree(
                      fontSize: 11.5,
                      fontWeight: FontWeight.w700,
                      color: const Color(0xFF9A3412),
                    ),
                  ),
                ],
              ),
            ),
          ),
        ],
      ],
    );
  }

  Widget _buildErrorBanner(String message) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
      decoration: BoxDecoration(
        color: const Color(0xFFFEF2F2),
        borderRadius: BorderRadius.circular(8),
        border: Border.all(color: const Color(0xFFFEE2E2)),
      ),
      child: Row(
        children: [
          const Icon(Icons.error_outline_rounded,
              size: 16, color: Color(0xFFDC2626)),
          const SizedBox(width: 8),
          Expanded(
            child: Text(
              message,
              style: GoogleFonts.figtree(
                fontSize: 12,
                fontWeight: FontWeight.w600,
                color: const Color(0xFFDC2626),
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildPrimaryButton({
    required String title,
    required VoidCallback onTap,
  }) {
    return Container(
      height: 48,
      decoration: BoxDecoration(
        gradient: const LinearGradient(
          colors: [AnyStopTheme.coral, AnyStopTheme.sun],
          begin: Alignment.centerLeft,
          end: Alignment.centerRight,
        ),
        borderRadius: BorderRadius.circular(14),
        boxShadow: [
          BoxShadow(
            color: AnyStopTheme.coral.withOpacity(0.32),
            blurRadius: 12,
            offset: const Offset(0, 4),
          ),
        ],
      ),
      child: ElevatedButton(
        onPressed: _isSubmitting ? null : onTap,
        style: ElevatedButton.styleFrom(
          backgroundColor: Colors.transparent,
          shadowColor: Colors.transparent,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(14),
          ),
        ),
        child: _isSubmitting
            ? const SizedBox(
                width: 20,
                height: 20,
                child: CircularProgressIndicator(
                  strokeWidth: 2,
                  valueColor: AlwaysStoppedAnimation<Color>(Colors.white),
                ),
              )
            : Text(
                title,
                style: GoogleFonts.bricolageGrotesque(
                  fontSize: 15,
                  fontWeight: FontWeight.w800,
                  color: Colors.white,
                  letterSpacing: 0.3,
                ),
              ),
      ),
    );
  }
}


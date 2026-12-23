import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import 'splash_screen.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  SystemChrome.setSystemUIOverlayStyle(SystemUiOverlayStyle.light);
  runApp(const AnyStopApp());
}

class AnyStopApp extends StatelessWidget {
  const AnyStopApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'AnyStop',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        useMaterial3: true,
        colorSchemeSeed: const Color(0xFFFF8A3D),
      ),
      home: const SplashScreen(next: HomeScreen()),
    );
  }
}

/// Placeholder: replace with your real home / bus finder screen.
class HomeScreen extends StatelessWidget {
  const HomeScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return const Scaffold(
      body: Center(child: Text('AnyStop home')),
    );
  }
}

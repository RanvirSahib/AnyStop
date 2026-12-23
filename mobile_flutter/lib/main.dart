import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:provider/provider.dart';
import 'ui/core/theme.dart';
import 'ui/features/bus_finder/bus_finder_screen.dart';
import 'ui/features/splash/splash_screen.dart';
import 'viewmodels/transit_viewmodel.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();

  // Edge to edge system navigation
  SystemChrome.setSystemUIOverlayStyle(
    const SystemUiOverlayStyle(
      statusBarColor: Colors.transparent,
      statusBarIconBrightness: Brightness.dark,
      systemNavigationBarColor: Colors.transparent,
    ),
  );

  runApp(
    MultiProvider(
      providers: [
        ChangeNotifierProvider(create: (_) => TransitViewModel()),
      ],
      child: const AnyStopApp(),
    ),
  );
}

class AnyStopApp extends StatelessWidget {
  const AnyStopApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'AnyStop',
      debugShowCheckedModeBanner: false,
      theme: AnyStopTheme.lightTheme,
      themeMode: ThemeMode.light,
      home: const SplashScreen(next: BusFinderScreen()),
    );
  }
}

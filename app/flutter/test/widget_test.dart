import 'package:flutter_test/flutter_test.dart';
import 'package:provider/provider.dart';
import 'package:anystop/main.dart';
import 'package:anystop/ui/features/bus_finder/bus_finder_screen.dart';
import 'package:anystop/ui/features/splash/splash_screen.dart';
import 'package:anystop/ui/widgets/anystop_logo.dart';
import 'package:anystop/viewmodels/transit_viewmodel.dart';

void main() {
  testWidgets('AnyStopApp smoke test', (WidgetTester tester) async {
    await tester.pumpWidget(
      ChangeNotifierProvider(
        create: (_) => TransitViewModel(),
        child: const AnyStopApp(),
      ),
    );

    // Initial frame mounts SplashScreen
    expect(find.byType(SplashScreen), findsOneWidget);

    // Advance through the 3400ms splash animation + 500ms delay
    await tester.pump(const Duration(milliseconds: 3500));
    await tester.pump(const Duration(milliseconds: 600));
    await tester.pumpAndSettle();

    // Verify AnyStop root components and branding
    expect(find.byType(BusFinderScreen), findsOneWidget);
    expect(find.byType(AnyStopLogo), findsOneWidget);
  });
}

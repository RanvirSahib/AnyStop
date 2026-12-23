import esbuild from 'esbuild';
import fs from 'fs';

async function generate() {
  console.log('Compiling src/data/transitData.ts via esbuild...');
  const result = await esbuild.build({
    entryPoints: ['src/data/transitData.ts'],
    bundle: true,
    format: 'cjs',
    write: false,
  });

  const code = result.outputFiles[0].text;
  const module = { exports: {} };
  const exports = module.exports;
  eval(code);

  const { ALL_PUNJAB_LOCATIONS, BUS_SERVICES, INQUIRY_CONTACTS, POPULAR_TRIPS } = module.exports;

  console.log(`Loaded ${ALL_PUNJAB_LOCATIONS.length} stops, ${BUS_SERVICES.length} services, ${INQUIRY_CONTACTS.length} inquiries.`);

  const outDartPath = 'c:\\AnyStop\\mobile_flutter\\lib\\data\\datasets\\transit_dataset.dart';

  let dart = `// Generated from src/data/transitData.ts - Pure Dart Native Dataset
import '../models/bus_service.dart';
import '../models/inquiry_contact.dart';

class TransitDataset {
  static const List<String> allStops = [
${ALL_PUNJAB_LOCATIONS.map(s => `    ${JSON.stringify(s)},`).join('\n')}
  ];

  static const List<List<String>> popularTrips = [
${POPULAR_TRIPS.map(([f, t]) => `    [${JSON.stringify(f)}, ${JSON.stringify(t)}],`).join('\n')}
  ];

  static const List<InquiryContact> inquiryContacts = [
${INQUIRY_CONTACTS.map(inq => `    InquiryContact(
      id: ${JSON.stringify(inq.id)},
      title: ${JSON.stringify(inq.title)},
      location: ${JSON.stringify(inq.location)},
      phone: ${JSON.stringify(inq.phone)},
      displayPhone: ${JSON.stringify(inq.displayPhone)},
      category: ${JSON.stringify(inq.category)},
      timings: ${inq.timings ? JSON.stringify(inq.timings) : 'null'},
      notes: ${JSON.stringify(inq.notes)},
    ),`).join('\n')}
  ];

  static final List<BusService> allServices = [
${BUS_SERVICES.map(srv => {
  const stopsCode = srv.stops.map(([name, offset]) => `        StopOffset(${JSON.stringify(name)}, ${offset}),`).join('\n');
  return `    BusService(
      id: ${JSON.stringify(srv.id)},
      operatorName: ${JSON.stringify(srv.operator)},
      busClass: ${JSON.stringify(srv.busClass)},
      serviceType: ${JSON.stringify(srv.serviceType)},
      ownership: ${JSON.stringify(srv.ownership)},
      operatesDaily: ${srv.operatesDaily !== false},
      frequency: ${JSON.stringify(srv.frequency || 'Daily (Mon–Sun)')},
      startMinutes: ${srv.startMinutes},
      stops: const [
${stopsCode}
      ],
      bookingUrl: ${srv.bookingUrl ? JSON.stringify(srv.bookingUrl) : 'null'},
      notes: ${srv.notes ? JSON.stringify(srv.notes) : 'null'},
    ),`;
}).join('\n')}
  ];
}
`;

  fs.writeFileSync(outDartPath, dart, 'utf8');
  console.log(`Successfully generated ${outDartPath} (${Math.round(dart.length / 1024)} KB)`);
}

generate().catch(console.error);

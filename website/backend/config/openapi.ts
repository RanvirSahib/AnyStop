export const openApiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'AnyStop Punjab Transit API',
    version: '1.0.0',
    description:
      'REST API for AnyStop — Punjab stage carriage bus timetables, intercity corridors, statutory GST-inclusive maximum fares, official bus stand helplines across all 23 districts, and live rider-spotted bus updates.',
    contact: {
      name: 'AnyStop Support',
      email: 'support.anystop@gmail.com',
    },
  },
  servers: [
    {
      url: 'http://localhost:4000',
      description: 'Local AnyStop API Server',
    },
    {
      url: '/',
      description: 'Current Origin',
    },
  ],
  tags: [
    { name: 'Health', description: 'API service health and dataset statistics' },
    { name: 'Stops & Corridors', description: 'Bus stands, grouped city stops, and popular corridors' },
    { name: 'Buses & Timetables', description: 'Search matching daily buses and full stoppage schedules' },
    { name: 'Fares & GST', description: 'Statutory stage carriage base fare and GST rate breakdown' },
    { name: 'Inquiries', description: 'Official PRTC, Punbus, CTU, and private bus stand helpline directory' },
    { name: 'Spotted Feed', description: 'Live rider-submitted bus sightings and rush reports' },
  ],
  paths: {
    '/api/health': {
      get: {
        tags: ['Health'],
        summary: 'Get API status and loaded transit dataset counts',
        responses: {
          '200': {
            description: 'Service is healthy and transit dataset is loaded',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/HealthResponse' },
              },
            },
          },
        },
      },
    },
    '/api/stops': {
      get: {
        tags: ['Stops & Corridors'],
        summary: 'Search or list Punjab bus stands and locations',
        parameters: [
          {
            name: 'q',
            in: 'query',
            description: 'Optional case-insensitive filter query (e.g. Chandigarh, Kharar, Patiala)',
            schema: { type: 'string' },
            example: 'Chandigarh',
          },
          {
            name: 'limit',
            in: 'query',
            description: 'Maximum stops to return (default 100, max 500)',
            schema: { type: 'integer', minimum: 1, maximum: 500, default: 100 },
          },
        ],
        responses: {
          '200': {
            description: 'List of matching bus stands',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    total: { type: 'integer', example: 240 },
                    returned: { type: 'integer', example: 12 },
                    stops: {
                      type: 'array',
                      items: { type: 'string' },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    '/api/cities': {
      get: {
        tags: ['Stops & Corridors'],
        summary: 'List city-wide stand groups (e.g. Chandigarh -> ISBT 43, ISBT 17, Zirakpur)',
        responses: {
          '200': {
            description: 'Grouped city corridors and their bus stands',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    count: { type: 'integer' },
                    cities: {
                      type: 'array',
                      items: { $ref: '#/components/schemas/CityStopGroup' },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    '/api/popular-trips': {
      get: {
        tags: ['Stops & Corridors'],
        summary: 'List popular origin-destination highway corridors',
        responses: {
          '200': {
            description: 'Popular corridors',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    count: { type: 'integer' },
                    trips: {
                      type: 'array',
                      items: {
                        type: 'object',
                        properties: {
                          from: { type: 'string', example: 'Chandigarh ISBT 43' },
                          to: { type: 'string', example: 'Ludhiana Bus Stand' },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    '/api/buses': {
      get: {
        tags: ['Buses & Timetables'],
        summary: 'Search matching daily buses between two stops or cities',
        parameters: [
          {
            name: 'from',
            in: 'query',
            required: true,
            description: 'Origin city or exact bus stand name',
            schema: { type: 'string' },
            example: 'Chandigarh',
          },
          {
            name: 'to',
            in: 'query',
            required: true,
            description: 'Destination city or exact bus stand name',
            schema: { type: 'string' },
            example: 'Patiala',
          },
          {
            name: 'journeyDate',
            in: 'query',
            description: 'Journey date in YYYY-MM-DD format (defaults to today)',
            schema: { type: 'string', format: 'date' },
          },
          {
            name: 'timeFilter',
            in: 'query',
            description: 'Departure time window filter',
            schema: {
              type: 'string',
              enum: ['all', 'now', 'am', 'pm', 'ev'],
              default: 'all',
            },
          },
          {
            name: 'typeFilter',
            in: 'query',
            description: 'Service speed filter (E = Express, L = All-stop)',
            schema: { type: 'string', enum: ['any', 'E', 'L'], default: 'any' },
          },
          {
            name: 'ownerFilter',
            in: 'query',
            description: 'Operator ownership (G = Government, P = Private, O = Other)',
            schema: { type: 'string', enum: ['any', 'G', 'P', 'O'], default: 'any' },
          },
          {
            name: 'acFilter',
            in: 'query',
            description: 'Air conditioning filter',
            schema: { type: 'string', enum: ['any', 'ac', 'non-ac'], default: 'any' },
          },
          {
            name: 'limit',
            in: 'query',
            description: 'Max buses to return in response',
            schema: { type: 'integer', minimum: 1, maximum: 200, default: 50 },
          },
        ],
        responses: {
          '200': {
            description: 'Matching daily bus trips ordered by upcoming departure',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    from: { type: 'string', example: 'Chandigarh' },
                    to: { type: 'string', example: 'Patiala' },
                    journeyDate: { type: 'string', example: '2026-12-23' },
                    resolvedFromStops: { type: 'array', items: { type: 'string' } },
                    resolvedToStops: { type: 'array', items: { type: 'string' } },
                    totalMatches: { type: 'integer' },
                    returned: { type: 'integer' },
                    trips: {
                      type: 'array',
                      items: { $ref: '#/components/schemas/ComputedTrip' },
                    },
                  },
                },
              },
            },
          },
          '400': {
            description: 'Invalid or identical origin/destination',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ApiError' },
              },
            },
          },
        },
      },
    },
    '/api/buses/{id}': {
      get: {
        tags: ['Buses & Timetables'],
        summary: 'Get complete timetable and stops for a single bus service ID',
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            description: 'Bus service identifier',
            schema: { type: 'string' },
            example: 'bus-0',
          },
        ],
        responses: {
          '200': {
            description: 'Bus service details',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/BusService' },
              },
            },
          },
          '404': {
            description: 'Bus service not found',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ApiError' },
              },
            },
          },
        },
      },
    },
    '/api/fare/rates': {
      get: {
        tags: ['Fares & GST'],
        summary: 'Get statutory base fare rates per minute and GST percentages by bus class',
        responses: {
          '200': {
            description: 'Rate and GST configuration map',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    baseRatesPerMinuteInr: {
                      type: 'object',
                      additionalProperties: { type: 'number' },
                    },
                    gstRates: {
                      type: 'object',
                      additionalProperties: { type: 'number' },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    '/api/fare/calculate': {
      post: {
        tags: ['Fares & GST'],
        summary: 'Compute statutory maximum fare including GST for a bus class and duration',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['busClass', 'durationMinutes'],
                properties: {
                  busClass: {
                    type: 'string',
                    enum: ['Mini Bus', 'Ordinary', 'HVAC Semi-Deluxe', 'HVAC', 'Volvo AC'],
                    example: 'Volvo AC',
                  },
                  durationMinutes: {
                    type: 'number',
                    minimum: 1,
                    example: 70,
                  },
                },
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'Computed maximum ticket price and GST breakdown',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/FareBreakdown' },
              },
            },
          },
          '400': {
            description: 'Invalid busClass or durationMinutes',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ApiError' },
              },
            },
          },
        },
      },
    },
    '/api/inquiries': {
      get: {
        tags: ['Inquiries'],
        summary: 'Search Punjab bus stand inquiry numbers and helplines',
        parameters: [
          {
            name: 'q',
            in: 'query',
            description: 'Search text matching depot name, city, phone number, or notes',
            schema: { type: 'string' },
            example: 'Patiala',
          },
          {
            name: 'category',
            in: 'query',
            description: 'Region or helpline category filter',
            schema: {
              type: 'string',
              enum: ['all', 'tollfree', '24x7', 'majha', 'doaba', 'malwa', 'depot', 'private'],
              default: 'all',
            },
          },
        ],
        responses: {
          '200': {
            description: 'Matching bus stand helplines',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    count: { type: 'integer' },
                    contacts: {
                      type: 'array',
                      items: { $ref: '#/components/schemas/InquiryContact' },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    '/api/spotted': {
      get: {
        tags: ['Spotted Feed'],
        summary: 'List active rider-reported bus sightings (within last 3 hours)',
        parameters: [
          {
            name: 'stop',
            in: 'query',
            description: 'Optional filter by stop or corridor direction',
            schema: { type: 'string' },
          },
        ],
        responses: {
          '200': {
            description: 'Active live spotted bus reports',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    count: { type: 'integer' },
                    reports: {
                      type: 'array',
                      items: { $ref: '#/components/schemas/SpottedReport' },
                    },
                  },
                },
              },
            },
          },
        },
      },
      post: {
        tags: ['Spotted Feed'],
        summary: 'Submit a new live bus sighting at a highway or city bus stand',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['operator', 'stop', 'direction'],
                properties: {
                  operator: { type: 'string', example: 'PRTC PEPSU' },
                  stop: { type: 'string', example: 'Kharar Bus Stand' },
                  direction: { type: 'string', example: 'Ludhiana Bus Stand' },
                  speedType: { type: 'string', enum: ['Express', 'Local'], default: 'Express' },
                  crowdLevel: {
                    type: 'string',
                    enum: ['Low', 'Moderate', 'Heavy Rush'],
                    default: 'Moderate',
                  },
                  busClass: { type: 'string', example: 'Ordinary' },
                  statusNote: { type: 'string', example: 'Crossing Kharar flyover heading towards Morinda' },
                },
              },
            },
          },
        },
        responses: {
          '201': {
            description: 'Spotted report recorded',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/SpottedReport' },
              },
            },
          },
          '400': {
            description: 'Validation error on report payload',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ApiError' },
              },
            },
          },
        },
      },
    },
    '/api/spotted/{id}': {
      delete: {
        tags: ['Spotted Feed'],
        summary: 'Delete a live spotted report by ID',
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string' },
          },
        ],
        responses: {
          '200': {
            description: 'Report deleted successfully',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    deleted: { type: 'boolean', example: true },
                    id: { type: 'string' },
                  },
                },
              },
            },
          },
          '404': {
            description: 'Report ID not found',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ApiError' },
              },
            },
          },
        },
      },
    },
  },
  components: {
    schemas: {
      HealthResponse: {
        type: 'object',
        properties: {
          status: { type: 'string', example: 'ok' },
          service: { type: 'string', example: 'anystop-api' },
          timestamp: { type: 'string', format: 'date-time' },
          counts: {
            type: 'object',
            properties: {
              stops: { type: 'integer', example: 240 },
              cities: { type: 'integer', example: 20 },
              busServices: { type: 'integer', example: 1000 },
              inquiries: { type: 'integer', example: 159 },
              activeSpottedReports: { type: 'integer', example: 0 },
            },
          },
        },
      },
      CityStopGroup: {
        type: 'object',
        properties: {
          city: { type: 'string', example: 'Chandigarh' },
          stops: { type: 'array', items: { type: 'string' } },
        },
      },
      StopTuple: {
        type: 'array',
        description: '[stopName, offsetMinutesFromOrigin]',
        items: { oneOf: [{ type: 'string' }, { type: 'number' }] },
        example: ['Chandigarh ISBT 43', 0],
      },
      BusService: {
        type: 'object',
        properties: {
          id: { type: 'string', example: 'bus-0' },
          operator: { type: 'string', example: 'PRTC PEPSU' },
          busClass: { type: 'string', example: 'Ordinary' },
          serviceType: { type: 'string', enum: ['E', 'L'] },
          ownership: { type: 'string', example: 'G' },
          operatesDaily: { type: 'boolean', example: true },
          frequency: { type: 'string', example: 'Daily (Mon–Sun)' },
          startMinutes: { type: 'integer', example: 360 },
          stops: { type: 'array', items: { $ref: '#/components/schemas/StopTuple' } },
          bookingUrl: { type: 'string' },
        },
      },
      ComputedTrip: {
        allOf: [
          { $ref: '#/components/schemas/BusService' },
          {
            type: 'object',
            properties: {
              fromIndex: { type: 'integer', example: 0 },
              toIndex: { type: 'integer', example: 4 },
              depMinutes: { type: 'integer', example: 780 },
              arrMinutes: { type: 'integer', example: 850 },
              durationMinutes: { type: 'integer', example: 70 },
              intermediateStops: { type: 'integer', example: 3 },
              baseFare: { type: 'integer', example: 95 },
              gstAmount: { type: 'integer', example: 0 },
              gstRatePercent: { type: 'integer', example: 0 },
              maxFare: { type: 'integer', example: 95 },
              estimatedFare: { type: 'integer', example: 95 },
              isNextBus: { type: 'boolean', example: true },
              minutesUntilDeparture: { type: 'integer', example: 25 },
              hasDeparted: { type: 'boolean', example: false },
              journeyDate: { type: 'string', example: '2026-12-23' },
            },
          },
        ],
      },
      FareBreakdown: {
        type: 'object',
        properties: {
          busClass: { type: 'string', example: 'Volvo AC' },
          durationMinutes: { type: 'number', example: 70 },
          baseFare: { type: 'integer', example: 221 },
          gstAmount: { type: 'integer', example: 11 },
          gstRatePercent: { type: 'integer', example: 5 },
          maxFare: { type: 'integer', example: 230 },
        },
      },
      InquiryContact: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          title: { type: 'string' },
          location: { type: 'string' },
          phone: { type: 'string' },
          displayPhone: { type: 'string' },
          category: { type: 'string', enum: ['depot', 'inquiry', 'private'] },
          timings: { type: 'string' },
          notes: { type: 'string' },
        },
      },
      SpottedReport: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          operator: { type: 'string' },
          stop: { type: 'string' },
          direction: { type: 'string' },
          speedType: { type: 'string', enum: ['Express', 'Local'] },
          crowdLevel: { type: 'string', enum: ['Low', 'Moderate', 'Heavy Rush'] },
          busClass: { type: 'string' },
          statusNote: { type: 'string' },
          timestamp: { type: 'integer' },
        },
      },
      ApiError: {
        type: 'object',
        properties: {
          error: { type: 'string' },
          details: { type: 'string' },
        },
      },
    },
  },
} as const;

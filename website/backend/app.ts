import express, { Request, Response } from 'express';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express';
import { openApiSpec } from './config/openapi';
import { apiRouter } from './routes/apiRoutes';

export function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json({ limit: '256kb' }));

  // Redirect root to interactive Swagger UI docs
  app.get('/', (_req: Request, res: Response) => {
    res.redirect('/api-docs');
  });

  // Raw OpenAPI 3.0.3 JSON schema
  app.get('/api/openapi.json', (_req: Request, res: Response) => {
    res.json(openApiSpec);
  });

  // Swagger UI explorer
  app.use(
    '/api-docs',
    swaggerUi.serve,
    swaggerUi.setup(openApiSpec, {
      explorer: true,
      customSiteTitle: 'AnyStop API Docs — Swagger UI',
      customCss: `
        .swagger-ui .topbar { background-color: #1F1A3F; border-bottom: 2px solid #FF5A4E; }
        .swagger-ui .topbar .download-url-wrapper .select-label select { border-color: #FF5A4E; }
        .swagger-ui .info .title { color: #1F1A3F; font-weight: 800; }
        .swagger-ui .scheme-container { background: #FFF8F1; box-shadow: none; border-bottom: 1px solid #EBDDD0; }
      `,
      swaggerOptions: {
        docExpansion: 'list',
        filter: true,
        persistAuthorization: true,
      },
    })
  );

  // Versioned REST API routes
  app.use('/api', apiRouter);

  // Fallback 404 for unknown API paths
  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API endpoint not found. Visit /api-docs for documentation.' });
  });

  return app;
}

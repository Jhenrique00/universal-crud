import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import swaggerUi from 'swagger-ui-express';
import { env } from './config/env';
import { openApiSpec } from './docs/openapi';
import { errorHandler } from './middleware/errorHandler';
import authRoutes from './routes/auth.routes';
import entitiesRoutes from './routes/entities.routes';
import recordsRoutes from './routes/records.routes';

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }));
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'universal-crud-api' });
  });

  app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(openApiSpec));
  app.use('/api/auth', authRoutes);
  app.use('/api/entities', entitiesRoutes);
  app.use('/api/entities/:slug/records', recordsRoutes);

  app.use((_req, res) => {
    res.status(404).json({
      error: { code: 'NOT_FOUND', message: 'Rota não encontrada.' },
    });
  });

  app.use(errorHandler);
  return app;
}

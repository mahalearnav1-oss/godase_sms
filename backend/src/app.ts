import express, { Application, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import { config } from './config/env.js';
import apiRoutes from './routes/index.js';
import { errorHandler } from './middleware/errorHandler.js';
import { notFoundHandler } from './middleware/notFoundHandler.js';
import { logger } from './utils/logger.js';

export const createApp = (): Application => {
  const app: Application = express();

  // 1. Core Middlewares
  app.use(
    cors({
      origin: [config.clientUrl, 'http://localhost:5173', 'http://127.0.0.1:5173'],
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );

  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // 2. HTTP Request Logger Middleware
  app.use((req: Request, res: Response, next: NextFunction) => {
    const start = Date.now();
    res.on('finish', () => {
      const duration = Date.now() - start;
      logger.info(
        `${req.method} ${req.originalUrl} ${res.statusCode} - ${duration}ms`
      );
    });
    next();
  });

  // 3. Root API Welcome Route
  app.get('/', (_req: Request, res: Response) => {
    res.json({
      name: 'Student Management System API',
      version: '1.0.0',
      status: 'active',
      endpoints: {
        health: '/api/health',
      },
    });
  });

  // 4. Mount API Routes
  app.use('/api', apiRoutes);

  // 5. 404 & Global Error Handling Middlewares
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};

export default createApp;

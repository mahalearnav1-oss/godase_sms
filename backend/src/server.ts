import { createApp } from './app.js';
import { config } from './config/env.js';
import { logger } from './utils/logger.js';
import { testDbConnection } from './config/database.js';

const app = createApp();

const startServer = async () => {
  try {
    // Attempt database connection check on startup
    const dbStatus = await testDbConnection();
    if (dbStatus.connected) {
      logger.info(`[Database] ${dbStatus.message}`);
    } else {
      logger.warn(`[Database] ${dbStatus.message}`);
      logger.warn('[Database] Ensure MySQL server is running and credentials in .env are correct.');
    }

    const server = app.listen(config.port, () => {
      logger.info(`===================================================`);
      logger.info(`🚀 Student Management System Backend API is running`);
      logger.info(`🌐 Local Server:  http://localhost:${config.port}`);
      logger.info(`🩺 Health Check:  http://localhost:${config.port}/api/health`);
      logger.info(`⚙️  Environment:   ${config.nodeEnv}`);
      logger.info(`===================================================`);
    });

    // Graceful shutdown handling
    const shutdown = () => {
      logger.info('Received termination signal. Shutting down gracefully...');
      server.close(() => {
        logger.info('HTTP server closed.');
        process.exit(0);
      });
    };

    process.on('SIGTERM', shutdown);
    process.on('SIGINT', shutdown);
  } catch (error: any) {
    logger.error('Failed to initialize server:', error);
    process.exit(1);
  }
};

startServer();

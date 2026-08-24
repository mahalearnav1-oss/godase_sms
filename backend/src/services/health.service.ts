import { config } from '../config/env.js';
import { testDbConnection } from '../config/database.js';

export interface HealthCheckResult {
  status: 'healthy' | 'degraded';
  timestamp: string;
  uptimeSeconds: number;
  environment: string;
  database: {
    connected: boolean;
    message: string;
  };
}

export class HealthService {
  public static async getHealthStatus(): Promise<HealthCheckResult> {
    const dbStatus = await testDbConnection();

    return {
      status: dbStatus.connected ? 'healthy' : 'degraded',
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.floor(process.uptime()),
      environment: config.nodeEnv,
      database: dbStatus,
    };
  }
}

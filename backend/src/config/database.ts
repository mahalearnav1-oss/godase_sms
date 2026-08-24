import mysql, { Pool } from 'mysql2/promise';
import { config } from './env.js';

// Create a connection pool to MySQL
export const pool: Pool = mysql.createPool({
  host: config.db.host,
  port: config.db.port,
  user: config.db.user,
  password: config.db.password,
  database: config.db.name,
  waitForConnections: true,
  connectionLimit: config.db.connectionLimit,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0,
});

/**
 * Utility function to test database connectivity
 */
export async function testDbConnection(): Promise<{ connected: boolean; message: string }> {
  try {
    const connection = await pool.getConnection();
    connection.release();
    return {
      connected: true,
      message: `Successfully connected to MySQL database: ${config.db.name}`,
    };
  } catch (error: any) {
    return {
      connected: false,
      message: `Database connection failed: ${error?.message || 'Unknown error'}`,
    };
  }
}

export default pool;

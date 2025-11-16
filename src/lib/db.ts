import mysql from 'mysql2/promise';
import { DATABASE_CONFIG } from './config';

let pool: mysql.Pool | null = null;

export function getDB() {
  if (!pool) {
    pool = mysql.createPool(DATABASE_CONFIG);
  }
  return pool;
}

// Test connection function
export async function testConnection(): Promise<boolean> {
  try {
    const connection = await getDB().getConnection();
    await connection.ping();
    connection.release();
    console.log('✅ Database connected successfully');
    return true;
  } catch (error) {
    console.error('❌ Database connection failed:', error);
    return false;
  }
}
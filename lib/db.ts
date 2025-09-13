// import { Pool, QueryResultRow } from 'pg';

// const pool = new Pool({
//   connectionString: process.env.DATABASE_URL,
//   ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
// });

// export async function query<T extends QueryResultRow = any>(
//   text: string,
//   params?: any[]
// ): Promise<T[]> {
//   const client = await pool.connect();
//   try {
//     const res = await client.query<T>(text, params);
//     return res.rows;
//   } finally {
//     client.release();
//   }
// }

// export default pool;

import { Pool, QueryResultRow, PoolClient } from 'pg';

interface QueryOptions {
  timeout?: number;
  retries?: number;
  logQueries?: boolean;
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
  statement_timeout: 30000,
  query_timeout: 30000,
});

export async function query<T extends QueryResultRow = any>(
  text: string, 
  params?: any[],
  options: QueryOptions = {}
): Promise<T[]> {
  const { timeout = 30000, retries = 2, logQueries = process.env.NODE_ENV === 'development' } = options;
  
  let client: PoolClient | null = null;
  let attempt = 0;
  
  while (attempt <= retries) {
    try {
      const startTime = Date.now();
      
      if (logQueries) {
        console.log(`🔍 Database Query (attempt ${attempt + 1}):`, {
          query: text.replace(/\s+/g, ' ').trim().substring(0, 100) + '...',
          params: params?.length ? `${params.length} parameters` : 'no parameters'
        });
      }

      client = await pool.connect();
      
      // Set timeout for this specific query
      await client.query(`SET statement_timeout = ${timeout}`);
      
      const res = await client.query<T>(text, params);
      const duration = Date.now() - startTime;
      
      if (logQueries) {
        console.log(`✅ Query completed in ${duration}ms, returned ${res.rows.length} rows`);
      }
      
      return res.rows;
      
    } catch (error) {
      attempt++;
      const errorMessage = (error as Error).message;
      
      console.error(`❌ Database query error (attempt ${attempt}):`, {
        error: errorMessage,
        query: text.substring(0, 100) + '...',
        params: params?.length || 0
      });
      
      if (client) {
        client.release();
        client = null;
      }
      
      // Don't retry for syntax errors or type parsing errors
      if (errorMessage.includes('syntax error') || 
          errorMessage.includes('could not parse') || 
          errorMessage.includes('invalid input') ||
          attempt > retries) {
        throw error;
      }
      
      // Wait before retrying
      if (attempt <= retries) {
        await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
      }
    } finally {
      if (client) {
        client.release();
      }
    }
  }
  
  throw new Error('Max retries exceeded');
}

// Health check function
export async function testConnection(): Promise<boolean> {
  try {
    const result = await query('SELECT NOW() as current_time', [], { logQueries: false });
    console.log('🟢 Database connection healthy:', result[0]?.current_time);
    return true;
  } catch (error) {
    console.error('🔴 Database connection failed:', error);
    return false;
  }
}

// Graceful shutdown
export async function closePool(): Promise<void> {
  try {
    await pool.end();
    console.log('🔒 Database pool closed gracefully');
  } catch (error) {
    console.error('❌ Error closing database pool:', error);
  }
}

export default pool;
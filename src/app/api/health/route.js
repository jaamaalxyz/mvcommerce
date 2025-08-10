import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import logger from '@/lib/logger';

export async function GET() {
  const healthCheck = {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    service: 'mvcommerce',
    version: process.env.npm_package_version || '1.0.0',
    environment: process.env.NODE_ENV || 'development',
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    database: 'disconnected'
  };

  try {
    // Check database connection
    await connectDB();
    healthCheck.database = 'connected';
    
    logger.debug('Health check passed', {
      database: 'connected',
      uptime: healthCheck.uptime,
      memory: healthCheck.memory
    });
    
    return NextResponse.json(healthCheck);
  } catch (error) {
    healthCheck.status = 'unhealthy';
    healthCheck.error = 'Database connection failed';
    
    logger.error('Health check failed', {
      context: 'health_check',
      database: 'disconnected',
      error: error.message,
      uptime: healthCheck.uptime
    });
    
    return NextResponse.json(healthCheck, { status: 503 });
  }
}
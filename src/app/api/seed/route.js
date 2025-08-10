import { NextResponse } from 'next/server';
import { seedDatabase } from '@/lib/seed';
import logger from '../../../lib/logger';

export async function GET() {
  try {
    // Only allow seeding in development
    if (process.env.NODE_ENV === 'production') {
      return NextResponse.json(
        { error: 'Seeding is not allowed in production' },
        { status: 403 }
      );
    }

    await seedDatabase();
    logger.info('Database seeded successfully');
    return NextResponse.json({
      message: 'Database seeded successfully',
    });
  } catch (error) {
    logger.error('Failed to seed database', { error: error.message });
    return NextResponse.json(
      { error: 'Failed to seed database', details: error.message },
      { status: 500 }
    );
  }
}

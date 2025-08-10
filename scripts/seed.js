#!/usr/bin/env node

import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';
import { config } from 'dotenv';
import logger from '../src/lib/logger.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables from .env files
const rootDir = resolve(__dirname, '..');
config({ path: resolve(rootDir, '.env.local') });
config({ path: resolve(rootDir, '.env') });

async function runSeed() {
  logger.info('🌱 Starting database seeding...\n');

  // Import the seed function after environment is loaded
  const { seedDatabase } = await import('../src/lib/seed.js');

  try {
    // Only allow seeding in development
    if (process.env.NODE_ENV === 'production') {
      logger.error('❌ Error: Seeding is not allowed in production');
      process.exit(1);
    }

    // Check for required environment variables
    if (!process.env.MONGODB_URI) {
      logger.error('❌ Error: MONGODB_URI environment variable is required');
      logger.info(
        'Please create a .env.local file with your MongoDB connection string'
      );
      process.exit(1);
    }

    logger.info('📋 Environment check passed');
    logger.info(
      `🔗 Database: ${process.env.MONGODB_URI.replace(/\/\/.*@/, '//***:***@')}`
    );
    logger.info('');

    // Run the seed function
    await seedDatabase();

    logger.info('\n✅ Database seeding completed successfully!');
    logger.info('');
    logger.info('🎯 You can now:');
    logger.info('  • Start the development server: npm run dev');
    logger.info('  • Login as admin: admin@mvcommerce.com / admin123');
    logger.info('  • Login as customer: customer@test.com / customer123');
    logger.info('');

    process.exit(0);
  } catch (error) {
    logger.error('\n❌ Database seeding failed:', error.message);
    logger.error('');
    logger.error('🔍 Troubleshooting tips:');
    logger.error('  • Check your MongoDB connection string');
    logger.error('  • Ensure MongoDB server is running');
    logger.error('  • Verify your .env.local file contains MONGODB_URI');
    logger.error('');
    process.exit(1);
  }
}

// Handle process termination gracefully
process.on('SIGINT', () => {
  logger.info('\n\n🛑 Seeding interrupted by user');
  process.exit(130);
});

process.on('SIGTERM', () => {
  logger.info('\n\n🛑 Seeding terminated');
  process.exit(143);
});

// Run the seeding process
runSeed();

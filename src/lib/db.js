import mongoose from 'mongoose';
import logger from './logger.js';

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  const error = new Error('Please define the MONGODB_URI environment variable inside .env.local');
  logger.error('Missing MONGODB_URI environment variable');
  throw error;
}

let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

// MongoDB connection event handlers
mongoose.connection.on('connected', () => {
  logger.info('MongoDB connected successfully', {
    host: mongoose.connection.host,
    name: mongoose.connection.name,
    readyState: mongoose.connection.readyState
  });
});

mongoose.connection.on('error', (error) => {
  logger.logError(error, {
    context: 'mongodb_connection_error',
    host: mongoose.connection.host,
    name: mongoose.connection.name
  });
});

mongoose.connection.on('disconnected', () => {
  logger.warn('MongoDB disconnected', {
    host: mongoose.connection.host,
    name: mongoose.connection.name
  });
});

export async function connectDB() {
  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
      maxPoolSize: 10, // Maintain up to 10 socket connections
      serverSelectionTimeoutMS: 5000, // Keep trying to send operations for 5 seconds
      socketTimeoutMS: 45000, // Close sockets after 45 seconds of inactivity
      family: 4 // Use IPv4, skip trying IPv6
    };

    logger.info('Attempting to connect to MongoDB', {
      host: new URL(MONGODB_URI).hostname,
      database: new URL(MONGODB_URI).pathname.substring(1)
    });

    cached.promise = mongoose.connect(MONGODB_URI, opts).then((mongoose) => {
      logger.info('MongoDB connection established');
      return mongoose;
    });
  }

  try {
    cached.conn = await cached.promise;
  } catch (error) {
    cached.promise = null;
    logger.logError(error, {
      context: 'mongodb_connection_failed',
      uri: MONGODB_URI.replace(/\/\/.*@/, '//***:***@') // Hide credentials in logs
    });
    throw error;
  }

  return cached.conn;
}
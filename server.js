/* eslint-disable @typescript-eslint/no-require-imports */
const { config } = require('dotenv');
const { resolve } = require('path');

// Load environment variables from .env files
config({ path: resolve(process.cwd(), '.env.local') });
config({ path: resolve(process.cwd(), '.env') });

const express = require('express');
const next = require('next');
const compression = require('compression');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const slowDown = require('express-slow-down');
const responseTime = require('response-time');
const morgan = require('morgan');
const { join } = require('path');
const { mkdir } = require('fs').promises;

// Environment configuration
const dev = process.env.NODE_ENV !== 'production';
const minimalLogs = process.env.DEV_MINIMAL_LOGS === 'true';
const hostname = process.env.HOSTNAME || 'localhost';
const port = parseInt(process.env.PORT || '3000');

// Initialize Next.js app
const nextApp = next({ dev, hostname, port });
const handle = nextApp.getRequestHandler();

// Custom logger setup for Express
const winston = require('winston');
require('winston-daily-rotate-file');

// Create logs directory
const createLogsDir = async () => {
  try {
    await mkdir(join(process.cwd(), 'logs'), { recursive: true });
  } catch (error) {
    console.error('Failed to create logs directory:', error);
  }
};

// Winston logger configuration
const createLogger = () => {
  const transports = [
    new winston.transports.Console({
      format: dev
        ? winston.format.combine(
            winston.format.colorize(),
            winston.format.simple()
          )
        : winston.format.json(),
    }),
  ];

  if (!dev) {
    // Production file logging
    transports.push(
      new winston.transports.DailyRotateFile({
        filename: join(process.cwd(), 'logs', 'server-error-%DATE%.log'),
        datePattern: 'YYYY-MM-DD',
        level: 'error',
        maxSize: '20m',
        maxFiles: '14d',
      }),
      new winston.transports.DailyRotateFile({
        filename: join(process.cwd(), 'logs', 'server-combined-%DATE%.log'),
        datePattern: 'YYYY-MM-DD',
        maxSize: '20m',
        maxFiles: '7d',
      })
    );
  }

  return winston.createLogger({
    level: dev ? 'debug' : 'info',
    format: winston.format.combine(
      winston.format.timestamp(),
      winston.format.errors({ stack: true }),
      winston.format.json()
    ),
    transports,
    exitOnError: false,
  });
};

// Security middleware configuration
const configureSecurityMiddleware = (app, logger) => {
  app.use(
    helmet({
      contentSecurityPolicy: dev
        ? false
        : {
            directives: {
              defaultSrc: ["'self'"],
              styleSrc: [
                "'self'",
                "'unsafe-inline'",
                'https://fonts.googleapis.com',
              ],
              fontSrc: ["'self'", 'https://fonts.gstatic.com'],
              imgSrc: ["'self'", 'data:', 'https://images.unsplash.com'],
              scriptSrc: ["'self'"],
              connectSrc: ["'self'"],
              frameSrc: ["'none'"],
              objectSrc: ["'none'"],
              baseUri: ["'self'"],
              formAction: ["'self'"],
            },
          },
      crossOriginEmbedderPolicy: false, // For Next.js compatibility
    })
  );

  // CORS configuration
  const corsOptions = {
    origin: dev
      ? ['http://localhost:3000', 'http://localhost:3001']
      : process.env.ALLOWED_ORIGINS?.split(',') || ['https://yourdomain.com'],
    credentials: true,
    optionsSuccessStatus: 200,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  };

  app.use(cors(corsOptions));

  // Rate limiting
  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: dev ? 1000 : 100, // requests per window
    message: {
      error: 'Too many requests from this IP, please try again later.',
      retryAfter: '15 minutes',
    },
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
      try {
        let clientIp = 'unknown';
        try {
          clientIp = req.ip || 
                    (req.socket && req.socket.remoteAddress) || 
                    (req.headers && req.headers['x-forwarded-for']) || 
                    'unknown';
        } catch (ipError) {
          clientIp = 'unknown';
        }

        logger.warn('Rate limit exceeded', {
          ip: clientIp,
          userAgent: req.get('User-Agent') || 'unknown',
          url: req.url,
        });
      } catch (error) {
        logger.error('Error in rate limit handler', { error: error.message });
      }
      
      res.status(429).json({
        error: 'Too many requests from this IP, please try again later.',
        retryAfter: '15 minutes',
      });
    },
  });

  const speedLimiter = slowDown({
    windowMs: 15 * 60 * 1000, // 15 minutes
    delayAfter: 50, // allow 50 requests per window without delay
    delayMs: () => 500, // add 500ms delay per request after delayAfter
    maxDelayMs: 20000, // max delay of 20 seconds
    validate: { delayMs: false }, // disable warning
  });

  app.use('/api/', limiter);
  app.use('/api/', speedLimiter);
};

// Performance and monitoring middleware
const configurePerformanceMiddleware = (app, logger) => {
  // Response time tracking
  app.use(
    responseTime((req, res, time) => {
      try {
        // Only log important requests in minimal mode or non-static in regular dev
        const shouldLog = minimalLogs
          ? res.statusCode >= 400 || req.url.startsWith('/api/')
          : dev
          ? !req.url.startsWith('/_next/') &&
            req.url !== '/health' &&
            req.url !== '/metrics'
          : true;

        if (shouldLog) {
          // Safe IP extraction
          let clientIp = 'unknown';
          try {
            clientIp = req.ip || 
                      (req.socket && req.socket.remoteAddress) || 
                      (req.headers && req.headers['x-forwarded-for']) || 
                      'unknown';
          } catch (ipError) {
            // Fallback if IP extraction fails
            clientIp = 'unknown';
          }

          logger.info('Request processed', {
            method: req.method,
            url: req.url,
            statusCode: res.statusCode,
            responseTime: `${time.toFixed(2)}ms`,
            ip: clientIp,
            userAgent: req.get('User-Agent') || 'unknown',
          });
        }
      } catch (error) {
        // Log the error but don't crash the request
        logger.error('Error in response time middleware', {
          error: error.message,
          url: req.url,
          method: req.method
        });
      }
    })
  );

  // Compression
  app.use(
    compression({
      filter: (req, res) => {
        if (req.headers['x-no-compression']) return false;
        return compression.filter(req, res);
      },
      level: 6,
      threshold: 1024,
    })
  );

  // Request logging with Morgan
  const morganFormat = dev
    ? 'dev'
    : ':remote-addr - :remote-user [:date[clf]] ":method :url HTTP/:http-version" :status :res[content-length] ":referrer" ":user-agent" :response-time ms';

  app.use(
    morgan(morganFormat, {
      stream: {
        write: (message) => {
          logger.http(message.trim());
        },
      },
      skip: (req, res) => {
        // Minimal logging mode: only log errors and important requests
        if (minimalLogs) {
          return res.statusCode < 400 && !req.url.startsWith('/api/');
        }

        // In development: skip static assets and health checks for cleaner output
        // In production: only skip health checks
        if (dev) {
          return (
            req.url.startsWith('/_next/') ||
            req.url === '/health' ||
            req.url === '/metrics' ||
            req.url === '/ready'
          );
        }
        return req.url === '/health' || req.url.startsWith('/_next/static');
      },
    })
  );
};

// Health check and monitoring endpoints
const setupHealthChecks = (app, logger) => {
  // Enhanced health check
  app.get('/health', async (req, res) => {
    const healthCheck = {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      service: 'mvcommerce-express',
      version: process.env.npm_package_version || '1.0.0',
      environment: process.env.NODE_ENV || 'development',
      uptime: process.uptime(),
      memory: process.memoryUsage(),
      cpu: process.cpuUsage(),
    };

    try {
      const { connectDB } = require('./src/lib/db');
      await connectDB();
      healthCheck.database = 'connected';

      res.status(200).json(healthCheck);
      logger.debug('Health check passed', healthCheck);
    } catch (error) {
      healthCheck.status = 'unhealthy';
      healthCheck.database = 'disconnected';
      healthCheck.error = error.message;

      res.status(503).json(healthCheck);
      logger.error('Health check failed', {
        error: error.message,
        healthCheck,
      });
    }
  });

  // Readiness probe (for Kubernetes/Docker)
  app.get('/ready', (req, res) => {
    res.status(200).json({
      status: 'ready',
      timestamp: new Date().toISOString(),
    });
  });

  // Metrics endpoint (for monitoring systems)
  app.get('/metrics', (req, res) => {
    const metrics = {
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      memory: process.memoryUsage(),
      cpu: process.cpuUsage(),
      version: process.env.npm_package_version || '1.0.0',
    };

    res.status(200).json(metrics);
  });
};

// Process error handling
const setupProcessErrorHandling = (logger) => {
  // Handle uncaught exceptions
  process.on('uncaughtException', (error) => {
    logger.error('Uncaught Exception', {
      error: error.message,
      stack: error.stack,
    });
    process.exit(1);
  });

  process.on('unhandledRejection', (reason, promise) => {
    logger.error('Unhandled Rejection', {
      reason: reason,
      promise: promise,
    });
  });
};

// Graceful shutdown handling
const setupGracefulShutdown = (server, logger) => {
  const shutdown = (signal) => {
    logger.info(`Received ${signal}. Starting graceful shutdown...`);

    server.close((err) => {
      if (err) {
        logger.error('Error during server shutdown', { error: err.message });
        process.exit(1);
      }

      logger.info('Server closed successfully');
      process.exit(0);
    });

    // Force shutdown after 30 seconds
    setTimeout(() => {
      logger.error('Force shutdown after timeout');
      process.exit(1);
    }, 30000);
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGQUIT', () => shutdown('SIGQUIT'));
};

// Main server initialization
const startServer = async () => {
  try {
    await createLogsDir();
    const logger = createLogger();

    logger.info('Starting mvcommerce server', {
      environment: process.env.NODE_ENV,
      port,
      hostname,
      dev,
    });

    // Prepare Next.js
    await nextApp.prepare();

    const app = express();

    // Trust proxy (for AWS ALB, CloudFront)
    app.set('trust proxy', 1);

    // Configure middleware pipeline
    configureSecurityMiddleware(app, logger);
    configurePerformanceMiddleware(app, logger);
    setupHealthChecks(app, logger);

    // Let Next.js handle all routes
    app.use((req, res) => {
      return handle(req, res);
    });

    // Start server
    const server = app.listen(port, hostname, () => {
      logger.info(`Server ready on http://${hostname}:${port}`, {
        port,
        hostname,
        environment: process.env.NODE_ENV,
      });

      if (dev) {
        console.log(`\n🚀 mvcommerce Express Server`);
        console.log(`   ➜ Local:    http://${hostname}:${port}`);
        console.log(`   ➜ Health:   http://localhost:3000/health`);
        console.log(`   ➜ Metrics:  http://localhost:3000/metrics`);

        if (minimalLogs) {
          console.log(
            `\n🔇 Minimal logging: Only errors and API requests are logged`
          );
          console.log(`💡 Use 'npm run dev' for full development logging`);
        } else {
          console.log(
            `\n📝 Development mode: Static assets and health checks are not logged`
          );
          console.log(`💡 Use 'npm run dev:clean' for minimal logging`);
        }
        console.log(
          `🔧 Production logging: All requests will be logged in production\n`
        );
      }
    });

    // Configure server timeouts
    server.keepAliveTimeout = 65000; // AWS ALB timeout is 60s
    server.headersTimeout = 66000; // Must be > keepAliveTimeout

    setupGracefulShutdown(server, logger);
    setupProcessErrorHandling(logger);
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

// Start the server
startServer();

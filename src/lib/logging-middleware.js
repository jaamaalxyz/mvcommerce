import morgan from 'morgan';
import logger from './logger.js';

// Custom Morgan tokens
morgan.token('id', (req) => req.id);
morgan.token('user', (req) => {
  return req.auth?.user?.id || 'anonymous';
});
morgan.token('real-ip', (req) => {
  return req.headers['x-forwarded-for'] || req.connection?.remoteAddress || req.ip;
});

// Define custom format for different environments
const developmentFormat = ':method :url :status :response-time ms - :res[content-length] - :real-ip - :user';

const productionFormat = JSON.stringify({
  method: ':method',
  url: ':url',
  status: ':status',
  contentLength: ':res[content-length]',
  responseTime: ':response-time',
  ip: ':real-ip',
  userAgent: ':user-agent',
  userId: ':user',
  timestamp: ':date[iso]'
});

// Create Morgan middleware
export const httpLogger = morgan(
  process.env.NODE_ENV === 'production' ? productionFormat : developmentFormat,
  {
    stream: logger.stream,
    // Skip logging for health checks in production
    skip: (req, res) => {
      if (process.env.NODE_ENV === 'production') {
        return req.url === '/api/health' || req.url === '/favicon.ico';
      }
      return false;
    }
  }
);

// Request ID middleware for request tracing
export const requestIdMiddleware = (req, res, next) => {
  // Generate unique request ID
  req.id = Math.random().toString(36).substr(2, 9);
  
  // Add request ID to response headers for debugging
  res.setHeader('X-Request-ID', req.id);
  
  next();
};

// Error logging middleware
export const errorLogger = (error, req, res, next) => {
  logger.logError(error, {
    requestId: req.id,
    method: req.method,
    url: req.url,
    ip: req.headers['x-forwarded-for'] || req.connection?.remoteAddress,
    userAgent: req.headers['user-agent'],
    userId: req.auth?.user?.id,
    body: process.env.NODE_ENV === 'development' ? req.body : undefined,
    params: req.params,
    query: req.query
  });
  
  next(error);
};

// API response time middleware
export const responseTimeLogger = (req, res, next) => {
  const start = Date.now();
  
  // Override res.json to log API calls
  const originalJson = res.json;
  res.json = function(body) {
    const duration = Date.now() - start;
    
    // Log API call with response time
    logger.logApiCall(
      req.url,
      req.method,
      duration,
      res.statusCode,
      {
        requestId: req.id,
        userId: req.auth?.user?.id,
        ip: req.headers['x-forwarded-for'] || req.connection?.remoteAddress,
        // Only log response body in development and for errors
        responseBody: (process.env.NODE_ENV === 'development' || res.statusCode >= 400) 
          ? (typeof body === 'object' ? JSON.stringify(body) : body) 
          : undefined
      }
    );
    
    return originalJson.call(this, body);
  };
  
  next();
};

// Database operation logging helper
export const logDbOperation = (operation, model, data) => {
  logger.logDbOperation(operation, model, {
    data: process.env.NODE_ENV === 'development' ? data : undefined,
    timestamp: new Date().toISOString()
  });
};
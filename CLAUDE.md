# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Common Development Commands

### Development Server

- `npm run dev` - Start Express server + Next.js with full logging
- `npm run dev:clean` - Start with minimal logging (errors and API requests only)
- `npm run dev:next` - Start Next.js dev server only (bypasses Express middleware)

### Production

- `npm run build` - Build Next.js application
- `npm run start` - Start production Express server
- `npm run start:next` - Start Next.js production server only

### Database & Utilities

- `npm run seed` - Seed database with sample data (development only)
- `npm run lint` - Run ESLint
- `npm run health` - Health check via curl

### Health Monitoring

- `http://localhost:3000/health` - Full health check with database connectivity
- `http://localhost:3000/metrics` - Process metrics (memory, CPU, uptime)
- `http://localhost:3000/ready` - Kubernetes/Docker readiness probe

## Architecture Overview

### Hybrid Express + Next.js Setup

The application uses a custom Express server (`server.js`) that wraps Next.js:

- **Express Layer**: Handles security middleware, logging, rate limiting, health checks
- **Next.js Layer**: App Router with React 19 and Server Components
- **Database**: MongoDB with connection pooling via `src/lib/db.js`

### Authentication Flow

- NextAuth.js v5 with JWT sessions (30-day expiry)
- Credentials provider with bcrypt password hashing
- Role-based access: `customer` and `admin` roles
- Session data includes: `id`, `email`, `name`, `role`, `phone`

### Cart State Management

Sophisticated dual-mode cart system via `src/lib/contexts/CartContext.jsx`:

- **Guest Mode**: LocalStorage-based cart for unauthenticated users
- **Authenticated Mode**: Server-side cart with MongoDB persistence
- **Automatic Merge**: Guest cart merges with user cart on login via `/api/cart/merge`

### Database Models & Relationships

- **User**: Authentication, profiles, addresses (embedded array)
- **Product**: Inventory tracking with `isLowStock` and `isOutOfStock` virtuals
- **Order**: Auto-generated order numbers, status tracking, COD payment flow
- **Cart**: Session-based with automatic cleanup
- **Category**: Product categorization with slug-based routing

### API Architecture Patterns

#### Route Structure

```bash
/api/products/          - Public product listing with pagination/filtering
/api/admin/products/    - Admin-only product management
/api/user/orders/       - User's order history
/api/admin/orders/      - Admin order management
/api/cart/              - Cart operations (authenticated/guest merge)
```

#### Standard Response Format

All APIs use consistent error/success patterns with proper HTTP status codes.

#### Input Validation

Zod schemas in `src/lib/validation.js` validate all form inputs and API requests.

### Component Patterns

#### Layout System

- Root layout (`src/app/layout.tsx`) with CartProvider and SessionProvider
- Admin layout (`src/app/admin/layout.jsx`) with role-based protection
- Profile layout (`src/components/profile/ProfileLayout.jsx`) for user settings

#### Reusable UI Components

Located in `src/components/ui/` - Button, Input, Card, Pagination components with consistent styling.

## Key Development Patterns

### Error Handling & Logging

- Winston logger with daily rotation and structured JSON logging in production
- Custom `logger.logAuth()` and `logger.logError()` methods for security events
- Express middleware logs all requests with IP, user agent, response time

### Security Implementation

- Helmet.js with CSP configuration
- Rate limiting (100 requests/15min in production, 1000 in dev)
- Slow-down middleware after 50 requests
- CORS configured for allowed origins
- Input sanitization via Zod validation

### Development vs Production Behavior

- Development: Verbose logging, relaxed rate limits, CSP disabled
- Production: JSON structured logs, strict security headers, file rotation
- Minimal logging mode available via `DEV_MINIMAL_LOGS=true`

### Database Connection Strategy

Connection pooling with automatic retry and graceful error handling in `src/lib/db.js`. Uses cached connections to prevent multiple simultaneous connections.

### Order Management Flow

Orders have sophisticated status progression:
`pending` → `confirmed` → `preparing` → `out_for_delivery` → `delivered`

COD payment status automatically updates:

- `delivered` orders → `paid` status
- `cancelled` orders → `failed` status

### Testing Approach

The application provides default seeded accounts:

- Admin: `admin@mvcommerce.com` / `admin123`
- Customer: `customer@test.com` / `customer123`

Use `npm run seed` to populate with sample products, categories, and users.

## Environment Configuration

Required variables in `.env.local`:

```bash
MONGODB_URI=mongodb://localhost:27017/mvcommerce
NEXTAUTH_SECRET=your-secret-key
NEXTAUTH_URL=http://localhost:3000
NODE_ENV=development
```

## Important File Locations

- **Server Entry**: `server.js` - Express server with full middleware pipeline
- **Database**: `src/lib/db.js` - MongoDB connection with event handlers
- **Auth Config**: `src/lib/auth.js` - NextAuth.js configuration
- **Validation**: `src/lib/validation.js` - Zod schemas for all forms
- **Models**: `src/lib/models/` - Mongoose schemas with business logic
- **Logging**: `src/lib/logger.js` - Winston configuration with custom methods
- **Cart Logic**: `src/lib/contexts/CartContext.jsx` - Complex state management
- **Middleware**: `src/middleware.js` - Next.js route protection (currently minimal)

## Production Considerations

- Application includes PM2 ecosystem configuration for cluster mode
- Health endpoints designed for load balancer health checks
- Logs rotate daily with configurable retention
- Database indexes on critical query paths (orders by customer/date, product status)
- Graceful shutdown handling with 30-second timeout

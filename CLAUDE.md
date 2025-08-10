# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is an e-commerce MVP called "mvcommerce" built with Next.js 15+ using the App Router, MongoDB with Mongoose, NextAuth.js v5, and Tailwind CSS. The platform focuses on Cash on Delivery (COD) payment to minimize complexity while providing core e-commerce functionality for local/regional markets.

## Development Commands

```bash
# Development with Turbopack
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Linting
npm run lint
```

## Key Architecture

### Tech Stack

- **Framework**: Next.js 15+ with App Router and Server Components
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: NextAuth.js v5 with credentials provider
- **Styling**: Tailwind CSS v4
- **Validation**: Zod schemas
- **Icons**: Lucide React
- **UI**: Headless UI components

### Project Structure

```
src/
├── app/                    # Next.js App Router
│   ├── (auth)/            # Auth group routes (login, sign-up)
│   ├── admin/             # Admin dashboard with products/orders management
│   ├── api/               # API routes (auth, products, categories, seed)
│   └── globals.css        # Global styles with Tailwind
├── components/
│   ├── landing/           # Hero, Categories, WhyBuyFromUs
│   ├── layout/            # Navbar, Footer
│   └── ui/                # Reusable UI components (Button, Card, Input)
├── lib/
│   ├── models/            # Mongoose models (User, Product, Category, Order, Cart)
│   ├── auth.js            # NextAuth configuration with credentials
│   ├── db.js              # MongoDB connection with caching
│   ├── validation.js      # Zod schemas for all entities
│   └── utils.js           # Helper functions
└── middleware.js          # NextAuth middleware for route protection
```

### Core Models

- **User**: email, name, password (hashed), role (customer/admin), phone, addresses[]
- **Product**: name, description, price, category, inventory (stock, lowStockThreshold), status
- **Category**: name, slug, description, isActive
- **Order**: orderNumber, customer, items[], shippingAddress, orderTotal, status, paymentMethod (COD)
- **Cart**: userId/sessionId, items[] with product references and quantities

### Authentication System

- Uses NextAuth.js v5 with credentials provider
- Passwords hashed with bcryptjs
- JWT strategy with custom callbacks for role management
- User roles: 'customer' (default) and 'admin'
- Custom pages: `/login` and `/sign-up`

### API Structure

- **Products**: CRUD operations with category filtering
- **Categories**: Management for product organization
- **Orders**: Creation, status updates, user order history
- **Auth**: Registration, login with NextAuth handlers
- **Admin**: Protected routes for product/order management
- **Seed**: Database seeding for initial data

### Admin Features

- Protected admin dashboard at `/admin`
- Product management: create, edit, delete, inventory tracking
- Order management: view, update status, filter orders
- Role-based access control with middleware protection

### Validation

All API endpoints use Zod schemas for input validation:

- `productSchema`: Product creation/editing
- `orderSchema`: Order placement with shipping address
- `userRegistrationSchema` / `userLoginSchema`: Auth forms
- `categorySchema`: Category management
- `addressSchema`: Address validation

### Database Connection

MongoDB connection uses connection caching pattern to prevent connection pool exhaustion in serverless environments. Connection string required in `MONGODB_URI` environment variable.

### Environment Variables Required

- `MONGODB_URI`: MongoDB connection string
- `NEXTAUTH_SECRET`: NextAuth secret key
- `NEXTAUTH_URL`: Application base URL

## Important Implementation Notes

### User Flow

1. Landing page with hero, categories grid, and benefits sections
2. Product browsing and cart management (persistent for logged-in users)
3. Protected checkout requiring authentication
4. Cash on Delivery payment method only
5. Order confirmation with tracking

### File Naming Conventions

- Components: PascalCase (.jsx/.tsx)
- API routes: lowercase with Next.js App Router conventions
- Models: PascalCase with singular names
- Utilities: camelCase

### Security Features

- Password hashing with bcryptjs
- Input validation with Zod schemas
- Role-based route protection
- Secure session management with NextAuth

The application is designed for rapid deployment with minimal payment complexity, focusing on core e-commerce functionality with room for future feature expansion.

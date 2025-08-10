# Technical Implementation Guide - E-commerce MVP

## Architecture Overview

### Technology Stack

- **Frontend/Backend:** Next.js 15+ (App Router)
- **Database:** MongoDB with Mongoose ODM
- **Authentication:** NextAuth.js v5
- **Styling:** Tailwind CSS
- **Deployment:** AWS + MongoDB Atlas

### Project Structure

```bash
mvcommerce/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── (auth)/            # Auth group routes
│   │   │   ├── login/page.js
│   │   │   └── sign-up/page.js
│   │   ├── admin/             # Admin dashboard
│   │   ├── api/               # API routes
│   │   ├── cart/page.js       # Cart page
│   │   ├── products/          # Product pages
│   │   │   └── [id]/page.js   # Individual product page
│   │   ├── profile/page.js    # User profile
│   │   ├── checkout/page.js   # Checkout page
│   │   ├── page.js            # Landing page
│   │   └── layout.js          # Root layout
│   ├── components/            # Reusable components
│   │   ├── ui/               # Base UI components (Button, Card, etc.)
│   │   ├── landing/          # Landing page components
│   │   │   ├── Hero.js
│   │   │   ├── Categories.js
│   │   │   ├── WhyBuyFromUs.js
│   │   │   └── Footer.js
│   │   ├── product/          # Product components
│   │   │   ├── ProductCard.js
│   │   │   └── AddToCartButton.js
│   │   ├── cart/             # Cart components
│   │   │   ├── CartItem.js
│   │   │   └── CartSummary.js
│   │   └── layout/           # Layout components
│   │       └── Navbar.js
│   ├── lib/                  # Utility functions
│   │   ├── auth.js           # NextAuth config
│   │   ├── db.js             # MongoDB connection
│   │   ├── models/           # Mongoose models
│   │   └── utils.js          # Helper functions
│   └── styles/               # Global styles
├── public/                   # Static assets
├── docs/                     # Documentation
└── package.json
```

## Database Schema Design

### User Model

```javascript
// lib/models/User.js
const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  password: { type: String, required: true }, // Hashed
  role: { type: String, enum: ['customer', 'admin'], default: 'customer' },
  phone: String,
  addresses: [
    {
      label: String, // 'Home', 'Work'
      street: String,
      city: String,
      state: String,
      zipCode: String,
      isDefault: Boolean,
    },
  ],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});
```

### Product Model

```javascript
// lib/models/Product.js
const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  price: { type: Number, required: true },
  category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
  inventory: {
    stock: { type: Number, default: 0 },
    lowStockThreshold: { type: Number, default: 5 },
  },
  status: { type: String, enum: ['active', 'inactive'], default: 'active' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});
```

### Category Model

```javascript
// lib/models/Category.js
const categorySchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  slug: { type: String, required: true, unique: true },
  description: String,
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
});
```

### Order Model

```javascript
// lib/models/Order.js
const orderSchema = new mongoose.Schema({
  orderNumber: { type: String, unique: true }, // Auto-generated
  customer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  items: [
    {
      product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
      quantity: Number,
      price: Number, // Price at time of order
      subtotal: Number,
    },
  ],
  shippingAddress: {
    name: String,
    phone: String,
    street: String,
    city: String,
    state: String,
    zipCode: String,
  },
  orderTotal: { type: Number, required: true },
  paymentMethod: { type: String, default: 'cod' },
  status: {
    type: String,
    enum: [
      'pending',
      'confirmed',
      'preparing',
      'out_for_delivery',
      'delivered',
      'cancelled',
    ],
    default: 'pending',
  },
  notes: String, // Admin notes
  deliveryDate: Date, // Preferred delivery date
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});
```

### Cart Model (Session-based)

```javascript
// lib/models/Cart.js
const cartSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  sessionId: String, // For guest users
  items: [
    {
      product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
      quantity: { type: Number, default: 1 },
    },
  ],
  updatedAt: { type: Date, default: Date.now },
});
```

## Authentication Setup

### NextAuth Configuration

```javascript
// lib/auth.js
import NextAuth from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import { connectDB } from './db';
import User from './models/User';
import bcrypt from 'bcryptjs';

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        await connectDB();
        const user = await User.findOne({ email: credentials.email });

        if (
          user &&
          (await bcrypt.compare(credentials.password, user.password))
        ) {
          return {
            id: user._id.toString(),
            email: user.email,
            name: user.name,
            role: user.role,
          };
        }
        return null;
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role;
      }
      return token;
    },
    async session({ session, token }) {
      session.user.id = token.sub;
      session.user.role = token.role;
      return session;
    },
  },
  pages: {
    signIn: '/login',
    signUp: '/sign-up',
  },
});
```

## API Routes Structure

### Product API Routes

```javascript
// app/api/products/route.js - GET all products, POST new product
// app/api/products/[id]/route.js - GET, PUT, DELETE specific product
// app/api/products/search/route.js - Search products
// app/api/categories/route.js - Category management
```

### Order API Routes

```javascript
// app/api/orders/route.js - GET orders (admin), POST new order
// app/api/orders/[id]/route.js - GET specific order, PUT update status
// app/api/orders/user/[userId]/route.js - Get user's orders
```

### Cart API Routes

```javascript
// app/api/cart/route.js - GET cart, POST add item, PUT update quantity
// app/api/cart/[itemId]/route.js - DELETE cart item
```

## Key Components

### Admin Dashboard Structure

```bash
src/app/admin/
├── layout.js              # Admin layout with navigation
├── page.js                # Dashboard overview
├── products/
│   ├── page.js           # Products list
│   ├── new/page.js       # Add product form
│   └── [id]/edit/page.js # Edit product form
├── orders/
│   ├── page.js           # Orders list with filters
│   └── [id]/page.js      # Order details
└── inventory/page.js      # Inventory management
```

### Page Components Structure

#### Landing Page Components

```javascript
// app/page.js - Main landing page
// components/layout/Navbar.js - Navigation with cart icon
// components/landing/Hero.js - Hero section with main CTA
// components/landing/Categories.js - Category grid display
// components/landing/WhyBuyFromUs.js - Benefits section
// components/landing/Footer.js - Footer links and info
```

#### Product & Cart Components

```javascript
// app/products/[id]/page.js - Product detail page
// components/product/ProductCard.js - Product display card
// components/product/AddToCartButton.js - Add to cart functionality
// app/cart/page.js - Dedicated cart page
// components/cart/CartItem.js - Individual cart item
// components/cart/CartSummary.js - Cart totals and checkout button
```

#### User Flow Components

```javascript
// app/(auth)/login/page.js - Login form
// app/(auth)/signup/page.js - Registration form
// app/checkout/page.js - Checkout process (protected)
// app/profile/page.js - User profile and addresses
// components/ui/ - Reusable UI components (Button, Input, Card)
```

## Implementation Phases

### Phase 1: Project Setup

```bash
# Initialize Next.js project
npx create-next-app@latest mvcommerce --typescript --tailwind --app
cd mvcommerce

# Install dependencies
npm install mongoose next-auth@beta bcryptjs
npm install lucide-react @headlessui/react zod
npm install @next/bundle-analyzer

# Development dependencies
npm install -D @types/bcryptjs eslint-config-next prettier
```

### Phase 2: Database & Auth Setup

1. Create MongoDB connection utility
2. Define Mongoose models
3. Set up NextAuth with credentials provider
4. Create user registration and login pages
5. Implement admin role protection

### Phase 3: Core Features Implementation

1. **Product Management:**

   - Admin CRUD operations for products
   - Category system
   - Inventory tracking

2. **Shopping Experience:**

   - Landing page with hero, categories, and benefits sections
   - Product detail pages with add-to-cart functionality
   - Dedicated cart page with item management
   - User profile and address management

3. **Order Processing:**
   - COD checkout flow with protected routes
   - Order creation and management
   - Admin order dashboard

### Phase 4: UI/UX Polish

1. Responsive design implementation
2. Loading states and error handling
3. Form validation
4. SEO optimization

## Environment Variables

```env
# Database
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/mvcommerce

# Authentication
NEXTAUTH_SECRET=your-secret-key
NEXTAUTH_URL=https://yourdomain.com

# Admin Setup (for initial seeding)
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=secure-password

# Production Settings
NODE_ENV=production
PORT=3000
```

## Security Considerations

### Data Protection

- Hash passwords with bcryptjs (salt rounds: 12)
- Validate and sanitize all inputs
- Use HTTPS in production
- Implement rate limiting for auth endpoints

### Access Control

- Protect admin routes with middleware
- Validate user permissions on API routes
- Use secure session handling

### Input Validation

```javascript
// lib/validation.js
import { z } from 'zod';

export const productSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().min(10).max(1000),
  price: z.number().positive(),
  category: z.string(),
  inventory: z.object({
    stock: z.number().min(0),
  }),
});

export const orderSchema = z.object({
  items: z.array(
    z.object({
      productId: z.string(),
      quantity: z.number().positive(),
    })
  ),
  shippingAddress: z.object({
    name: z.string().min(1),
    phone: z.string().min(10),
    street: z.string().min(5),
    city: z.string().min(1),
    state: z.string().min(1),
    zipCode: z.string().min(5),
  }),
});
```

## Testing Strategy

### Unit Tests

- Model validation tests
- Utility function tests
- API endpoint tests

### Integration Tests

- Authentication flow
- Order creation process
- Admin operations

### E2E Tests

- User registration and login
- Product browsing and purchase
- Admin product management

### Database

- Index commonly queried fields
- Use pagination for product listings
- Implement database connection pooling

### Frontend

- Code splitting by routes
- Implement loading states
- Use React.memo for expensive components

### Caching

- Static generation for product pages
- CDN for static assets

## AWS Deployment Guide

### Infrastructure Setup

#### 1. EC2 Instance Setup

```bash
# Launch Ubuntu 22.04 LTS EC2 instance (t3.small or larger)
# Configure Security Group:
# - SSH (22) from your IP
# - HTTP (80) from anywhere
# - HTTPS (443) from anywhere
# - Custom (3000) from anywhere (during setup)

# Connect to instance and update
sudo apt update && sudo apt upgrade -y

# Install Node.js 18+
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install PM2 globally
sudo npm install -g pm2

# Install Nginx
sudo apt install nginx -y
```

#### 2. Application Deployment

```bash
# Clone your repository
git clone https://github.com/yourusername/mvcommerce.git
cd mvcommerce

# Install dependencies
npm install

# Build application
npm run build

# Set up environment variables
cp .env.example .env.local
# Edit .env.local with production values

# Start with PM2
pm2 start npm --name "mvcommerce" -- start
pm2 save
pm2 startup
```

#### 3. Nginx Configuration

```nginx
# /etc/nginx/sites-available/mvcommerce
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        proxy_read_timeout 300s;
        proxy_connect_timeout 75s;
    }
}
```

```bash
# Enable site and restart Nginx
sudo ln -s /etc/nginx/sites-available/mvcommerce /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

#### 4. SSL Certificate Setup

```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx -y

# Get SSL certificate
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com

# Verify auto-renewal
sudo certbot renew --dry-run
```

#### 5. Route 53 DNS Setup

- Create hosted zone for your domain
- Add A record pointing to EC2 public IP
- Add CNAME for www subdomain
- Update domain registrar nameservers

### MongoDB Atlas Setup

1. Create cluster and database
2. Set up database user and network access
3. Get connection string for MONGODB_URI

### Post-Deployment Checklist

#### 1. Database Seeding

```bash
# Create initial admin user and sample data
npm run seed:admin
npm run seed:categories
npm run seed:products
```

#### 2. Health Checks

```bash
# Test API endpoints
curl https://yourdomain.com/api/health
curl https://yourdomain.com/api/products

# Check PM2 status
pm2 status
pm2 logs mvcommerce
```

#### 3. Monitoring Setup

```bash
# Install system monitoring
sudo apt install htop iotop -y

# Set up log rotation for PM2
pm2 install pm2-logrotate
pm2 set pm2-logrotate:max_size 10M
pm2 set pm2-logrotate:retain 7
```

#### 4. Backup Strategy

```bash
# Create backup script for MongoDB
cat > /home/ubuntu/backup.sh << 'EOF'
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
mongodump --uri="$MONGODB_URI" --out="/home/ubuntu/backups/$DATE"
# Keep only last 7 days of backups
find /home/ubuntu/backups -type d -mtime +7 -exec rm -rf {} +
EOF

chmod +x /home/ubuntu/backup.sh
# Add to crontab: 0 2 * * * /home/ubuntu/backup.sh
```

#### 5. Security Hardening

```bash
# Update system packages regularly
sudo apt update && sudo apt upgrade -y

# Configure UFW firewall
sudo ufw allow ssh
sudo ufw allow 'Nginx Full'
sudo ufw --force enable

# Disable root login (if using key-based auth)
sudo sed -i 's/PermitRootLogin yes/PermitRootLogin no/' /etc/ssh/sshd_config
sudo systemctl restart ssh
```

## Success Metrics & Monitoring

### Technical Metrics

- API response times < 200ms
- Database query performance
- Error rates and types
- User session duration

### Business Metrics

- Order completion rate (target: >90% for COD)
- Cart abandonment rate (target: <20%)
- Product page views and conversion rates
- User registration and repeat purchase rates

## Development Best Practices

### Code Organization

```bash
# Use consistent naming conventions
# Components: PascalCase (ProductCard.jsx)
# Utilities: camelCase (formatPrice.js)
# Constants: File Name - PascalCase (DeliveryStatus.js) and export const DeliveryStatus = {
#   PENDING: 'PENDING',
#   PROCESSING: 'PROCESSING',
#   SHIPPED: 'SHIPPED',
#   DELIVERED: 'DELIVERED',
#   CANCELED: 'CANCELED',
# };
# Follow Next.js App Router conventions
# Use Server Components by default
# Client Components only when needed (interactivity)
```

### Performance Optimization

```javascript
// Implement proper data fetching patterns
// Use MongoDB indexes for frequent queries
db.products.createIndex({ category: 1, status: 1 });
db.orders.createIndex({ customer: 1, createdAt: -1 });

// Optimize images and assets
// Implement proper caching strategies
// Use React.memo for expensive components
```

### Error Handling

```javascript
// Implement comprehensive error boundaries
// Use proper HTTP status codes
// Log errors for debugging and monitoring
// Provide user-friendly error messages
```

This technical guide provides a comprehensive roadmap for implementing the streamlined e-commerce MVP with AWS deployment and production-ready infrastructure.

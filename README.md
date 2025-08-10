# MVCommerce - E-commerce MVP Platform

[![Next.js](https://img.shields.io/badge/Next.js-15.4.6-black)](https://nextjs.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-6.0+-green)](https://mongodb.com/)
[![Node.js](https://img.shields.io/badge/Node.js-18+-green)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-5.1.0-black)](https://expressjs.com/)

> 🚀 **Production-Ready E-commerce MVP** - A complete e-commerce platform built with Next.js 15, MongoDB, and Express.js, featuring Cash on Delivery (COD) payment to minimize complexity while providing core functionality for local/regional markets.

## ✨ Features

### 🛒 **Customer Experience**

- **Modern Shopping Interface**: Responsive product browsing with categories
- **Smart Cart Management**: Persistent cart with real-time stock validation
- **Streamlined Checkout**: Cash on Delivery with address management
- **Order Tracking**: Complete order history with status updates
- **User Profiles**: Account management with multiple delivery addresses

### 🎛️ **Admin Dashboard**

- **Complete Order Management**: View, process, and update order statuses
- **Product Management**: Full CRUD operations with inventory tracking
- **Category Management**: Organize products by categories
- **Real-time Analytics**: Order statistics and inventory monitoring
- **Professional UI**: Clean, responsive admin interface

### 🔐 **Security & Authentication**

- **NextAuth.js v5**: Secure authentication with role-based access
- **Protected Routes**: Middleware-based route protection
- **Input Validation**: Zod schemas for all forms and API endpoints
- **Security Headers**: Helmet.js integration for production safety

### 🚀 **Production-Ready Architecture**

- **Express + Next.js**: Enterprise-grade server with professional middleware
- **Winston Logging**: Structured logging with daily rotation
- **Health Monitoring**: Built-in health checks and metrics endpoints
- **Performance Optimization**: Compression, caching, and rate limiting

## 🏗️ Architecture

### Tech Stack

- **Frontend/Backend**: Next.js 15+ (App Router) with Server Components
- **Server**: Express.js with production middleware pipeline
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: NextAuth.js v5 with credentials provider
- **Styling**: Tailwind CSS v4 with custom components
- **Logging**: Winston + Morgan for professional logging
- **Validation**: Zod schemas for type-safe operations

### Project Structure

```bash
src/
├── app/                    # Next.js App Router
│   ├── (auth)/            # Authentication pages
│   │   ├── login/         # Login page
│   │   └── sign-up/       # Registration page
│   ├── admin/             # Admin dashboard
│   │   ├── layout.jsx     # Admin layout
│   │   ├── page.jsx       # Dashboard overview
│   │   ├── products/      # Product management
│   │   └── orders/        # Order management
│   ├── api/               # API routes
│   │   ├── auth/          # Authentication endpoints
│   │   ├── products/      # Product CRUD
│   │   ├── cart/          # Cart management
│   │   ├── orders/        # Order processing
│   │   └── admin/         # Admin operations
│   ├── cart/              # Shopping cart page
│   ├── checkout/          # Checkout process
│   ├── products/          # Product catalog
│   ├── profile/           # User profile
│   ├── orders/            # Order history
│   └── layout.tsx         # Root layout
├── components/            # Reusable components
│   ├── ui/               # Base UI components
│   ├── layout/           # Navigation, footer
│   ├── product/          # Product-related components
│   ├── cart/             # Cart components
│   └── admin/            # Admin components
├── lib/                  # Utilities and configuration
│   ├── models/           # Mongoose models
│   ├── contexts/         # React contexts
│   ├── auth.js           # NextAuth configuration
│   ├── db.js             # Database connection
│   ├── logger.js         # Winston logging setup
│   └── validation.js     # Zod schemas
└── middleware.js         # Next.js middleware
```

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ installed
- MongoDB database (local or Atlas)
- Git for version control

### Installation

1. **Clone the repository**

   ```bash
   git clone https://github.com/yourusername/mvcommerce.git
   cd mvcommerce
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Set up environment variables**

   ```bash
   cp .env.example .env.local
   ```

   Configure your `.env.local`:

   ```env
   # Database
   MONGODB_URI=mongodb://localhost:27017/mvcommerce
   # or MongoDB Atlas: mongodb+srv://username:password@cluster.mongodb.net/mvcommerce

   # Authentication
   NEXTAUTH_SECRET=your-super-secret-key
   NEXTAUTH_URL=http://localhost:3000

   # Environment
   NODE_ENV=development
   ```

4. **Seed the database** (optional)

   ```bash
   npm run seed
   ```

5. **Start development server**

   ```bash
   npm run dev
   ```

6. **Visit the application**
   - Application: `http://localhost:3000`
   - Admin Dashboard: `http://localhost:3000/admin`
   - Health Check: `http://localhost:3000/health`

## 📚 Usage

### Customer Workflow

1. **Browse Products**: Visit homepage or products page
2. **Add to Cart**: Select products and quantities
3. **Register/Login**: Create account or sign in
4. **Checkout**: Enter delivery address, place order (COD)
5. **Track Order**: View order status in profile

### Admin Workflow

1. **Login as Admin**: Use admin credentials
2. **Manage Products**: Add, edit, or delete products
3. **Process Orders**: View orders, update status
4. **Monitor Inventory**: Track stock levels
5. **View Analytics**: Review order statistics

### Default Accounts

After seeding the database:

- **Admin**: `admin@mvcommerce.com / admin123`
- **Customer**: `customer@test.com / customer123`

## 🛠️ Development

### Available Scripts

```bash
# Development
npm run dev              # Start Express + Next.js dev server
npm run dev:clean        # Start with minimal logging
npm run dev:next         # Start Next.js only (legacy)

# Production
npm run build            # Build for production
npm run start            # Start production server
npm run start:pm2        # Start with PM2 process manager

# Utilities
npm run lint             # Run ESLint
npm run health           # Check application health
npm run logs             # View PM2 logs
npm run monitor          # Monitor PM2 processes
```

### Database Models

#### User

- Email, name, password (hashed)
- Role: 'customer' or 'admin'
- Phone number and multiple addresses
- Creation and update timestamps

#### Product

- Name, description, price
- Category reference
- Inventory: stock and low stock threshold
- Status: 'active' or 'inactive'

#### Order

- Auto-generated order number
- Customer reference and items array
- Shipping address and order total
- Payment method (COD) and status tracking
- Admin notes and delivery date

#### Cart

- User or session-based
- Product references with quantities
- Automatic cleanup and validation

### API Endpoints

#### Products APIs

- `GET /api/products` - List all products
- `POST /api/products` - Create product (admin)
- `GET /api/products/[id]` - Get single product
- `PUT /api/products/[id]` - Update product (admin)
- `DELETE /api/products/[id]` - Delete product (admin)

#### Orders APIs

- `POST /api/orders` - Place new order
- `GET /api/user/orders` - Get user's orders
- `GET /api/user/orders/[id]` - Get specific order
- `GET /api/admin/orders` - List all orders (admin)
- `PUT /api/admin/orders/[id]` - Update order status (admin)

#### Cart APIs

- `GET /api/cart` - Get user's cart
- `POST /api/cart` - Add item to cart
- `PUT /api/cart` - Update item quantity
- `DELETE /api/cart/[productId]` - Remove item

#### Authentication APIs

- `POST /api/auth/sign-up` - User registration
- `POST /api/auth/signin` - User login (NextAuth)
- `POST /api/auth/signout` - User logout (NextAuth)

## 🚀 Production Deployment

### AWS EC2 Deployment

1. **Launch EC2 Instance**

   ```bash
   # Ubuntu 22.04 LTS (t3.small or larger)
   # Configure Security Group: SSH (22), HTTP (80), HTTPS (443)
   ```

2. **Install Dependencies**

   ```bash
   # Update system
   sudo apt update && sudo apt upgrade -y

   # Install Node.js 18+
   curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
   sudo apt-get install -y nodejs

   # Install PM2 and Nginx
   sudo npm install -g pm2
   sudo apt install nginx -y
   ```

3. **Deploy Application**

   ```bash
   # Clone repository
   git clone https://github.com/yourusername/mvcommerce.git
   cd mvcommerce

   # Install and build
   npm install
   npm run build

   # Configure environment
   cp .env.example .env.local
   # Edit .env.local with production values

   # Start with PM2
   npm run start:pm2
   pm2 save
   pm2 startup
   ```

4. **Configure Nginx**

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
       }
   }
   ```

5. **Enable SSL**

   ```bash
   # Install Certbot
   sudo apt install certbot python3-certbot-nginx -y

   # Get SSL certificate
   sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
   ```

### MongoDB Atlas Setup

1. Create cluster and database
2. Configure network access and database users
3. Update `MONGODB_URI` with connection string

### Health Checks

The application includes built-in health monitoring:

- `/health` - Full health check with database connectivity
- `/ready` - Kubernetes/Docker readiness probe
- `/metrics` - Process metrics (CPU, memory, uptime)

## 🔧 Configuration

### Environment Variables

```env
# Database
MONGODB_URI=mongodb://localhost:27017/mvcommerce

# Authentication
NEXTAUTH_SECRET=your-secret-key
NEXTAUTH_URL=http://localhost:3000

# Server Configuration
NODE_ENV=development
PORT=3000
HOSTNAME=localhost

# Logging (optional)
DEV_MINIMAL_LOGS=false
```

### PM2 Configuration

The `ecosystem.config.js` file configures PM2 for production:

```javascript
module.exports = {
  apps: [
    {
      name: 'mvcommerce',
      script: 'server.js',
      instances: 'max',
      exec_mode: 'cluster',
      env: {
        NODE_ENV: 'development',
      },
      env_production: {
        NODE_ENV: 'production',
      },
    },
  ],
};
```

## 📊 Monitoring & Logging

### Professional Logging

- **Winston** for structured application logging
- **Morgan** for HTTP request logging
- **Daily log rotation** with automatic cleanup
- **JSON format** in production for easy parsing

### Log Files (Production)

```bash
logs/
├── server-error-YYYY-MM-DD.log      # Error logs
├── server-combined-YYYY-MM-DD.log   # All application logs
├── pm2-error.log                    # PM2 process errors
└── pm2-out.log                      # PM2 stdout
```

### Monitoring Commands

```bash
# PM2 monitoring
pm2 status                # Check process status
pm2 logs mvcommerce       # View real-time logs
pm2 monit                 # Monitor resources

# Health checks
curl http://localhost:3000/health    # Application health
curl http://localhost:3000/metrics   # Process metrics
```

## 🧪 Testing

### Manual Testing Workflow

1. **User Registration**: Create new customer account
2. **Product Browsing**: Navigate through products and categories
3. **Shopping Cart**: Add/remove items, update quantities
4. **Checkout Process**: Place order with delivery address
5. **Admin Operations**: Login as admin, manage products and orders

### API Testing

```bash
# Health check
curl http://localhost:3000/health

# Get products
curl http://localhost:3000/api/products

# Check authentication (requires session)
curl -H "Content-Type: application/json" \
     -d '{"email":"test@example.com","password":"password"}' \
     http://localhost:3000/api/auth/signin
```

## 🤝 Contributing

1. **Fork the repository**
2. **Create a feature branch**: `git checkout -b feature/amazing-feature`
3. **Commit changes**: `git commit -m 'Add amazing feature'`
4. **Push to branch**: `git push origin feature/amazing-feature`
5. **Open a Pull Request**

### Development Guidelines

- Use TypeScript for type safety
- Follow ESLint configuration
- Write meaningful commit messages
- Test new features thoroughly
- Update documentation as needed

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Next.js** - The React framework for production
- **MongoDB** - NoSQL database for scalability
- **NextAuth.js** - Authentication library
- **Tailwind CSS** - Utility-first CSS framework
- **Winston** - Professional logging solution

## 📞 Support

For support, email `support@mvcommerce.com` or create an issue on GitHub.

---

**Built with ❤️ for modern e-commerce** - Ready for production deployment and scaling.

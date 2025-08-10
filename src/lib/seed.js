import bcrypt from 'bcryptjs';
import { connectDB } from './db.js';
import User from './models/User.js';
import Category from './models/Category.js';
import Product from './models/Product.js';

export async function seedDatabase() {
  try {
    await connectDB();
    console.log('Connected to database');

    // Seed Admin User
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@mvcommerce.com';
    const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';
    const adminExists = await User.findOne({ email: adminEmail });
    if (!adminExists) {
      const hashedPassword = await bcrypt.hash(adminPassword, 12);
      const admin = new User({
        name: 'Admin User',
        email: adminEmail,
        password: hashedPassword,
        role: 'admin',
        phone: '+1234567890',
      });
      await admin.save();
      console.log('Admin user created');
    } else {
      console.log('Admin user already exists');
    }

    // Seed Sample Customer
    const customerExists = await User.findOne({ email: 'customer@test.com' });
    if (!customerExists) {
      const hashedPassword = await bcrypt.hash('customer123', 12);
      const customer = new User({
        name: 'John Doe',
        email: 'customer@test.com',
        password: hashedPassword,
        role: 'customer',
        phone: '+1987654321',
        addresses: [
          {
            label: 'Home',
            street: '123 Main Street',
            city: 'Anytown',
            state: 'NY',
            zipCode: '12345',
            isDefault: true,
          },
        ],
      });
      await customer.save();
      console.log('Sample customer created');
    } else {
      console.log('Sample customer already exists');
    }

    // Seed Categories
    const categories = [
      { name: 'Electronics', slug: 'electronics', description: 'Latest gadgets and tech products' },
      { name: 'Clothing', slug: 'clothing', description: 'Fashion for men and women' },
      { name: 'Home & Garden', slug: 'home-garden', description: 'Everything for your home and garden' },
      { name: 'Books', slug: 'books', description: 'Books for knowledge and entertainment' },
      { name: 'Sports & Outdoors', slug: 'sports-outdoors', description: 'Gear for active lifestyle' },
      { name: 'Health & Beauty', slug: 'health-beauty', description: 'Personal care products' },
    ];

    const createdCategories = {};
    for (const categoryData of categories) {
      let category = await Category.findOne({ name: categoryData.name });
      if (!category) {
        category = new Category(categoryData);
        await category.save();
        console.log(`Category '${categoryData.name}' created`);
      }
      createdCategories[categoryData.name] = category._id;
    }

    // Seed Sample Products
    const products = [
      {
        name: 'Wireless Bluetooth Headphones',
        description: 'High-quality wireless headphones with noise cancellation and long battery life. Perfect for music lovers and professionals.',
        price: 99.99,
        category: createdCategories['Electronics'],
        inventory: { stock: 25, lowStockThreshold: 5 },
        status: 'active',
      },
      {
        name: 'Cotton T-Shirt - Classic Fit',
        description: 'Comfortable 100% cotton t-shirt available in multiple colors. Soft fabric and durable construction.',
        price: 24.99,
        category: createdCategories['Clothing'],
        inventory: { stock: 50, lowStockThreshold: 10 },
        status: 'active',
      },
      {
        name: 'Smart LED Light Bulb',
        description: 'WiFi-enabled smart bulb with color changing capabilities. Control with your smartphone or voice assistant.',
        price: 19.99,
        category: createdCategories['Home & Garden'],
        inventory: { stock: 40, lowStockThreshold: 8 },
        status: 'active',
      },
      {
        name: 'The Art of Programming',
        description: 'Comprehensive guide to programming concepts and best practices. Perfect for beginners and intermediate developers.',
        price: 39.99,
        category: createdCategories['Books'],
        inventory: { stock: 15, lowStockThreshold: 3 },
        status: 'active',
      },
      {
        name: 'Yoga Mat - Premium Quality',
        description: 'Non-slip yoga mat with extra cushioning. Made from eco-friendly materials, perfect for home workouts.',
        price: 34.99,
        category: createdCategories['Sports & Outdoors'],
        inventory: { stock: 30, lowStockThreshold: 5 },
        status: 'active',
      },
      {
        name: 'Moisturizing Face Cream',
        description: 'Daily moisturizing cream with SPF 15. Suitable for all skin types, provides 24-hour hydration.',
        price: 29.99,
        category: createdCategories['Health & Beauty'],
        inventory: { stock: 20, lowStockThreshold: 4 },
        status: 'active',
      },
      {
        name: 'Smartphone Case - Protective',
        description: 'Durable smartphone case with drop protection and wireless charging compatibility. Available in multiple colors.',
        price: 14.99,
        category: createdCategories['Electronics'],
        inventory: { stock: 60, lowStockThreshold: 10 },
        status: 'active',
      },
      {
        name: 'Running Shoes - Athletic',
        description: 'Lightweight running shoes with superior cushioning and breathable mesh upper. Perfect for daily runs.',
        price: 79.99,
        category: createdCategories['Sports & Outdoors'],
        inventory: { stock: 35, lowStockThreshold: 7 },
        status: 'active',
      },
      {
        name: 'Coffee Table Book - Photography',
        description: 'Beautiful coffee table book featuring stunning landscape photography from around the world.',
        price: 49.99,
        category: createdCategories['Books'],
        inventory: { stock: 12, lowStockThreshold: 2 },
        status: 'active',
      },
      {
        name: 'Indoor Plant - Succulent Set',
        description: 'Set of 3 small succulents in decorative pots. Low maintenance and perfect for home or office decoration.',
        price: 24.99,
        category: createdCategories['Home & Garden'],
        inventory: { stock: 18, lowStockThreshold: 3 },
        status: 'active',
      },
    ];

    for (const productData of products) {
      const existingProduct = await Product.findOne({ name: productData.name });
      if (!existingProduct) {
        const product = new Product(productData);
        await product.save();
        console.log(`Product '${productData.name}' created`);
      }
    }

    console.log('Database seeding completed successfully');
  } catch (error) {
    console.error('Error seeding database:', error);
    throw error;
  }
}

// Allow running this script directly
if (import.meta.url === `file://${process.argv[1]}`) {
  seedDatabase()
    .then(() => {
      console.log('Seeding completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Seeding failed:', error);
      process.exit(1);
    });
}
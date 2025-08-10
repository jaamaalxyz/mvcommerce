import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import User from '@/lib/models/User';
import Product from '@/lib/models/Product';
import Order from '@/lib/models/Order';

export async function GET() {
  try {
    const session = await auth();

    // Check if user is authenticated and is admin
    if (!session?.user || session.user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Admin access required' },
        { status: 403 }
      );
    }

    await connectDB();

    // Get dashboard statistics
    const [totalProducts, totalCustomers, orderStats, recentOrders, lowStockProducts] = await Promise.all([
      // Total products count
      Product.countDocuments({ status: 'active' }),

      // Total customers count (exclude admins)
      User.countDocuments({ role: 'customer' }),

      // Order statistics
      Order.aggregate([
        {
          $group: {
            _id: null,
            totalOrders: { $sum: 1 },
            totalRevenue: { $sum: '$orderTotal' },
            pendingOrders: {
              $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] }
            },
            completedOrders: {
              $sum: { $cond: [{ $eq: ['$status', 'delivered'] }, 1, 0] }
            }
          }
        }
      ]),

      // Recent orders (last 5)
      Order.find()
        .populate('customer', 'name email')
        .sort({ createdAt: -1 })
        .limit(5)
        .select('orderNumber customer orderTotal status createdAt'),

      // Low stock products
      Product.find({
        status: 'active',
        $expr: { $lte: ['$inventory.stock', '$inventory.lowStockThreshold'] }
      })
        .populate('category', 'name')
        .select('name inventory category')
        .limit(10)
    ]);

    const stats = orderStats[0] || {
      totalOrders: 0,
      totalRevenue: 0,
      pendingOrders: 0,
      completedOrders: 0
    };

    return NextResponse.json({
      stats: {
        totalProducts,
        totalCustomers,
        totalOrders: stats.totalOrders,
        totalRevenue: stats.totalRevenue,
        pendingOrders: stats.pendingOrders,
        completedOrders: stats.completedOrders
      },
      recentOrders: recentOrders.map(order => ({
        id: order._id,
        orderNumber: order.orderNumber,
        customerName: order.customer?.name || 'Unknown',
        customerEmail: order.customer?.email || 'N/A',
        total: order.orderTotal,
        status: order.status,
        createdAt: order.createdAt
      })),
      lowStockProducts: lowStockProducts.map(product => ({
        id: product._id,
        name: product.name,
        stock: product.inventory.stock,
        lowStockThreshold: product.inventory.lowStockThreshold,
        category: product.category?.name || 'Uncategorized'
      }))
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    return NextResponse.json(
      { error: 'Failed to fetch dashboard statistics' },
      { status: 500 }
    );
  }
}
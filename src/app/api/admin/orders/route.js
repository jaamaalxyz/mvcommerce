import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Order from '@/lib/models/Order';
import { auth } from '@/lib/auth';

// GET - Get all orders (admin only)
export async function GET(request) {
  try {
    const session = await auth();

    // Check if user is admin
    if (!session?.user || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
    }

    await connectDB();

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page')) || 1;
    const limit = parseInt(searchParams.get('limit')) || 20;
    const status = searchParams.get('status');
    const customer = searchParams.get('customer');
    const sortBy = searchParams.get('sortBy') || 'createdAt';
    const order = searchParams.get('order') === 'asc' ? 1 : -1;

    // Build query
    let query = {};
    if (customer) {
      query.customer = customer;
    }

    // Add status filter if provided
    if (status && status !== 'all') {
      query.status = status;
    }

    // Calculate pagination
    const skip = (page - 1) * limit;

    // Build aggregation pipeline for admin
    const pipeline = [
      { $match: query },
      {
        $lookup: {
          from: 'users',
          localField: 'customer',
          foreignField: '_id',
          as: 'customerInfo'
        }
      },
      {
        $lookup: {
          from: 'products',
          localField: 'items.product',
          foreignField: '_id',
          as: 'productDetails'
        }
      },
      {
        $addFields: {
          customerName: { $arrayElemAt: ['$customerInfo.name', 0] },
          customerEmail: { $arrayElemAt: ['$customerInfo.email', 0] },
          itemCount: { $size: '$items' }
        }
      },
      {
        $sort: { [sortBy]: order }
      },
      {
        $skip: skip
      },
      {
        $limit: limit
      },
      {
        $project: {
          orderNumber: 1,
          customerName: 1,
          customerEmail: 1,
          customer: 1,
          shippingAddress: 1,
          orderTotal: 1,
          status: 1,
          paymentMethod: 1,
          itemCount: 1,
          createdAt: 1,
          updatedAt: 1,
          notes: 1,
          deliveryDate: 1
        }
      }
    ];

    const orders = await Order.aggregate(pipeline);

    // Get total count for pagination
    const totalOrders = await Order.countDocuments(query);
    const totalPages = Math.ceil(totalOrders / limit);

    // Get order status statistics
    const statusStats = await Order.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          totalValue: { $sum: '$orderTotal' }
        }
      }
    ]);

    return NextResponse.json({
      orders,
      pagination: {
        currentPage: page,
        totalPages,
        totalOrders,
        hasNext: page < totalPages,
        hasPrev: page > 1
      },
      statusStats,
      isAdmin: true
    });

  } catch (error) {
    console.error('Error fetching admin orders:', error);
    return NextResponse.json(
      { error: 'Failed to fetch orders' },
      { status: 500 }
    );
  }
}
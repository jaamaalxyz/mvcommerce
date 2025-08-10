
import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Order from '@/lib/models/Order';
import { auth } from '@/lib/auth';

export async function GET(request, { params }) {
  try {
    const resolvedParams = await params;
    await connectDB();
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const isAdmin = session.user.role === 'admin';
    
    // Build query based on user role
    let query = { _id: resolvedParams.id };
    if (!isAdmin) {
      // Regular users can only see their own orders
      query.customer = session.user.id;
    }

    const order = await Order.findOne(query)
      .populate('items.product', 'name price')
      .populate('customer', 'name email phone');

    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    return NextResponse.json(order);
  } catch (error) {
    console.error('Error fetching order details:', error);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}

// PUT - Update order (admin only)
export async function PUT(request, { params }) {
  try {
    const resolvedParams = await params;
    await connectDB();
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user is admin
    if (session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
    }

    const { status, notes, deliveryDate, paymentStatus } = await request.json();

    // Validate status
    const validStatuses = ['pending', 'confirmed', 'preparing', 'out_for_delivery', 'delivered', 'cancelled'];
    if (status && !validStatuses.includes(status)) {
      return NextResponse.json(
        { error: 'Invalid status. Must be one of: ' + validStatuses.join(', ') },
        { status: 400 }
      );
    }

    // Validate payment status
    const validPaymentStatuses = ['pending', 'paid', 'failed'];
    if (paymentStatus && !validPaymentStatuses.includes(paymentStatus)) {
      return NextResponse.json(
        { error: 'Invalid payment status. Must be one of: ' + validPaymentStatuses.join(', ') },
        { status: 400 }
      );
    }

    // Find and update the order
    const order = await Order.findById(resolvedParams.id);
    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    // Update fields
    if (status) order.status = status;
    if (notes !== undefined) order.notes = notes;
    if (deliveryDate) order.deliveryDate = new Date(deliveryDate);
    if (paymentStatus) order.paymentStatus = paymentStatus;
    
    order.updatedAt = new Date();

    await order.save();

    // Return updated order with populated fields
    const updatedOrder = await Order.findById(resolvedParams.id)
      .populate('items.product', 'name price')
      .populate('customer', 'name email phone');

    return NextResponse.json({
      message: 'Order updated successfully',
      order: updatedOrder
    });

  } catch (error) {
    console.error('Error updating order:', error);
    return NextResponse.json(
      { error: 'Failed to update order' },
      { status: 500 }
    );
  }
}

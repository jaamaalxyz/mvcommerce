import { connectDB } from '@/lib/db';
import Order from '@/lib/models/Order';
import Product from '@/lib/models/Product';
import { auth } from '@/lib/auth';
import { NextResponse } from 'next/server';
import Cart from '@/lib/models/Cart';
import logger from '@/lib/logger';

export async function POST(request) {
  let session = null;
  let cart = null;
  
  try {
    await connectDB();
    session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { shippingAddress } = await request.json();

    cart = await Cart.findOne({ userId: session.user.id }).populate(
      'items.product'
    );

    if (!cart || cart.items.length === 0) {
      return NextResponse.json({ error: 'Cart is empty' }, { status: 400 });
    }

    const orderItems = cart.items.map((item) => ({
      product: item.product._id,
      quantity: item.quantity,
      price: item.product.price,
      subtotal: item.quantity * item.product.price,
    }));

    const orderTotal = orderItems.reduce((acc, item) => acc + item.subtotal, 0);

    const newOrder = new Order({
      customer: session.user.id,
      items: orderItems,
      shippingAddress,
      orderTotal,
      paymentMethod: 'cod', // As per requirements
    });

    await newOrder.save();

    // Decrease product stock
    for (const item of cart.items) {
      await Product.findByIdAndUpdate(item.product._id, {
        $inc: { 'inventory.stock': -item.quantity },
      });
    }

    // Clear the cart
    await Cart.findByIdAndDelete(cart._id);

    return NextResponse.json(newOrder, { status: 201 });
  } catch (error) {
    logger.logError(error, {
      context: 'order_creation',
      userId: session?.user?.id,
      cartId: cart?._id
    });
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}


import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Order from '@/lib/models/Order';
import Cart from '@/lib/models/Cart';
import Product from '@/lib/models/Product';
import { auth } from '@/lib/auth-config';

export async function POST(request) {
  try {
    await connectDB();
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { shippingAddress } = await request.json();

    const cart = await Cart.findOne({ userId: session.user.id }).populate(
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
    console.error('Error creating order:', error);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}

import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import Cart from '@/lib/models/Cart';

// DELETE - Remove specific item from cart
export async function DELETE(request, { params }) {
  try {
    const session = await auth();
    
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { productId } = params;

    if (!productId) {
      return NextResponse.json(
        { error: 'Product ID is required' },
        { status: 400 }
      );
    }

    await connectDB();

    const cart = await Cart.findOne({ userId: session.user.id });
    if (!cart) {
      return NextResponse.json(
        { error: 'Cart not found' },
        { status: 404 }
      );
    }

    const itemIndex = cart.items.findIndex(
      item => item.product.toString() === productId
    );

    if (itemIndex === -1) {
      return NextResponse.json(
        { error: 'Item not found in cart' },
        { status: 404 }
      );
    }

    // Remove item from cart
    cart.items.splice(itemIndex, 1);
    cart.updatedAt = new Date();
    await cart.save();

    // Return updated cart with populated product data
    await cart.populate({
      path: 'items.product',
      select: 'name price inventory.stock status category',
      populate: {
        path: 'category',
        select: 'name slug'
      }
    });

    const itemCount = cart.items.reduce((total, item) => total + item.quantity, 0);
    const subtotal = cart.items.reduce((total, item) => {
      return total + (item.product.price * item.quantity);
    }, 0);

    return NextResponse.json({
      message: 'Item removed from cart successfully',
      cart: {
        _id: cart._id,
        items: cart.items,
        itemCount,
        subtotal,
        updatedAt: cart.updatedAt
      }
    });

  } catch (error) {
    console.error('Error removing item from cart:', error);
    return NextResponse.json(
      { error: 'Failed to remove item from cart' },
      { status: 500 }
    );
  }
}
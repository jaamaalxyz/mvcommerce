import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import Cart from '@/lib/models/Cart';
import Product from '@/lib/models/Product';

// GET - Get user's cart
export async function GET() {
  try {
    const session = await auth();
    
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();

    let cart = await Cart.findOne({ userId: session.user.id })
      .populate({
        path: 'items.product',
        select: 'name price inventory.stock status category',
        populate: {
          path: 'category',
          select: 'name slug'
        }
      });

    if (!cart) {
      // Create empty cart if none exists
      cart = new Cart({ 
        userId: session.user.id,
        items: []
      });
      await cart.save();
    }

    // Filter out any items with deleted/inactive products and remove duplicates
    const validItems = cart.items.filter(item => 
      item.product && item.product.status === 'active'
    );

    // Remove duplicates by consolidating quantities
    const uniqueItems = [];
    const productIds = new Set();
    
    for (const item of validItems) {
      const productId = item.product._id.toString();
      if (!productIds.has(productId)) {
        productIds.add(productId);
        uniqueItems.push(item);
      } else {
        // If duplicate found, merge with existing item
        const existingItem = uniqueItems.find(
          uniqueItem => uniqueItem.product._id.toString() === productId
        );
        if (existingItem) {
          existingItem.quantity += item.quantity;
        }
      }
    }

    if (validItems.length !== cart.items.length || uniqueItems.length !== validItems.length) {
      cart.items = uniqueItems;
      await cart.save();
    }

    // Calculate cart totals
    const itemCount = cart.items.reduce((total, item) => total + item.quantity, 0);
    const subtotal = cart.items.reduce((total, item) => {
      return total + (item.product.price * item.quantity);
    }, 0);

    return NextResponse.json({
      cart: {
        _id: cart._id,
        items: cart.items,
        itemCount,
        subtotal,
        updatedAt: cart.updatedAt
      }
    });

  } catch (error) {
    console.error('Error fetching cart:', error);
    return NextResponse.json(
      { error: 'Failed to fetch cart' },
      { status: 500 }
    );
  }
}

// POST - Add item to cart
export async function POST(request) {
  try {
    const session = await auth();
    
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { productId, quantity = 1 } = await request.json();

    if (!productId) {
      return NextResponse.json(
        { error: 'Product ID is required' },
        { status: 400 }
      );
    }

    if (quantity <= 0) {
      return NextResponse.json(
        { error: 'Quantity must be greater than 0' },
        { status: 400 }
      );
    }

    await connectDB();

    // Check if product exists and is active
    const product = await Product.findById(productId);
    if (!product || product.status !== 'active') {
      return NextResponse.json(
        { error: 'Product not found or unavailable' },
        { status: 404 }
      );
    }

    // Check stock availability
    if (product.inventory.stock < quantity) {
      return NextResponse.json(
        { error: `Only ${product.inventory.stock} items available in stock` },
        { status: 400 }
      );
    }

    // Find or create cart
    let cart = await Cart.findOne({ userId: session.user.id });
    if (!cart) {
      cart = new Cart({ 
        userId: session.user.id,
        items: []
      });
    }

    // Check if item already exists in cart
    const existingItemIndex = cart.items.findIndex(
      item => item.product.toString() === productId
    );

    if (existingItemIndex > -1) {
      // Update quantity of existing item
      const newQuantity = cart.items[existingItemIndex].quantity + quantity;
      
      // Check total quantity doesn't exceed stock
      if (newQuantity > product.inventory.stock) {
        return NextResponse.json(
          { error: `Cannot add more items. Only ${product.inventory.stock} available in stock` },
          { status: 400 }
        );
      }

      cart.items[existingItemIndex].quantity = newQuantity;
    } else {
      // Add new item to cart
      cart.items.push({
        product: productId,
        quantity
      });
    }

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
      message: 'Item added to cart successfully',
      cart: {
        _id: cart._id,
        items: cart.items,
        itemCount,
        subtotal,
        updatedAt: cart.updatedAt
      }
    });

  } catch (error) {
    console.error('Error adding item to cart:', error);
    return NextResponse.json(
      { error: 'Failed to add item to cart' },
      { status: 500 }
    );
  }
}

// PUT - Update cart item quantity
export async function PUT(request) {
  try {
    const session = await auth();
    
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { productId, quantity } = await request.json();

    if (!productId) {
      return NextResponse.json(
        { error: 'Product ID is required' },
        { status: 400 }
      );
    }

    if (quantity < 0) {
      return NextResponse.json(
        { error: 'Quantity cannot be negative' },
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

    if (quantity === 0) {
      // Remove item from cart
      cart.items.splice(itemIndex, 1);
    } else {
      // Check stock availability
      const product = await Product.findById(productId);
      if (product && quantity > product.inventory.stock) {
        return NextResponse.json(
          { error: `Only ${product.inventory.stock} items available in stock` },
          { status: 400 }
        );
      }

      // Update quantity
      cart.items[itemIndex].quantity = quantity;
    }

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
      message: 'Cart updated successfully',
      cart: {
        _id: cart._id,
        items: cart.items,
        itemCount,
        subtotal,
        updatedAt: cart.updatedAt
      }
    });

  } catch (error) {
    console.error('Error updating cart:', error);
    return NextResponse.json(
      { error: 'Failed to update cart' },
      { status: 500 }
    );
  }
}

// DELETE - Clear cart
export async function DELETE() {
  try {
    const session = await auth();
    
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();

    const cart = await Cart.findOne({ userId: session.user.id });
    if (!cart) {
      return NextResponse.json(
        { error: 'Cart not found' },
        { status: 404 }
      );
    }

    cart.items = [];
    cart.updatedAt = new Date();
    await cart.save();

    return NextResponse.json({
      message: 'Cart cleared successfully',
      cart: {
        _id: cart._id,
        items: [],
        itemCount: 0,
        subtotal: 0,
        updatedAt: cart.updatedAt
      }
    });

  } catch (error) {
    console.error('Error clearing cart:', error);
    return NextResponse.json(
      { error: 'Failed to clear cart' },
      { status: 500 }
    );
  }
}
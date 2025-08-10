import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import Cart from '@/lib/models/Cart';
import Product from '@/lib/models/Product';

// POST - Merge guest cart with user cart on login
export async function POST(request) {
  try {
    const session = await auth();
    
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { guestCartItems } = await request.json();

    if (!guestCartItems || !Array.isArray(guestCartItems)) {
      return NextResponse.json(
        { error: 'Invalid guest cart data' },
        { status: 400 }
      );
    }

    await connectDB();

    // Find or create user cart
    let userCart = await Cart.findOne({ userId: session.user.id });
    if (!userCart) {
      userCart = new Cart({ 
        userId: session.user.id,
        items: []
      });
    }

    // Process each guest cart item
    for (const guestItem of guestCartItems) {
      const { productId, quantity } = guestItem;
      
      // Skip if no valid productId or quantity
      if (!productId || !quantity || quantity <= 0) {
        continue;
      }

      // Verify product exists and is active
      const product = await Product.findById(productId);
      if (!product || product.status !== 'active') {
        continue; // Skip invalid products
      }

      // Check if item already exists in user cart
      const existingItemIndex = userCart.items.findIndex(
        item => item.product.toString() === productId
      );

      if (existingItemIndex > -1) {
        // Merge quantities, but don't exceed stock
        const newQuantity = Math.min(
          userCart.items[existingItemIndex].quantity + quantity,
          product.inventory.stock
        );
        userCart.items[existingItemIndex].quantity = newQuantity;
      } else {
        // Add new item, but don't exceed stock
        const finalQuantity = Math.min(quantity, product.inventory.stock);
        if (finalQuantity > 0) {
          userCart.items.push({
            product: productId,
            quantity: finalQuantity
          });
        }
      }
    }

    // Remove any potential duplicates that might exist
    const uniqueItems = [];
    const productIds = new Set();
    
    for (const item of userCart.items) {
      const productId = item.product.toString();
      if (!productIds.has(productId)) {
        productIds.add(productId);
        uniqueItems.push(item);
      } else {
        // If duplicate found, merge with existing item
        const existingItem = uniqueItems.find(
          uniqueItem => uniqueItem.product.toString() === productId
        );
        if (existingItem) {
          // We need to get the product info for stock validation
          const productForStock = await Product.findById(productId);
          existingItem.quantity = Math.min(
            existingItem.quantity + item.quantity,
            productForStock?.inventory?.stock || 999999
          );
        }
      }
    }
    
    userCart.items = uniqueItems;

    userCart.updatedAt = new Date();
    await userCart.save();

    // Return updated cart with populated product data
    await userCart.populate({
      path: 'items.product',
      select: 'name price inventory.stock status category',
      populate: {
        path: 'category',
        select: 'name slug'
      }
    });

    const itemCount = userCart.items.reduce((total, item) => total + item.quantity, 0);
    const subtotal = userCart.items.reduce((total, item) => {
      return total + (item.product.price * item.quantity);
    }, 0);

    return NextResponse.json({
      message: 'Guest cart merged successfully',
      cart: {
        _id: userCart._id,
        items: userCart.items,
        itemCount,
        subtotal,
        updatedAt: userCart.updatedAt
      }
    });

  } catch (error) {
    console.error('Error merging guest cart:', error);
    return NextResponse.json(
      { error: 'Failed to merge cart' },
      { status: 500 }
    );
  }
}
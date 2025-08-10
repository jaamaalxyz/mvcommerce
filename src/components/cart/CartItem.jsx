'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import { formatPrice } from '@/lib/utils';
import { useCart } from '@/lib/contexts/CartContext';
import { Minus, Plus, Trash2, Package } from 'lucide-react';

export default function CartItem({ item }) {
  const { updateCartItem, removeFromCart, isGuestMode } = useCart();
  const [isUpdating, setIsUpdating] = useState(false);

  // Handle different data structures for guest vs user cart items
  const product = isGuestMode
    ? {
        _id: item.productId,
        name: item.name,
        price: item.price,
        category: item.category,
        inventory: item.inventory,
      }
    : item.product;

  const quantity = item.quantity;
  const subtotal = product.price * quantity;
  const isOutOfStock = product.inventory?.stock === 0;
  const maxQuantity = product.inventory?.stock || 0;

  const handleQuantityChange = async (newQuantity) => {
    if (newQuantity < 0 || newQuantity > maxQuantity) return;

    setIsUpdating(true);
    const productId = isGuestMode ? item.productId : product._id;
    await updateCartItem(productId, newQuantity);
    setIsUpdating(false);
  };

  const handleRemove = async () => {
    setIsUpdating(true);
    const productId = isGuestMode ? item.productId : product._id;
    await removeFromCart(productId);
    setIsUpdating(false);
  };

  return (
    <Card className="mb-4">
      <CardContent className="p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          {/* Product Image */}
          <div className="w-full sm:w-24 h-24 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
            <Package className="w-8 h-8 text-gray-400 opacity-50" />
          </div>

          {/* Product Details */}
          <div className="flex-1 min-w-0">
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-2">
              <div className="flex-1 min-w-0">
                <h3 className="font-medium text-gray-900 truncate">
                  <Link
                    href={`/products/${product._id}`}
                    className="hover:text-gray-700 transition-colors"
                  >
                    {product.name}
                  </Link>
                </h3>

                {product.category && (
                  <p className="text-sm text-gray-500 mt-1">
                    {product.category.name}
                  </p>
                )}

                <div className="flex items-center gap-4 mt-2">
                  <span className="text-lg font-semibold text-gray-900">
                    {formatPrice(product.price)}
                  </span>

                  {isOutOfStock && (
                    <span className="text-sm text-red-600 font-medium">
                      Out of Stock
                    </span>
                  )}
                </div>
              </div>

              {/* Price */}
              <div className="text-right sm:ml-4">
                <div className="text-lg font-semibold text-gray-900">
                  {formatPrice(subtotal)}
                </div>
                {quantity > 1 && (
                  <div className="text-sm text-gray-500">
                    {quantity} × {formatPrice(product.price)}
                  </div>
                )}
              </div>
            </div>

            {/* Quantity Controls and Actions */}
            <div className="flex items-center justify-between mt-4">
              <div className="flex items-center gap-3">
                {/* Quantity Controls */}
                <div className="flex items-center border border-gray-300 rounded-md">
                  <button
                    onClick={() => handleQuantityChange(quantity - 1)}
                    disabled={isUpdating || quantity <= 1}
                    className="p-2 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-black"
                  >
                    <Minus className="w-4 h-4" />
                  </button>

                  <span className="px-4 py-2 text-center min-w-[60px] font-medium text-black">
                    {quantity}
                  </span>

                  <button
                    onClick={() => handleQuantityChange(quantity + 1)}
                    disabled={
                      isUpdating || quantity >= maxQuantity || isOutOfStock
                    }
                    className="p-2 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-black"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                {/* Stock Info */}
                {!isOutOfStock && maxQuantity <= 10 && (
                  <span className="text-sm text-gray-500">
                    Only {maxQuantity} left
                  </span>
                )}
              </div>

              {/* Remove Button */}
              <Button
                variant="outline"
                size="sm"
                onClick={handleRemove}
                disabled={isUpdating}
                className="text-red-600 hover:text-red-700 hover:bg-red-50"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>

            {/* Stock Warning */}
            {quantity > maxQuantity && (
              <div className="mt-2 p-2 bg-yellow-50 border border-yellow-200 rounded text-sm text-yellow-800">
                Only {maxQuantity} available in stock. Quantity will be adjusted
                during checkout.
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

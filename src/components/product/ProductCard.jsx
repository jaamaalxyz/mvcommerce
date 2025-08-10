'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import { formatPrice } from '@/lib/utils';
import { useCart } from '@/lib/contexts/CartContext';
import { ShoppingCart, Package } from 'lucide-react';

const ProductCard = ({ product, showAddToCart = true }) => {
  const [isAdding, setIsAdding] = useState(false);
  const { addToCart } = useCart();
  const isOutOfStock = product.inventory?.stock === 0;
  const isLowStock =
    product.inventory?.stock <= product.inventory?.lowStockThreshold;

  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!isOutOfStock) {
      setIsAdding(true);
      // Add 1 item to cart from product list
      await addToCart(product._id, 1);
      setIsAdding(false);
    }
  };

  return (
    <Link href={`/products/${product._id}`}>
      <Card className="h-full hover:shadow-lg transition-all duration-200 cursor-pointer group">
        <CardContent className="p-0">
          {/* Product Image */}
          <div className="aspect-square relative bg-gray-100 rounded-t-lg overflow-hidden">
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center text-gray-400">
                <Package className="w-12 h-12 mx-auto mb-2 opacity-30" />
                <div className="text-sm opacity-70">No Image</div>
              </div>
            </div>

            {/* Stock Status Badge */}
            {isOutOfStock && (
              <div className="absolute top-2 left-2 bg-gray-900 text-white text-xs px-2 py-1 rounded">
                Out of Stock
              </div>
            )}
            {!isOutOfStock && isLowStock && (
              <div className="absolute top-2 left-2 bg-gray-600 text-white text-xs px-2 py-1 rounded">
                Low Stock
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="p-4">
            <div className="flex justify-between items-start mb-2">
              <h3 className="font-semibold text-gray-900 group-hover:text-black transition-colors line-clamp-2">
                {product.name}
              </h3>
            </div>

            <p className="text-sm text-gray-600 mb-3 line-clamp-2">
              {product.description}
            </p>

            {/* Category */}
            {product.category && (
              <div className="text-xs text-gray-500 mb-2">
                {product.category.name}
              </div>
            )}

            {/* Price and Actions */}
            <div className="flex items-center justify-between">
              <div className="flex flex-col">
                <span className="text-lg font-bold text-gray-900">
                  {formatPrice(product.price)}
                </span>
                {product.inventory?.stock && (
                  <span className="text-xs text-gray-500">
                    {product.inventory.stock} in stock
                  </span>
                )}
              </div>

              {/* Add to Cart Button */}
              {showAddToCart && (
                <Button
                  variant={isOutOfStock ? 'outline' : 'primary'}
                  size="sm"
                  onClick={handleAddToCart}
                  disabled={isOutOfStock || isAdding}
                  className="opacity-0 group-hover:opacity-100 transition-opacity"
                  loading={isAdding}
                >
                  <ShoppingCart className="w-4 h-4" />
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
};

export default ProductCard;

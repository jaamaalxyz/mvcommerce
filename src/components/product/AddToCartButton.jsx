'use client';

import { useState } from 'react';
import Button from '@/components/ui/Button';
import { useCart } from '@/lib/contexts/CartContext';
import { ShoppingCart, Minus, Plus } from 'lucide-react';

export default function AddToCartButton({
  product,
  isOutOfStock,
  maxQuantity,
}) {
  const [quantity, setQuantity] = useState(1);
  const [isAdding, setIsAdding] = useState(false);
  const { addToCart, error } = useCart();

  const handleQuantityChange = (change) => {
    const newQuantity = quantity + change;
    if (newQuantity >= 1 && newQuantity <= maxQuantity) {
      setQuantity(newQuantity);
    }
  };

  const handleAddToCart = async () => {
    setIsAdding(true);
    const success = await addToCart(product._id, quantity);

    if (success) {
      // Reset quantity to 1 after successful add
      setQuantity(1);
    }

    setIsAdding(false);
  };

  if (isOutOfStock) {
    return (
      <div className="mb-8">
        <Button disabled size="lg" className="w-full sm:w-auto">
          Out of Stock
        </Button>
        <p className="text-sm text-gray-500 mt-2">
          This product is currently unavailable. Please check back later.
        </p>
      </div>
    );
  }

  return (
    <div className="mb-8">
      <div className="flex items-center gap-4 mb-4">
        <span className="text-sm font-medium text-gray-700">Quantity:</span>
        <div className="flex items-center border border-gray-300 rounded-md">
          <button
            onClick={() => handleQuantityChange(-1)}
            disabled={quantity <= 1}
            className="p-2 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed text-black"
          >
            <Minus className="w-4 h-4" />
          </button>
          <span className="px-4 py-2 text-center min-w-[60px] text-black">
            {quantity}
          </span>
          <button
            onClick={() => handleQuantityChange(1)}
            disabled={quantity >= maxQuantity}
            className="p-2 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed text-black"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>

      <Button
        onClick={handleAddToCart}
        size="lg"
        className="w-full sm:w-auto"
        disabled={isAdding}
        loading={isAdding}
      >
        <ShoppingCart className="w-5 h-5 mr-2" />
        {isAdding ? 'Adding...' : 'Add to Cart'}
      </Button>

      {error && <p className="text-sm text-red-600 mt-2">{error}</p>}
    </div>
  );
}

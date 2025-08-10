'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { useCart } from '@/lib/contexts/CartContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';

const CheckoutPage = () => {
  const { data: session, status } = useSession();
  const { items, itemCount, subtotal, clearCart: clearCartContext, refreshCart } = useCart();
  const [cart, setCart] = useState(null);
  const [shippingAddress, setShippingAddress] = useState({
    name: '',
    phone: '',
    street: '',
    city: '',
    state: '',
    zipCode: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  useEffect(() => {
    if (session) {
      fetchCart();
      fetchProfile();
    }
  }, [session]);

  const fetchCart = async () => {
    try {
      const response = await fetch('/api/cart');
      if (response.ok) {
        const data = await response.json();

        // Client-side deduplication as safety measure
        if (data.cart && data.cart.items) {
          const uniqueItems = [];
          const productIds = new Set();

          for (const item of data.cart.items) {
            const productId = item.product._id;
            if (!productIds.has(productId)) {
              productIds.add(productId);
              uniqueItems.push(item);
            } else {
              // If duplicate found, merge with existing item
              const existingItem = uniqueItems.find(
                (uniqueItem) => uniqueItem.product._id === productId
              );
              if (existingItem) {
                existingItem.quantity += item.quantity;
              }
            }
          }

          data.cart.items = uniqueItems;

          // Recalculate totals after deduplication
          data.cart.itemCount = uniqueItems.reduce(
            (total, item) => total + item.quantity,
            0
          );
          data.cart.subtotal = uniqueItems.reduce((total, item) => {
            return total + item.product.price * item.quantity;
          }, 0);
        }

        setCart(data.cart);
      } else {
        setError('Failed to fetch cart.');
      }
    } catch (err) {
      setError('An error occurred while fetching your cart.');
    }
  };

  const fetchProfile = async () => {
    try {
      const response = await fetch('/api/user/profile');
      if (response.ok) {
        const data = await response.json();
        if (data.addresses && data.addresses.length > 0) {
          const defaultAddress =
            data.addresses.find((addr) => addr.isDefault) || data.addresses[0];
          setShippingAddress({
            name: data.name || '',
            phone: data.phone || '',
            street: defaultAddress.street || '',
            city: defaultAddress.city || '',
            state: defaultAddress.state || '',
            zipCode: defaultAddress.zipCode || '',
          });
        } else {
          setShippingAddress((prev) => ({
            ...prev,
            name: data.name,
            phone: data.phone,
          }));
        }
      }
    } catch (err) {
      console.error('Failed to fetch profile for address info', err);
    }
  };

  const handleAddressChange = (e) => {
    const { name, value } = e.target;
    setShippingAddress((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ shippingAddress }),
      });

      if (response.ok) {
        const order = await response.json();
        // Refresh the cart context to reflect the server-side cart clearing
        console.log('Order placed successfully, refreshing cart...');
        await refreshCart();
        console.log('Cart refreshed, navigating to order page...');
        router.push(`/orders/${order._id}?success=true`);
      } else {
        const data = await response.json();
        setError(data.error || 'Failed to place order.');
      }
    } catch (err) {
      setError('An error occurred while placing your order.');
    }

    setLoading(false);
  };

  if (status === 'loading' || !cart) {
    return <div>Loading...</div>;
  }

  if (!session) {
    return <div>Please sign in to proceed to checkout.</div>;
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Checkout</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <Card>
            <CardHeader>
              <CardTitle>Shipping Address</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Form fields for shipping address */}
                <div>
                  <label
                    htmlFor="name"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Full Name
                  </label>
                  <Input
                    id="name"
                    name="name"
                    type="text"
                    required
                    value={shippingAddress.name}
                    onChange={handleAddressChange}
                    className="mt-1"
                  />
                </div>
                <div>
                  <label
                    htmlFor="phone"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Phone Number
                  </label>
                  <Input
                    id="phone"
                    name="phone"
                    type="text"
                    required
                    value={shippingAddress.phone}
                    onChange={handleAddressChange}
                    className="mt-1"
                  />
                </div>
                <div>
                  <label
                    htmlFor="street"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Street Address
                  </label>
                  <Input
                    id="street"
                    name="street"
                    type="text"
                    required
                    value={shippingAddress.street}
                    onChange={handleAddressChange}
                    className="mt-1"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="city"
                      className="block text-sm font-medium text-gray-700"
                    >
                      City
                    </label>
                    <Input
                      id="city"
                      name="city"
                      type="text"
                      required
                      value={shippingAddress.city}
                      onChange={handleAddressChange}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="state"
                      className="block text-sm font-medium text-gray-700"
                    >
                      State
                    </label>
                    <Input
                      id="state"
                      name="state"
                      type="text"
                      required
                      value={shippingAddress.state}
                      onChange={handleAddressChange}
                      className="mt-1"
                    />
                  </div>
                </div>
                <div>
                  <label
                    htmlFor="zipCode"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Zip Code
                  </label>
                  <Input
                    id="zipCode"
                    name="zipCode"
                    type="text"
                    required
                    value={shippingAddress.zipCode}
                    onChange={handleAddressChange}
                    className="mt-1"
                  />
                </div>
                <Button type="submit" loading={loading} className="w-full">
                  {loading
                    ? 'Placing Order...'
                    : 'Place Order (Cash on Delivery)'}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
        <div>
          <Card>
            <CardHeader>
              <CardTitle>Order Summary</CardTitle>
            </CardHeader>
            <CardContent>
              {cart && cart.items && cart.items.length > 0 ? (
                cart.items.map((item, index) => (
                  <div
                    key={`${item.product._id}-${index}`}
                    className="flex justify-between items-center py-2"
                  >
                    <span>
                      {item.product.name} x {item.quantity}
                    </span>
                    <span>
                      ${(item.product.price * item.quantity).toFixed(2)}
                    </span>
                  </div>
                ))
              ) : (
                <p>Your cart is empty.</p>
              )}
              {cart && cart.items && cart.items.length > 0 && (
                <>
                  <hr className="my-4" />
                  <div className="flex justify-between font-bold text-lg text-black">
                    <span>Total</span>
                    <span>
                      $
                      {cart.items
                        .reduce(
                          (acc, item) =>
                            acc + item.product.price * item.quantity,
                          0
                        )
                        .toFixed(2)}
                    </span>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
      {error && (
        <div className="bg-gray-100 text-gray-900 p-3 rounded border border-gray-200 mt-4">
          {error}
        </div>
      )}
    </div>
  );
};

export default CheckoutPage;

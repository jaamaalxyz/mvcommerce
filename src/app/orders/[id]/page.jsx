'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useParams } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import ProfileLayout from '../../../components/profile/ProfileLayout';

const OrderDetailPage = () => {
  const { data: session, status } = useSession();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { id } = useParams();

  useEffect(() => {
    if (session) {
      fetchOrderDetails();
    }
  }, [session]);

  const fetchOrderDetails = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/user/orders/${id}`);
      if (response.ok) {
        const data = await response.json();
        setOrder(data);
      } else {
        setError('Failed to fetch order details.');
      }
    } catch (err) {
      setError('An error occurred while fetching order details.');
    }
    setLoading(false);
  };

  if (status === 'loading' || loading) {
    return <div>Loading...</div>;
  }

  if (!session) {
    return <div>Please sign in to view your order details.</div>;
  }

  if (error) {
    return (
      <div className="bg-gray-100 text-gray-900 p-3 rounded border border-gray-200">
        {error}
      </div>
    );
  }

  if (!order) {
    return <div>Order not found.</div>;
  }

  return (
    <ProfileLayout>
      <h1 className="text-3xl font-bold mb-6 text-black">Order Details</h1>
      <Card>
        <CardHeader>
          <CardTitle>Order #{order.orderNumber}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <h3 className="font-semibold">Shipping Address</h3>
            <p>{order.shippingAddress.name}</p>
            <p>{order.shippingAddress.street}</p>
            <p>
              {order.shippingAddress.city}, {order.shippingAddress.state}{' '}
              {order.shippingAddress.zipCode}
            </p>
            <p>{order.shippingAddress.phone}</p>
          </div>
          <div>
            <h3 className="font-semibold">Order Items</h3>
            {order.items.map((item, index) => (
              <div
                key={`${item.product._id}-${index}`}
                className="flex justify-between items-center py-2"
              >
                <span>
                  {item.product.name} x {item.quantity}
                </span>
                <span>${(item.price * item.quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>
          <hr />
          <div className="flex justify-between font-bold text-lg">
            <span>Total</span>
            <span>${order.orderTotal.toFixed(2)}</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h3 className="font-semibold">Order Status</h3>
              <p className="capitalize">{order.status?.replace('_', ' ')}</p>
            </div>
            <div>
              <h3 className="font-semibold">Payment Status</h3>
              <p
                className={`capitalize font-medium ${
                  order.paymentStatus === 'paid'
                    ? 'text-green-600'
                    : order.paymentStatus === 'failed'
                    ? 'text-red-600'
                    : 'text-orange-600'
                }`}
              >
                {order.paymentStatus === 'paid'
                  ? 'Paid'
                  : order.paymentStatus === 'failed'
                  ? 'Failed'
                  : 'Payment Pending'}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </ProfileLayout>
  );
};

export default OrderDetailPage;

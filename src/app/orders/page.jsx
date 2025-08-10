'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import Link from 'next/link';
import ProfileLayout from '../../components/profile/ProfileLayout';

const OrdersPage = () => {
  const { data: session, status } = useSession();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (session) {
      fetchOrders();
    }
  }, [session]);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/orders/user');
      if (response.ok) {
        const data = await response.json();
        setOrders(data);
      } else {
        setError('Failed to fetch orders.');
      }
    } catch (err) {
      setError('An error occurred while fetching your orders.');
    }
    setLoading(false);
  };

  if (status === 'loading' || loading) {
    return <div>Loading...</div>;
  }

  if (!session) {
    return <div>Please sign in to view your orders.</div>;
  }

  return (
    <ProfileLayout>
      <h1 className="text-3xl font-bold mb-6 text-black">Your Orders</h1>
      {error && (
        <div className="bg-red-100 text-red-700 p-3 rounded mb-4">{error}</div>
      )}
      {orders.length === 0 ? (
        <p>You have no orders yet.</p>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <Link href={`/orders/${order._id}`} key={order._id}>
              <Card className="hover:bg-gray-50 cursor-pointer">
                <CardHeader>
                  <CardTitle>Order #{order.orderNumber}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p>Status: {order.status}</p>
                  <p>Total: ${order.orderTotal.toFixed(2)}</p>
                  <p>Date: {new Date(order.createdAt).toLocaleDateString()}</p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </ProfileLayout>
  );
};

export default OrdersPage;

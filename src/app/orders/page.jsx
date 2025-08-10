'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Link from 'next/link';
import { formatPrice } from '@/lib/utils';
import ProfileLayout from '../../components/profile/ProfileLayout';
import {
  Package,
  Clock,
  CheckCircle,
  Truck,
  AlertCircle,
  XCircle,
  RotateCcw,
  Eye,
  ShoppingBag,
  Calendar,
} from 'lucide-react';

const OrdersPage = () => {
  const { data: session, status } = useSession();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    if (session) {
      fetchOrders();
    }
  }, [session]);

  const fetchOrders = async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams({
        sortBy: 'createdAt',
        order: 'desc',
      });

      const response = await fetch(`/api/user/orders?${params}`);
      if (response.ok) {
        const data = await response.json();
        setOrders(data.orders || []);
      } else {
        setError('Failed to fetch orders.');
      }
    } catch (err) {
      console.error('Error fetching orders:', err);
      setError('An error occurred while fetching your orders.');
    }
    setLoading(false);
  };

  const getStatusIcon = (status) => {
    const icons = {
      pending: <Clock className="w-4 h-4 text-yellow-500" />,
      confirmed: <CheckCircle className="w-4 h-4 text-blue-500" />,
      preparing: <RotateCcw className="w-4 h-4 text-blue-600" />,
      out_for_delivery: <Truck className="w-4 h-4 text-purple-500" />,
      delivered: <CheckCircle className="w-4 h-4 text-green-500" />,
      cancelled: <XCircle className="w-4 h-4 text-red-500" />,
    };
    return icons[status] || <AlertCircle className="w-4 h-4 text-gray-500" />;
  };

  const getStatusBadge = (status) => {
    const styles = {
      pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      confirmed: 'bg-blue-100 text-blue-800 border-blue-200',
      preparing: 'bg-blue-100 text-blue-800 border-blue-200',
      out_for_delivery: 'bg-purple-100 text-purple-800 border-purple-200',
      delivered: 'bg-green-100 text-green-800 border-green-200',
      cancelled: 'bg-red-100 text-red-800 border-red-200',
    };

    const style = styles[status] || 'bg-gray-100 text-gray-800 border-gray-200';

    return (
      <span
        className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium border ${style}`}
      >
        {getStatusIcon(status)}
        {status.replace('_', ' ').toUpperCase()}
      </span>
    );
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const filteredOrders =
    statusFilter === 'all'
      ? orders
      : orders.filter((order) => order.status === statusFilter);

  const getStatusStats = () => {
    const stats = orders.reduce((acc, order) => {
      acc[order.status] = (acc[order.status] || 0) + 1;
      return acc;
    }, {});

    return [
      { status: 'all', count: orders.length, label: 'All Orders' },
      { status: 'pending', count: stats.pending || 0, label: 'Pending' },
      { status: 'confirmed', count: stats.confirmed || 0, label: 'Confirmed' },
      { status: 'preparing', count: stats.preparing || 0, label: 'Preparing' },
      {
        status: 'out_for_delivery',
        count: stats.out_for_delivery || 0,
        label: 'Out for Delivery',
      },
      { status: 'delivered', count: stats.delivered || 0, label: 'Delivered' },
      { status: 'cancelled', count: stats.cancelled || 0, label: 'Cancelled' },
    ].filter((stat) => stat.count > 0);
  };

  if (status === 'loading' || loading) {
    return (
      <ProfileLayout>
        <div className="flex items-center justify-center min-h-[300px]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading your orders...</p>
          </div>
        </div>
      </ProfileLayout>
    );
  }

  if (!session) {
    return (
      <ProfileLayout>
        <Card className="p-6 text-center">
          <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Sign In Required
          </h3>
          <p className="text-gray-600 mb-4">
            Please sign in to view your orders.
          </p>
          <Link href="/login">
            <Button>Sign In</Button>
          </Link>
        </Card>
      </ProfileLayout>
    );
  }

  return (
    <ProfileLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2 text-gray-900">Your Orders</h1>
        <p className="text-gray-600">
          {orders.length} {orders.length === 1 ? 'order' : 'orders'} total
        </p>
      </div>

      {error && (
        <Card className="mb-6 border-red-200 bg-red-50">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
              <div className="flex-1">
                <p className="text-red-800">{error}</p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={fetchOrders}
                className="text-red-600 border-red-300 hover:bg-red-100"
              >
                Retry
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {orders.length === 0 && !loading ? (
        <Card>
          <CardContent className="p-12 text-center">
            <ShoppingBag className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              No orders yet
            </h3>
            <p className="text-gray-600 mb-6">
              You haven't placed any orders yet. Start shopping to see your
              orders here.
            </p>
            <Link href="/products">
              <Button>
                <Package className="w-4 h-4 mr-2" />
                Start Shopping
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Status Filter Tabs */}
          {orders.length > 0 && (
            <Card className="mb-6">
              <CardContent className="p-4">
                <div className="flex flex-wrap items-center gap-2">
                  {getStatusStats().map((stat) => (
                    <button
                      key={stat.status}
                      onClick={() => setStatusFilter(stat.status)}
                      className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                        statusFilter === stat.status
                          ? 'bg-gray-900 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {stat.label} ({stat.count})
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Orders List */}
          <div className="space-y-4">
            {filteredOrders.map((order) => (
              <Card
                key={order._id}
                className="hover:shadow-md transition-shadow"
              >
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-1">
                        Order #{order.orderNumber}
                      </h3>
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <div className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          {formatDate(order.createdAt)}
                        </div>
                        <div className="flex items-center gap-1">
                          <Package className="w-4 h-4" />
                          {order.itemCount}{' '}
                          {order.itemCount === 1 ? 'item' : 'items'}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="mb-2">{getStatusBadge(order.status)}</div>
                      <p className="text-lg font-bold text-gray-900">
                        {formatPrice(order.orderTotal)}
                      </p>
                    </div>
                  </div>

                  {/* Shipping Address Summary */}
                  {order.shippingAddress && (
                    <div className="mb-4 p-3 bg-gray-50 rounded-md">
                      <p className="text-sm font-medium text-gray-700 mb-1">
                        Shipping to:
                      </p>
                      <p className="text-sm text-gray-600">
                        {order.shippingAddress.name} •{' '}
                        {order.shippingAddress.city},{' '}
                        {order.shippingAddress.state}
                      </p>
                    </div>
                  )}

                  {/* Order Status Progress */}
                  <div className="mb-4">
                    <div className="flex items-center justify-between text-xs text-gray-500 mb-2">
                      <span>Order Placed</span>
                      <span>Delivered</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full transition-all ${
                          order.status === 'delivered'
                            ? 'bg-green-500 w-full'
                            : order.status === 'out_for_delivery'
                            ? 'bg-purple-500 w-4/5'
                            : order.status === 'preparing'
                            ? 'bg-blue-500 w-3/5'
                            : order.status === 'confirmed'
                            ? 'bg-blue-500 w-2/5'
                            : order.status === 'cancelled'
                            ? 'bg-red-500 w-1/5'
                            : 'bg-yellow-500 w-1/5'
                        }`}
                      />
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center justify-between">
                    <div>
                      {order.deliveryDate && (
                        <p className="text-sm text-gray-600">
                          Expected delivery: {formatDate(order.deliveryDate)}
                        </p>
                      )}
                    </div>
                    <Link href={`/orders/${order._id}`}>
                      <Button variant="outline" size="sm">
                        <Eye className="w-4 h-4 mr-2" />
                        View Details
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </>
      )}
    </ProfileLayout>
  );
};

export default OrdersPage;

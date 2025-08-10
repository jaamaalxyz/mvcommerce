'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Plus, ShoppingBag, Package, Settings } from 'lucide-react';

export default function AdminQuickActions() {
  const router = useRouter();

  const handleSeedDatabase = async () => {
    try {
      const response = await fetch('/api/seed');
      if (response.ok) {
        alert('Database seeded successfully!');
        router.refresh(); // Refresh to show updated data
      } else {
        alert('Failed to seed database');
      }
    } catch (error) {
      alert('Error seeding database');
    }
  };

  return (
    <Card className="mt-6">
      <CardHeader>
        <CardTitle>Quick Actions</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Link href="/admin/products/new">
            <div className="p-6 border border-gray-200 rounded-lg hover:bg-gray-50 hover:border-blue-300 transition-colors cursor-pointer group">
              <Plus className="h-8 w-8 text-gray-600 group-hover:text-blue-600 mx-auto mb-3" />
              <p className="font-medium text-center">Add New Product</p>
              <p className="text-sm text-gray-500 text-center mt-1">Create a new product listing</p>
            </div>
          </Link>
          
          <Link href="/admin/orders">
            <div className="p-6 border border-gray-200 rounded-lg hover:bg-gray-50 hover:border-green-300 transition-colors cursor-pointer group">
              <ShoppingBag className="h-8 w-8 text-gray-600 group-hover:text-green-600 mx-auto mb-3" />
              <p className="font-medium text-center">Manage Orders</p>
              <p className="text-sm text-gray-500 text-center mt-1">View and update order status</p>
            </div>
          </Link>
          
          <Link href="/admin/products">
            <div className="p-6 border border-gray-200 rounded-lg hover:bg-gray-50 hover:border-purple-300 transition-colors cursor-pointer group">
              <Package className="h-8 w-8 text-gray-600 group-hover:text-purple-600 mx-auto mb-3" />
              <p className="font-medium text-center">Product Inventory</p>
              <p className="text-sm text-gray-500 text-center mt-1">Manage product stock levels</p>
            </div>
          </Link>
          
          <div 
            onClick={handleSeedDatabase} 
            className="p-6 border border-gray-200 rounded-lg hover:bg-gray-50 hover:border-orange-300 transition-colors cursor-pointer group"
          >
            <Settings className="h-8 w-8 text-gray-600 group-hover:text-orange-600 mx-auto mb-3" />
            <p className="font-medium text-center">Seed Database</p>
            <p className="text-sm text-gray-500 text-center mt-1">Add sample data for testing</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}